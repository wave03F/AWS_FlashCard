import { describe, expect, it } from 'vitest'
import { goalsFor } from '../lib/sandbox/goals'
import { removeNode } from '../lib/sandbox/graph'
import { SCENARIOS, scenarioById } from '../lib/sandbox/scenarios'
import { simulate } from '../lib/sandbox/simulate'
import type { Graph, Scenario } from '../lib/sandbox/types'
import { make } from './helpers'

const ASG = (max: number) => ({ min: 2, max })

const CASES: Record<string, { pass: Graph; fail: Graph }> = {
  'sec-ddos': {
    pass: make(
      [['dns', 'route53'], ['sh', 'shield'], ['cdn', 'cloudfront'], ['alb', 'alb'], ['web', 'ec2_small', ASG(8)], ['db', 'rds_single']],
      [['dns', 'sh'], ['sh', 'cdn'], ['cdn', 'alb'], ['alb', 'web'], ['web', 'db']],
    ).graph,
    // No filter: the flood reaches the load balancer, which has a limit of its own.
    fail: make(
      [['dns', 'route53'], ['alb', 'alb'], ['web', 'ec2_small', ASG(6)], ['db', 'rds_single']],
      [['dns', 'alb'], ['alb', 'web'], ['web', 'db']],
    ).graph,
  },
  'sec-waf': {
    pass: make(
      [['dns', 'route53'], ['waf', 'waf'], ['alb', 'alb'], ['web', 'ec2_small', ASG(20)], ['db', 'rds_multi']],
      [['dns', 'waf'], ['waf', 'alb'], ['alb', 'web'], ['web', 'db']],
    ).graph,
    // Shield is built for floods, so it hardly stops requests that look like real ones.
    fail: make(
      [['dns', 'route53'], ['sh', 'shield'], ['alb', 'alb'], ['web', 'ec2_small', ASG(20)], ['db', 'rds_multi']],
      [['dns', 'sh'], ['sh', 'alb'], ['alb', 'web'], ['web', 'db']],
    ).graph,
  },
  'sec-auth': {
    pass: make(
      [['dns', 'route53'], ['auth', 'cognito'], ['api', 'api_gateway'], ['fn', 'lambda'], ['db', 'dynamodb']],
      [['dns', 'auth'], ['auth', 'api'], ['api', 'fn'], ['fn', 'db']],
    ).graph,
    fail: make(
      [['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['db', 'dynamodb']],
      [['dns', 'api'], ['api', 'fn'], ['fn', 'db']],
    ).graph,
  },
  'sec-encrypt': {
    pass: make(
      [['dns', 'route53'], ['alb', 'alb'], ['web', 'ec2_small', ASG(6)], ['db', 'rds_multi'], ['s3', 's3'], ['kms', 'kms']],
      [['dns', 'alb'], ['alb', 'web'], ['web', 'db'], ['web', 's3'], ['web', 'kms']],
    ).graph,
    fail: make(
      [['dns', 'route53'], ['web', 'ec2_small'], ['db', 'rds_multi'], ['s3', 's3'], ['kms', 'kms']],
      [['dns', 'web'], ['web', 'db'], ['web', 's3'], ['web', 'kms']],
    ).graph,
  },
  'sec-secrets': {
    pass: make(
      [['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['sec', 'secrets_manager'], ['db', 'aurora']],
      [['dns', 'api'], ['api', 'fn'], ['fn', 'sec'], ['fn', 'db']],
    ).graph,
    fail: make(
      [['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['db', 'rds_single']],
      [['dns', 'api'], ['api', 'fn'], ['fn', 'db']],
    ).graph,
  },
  'sec-layered': {
    pass: make(
      [
        ['dns', 'route53'], ['sh', 'shield'], ['waf', 'waf'], ['cdn', 'cloudfront'], ['alb', 'alb'],
        ['web', 'ec2_small', ASG(6)], ['db', 'rds_multi'], ['kms', 'kms'],
      ],
      [['dns', 'sh'], ['sh', 'waf'], ['waf', 'cdn'], ['cdn', 'alb'], ['alb', 'web'], ['web', 'db'], ['web', 'kms']],
    ).graph,
    fail: make(
      [['dns', 'route53'], ['cdn', 'cloudfront'], ['alb', 'alb'], ['web', 'ec2_small', ASG(6)], ['db', 'rds_multi'], ['kms', 'kms']],
      [['dns', 'cdn'], ['cdn', 'alb'], ['alb', 'web'], ['web', 'db'], ['web', 'kms']],
    ).graph,
  },
}

const levels = SCENARIOS.filter((s) => s.track === 'security')

const missed = (graph: Graph, scenario: Scenario): string[] =>
  goalsFor(graph, simulate(graph, scenario), scenario)
    .filter((g) => !g.met)
    .map((g) => g.id)

describe('security levels', () => {
  it('has a case for every security level', () => {
    expect(Object.keys(CASES).sort()).toEqual(levels.map((s) => s.id).sort())
  })

  for (const scenario of levels) {
    const { pass, fail } = CASES[scenario.id]

    it(`${scenario.id}: the designed graph passes within budget`, () => {
      expect(missed(pass, scenario)).toEqual([])
      expect(simulate(pass, scenario).monthlyCost).toBeLessThanOrEqual(scenario.budget)
    })

    it(`${scenario.id}: the tempting design fails`, () => {
      expect(missed(fail, scenario)).not.toEqual([])
    })

    it(`${scenario.id}: leaving out a required service misses its goal`, () => {
      for (const type of scenario.requires ?? []) {
        let reduced = pass
        for (const node of pass.nodes.filter((n) => n.type === type)) reduced = removeNode(reduced, node.id)
        expect(missed(reduced, scenario), `${scenario.id} without ${type}`).toContain(`uses:${type}`)
      }
    })
  }
})

describe('attack traffic', () => {
  const flood: Scenario = { ...scenarioById('sec-ddos'), steps: [1000, 2000, 4000, 8000, 10000, 12000] }

  it('is stopped by the service that knows the attack, and reported as blocked', () => {
    const { graph, id } = make(
      [['dns', 'route53'], ['sh', 'shield'], ['web', 'ec2_large']],
      [['dns', 'sh'], ['sh', 'web']],
    )
    const last = simulate(graph, flood).timeline.at(-1)
    // 95% of 12,000 is attack; Shield stops 90% of it.
    expect(last?.nodes.find((n) => n.id === id('sh'))?.blocked).toBeCloseTo(12000 * 0.95 * 0.9)
    expect(last?.nodes.find((n) => n.id === id('web'))?.util).toBeCloseTo((12000 - 12000 * 0.95 * 0.9) / 2500)
  })

  it('is hardly stopped by a service built for the other kind of attack', () => {
    const { graph, id } = make(
      [['dns', 'route53'], ['sh', 'shield'], ['web', 'ec2_large']],
      [['dns', 'sh'], ['sh', 'web']],
    )
    const requests: Scenario = { ...flood, attack: { share: 0.95, kind: 'application' } }
    const last = simulate(graph, requests).timeline.at(-1)
    expect(last?.nodes.find((n) => n.id === id('sh'))?.blocked).toBeCloseTo(12000 * 0.95 * 0.1)
  })

  it('counts only real users in uptime: a dead server loses the good requests, not the attack ones', () => {
    const { graph } = make([['dns', 'route53'], ['web', 'ec2_small']], [['dns', 'web']])
    const result = simulate(graph, { ...flood, steps: [1000, 12000], attack: { share: 0.5, kind: 'application' } })
    expect(result.uptime).toBe(0)
    expect(result.usersLost).toBe(Math.round(12000 * 0.5 * 60 * 0.46))
  })

  it('does nothing in a scenario without an attack', () => {
    const { graph } = make([['dns', 'route53'], ['sh', 'shield'], ['web', 'ec2_large']], [['dns', 'sh'], ['sh', 'web']])
    const last = simulate(graph, { ...flood, attack: undefined }).timeline.at(-1)
    expect(last?.nodes.every((n) => n.blocked === undefined)).toBe(true)
  })

  it('the suggestion proposes a security service under attack', () => {
    const { graph } = make(
      [['dns', 'route53'], ['alb', 'alb'], ['web', 'ec2_small', ASG(20)], ['db', 'rds_multi']],
      [['dns', 'alb'], ['alb', 'web'], ['web', 'db']],
    )
    const text = simulate(graph, scenarioById('sec-waf')).suggestion?.text ?? ''
    expect(text).toContain('WAF')
  })
})
