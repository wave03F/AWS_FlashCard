import { describe, expect, it } from 'vitest'
import { addNode, connect, disconnect, emptyGraph, entryIds, moveNode, nodeName, removeNode, setAsg, topoOrder } from '../lib/sandbox/graph'
import { PHASES, nextPhase } from '../lib/sandbox/machine'
import type { Phase } from '../lib/sandbox/machine'
import { MAX_PACKETS, PILE_AT, advance, alphaOf, spawn, spawnRate } from '../lib/sandbox/packets'
import type { Packet } from '../lib/sandbox/packets'
import { explainBottleneck } from '../lib/sandbox/postmortem'
import { FLASH_SALE } from '../lib/sandbox/scenarios'
import { scoreOf, spofNodes } from '../lib/sandbox/score'
import { simulate } from '../lib/sandbox/simulate'
import { SPEC, canAutoScale } from '../lib/sandbox/spec'
import { validate } from '../lib/sandbox/validate'
import { make, scaledStack, singleServer } from './helpers'

describe('spec', () => {
  it('keeps the numbers of the brief', () => {
    expect(SPEC.ec2_small).toMatchObject({ cap: 850, cost: 15, tier: 'compute' })
    expect(SPEC.cloudfront).toMatchObject({ offload: 0.7, cost: 12 })
    expect(SPEC.elasticache).toMatchObject({ offload: 0.55, cap: 90000 })
    expect(SPEC.lambda.coldStart).toBe(800)
    expect(SPEC.rds_multi.cost).toBe(2 * SPEC.rds_single.cost)
  })

  it('lets only compute services use auto scaling', () => {
    expect(canAutoScale('ec2_micro')).toBe(true)
    expect(canAutoScale('alb')).toBe(false)
    expect(canAutoScale('rds_single')).toBe(false)
  })

  it('walks the brief traffic ramp', () => {
    expect(FLASH_SALE.steps).toEqual([50, 400, 800, 1600, 2400, 4000])
    expect(FLASH_SALE.stepMs).toBe(1200)
  })
})

describe('graph editing', () => {
  it('adds, moves and removes nodes, taking their connections with them', () => {
    let graph = emptyGraph()
    const a = addNode(graph, 'alb')
    graph = a.graph
    const b = addNode(graph, 'ec2_small')
    graph = b.graph
    graph = connect(graph, a.id, b.id).graph
    expect(graph.edges).toHaveLength(1)
    graph = moveNode(graph, a.id, 10.4, 20.6)
    expect(graph.nodes[0]).toMatchObject({ x: 10, y: 21 })
    graph = removeNode(graph, b.id)
    expect(graph.nodes).toHaveLength(1)
    expect(graph.edges).toHaveLength(0)
  })

  it('refuses self-links, duplicates and loops with a reason', () => {
    const { graph, id } = make([['a', 'alb'], ['b', 'ec2_small']], [['a', 'b']])
    expect(connect(graph, id('a'), id('a')).error).toMatch(/ตัวเอง/)
    expect(connect(graph, id('a'), id('b')).error).toMatch(/มีอยู่แล้ว/)
    expect(connect(graph, id('b'), id('a')).error).toMatch(/วงวน/)
    expect(connect(graph, id('a'), 'nope').error).toBeDefined()
  })

  it('removes a connection', () => {
    const { graph } = singleServer()
    expect(disconnect(graph, graph.edges[0].id).edges).toHaveLength(graph.edges.length - 1)
  })

  it('turns auto scaling on only for compute and keeps min ≤ max within 1–20', () => {
    const { graph, id } = make([['lb', 'alb'], ['web', 'ec2_small']], [])
    expect(setAsg(graph, id('lb'), { min: 2, max: 6 }).nodes[0].asg).toBeUndefined()
    const scaled = setAsg(graph, id('web'), { min: 5, max: 2 })
    expect(scaled.nodes[1].asg).toEqual({ min: 5, max: 5 })
    expect(setAsg(graph, id('web'), { min: 0, max: 99 }).nodes[1].asg).toEqual({ min: 1, max: 20 })
    expect(setAsg(scaled, id('web'), null).nodes[1].asg).toBeUndefined()
  })

  it('numbers nodes of the same service and finds where traffic enters', () => {
    const { graph, id } = make([['lb', 'alb'], ['a', 'ec2_small'], ['b', 'ec2_small']], [['lb', 'a'], ['lb', 'b']])
    expect(nodeName(graph, id('a'))).toBe('t3.small #1')
    expect(nodeName(graph, id('b'))).toBe('t3.small #2')
    expect(nodeName(graph, id('lb'))).toBe('ALB')
    expect(entryIds(graph)).toEqual([id('lb')])
    expect(topoOrder(graph)[0]).toBe(id('lb'))
    expect(topoOrder(graph)).toHaveLength(3)
  })
})

describe('validate', () => {
  it('flags the four anti-patterns for a single server', () => {
    const { graph, id } = singleServer()
    const warnings = validate(graph)
    expect(warnings.map((w) => w.code).sort()).toEqual(['no-asg', 'no-lb', 'single-az'])
    expect(warnings.find((w) => w.code === 'no-lb')).toMatchObject({ nodeId: id('web'), detail: 'ไม่มี load balancer = single point of failure' })
    expect(warnings.find((w) => w.code === 'single-az')?.detail).toBe('AZ ล่มคือจบ')
    expect(warnings.find((w) => w.code === 'no-asg')?.detail).toBe('scale เองไม่ได้')
  })

  it('has nothing to say about a well-built stack', () => {
    expect(validate(scaledStack().graph)).toEqual([])
  })

  it('warns when no connection reaches a database', () => {
    const lonely = make([['lb', 'alb'], ['web', 'ec2_small', { min: 2, max: 6 }], ['db', 'rds_multi']], [['lb', 'web']])
    const found = validate(lonely.graph).find((w) => w.code === 'no-db-path')
    expect(found?.detail).toBe('request ไปไม่ถึงปลายทาง')
    const noDb = make([['lb', 'alb'], ['web', 'ec2_small', { min: 2, max: 6 }]], [['lb', 'web']])
    expect(validate(noDb.graph).some((w) => w.code === 'no-db-path')).toBe(true)
  })

  it('says so when the design is empty', () => {
    expect(validate(emptyGraph()).map((w) => w.code)).toEqual(['empty'])
  })
})

describe('score', () => {
  it('finds single points of failure', () => {
    const single = singleServer()
    expect(spofNodes(single.graph).sort()).toEqual([single.id('web'), single.id('db')].sort())
    expect(spofNodes(scaledStack().graph)).toEqual([])
  })

  it('does not count a server that has a twin behind the same balancer', () => {
    const { graph, id } = make(
      [['lb', 'alb'], ['a', 'ec2_small'], ['b', 'ec2_small'], ['db', 'rds_single']],
      [['lb', 'a'], ['lb', 'b'], ['a', 'db'], ['b', 'db']],
    )
    expect(spofNodes(graph)).toEqual([id('db')])
  })

  it('scores the three axes separately and never adds them up', () => {
    const weak = singleServer().graph
    const score = scoreOf(weak, simulate(weak, FLASH_SALE), FLASH_SALE)
    expect(score).toMatchObject({ resilience: 0, cost: 100, simplicity: 100 - 3 * 6 - 2 * 3 })
    expect(score).not.toHaveProperty('total')

    const strong = scaledStack().graph
    const strongScore = scoreOf(strong, simulate(strong, FLASH_SALE), FLASH_SALE)
    expect(strongScore.resilience).toBe(100)
    expect(strongScore.simplicity).toBe(100 - 4 * 6 - 3 * 3)
  })

  it('lowers the cost score when the bill is over budget', () => {
    const { graph } = make(
      [['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_large', { min: 2, max: 6 }], ['db', 'rds_multi']],
      [['dns', 'lb'], ['lb', 'web'], ['web', 'db']],
    )
    const result = simulate(graph, FLASH_SALE)
    expect(result.monthlyCost).toBe(0.5 + 22 + 122 + 96)
    expect(scoreOf(graph, result, FLASH_SALE).cost).toBe(Math.round((100 * 180) / 240.5))
  })

  it('subtracts 10 resilience points per single point of failure', () => {
    const { graph } = make(
      [['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_large', { min: 2, max: 6 }], ['db', 'rds_single']],
      [['dns', 'lb'], ['lb', 'web'], ['web', 'db']],
    )
    const result = simulate(graph, FLASH_SALE)
    expect(result.uptime).toBe(100)
    expect(scoreOf(graph, result, FLASH_SALE).resilience).toBe(90)
  })
})

describe('post-mortem story', () => {
  it('explains a server with no auto scaling in numbers', () => {
    const { graph } = singleServer()
    const story = explainBottleneck(graph, simulate(graph, FLASH_SALE))
    expect(story?.name).toBe('t3.small')
    expect(story?.diedAt).toBe(1600)
    expect(story?.reason).toContain('4,000 req/s')
    expect(story?.reason).toContain('850 req/s')
    expect(story?.reason).toContain('Auto Scaling')
  })

  it('has no story when nothing broke', () => {
    const { graph } = scaledStack()
    expect(explainBottleneck(graph, simulate(graph, FLASH_SALE))).toBeNull()
  })
})

describe('state machine', () => {
  it('walks the six steps in order', () => {
    let phase: Phase = 'BRIEF'
    const seen: Phase[] = [phase]
    for (const event of ['START', 'CHECK', 'RUN', 'FINISH', 'SCORE'] as const) {
      phase = nextPhase(phase, event)
      seen.push(phase)
    }
    expect(seen).toEqual([...PHASES])
  })

  it('goes back to BUILD from VALIDATE ("fix first") and from POSTMORTEM and SCORE ("try again")', () => {
    expect(nextPhase('VALIDATE', 'FIX')).toBe('BUILD')
    expect(nextPhase('POSTMORTEM', 'RETRY')).toBe('BUILD')
    expect(nextPhase('SCORE', 'RETRY')).toBe('BUILD')
    expect(nextPhase('SCORE', 'RESTART')).toBe('BRIEF')
  })

  it('never blocks the run: VALIDATE always allows RUN', () => {
    expect(nextPhase('VALIDATE', 'RUN')).toBe('SIMULATE')
  })

  it('ignores events that do not apply', () => {
    expect(nextPhase('BRIEF', 'RUN')).toBe('BRIEF')
    expect(nextPhase('BUILD', 'FINISH')).toBe('BUILD')
  })
})

describe('packets', () => {
  const none = new Set<string>()
  const packet = (over: Partial<Packet> = {}): Packet => ({ edgeId: 'e1', t: 0, mode: 'move', age: 0, slot: 0, ...over })

  it('makes more packets for more traffic, within a cap', () => {
    expect(spawnRate(0)).toBe(0)
    expect(spawnRate(50)).toBeLessThan(spawnRate(1600))
    expect(spawnRate(1e9)).toBeLessThanOrEqual(16)
  })

  it('never has more than 120 packets on screen', () => {
    let packets: Packet[] = []
    const carry = new Map<string, number>()
    const edges = Array.from({ length: 12 }, (_, i) => ({ id: `e${i}`, rps: 4000, blocked: false }))
    for (let frame = 0; frame < 600; frame += 1) {
      packets = advance(packets, 1 / 60, none)
      packets = spawn(packets, edges, 1 / 60, carry)
      expect(packets.length).toBeLessThanOrEqual(MAX_PACKETS)
    }
    expect(packets.length).toBeGreaterThan(40)
  })

  it('moves packets along and removes them when they arrive', () => {
    let packets = [packet()]
    packets = advance(packets, 0.45, none)
    expect(packets[0].t).toBeCloseTo(0.5, 5)
    packets = advance(packets, 0.6, none)
    expect(packets).toHaveLength(0)
  })

  it('stops packets in front of a dead node, then fades and removes them (they never pass through)', () => {
    const blocked = new Set(['e1'])
    let packets = [packet()]
    // 20 steps of 0.05 s: the packet reaches the dead node at 0.8 s and waits there.
    for (let i = 0; i < 20; i += 1) {
      packets = advance(packets, 0.05, blocked)
      for (const p of packets) expect(p.t).toBeLessThanOrEqual(PILE_AT + 1e-9)
    }
    expect(packets[0]?.mode).toBe('pile')
    for (let i = 0; i < 40; i += 1) packets = advance(packets, 0.05, blocked)
    expect(packets).toHaveLength(0)
    expect(alphaOf(packet({ mode: 'fade', age: 0.15 }))).toBeCloseTo(0.5, 5)
  })

  it('stacks arriving packets into different slots', () => {
    const blocked = new Set(['e1'])
    let packets = [packet({ t: 0.85 }), packet({ t: 0.84 })]
    packets = advance(packets, 0.1, blocked)
    expect(packets.map((p) => p.mode)).toEqual(['pile', 'pile'])
    expect(new Set(packets.map((p) => p.slot)).size).toBe(2)
  })
})
