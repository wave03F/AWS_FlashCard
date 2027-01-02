import { describe, expect, it } from 'vitest'
import { emptyGraph, monthlyCost } from '../lib/sandbox/graph'
import { FLASH_SALE } from '../lib/sandbox/scenarios'
import { describeStep, latencyOf, simulate, stateOf } from '../lib/sandbox/simulate'
import type { NodeSnapshot } from '../lib/sandbox/simulate'
import { make, scaledStack, singleServer } from './helpers'
// (helpers build graphs with the same editing functions the app uses)

const lastStep = (result: ReturnType<typeof simulate>) => result.timeline[result.timeline.length - 1]
const snap = (result: ReturnType<typeof simulate>, id: string, step = result.timeline.length - 1): NodeSnapshot => {
  const found = result.timeline[step].nodes.find((n) => n.id === id)
  if (found === undefined) throw new Error('node missing')
  return found
}

describe('stateOf', () => {
  it('uses the thresholds 60%, 85% and 100%', () => {
    expect([0, 0.6].map(stateOf)).toEqual(['ok', 'ok'])
    expect([0.61, 0.85].map(stateOf)).toEqual(['warm', 'warm'])
    expect([0.86, 1].map(stateOf)).toEqual(['hot', 'hot'])
    expect([1.01, 5].map(stateOf)).toEqual(['dead', 'dead'])
  })
})

describe('latencyOf', () => {
  it('climbs steeply as a node fills up and is never linear', () => {
    expect(latencyOf(0)).toBe(40)
    expect(latencyOf(0.5)).toBe(80)
    expect(latencyOf(0.9)).toBe(400)
    expect(latencyOf(0.99)).toBe(4000)
    // Capped: a node over its limit does not return an absurd number.
    expect(latencyOf(3)).toBe(4000)
    // A straight line from 0% to 50% would predict 80 ms at 99%; the curve is far above it.
    expect(latencyOf(0.99)).toBeGreaterThan(40 * latencyOf(0.5) * 0.5)
    // Each extra 10 points of load costs more than the one before.
    const steps = [0.5, 0.6, 0.7, 0.8, 0.9].map((u) => latencyOf(u))
    const gaps = steps.slice(1).map((v, i) => v - steps[i])
    for (let i = 1; i < gaps.length; i += 1) expect(gaps[i]).toBeGreaterThan(gaps[i - 1])
  })
})

describe('simulate: a single server', () => {
  const { graph, id } = singleServer()
  const result = simulate(graph, FLASH_SALE)

  it('walks the six traffic steps from the spec', () => {
    expect(result.timeline.map((s) => s.rps)).toEqual([50, 400, 800, 1600, 2400, 4000])
  })

  it('heats up and then dies, and the post-mortem points at the server', () => {
    const states = result.timeline.map((s) => snap(result, id('web'), result.timeline.indexOf(s)).state)
    expect(states).toEqual(['ok', 'ok', 'hot', 'dead', 'dead', 'dead'])
    expect(result.bottleneckId).toBe(id('web'))
    expect(result.deadAt[id('web')]).toBe(1600)
  })

  it('stops the flow at the dead node: the database sees nothing', () => {
    const db = snap(result, id('db'))
    expect(db.reached).toBe(false)
    expect(db.util).toBe(0)
  })

  it('loses everyone, and counts users and money with the formula', () => {
    expect(result.uptime).toBe(0)
    // (1 - 0) × 4000 req/s × 60 s × 0.46
    expect(result.usersLost).toBe(110_400)
    expect(result.revenueLost).toBe(110_400 * 650)
  })

  it('adds up the monthly cost', () => {
    expect(result.monthlyCost).toBe(0.5 + 15 + 48)
    expect(monthlyCost(graph)).toBe(63.5)
  })

  it('marks the connection into the dead node as blocked so packets can pile up', () => {
    const step = lastStep(result)
    const into = graph.edges.find((e) => e.to === id('web'))
    expect(step.edges.find((e) => e.id === into?.id)).toMatchObject({ blocked: true, rps: 4000 })
    const out = graph.edges.find((e) => e.from === id('web'))
    expect(step.edges.find((e) => e.id === out?.id)).toMatchObject({ blocked: false, rps: 0 })
  })
})

describe('simulate: auto scaling', () => {
  it('capacity grows with the ASG max and the load is shared out before the next node', () => {
    const { graph, id } = make(
      [
        ['dns', 'route53'],
        ['web', 'ec2_small', { min: 2, max: 6 }],
        ['db', 'rds_single'],
      ],
      [
        ['dns', 'web'],
        ['web', 'db'],
      ],
    )
    const result = simulate(graph, FLASH_SALE)
    // 4000 / (850 × 6) at the server; 4000 / 6 = 666.7 req/s reaches the database (900).
    expect(snap(result, id('web')).util).toBeCloseTo(4000 / 5100, 5)
    expect(snap(result, id('db')).util).toBeCloseTo(4000 / 6 / 900, 5)
    expect(result.bottleneckId).toBeNull()
    expect(result.uptime).toBe(100)
  })

  it('prices the group by its minimum size, not its maximum', () => {
    const { graph } = make([['web', 'ec2_small', { min: 2, max: 6 }]], [])
    expect(monthlyCost(graph)).toBe(30)
  })

  it('the same server without a group dies where the group survives', () => {
    const alone = make([['web', 'ec2_small'], ['db', 'rds_single']], [['web', 'db']])
    expect(simulate(alone.graph, FLASH_SALE).bottleneckId).toBe(alone.id('web'))
  })
})

describe('simulate: CloudFront offload', () => {
  it('absorbs 70% of the traffic before the origin sees it', () => {
    const behindCdn = make([['cdn', 'cloudfront'], ['web', 'ec2_large']], [['cdn', 'web']])
    const without = make([['dns', 'route53'], ['web', 'ec2_large']], [['dns', 'web']])
    const withResult = simulate(behindCdn.graph, FLASH_SALE)
    const withoutResult = simulate(without.graph, FLASH_SALE)
    // 4000 × 0.3 = 1200 into a server that takes 2500.
    expect(snap(withResult, behindCdn.id('web')).util).toBeCloseTo(1200 / 2500, 5)
    expect(withResult.bottleneckId).toBeNull()
    expect(snap(withoutResult, without.id('web')).state).toBe('dead')
  })

  it('ElastiCache absorbs 55% in front of the database', () => {
    const { graph, id } = make(
      [['web', 'ec2_large'], ['cache', 'elasticache'], ['db', 'rds_single']],
      [['web', 'cache'], ['cache', 'db']],
    )
    const result = simulate(graph, { ...FLASH_SALE, steps: [2000] })
    expect(snap(result, id('db'), 0).util).toBeCloseTo((2000 * 0.45) / 900, 5)
  })
})

describe('simulate: uptime', () => {
  it('counts only the requests stuck in front of the dead node', () => {
    // The CDN serves 70% itself. The other 1200 req/s reach a server that takes 850 and dies.
    const { graph, id } = make(
      [['dns', 'route53'], ['cdn', 'cloudfront'], ['web', 'ec2_small'], ['db', 'rds_multi']],
      [['dns', 'cdn'], ['cdn', 'web'], ['web', 'db']],
    )
    const result = simulate(graph, FLASH_SALE)
    expect(result.bottleneckId).toBe(id('web'))
    expect(result.uptime).toBe(70)
    expect(result.usersLost).toBe(Math.round(0.3 * 4000 * 60 * 0.46))
  })

  it('uses real requests per second even after an auto scaling group divided the load', () => {
    // The spec divides the load by the group max before the database check (20000 / 20 = 1000 > 900),
    // but every real request is still stuck in front of the dead database, so uptime must be 0, not 95.
    const { graph, id } = make(
      [['web', 'ec2_large', { min: 2, max: 20 }], ['db', 'rds_single']],
      [['web', 'db']],
    )
    const result = simulate(graph, { ...FLASH_SALE, steps: [20_000] })
    expect(snap(result, id('db'), 0).state).toBe('dead')
    expect(result.bottleneckId).toBe(id('db'))
    expect(result.uptime).toBe(0)
  })

  it('splits traffic evenly between two servers behind the same balancer', () => {
    const { graph, id } = make(
      [['lb', 'alb'], ['a', 'ec2_small'], ['b', 'ec2_small']],
      [['lb', 'a'], ['lb', 'b']],
    )
    const result = simulate(graph, { ...FLASH_SALE, steps: [1600] })
    expect(snap(result, id('a'), 0).util).toBeCloseTo(800 / 850, 5)
    expect(snap(result, id('b'), 0).util).toBeCloseTo(800 / 850, 5)
  })

  it('adds up what two servers send to the same database', () => {
    const { graph, id } = make(
      [['lb', 'alb'], ['a', 'ec2_small'], ['b', 'ec2_small'], ['db', 'rds_multi']],
      [['lb', 'a'], ['lb', 'b'], ['a', 'db'], ['b', 'db']],
    )
    const result = simulate(graph, { ...FLASH_SALE, steps: [800] })
    expect(snap(result, id('db'), 0).util).toBeCloseTo(800 / 900, 5)
  })

  it('treats an empty design as total loss, without a bottleneck node', () => {
    const result = simulate(emptyGraph(), FLASH_SALE)
    expect(result.uptime).toBe(0)
    expect(result.bottleneckId).toBeNull()
    expect(result.suggestion).toBeNull()
  })
})

describe('simulate: Lambda', () => {
  it('reports the cold start of the first request in every step', () => {
    const { graph, id } = make([['fn', 'lambda'], ['db', 'dynamodb']], [['fn', 'db']])
    const result = simulate(graph, FLASH_SALE)
    expect(snap(result, id('fn'), 0).coldStartMs).toBe(800)
    expect(snap(result, id('db'), 0).coldStartMs).toBeUndefined()
  })
})

describe('simulate: suggestion (computed, not canned)', () => {
  it('finds ALB + ASG(2–6) for a single server, with the cost difference from the engine', () => {
    const { graph } = singleServer()
    const result = simulate(graph, FLASH_SALE)
    // ALB $22 + two t3.small $30 − the one t3.small $15 = +$37.
    expect(result.suggestion).toEqual({
      text: 'ถ้าใส่ ALB + ASG(2–6) → uptime 100% · +$37/เดือน',
      textEn: 'If you add ALB + ASG(2–6) → uptime 100% · +$37/month',
      deltaCost: 37,
      newUptime: 100,
    })
  })

  it('building what it suggests really gives 100% uptime at the stated price', () => {
    const before = singleServer().graph
    const suggested = simulate(before, FLASH_SALE).suggestion
    const built = make(
      [
        ['dns', 'route53'],
        ['lb', 'alb'],
        ['web', 'ec2_small', { min: 2, max: 6 }],
        ['db', 'rds_single'],
      ],
      [
        ['dns', 'lb'],
        ['lb', 'web'],
        ['web', 'db'],
      ],
    ).graph
    const after = simulate(built, FLASH_SALE)
    expect(after.uptime).toBe(100)
    expect(after.bottleneckId).toBeNull()
    expect(suggested?.deltaCost).toBe(after.monthlyCost - monthlyCost(before))
    expect(suggested?.newUptime).toBe(after.uptime)
  })

  it('changes with the design: a tiny server needs a different, comfortable fix', () => {
    const { graph } = make([['web', 'ec2_micro'], ['db', 'rds_multi']], [['web', 'db']])
    const result = simulate(graph, FLASH_SALE)
    expect(result.suggestion).not.toBeNull()
    expect(result.suggestion?.newUptime).toBe(100)
    expect(result.suggestion?.text).toContain('ASG')
    expect(result.suggestion?.text).toContain('ALB')
  })

  it('gives none when the design already survives', () => {
    expect(simulate(scaledStack().graph, FLASH_SALE).suggestion).toBeNull()
  })
})

describe('simulate: scaled stack', () => {
  it('survives every step and shows a rising latency', () => {
    const { graph, id } = scaledStack()
    const result = simulate(graph, FLASH_SALE)
    expect(result.uptime).toBe(100)
    expect(result.usersLost).toBe(0)
    expect(result.revenueLost).toBe(0)
    const latencies = result.timeline.map((s) => s.nodes.find((n) => n.id === id('web'))?.latency ?? 0)
    expect(latencies[latencies.length - 1]).toBeGreaterThan(latencies[0])
    expect(snap(result, id('web')).state).toBe('warm')
  })
})

describe('describeStep', () => {
  it('names the node and the rate when something heats up or dies', () => {
    const { graph } = singleServer()
    const result = simulate(graph, FLASH_SALE)
    expect(describeStep(graph, result, 0)).toEqual([])
    expect(describeStep(graph, result, 2)[0]).toBe('t3.small เริ่มร้อนที่ 800 req/s (94%)')
    expect(describeStep(graph, result, 3)[0]).toBe('t3.small ล่มที่ 1,600 req/s (โหลด 188%)')
    expect(describeStep(graph, result, 4)).toEqual([])
  })
})
