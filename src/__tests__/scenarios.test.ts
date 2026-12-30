import { describe, expect, it } from 'vitest'
import { allMet, goalsFor, parseProgress, withPassed } from '../lib/sandbox/goals'
import {
  CACHE,
  CDN,
  FINAL_BOSS,
  FLASH_SALE,
  HELLO,
  HIGH_AVAILABILITY,
  SCALE_OUT,
  SCENARIOS,
  SERVERLESS,
  nextScenario,
  peakOf,
  scenarioById,
} from '../lib/sandbox/scenarios'
import { simulate } from '../lib/sandbox/simulate'
import type { Graph, Scenario } from '../lib/sandbox/types'
import { make, scaledStack, singleServer } from './helpers'

/** Runs a design and returns which goals it misses (an empty list means it passes). */
function missed(graph: Graph, scenario: Scenario): string[] {
  const goals = goalsFor(graph, simulate(graph, scenario), scenario)
  return goals.filter((g) => !g.met).map((g) => g.id)
}

const chain = (...types: Parameters<typeof make>[0]) => {
  const keys = types.map(([key]) => key)
  return make(
    types,
    keys.slice(1).map((key, i) => [keys[i], key] as [string, string]),
  ).graph
}

/**
 * For every scenario: one design that passes every goal (so it can be beaten within budget),
 * and the "obvious" design that should fail, with the goal it fails.
 */
const CASES: { scenario: Scenario; pass: Graph; fail: Graph; failsOn: string }[] = [
  {
    scenario: HELLO,
    pass: chain(['dns', 'route53'], ['web', 'ec2_micro'], ['db', 'rds_single']),
    // Building everything "properly" is too expensive for a small site.
    fail: chain(['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_small', { min: 2, max: 6 }], ['db', 'rds_multi']),
    failsOn: 'budget',
  },
  {
    scenario: SCALE_OUT,
    pass: chain(['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_small', { min: 2, max: 6 }], ['db', 'rds_single']),
    fail: singleServer().graph,
    failsOn: 'survive',
  },
  {
    scenario: HIGH_AVAILABILITY,
    pass: chain(['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_small', { min: 2, max: 6 }], ['db', 'rds_multi']),
    // Survives the traffic, but one server and a single-AZ database can each take it down.
    fail: singleServer().graph,
    failsOn: 'no-spof',
  },
  {
    scenario: FLASH_SALE,
    pass: scaledStack().graph,
    fail: singleServer().graph,
    failsOn: 'survive',
  },
  {
    scenario: CACHE,
    pass: chain(['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_large', { min: 2, max: 6 }], ['cache', 'elasticache'], ['db', 'rds_single']),
    // The database is the bottleneck without a cache in front of it.
    fail: chain(['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_large', { min: 2, max: 6 }], ['db', 'rds_single']),
    failsOn: 'survive',
  },
  {
    scenario: SERVERLESS,
    pass: chain(['dns', 'route53'], ['fn', 'lambda'], ['db', 'dynamodb']),
    // A relational database cannot take the full rate that Lambda passes on.
    fail: chain(['dns', 'route53'], ['fn', 'lambda'], ['db', 'rds_single']),
    failsOn: 'survive',
  },
  {
    scenario: CDN,
    pass: chain(['dns', 'route53'], ['cdn', 'cloudfront'], ['lb', 'alb'], ['web', 'ec2_large', { min: 2, max: 10 }], ['db', 'dynamodb']),
    // Without a CDN even the load balancer is over its limit.
    fail: chain(['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_large', { min: 2, max: 20 }], ['db', 'dynamodb']),
    failsOn: 'survive',
  },
  {
    scenario: FINAL_BOSS,
    pass: chain(
      ['dns', 'route53'],
      ['cdn', 'cloudfront'],
      ['lb', 'alb'],
      ['web', 'ec2_large', { min: 2, max: 12 }],
      ['cache', 'elasticache'],
      ['db', 'rds_multi'],
    ),
    fail: chain(['dns', 'route53'], ['lb', 'alb'], ['web', 'ec2_large', { min: 2, max: 12 }], ['cache', 'elasticache'], ['db', 'rds_multi']),
    failsOn: 'survive',
  },
]

describe('learning path', () => {
  it('has 28 scenarios in level order with unique ids: 8 basics, 6 tours, 8 reference, 6 security', () => {
    expect(SCENARIOS.map((s) => s.level)).toEqual(Array.from({ length: 28 }, (_, i) => i + 1))
    expect(SCENARIOS.filter((s) => s.track === 'security').length).toBe(6)
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length)
    expect(SCENARIOS.filter((s) => s.track === 'basics').length).toBe(8)
    expect(SCENARIOS.filter((s) => s.track === 'tour').length).toBe(6)
    expect(SCENARIOS.filter((s) => s.track === 'reference').length).toBe(8)
    expect(CASES.map((c) => c.scenario.id)).toEqual(SCENARIOS.filter((s) => s.track === 'basics').map((s) => s.id))
  })

  it('every scenario ramps traffic upwards and explains what it teaches', () => {
    for (const s of SCENARIOS) {
      expect(s.steps.length, s.id).toBe(6)
      for (let i = 1; i < s.steps.length; i += 1) expect(s.steps[i], s.id).toBeGreaterThan(s.steps[i - 1])
      expect(s.normalRps, s.id).toBeLessThanOrEqual(peakOf(s))
      expect(s.concepts.length, s.id).toBeGreaterThan(0)
      expect(s.lesson.length, s.id).toBeGreaterThan(20)
      expect(s.hint.length, s.id).toBeGreaterThan(10)
    }
  })

  it('walks forward with nextScenario and falls back to the first for unknown ids', () => {
    expect(nextScenario('hello')?.id).toBe('scale-out')
    expect(nextScenario('concert')?.id).toBe('tour-edge')
    expect(nextScenario('tour-all')?.id).toBe('ref-static')
    expect(nextScenario('ref-ingest')?.id).toBe('sec-ddos')
    expect(nextScenario('sec-layered')).toBeNull()
    expect(scenarioById('nope').id).toBe('hello')
  })

  for (const { scenario, pass, fail, failsOn } of CASES) {
    it(`level ${scenario.level} "${scenario.id}": a design passes within budget, the obvious one fails on ${failsOn}`, () => {
      expect(missed(pass, scenario)).toEqual([])
      expect(missed(fail, scenario)).toContain(failsOn)
    })
  }

  it('requires no single point of failure only where the scenario says so', () => {
    const single = singleServer().graph
    expect(goalsFor(single, simulate(single, HIGH_AVAILABILITY), HIGH_AVAILABILITY).map((g) => g.id)).toContain('no-spof')
    expect(goalsFor(single, simulate(single, SCALE_OUT), SCALE_OUT).map((g) => g.id)).not.toContain('no-spof')
  })

  it('an empty design passes nothing', () => {
    const empty = make([], []).graph
    const goals = goalsFor(empty, simulate(empty, HIGH_AVAILABILITY), HIGH_AVAILABILITY)
    expect(allMet(goals)).toBe(false)
    expect(goals.find((g) => g.id === 'no-spof')?.met).toBe(false)
  })
})

describe('suggestions on the new scenarios', () => {
  it('suggests a fix that really passes the cache scenario', () => {
    const { graph } = { graph: CASES[4].fail }
    const result = simulate(graph, CACHE)
    expect(result.suggestion?.newUptime).toBe(100)
  })

  it('can suggest DynamoDB when the database is the problem', () => {
    const result = simulate(CASES[5].fail, SERVERLESS)
    expect(result.suggestion?.text).toContain('DynamoDB')
    expect(result.suggestion?.newUptime).toBe(100)
  })
})

describe('saved progress', () => {
  const known = SCENARIOS.map((s) => s.id)

  it('keeps the first date a scenario was passed', () => {
    const once = withPassed({}, 'hello', '2026-07-01')
    expect(once).toEqual({ hello: '2026-07-01' })
    expect(withPassed(once, 'hello', '2026-07-09')).toBe(once)
  })

  it('reads saved progress and drops unknown ids and bad dates', () => {
    expect(parseProgress('{"hello":"2026-07-01","gone":"2026-07-01","cdn":"later"}', known)).toEqual({ hello: '2026-07-01' })
    expect(parseProgress('broken', known)).toEqual({})
    expect(parseProgress(null, known)).toEqual({})
  })
})
