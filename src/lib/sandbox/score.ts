import { entryIds, reaches, removeNode } from './graph'
import type { SimResult } from './simulate'
import { SPEC, isDestination } from './spec'
import type { Graph, Scenario } from './types'

/** Penalty per single point of failure, in points of resilience. */
const SPOF_PENALTY = 10

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Can some entry reach some target (a database, or any end node when there is no database)? */
function servesTraffic(graph: Graph, entries: string[], targets: string[]): boolean {
  return entries.some((entry) => targets.some((target) => reaches(graph, entry, target)))
}

/**
 * Nodes that take the service down on their own: a server with no auto scaling, or a
 * single-AZ database, that every request depends on. Managed services (DNS, CDN, ALB, cache,
 * DynamoDB, Multi-AZ RDS, Lambda) are treated as already redundant.
 */
export function spofNodes(graph: Graph): string[] {
  const hasData = graph.nodes.some((n) => isDestination(n.type))
  const leaves = graph.nodes.filter((n) => !graph.edges.some((e) => e.from === n.id)).map((n) => n.id)
  const targetsOf = (g: Graph) =>
    hasData ? g.nodes.filter((n) => isDestination(n.type)).map((n) => n.id) : leaves.filter((id) => g.nodes.some((n) => n.id === id))
  const entries = entryIds(graph)
  if (!servesTraffic(graph, entries, targetsOf(graph))) return []

  const found: string[] = []
  for (const node of graph.nodes) {
    const fragile =
      (SPEC[node.type].tier === 'compute' && node.type !== 'lambda' && node.asg === undefined) || node.type === 'rds_single'
    if (!fragile) continue
    const reduced = removeNode(graph, node.id)
    if (!servesTraffic(reduced, entries.filter((e) => e !== node.id), targetsOf(reduced))) found.push(node.id)
  }
  return found
}

export interface Score {
  /** Uptime, minus a penalty for each single point of failure. */
  resilience: number
  /** How well the monthly cost fits the budget. */
  cost: number
  /** Fewer parts and connections score higher. */
  simplicity: number
  spof: string[]
}

/**
 * Three scores that pull against each other. They are never added together: more redundancy
 * costs money and adds parts, and a cheap, tiny design is fragile.
 */
export function scoreOf(graph: Graph, result: Pick<SimResult, 'uptime' | 'monthlyCost'>, scenario: Pick<Scenario, 'budget'>): Score {
  const spof = spofNodes(graph)
  const spend = result.monthlyCost
  return {
    resilience: Math.round(clamp(result.uptime - spof.length * SPOF_PENALTY, 0, 100)),
    cost: Math.round(100 * clamp(spend <= 0 ? 1 : scenario.budget / spend, 0, 1)),
    simplicity: clamp(100 - graph.nodes.length * 6 - graph.edges.length * 3, 0, 100),
    spof,
  }
}
