import { describe, expect, it } from 'vitest'
import { goalsFor } from '../lib/sandbox/goals'
import { removeNode } from '../lib/sandbox/graph'
import { SCENARIOS, scenarioById } from '../lib/sandbox/scenarios'
import { SERVICE_GUIDE } from '../lib/sandbox/serviceGuide'
import { simulate } from '../lib/sandbox/simulate'
import { SERVICE_BLURB, SERVICE_TYPES, SPEC, isDestination, isLoadBalancer } from '../lib/sandbox/spec'
import type { ServiceType } from '../lib/sandbox/spec'
import { validate } from '../lib/sandbox/validate'
import type { Graph, Scenario } from '../lib/sandbox/types'
import { make } from './helpers'

const ASG = { min: 2, max: 6 }

const PASSING: Record<string, Graph> = {
  'tour-edge': make(
    [
      ['dns', 'route53'],
      ['cdn', 'cloudfront'],
      ['alb', 'alb'],
      ['web', 'ec2_small', ASG],
      ['nlb', 'nlb'],
      ['chat', 'ec2_small', ASG],
    ],
    [
      ['dns', 'cdn'],
      ['cdn', 'alb'],
      ['alb', 'web'],
      ['dns', 'nlb'],
      ['nlb', 'chat'],
    ],
  ).graph,
  'tour-compute': make(
    [
      ['dns', 'route53'],
      ['alb', 'alb'],
      ['micro', 'ec2_micro'],
      ['small', 'ec2_small', ASG],
      ['large', 'ec2_large'],
      ['fn', 'lambda'],
    ],
    [
      ['dns', 'alb'],
      ['dns', 'fn'],
      ['alb', 'micro'],
      ['alb', 'small'],
      ['alb', 'large'],
    ],
  ).graph,
  'tour-database': make(
    [
      ['dns', 'route53'],
      ['alb', 'alb'],
      ['web', 'ec2_small', ASG],
      ['multi', 'rds_multi'],
      ['aur', 'aurora'],
      ['ddb', 'dynamodb'],
      ['single', 'rds_single'],
    ],
    [
      ['dns', 'alb'],
      ['alb', 'web'],
      ['web', 'multi'],
      ['web', 'aur'],
      ['web', 'ddb'],
      ['web', 'single'],
    ],
  ).graph,
  'tour-storage': make(
    [
      ['dns', 'route53'],
      ['alb', 'alb'],
      ['web', 'ec2_small', ASG],
      ['s3', 's3'],
      ['efs', 'efs'],
      ['cache', 'elasticache'],
      ['db', 'rds_multi'],
    ],
    [
      ['dns', 'alb'],
      ['alb', 'web'],
      ['web', 's3'],
      ['web', 'efs'],
      ['web', 'cache'],
      ['cache', 'db'],
    ],
  ).graph,
  'tour-integration': make(
    [
      ['dns', 'route53'],
      ['api', 'api_gateway'],
      ['fn', 'lambda'],
      ['topic', 'sns'],
      ['queue', 'sqs'],
      ['mail', 'lambda'],
      ['worker', 'lambda'],
      ['ddb', 'dynamodb'],
    ],
    [
      ['dns', 'api'],
      ['api', 'fn'],
      ['fn', 'topic'],
      ['topic', 'queue'],
      ['topic', 'mail'],
      ['queue', 'worker'],
      ['worker', 'ddb'],
    ],
  ).graph,
  'tour-all': make(
    [
      ['dns', 'route53'],
      ['cdn', 'cloudfront'],
      ['s3', 's3'],
      ['alb', 'alb'],
      ['web', 'ec2_small', ASG],
      ['big', 'ec2_large'],
      ['admin', 'ec2_micro'],
      ['cache', 'elasticache'],
      ['dbm', 'rds_multi'],
      ['efs', 'efs'],
      ['nlb', 'nlb'],
      ['web2', 'ec2_small', ASG],
      ['api', 'api_gateway'],
      ['fn1', 'lambda'],
      ['fn2', 'lambda'],
      ['fn3', 'lambda'],
      ['topic', 'sns'],
      ['queue', 'sqs'],
      ['ddb', 'dynamodb'],
      ['aur', 'aurora'],
      ['dbs', 'rds_single'],
    ],
    [
      ['dns', 'cdn'],
      ['dns', 'nlb'],
      ['dns', 'api'],
      ['cdn', 's3'],
      ['cdn', 'alb'],
      ['alb', 'web'],
      ['alb', 'big'],
      ['alb', 'admin'],
      ['web', 'cache'],
      ['web', 'efs'],
      ['cache', 'dbm'],
      ['admin', 'dbs'],
      ['big', 'aur'],
      ['nlb', 'web2'],
      ['api', 'fn1'],
      ['fn1', 'topic'],
      ['topic', 'queue'],
      ['topic', 'fn3'],
      ['queue', 'fn2'],
      ['fn2', 'ddb'],
    ],
  ).graph,
}

const tours = SCENARIOS.filter((s) => s.track === 'tour')

const missedGoals = (graph: Graph, scenario: Scenario): string[] =>
  goalsFor(graph, simulate(graph, scenario), scenario)
    .filter((g) => !g.met)
    .map((g) => g.id)

describe('service tour levels', () => {
  for (const scenario of tours) {
    it(`${scenario.id}: the designed graph passes every goal`, () => {
      expect(missedGoals(PASSING[scenario.id], scenario)).toEqual([])
      expect(simulate(PASSING[scenario.id], scenario).monthlyCost).toBeLessThanOrEqual(scenario.budget)
    })

    it(`${scenario.id}: leaving out any required service misses that goal`, () => {
      const graph = PASSING[scenario.id]
      for (const type of scenario.requires ?? []) {
        let reduced = graph
        for (const node of graph.nodes.filter((n) => n.type === type)) reduced = removeNode(reduced, node.id)
        expect(missedGoals(reduced, scenario), `${scenario.id} without ${type}`).toContain(`uses:${type}`)
      }
    })

    it(`${scenario.id}: a service that gets no traffic does not count`, () => {
      const graph = PASSING[scenario.id]
      const type = (scenario.requires ?? []).at(-1) as ServiceType
      // Replace every node of that type by one with no connections: it exists but nothing reaches it.
      let alone = graph
      for (const node of graph.nodes.filter((n) => n.type === type)) alone = removeNode(alone, node.id)
      alone = { ...alone, nodes: [...alone.nodes, { id: 'lonely', type, x: 0, y: 0 }] }
      const goals = goalsFor(alone, simulate(alone, scenario), scenario)
      expect(goals.find((g) => g.id === `uses:${type}`)?.met).toBe(false)
    })
  }

  it('the tours and the security levels together cover every service', () => {
    const covered = new Set(SCENARIOS.filter((s) => s.track === 'tour' || s.track === 'security').flatMap((s) => s.requires ?? []))
    for (const type of SERVICE_TYPES) expect(covered.has(type), type).toBe(true)
  })

  it('the last tour needs all 18 core services (the 5 security services have their own levels)', () => {
    const security = ['waf', 'shield', 'cognito', 'kms', 'secrets_manager']
    expect(SERVICE_TYPES.length).toBe(23)
    expect(new Set(scenarioById('tour-all').requires)).toEqual(new Set(SERVICE_TYPES.filter((t) => !security.includes(t))))
  })

  it('every service has a guide card and a palette blurb', () => {
    for (const type of SERVICE_TYPES) {
      expect(SERVICE_GUIDE[type].summary.length, type).toBeGreaterThan(10)
      expect(SERVICE_GUIDE[type].use.length, type).toBeGreaterThan(10)
      expect(SERVICE_GUIDE[type].trade.length, type).toBeGreaterThan(10)
      expect(SERVICE_BLURB[type].length, type).toBeGreaterThan(5)
    }
  })
})

describe('new service mechanics', () => {
  const peak: Scenario = { ...scenarioById('tour-integration'), steps: [1000, 2000, 3000, 4000, 5000, 6000] }

  it('SNS gives every target the full load, while uptime is not double counted', () => {
    const { graph, id } = make(
      [
        ['topic', 'sns'],
        ['a', 'lambda'],
        ['b', 'lambda'],
      ],
      [
        ['topic', 'a'],
        ['topic', 'b'],
      ],
    )
    const last = simulate(graph, peak).timeline.at(-1)
    const a = last?.nodes.find((n) => n.id === id('a'))
    const b = last?.nodes.find((n) => n.id === id('b'))
    expect(a?.util).toBeCloseTo(6000 / SPEC.lambda.cap)
    expect(b?.util).toBeCloseTo(6000 / SPEC.lambda.cap)
  })

  it('SNS reports a target that cannot take the full copy as dead', () => {
    const { graph, id } = make(
      [
        ['topic', 'sns'],
        ['a', 'lambda'],
        ['small', 'ec2_small'],
      ],
      [
        ['topic', 'a'],
        ['topic', 'small'],
      ],
    )
    expect(simulate(graph, peak).deadAt[id('small')]).toBeDefined()
  })

  it('SQS defers half of the load but loses nothing', () => {
    const { graph, id } = make(
      [
        ['q', 'sqs'],
        ['fn', 'lambda'],
      ],
      [['q', 'fn']],
    )
    const last = simulate(graph, peak).timeline.at(-1)
    expect(last?.nodes.find((n) => n.id === id('fn'))?.util).toBeCloseTo((6000 * 0.5) / SPEC.lambda.cap)
    expect(simulate(graph, peak).uptime).toBe(100)
  })

  it('storage counts as a destination, and NLB counts as a load balancer', () => {
    expect(isDestination('s3')).toBe(true)
    expect(isDestination('efs')).toBe(true)
    expect(isDestination('aurora')).toBe(true)
    expect(isDestination('lambda')).toBe(false)
    expect(isLoadBalancer('nlb')).toBe(true)
    expect(isLoadBalancer('alb')).toBe(true)
    expect(isLoadBalancer('cloudfront')).toBe(false)

    const withS3 = make(
      [
        ['dns', 'route53'],
        ['nlb', 'nlb'],
        ['web', 'ec2_small', ASG],
        ['s3', 's3'],
      ],
      [
        ['dns', 'nlb'],
        ['nlb', 'web'],
        ['web', 's3'],
      ],
    ).graph
    const codes = validate(withS3).map((w) => w.code)
    expect(codes).not.toContain('no-db-path')
    expect(codes).not.toContain('no-lb')
  })
})
