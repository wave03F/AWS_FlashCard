import { describe, expect, it } from 'vitest'
import { goalsFor } from '../lib/sandbox/goals'
import { removeNode } from '../lib/sandbox/graph'
import { SCENARIOS, scenarioById } from '../lib/sandbox/scenarios'
import { simulate } from '../lib/sandbox/simulate'
import type { Graph, Scenario } from '../lib/sandbox/types'
import { make } from './helpers'

const A26 = { min: 2, max: 6 }

/** For each reference architecture: the design that passes, and a tempting design that fails. */
const CASES: Record<string, { pass: Graph; fail: Graph; failsOn: string }> = {
  'ref-static': {
    pass: make(
      [['dns', 'route53'], ['cdn', 'cloudfront'], ['s3', 's3']],
      [['dns', 'cdn'], ['cdn', 's3']],
    ).graph,
    fail: make([['dns', 'route53'], ['s3', 's3']], [['dns', 's3']]).graph,
    failsOn: 'survive',
  },
  'ref-three-tier': {
    pass: make(
      [['dns', 'route53'], ['alb', 'alb'], ['web', 'ec2_small', A26], ['db', 'rds_multi']],
      [['dns', 'alb'], ['alb', 'web'], ['web', 'db']],
    ).graph,
    fail: make([['dns', 'route53'], ['web', 'ec2_small'], ['db', 'rds_multi']], [['dns', 'web'], ['web', 'db']]).graph,
    failsOn: 'survive',
  },
  'ref-serverless-api': {
    pass: make(
      [['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['db', 'dynamodb']],
      [['dns', 'api'], ['api', 'fn'], ['fn', 'db']],
    ).graph,
    fail: make(
      [['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['db', 'rds_single']],
      [['dns', 'api'], ['api', 'fn'], ['fn', 'db']],
    ).graph,
    failsOn: 'survive',
  },
  'ref-queue-buffer': {
    pass: make(
      [['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['q', 'sqs'], ['worker', 'lambda'], ['db', 'rds_single']],
      [['dns', 'api'], ['api', 'fn'], ['fn', 'q'], ['q', 'worker'], ['worker', 'db']],
    ).graph,
    fail: make(
      [['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['db', 'rds_single']],
      [['dns', 'api'], ['api', 'fn'], ['fn', 'db']],
    ).graph,
    failsOn: 'survive',
  },
  'ref-fanout': {
    pass: make(
      [
        ['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['topic', 'sns'], ['q', 'sqs'],
        ['worker', 'lambda'], ['ddb', 'dynamodb'], ['mail', 'lambda'], ['s3', 's3'],
      ],
      [
        ['dns', 'api'], ['api', 'fn'], ['fn', 'topic'], ['topic', 'q'], ['topic', 'mail'], ['topic', 's3'],
        ['q', 'worker'], ['worker', 'ddb'],
      ],
    ).graph,
    // One small server gets a full copy of everything from SNS.
    fail: make(
      [['dns', 'route53'], ['api', 'api_gateway'], ['fn', 'lambda'], ['topic', 'sns'], ['web', 'ec2_small'], ['mail', 'lambda']],
      [['dns', 'api'], ['api', 'fn'], ['fn', 'topic'], ['topic', 'web'], ['topic', 'mail']],
    ).graph,
    failsOn: 'survive',
  },
  'ref-photo': {
    pass: make(
      [
        ['dns', 'route53'], ['cdn', 'cloudfront'], ['alb', 'alb'], ['web', 'ec2_small', A26], ['s3', 's3'],
        ['cache', 'elasticache'], ['db', 'rds_multi'],
      ],
      [['dns', 'cdn'], ['cdn', 'alb'], ['alb', 'web'], ['web', 's3'], ['web', 'cache'], ['cache', 'db']],
    ).graph,
    // Without the CDN every request reaches the web servers.
    fail: make(
      [['dns', 'route53'], ['alb', 'alb'], ['web', 'ec2_small', A26], ['s3', 's3'], ['cache', 'elasticache'], ['db', 'rds_multi']],
      [['dns', 'alb'], ['alb', 'web'], ['web', 's3'], ['web', 'cache'], ['cache', 'db']],
    ).graph,
    failsOn: 'survive',
  },
  'ref-shared-files': {
    pass: make(
      [['dns', 'route53'], ['alb', 'alb'], ['web', 'ec2_large', { min: 2, max: 4 }], ['efs', 'efs'], ['db', 'rds_multi']],
      [['dns', 'alb'], ['alb', 'web'], ['web', 'efs'], ['web', 'db']],
    ).graph,
    fail: make(
      [['dns', 'route53'], ['alb', 'alb'], ['web', 'ec2_large'], ['efs', 'efs'], ['db', 'rds_multi']],
      [['dns', 'alb'], ['alb', 'web'], ['web', 'efs'], ['web', 'db']],
    ).graph,
    failsOn: 'survive',
  },
  'ref-ingest': {
    pass: make(
      [
        ['dns', 'route53'], ['nlb', 'nlb'], ['web', 'ec2_large', { min: 2, max: 20 }], ['q', 'sqs'], ['fn', 'lambda'],
        ['ddb', 'dynamodb'], ['s3', 's3'],
      ],
      [['dns', 'nlb'], ['nlb', 'web'], ['web', 'q'], ['q', 'fn'], ['fn', 'ddb'], ['fn', 's3']],
    ).graph,
    fail: make(
      [['dns', 'route53'], ['nlb', 'nlb'], ['web', 'ec2_large'], ['q', 'sqs'], ['fn', 'lambda'], ['ddb', 'dynamodb'], ['s3', 's3']],
      [['dns', 'nlb'], ['nlb', 'web'], ['web', 'q'], ['q', 'fn'], ['fn', 'ddb'], ['fn', 's3']],
    ).graph,
    failsOn: 'survive',
  },
}

const references = SCENARIOS.filter((s) => s.track === 'reference')

const missed = (graph: Graph, scenario: Scenario): string[] =>
  goalsFor(graph, simulate(graph, scenario), scenario)
    .filter((g) => !g.met)
    .map((g) => g.id)

describe('reference architectures', () => {
  it('has a test case for every reference level', () => {
    expect(Object.keys(CASES).sort()).toEqual(references.map((s) => s.id).sort())
  })

  for (const scenario of references) {
    const { pass, fail, failsOn } = CASES[scenario.id]

    it(`${scenario.id}: the reference design passes within budget`, () => {
      expect(missed(pass, scenario)).toEqual([])
      expect(simulate(pass, scenario).monthlyCost).toBeLessThanOrEqual(scenario.budget)
    })

    it(`${scenario.id}: the tempting design fails on ${failsOn}`, () => {
      expect(missed(fail, scenario)).toContain(failsOn)
    })

    it(`${scenario.id}: leaving out a required service misses its goal`, () => {
      for (const type of scenario.requires ?? []) {
        let reduced = pass
        for (const node of pass.nodes.filter((n) => n.type === type)) reduced = removeNode(reduced, node.id)
        expect(missed(reduced, scenario), `${scenario.id} without ${type}`).toContain(`uses:${type}`)
      }
    })
  }

  it('each reference scenario is findable by id', () => {
    for (const s of references) expect(scenarioById(s.id)).toBe(s)
  })
})
