import { addNode, connect, emptyGraph, setAsg } from '../lib/sandbox/graph'
import type { ServiceType } from '../lib/sandbox/spec'
import type { AsgConfig, Graph } from '../lib/sandbox/types'

export interface Built {
  graph: Graph
  /** Node id for a short key used when building. */
  id: (key: string) => string
}

/** Builds a graph from short keys: `make([['dns','route53'], ['web','ec2_small']], [['dns','web']])`. */
export function make(nodes: [string, ServiceType, AsgConfig?][], edges: [string, string][]): Built {
  let graph = emptyGraph()
  const ids = new Map<string, string>()
  for (const [key, type, asg] of nodes) {
    const added = addNode(graph, type)
    graph = added.graph
    ids.set(key, added.id)
    if (asg !== undefined) graph = setAsg(graph, added.id, asg)
  }
  const id = (key: string): string => {
    const found = ids.get(key)
    if (found === undefined) throw new Error(`unknown key ${key}`)
    return found
  }
  for (const [from, to] of edges) {
    const result = connect(graph, id(from), id(to))
    if (result.error !== undefined) throw new Error(result.error)
    graph = result.graph
  }
  return { graph, id }
}

/** route53 → t3.small → RDS single: one server, no load balancer, no scaling. */
export const singleServer = () =>
  make(
    [
      ['dns', 'route53'],
      ['web', 'ec2_small'],
      ['db', 'rds_single'],
    ],
    [
      ['dns', 'web'],
      ['web', 'db'],
    ],
  )

/** route53 → ALB → t3.small with ASG 2–6 → RDS Multi-AZ. */
export const scaledStack = () =>
  make(
    [
      ['dns', 'route53'],
      ['lb', 'alb'],
      ['web', 'ec2_small', { min: 2, max: 6 }],
      ['db', 'rds_multi'],
    ],
    [
      ['dns', 'lb'],
      ['lb', 'web'],
      ['web', 'db'],
    ],
  )
