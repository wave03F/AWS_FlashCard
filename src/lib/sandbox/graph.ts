import type { Lang } from './lang'
import { pick } from './lang'
import { SPEC, canAutoScale } from './spec'
import type { ServiceType, Tier } from './spec'
import type { AsgConfig, Graph, SandboxEdge, SandboxNode } from './types'

/** Width of a node card on the canvas, px. The packet layer and the layout both rely on it. */
export const NODE_W = 172

export const DEFAULT_ASG: AsgConfig = { min: 2, max: 6 }
const ASG_LIMIT = 20

export function emptyGraph(): Graph {
  return { nodes: [], edges: [], seq: 1 }
}

// --- Layout ---

const COLUMN: Record<Tier, number> = { edge: 0, guard: 1, api: 2, lb: 3, compute: 4, integration: 5, cache: 6, data: 7, storage: 8, vault: 9 }
const COL_W = 236
const ROW_H = 150

/** A free spot for a new node: one column per tier, stacked downwards. */
export function autoPosition(graph: Graph, type: ServiceType): { x: number; y: number } {
  const tier = SPEC[type].tier
  const inColumn = graph.nodes.filter((n) => SPEC[n.type].tier === tier).length
  return { x: 24 + COLUMN[tier] * COL_W, y: 24 + inColumn * ROW_H }
}

// --- Editing (every function returns a new graph) ---

export function addNode(graph: Graph, type: ServiceType, at?: { x: number; y: number }): { graph: Graph; id: string } {
  const id = `n${graph.seq}`
  const { x, y } = at ?? autoPosition(graph, type)
  const node: SandboxNode = { id, type, x: Math.round(x), y: Math.round(y) }
  return { graph: { ...graph, nodes: [...graph.nodes, node], seq: graph.seq + 1 }, id }
}

export function removeNode(graph: Graph, id: string): Graph {
  return {
    ...graph,
    nodes: graph.nodes.filter((n) => n.id !== id),
    edges: graph.edges.filter((e) => e.from !== id && e.to !== id),
  }
}

export function moveNode(graph: Graph, id: string, x: number, y: number): Graph {
  return { ...graph, nodes: graph.nodes.map((n) => (n.id === id ? { ...n, x: Math.round(x), y: Math.round(y) } : n)) }
}

/** Turns auto scaling on (with `asg`) or off (`null`). Only compute services can scale. */
export function setAsg(graph: Graph, id: string, asg: AsgConfig | null): Graph {
  return {
    ...graph,
    nodes: graph.nodes.map((n) => {
      if (n.id !== id || !canAutoScale(n.type)) return n
      if (asg === null) {
        const { asg: _removed, ...rest } = n
        void _removed
        return rest
      }
      const min = Math.min(Math.max(Math.round(asg.min) || 1, 1), ASG_LIMIT)
      const max = Math.min(Math.max(Math.round(asg.max) || min, min), ASG_LIMIT)
      return { ...n, asg: { min, max } }
    }),
  }
}

export function reaches(graph: Graph, from: string, to: string): boolean {
  const seen = new Set<string>([from])
  const queue = [from]
  while (queue.length > 0) {
    const current = queue.shift() as string
    if (current === to) return true
    for (const edge of graph.edges) {
      if (edge.from === current && !seen.has(edge.to)) {
        seen.add(edge.to)
        queue.push(edge.to)
      }
    }
  }
  return false
}

export type ConnectResult = { graph: Graph; error?: undefined } | { graph: Graph; error: string }

/** Adds a connection. Rejects self-links, duplicates, unknown nodes and loops (traffic only flows forwards). */
export function connect(graph: Graph, from: string, to: string, lang: Lang = 'th'): ConnectResult {
  if (from === to) return { graph, error: pick(lang, 'A node cannot be connected to itself', 'เชื่อม node เข้ากับตัวเองไม่ได้') }
  if (!graph.nodes.some((n) => n.id === from) || !graph.nodes.some((n) => n.id === to)) {
    return { graph, error: pick(lang, 'Selected node not found', 'ไม่พบ node ที่เลือก') }
  }
  if (graph.edges.some((e) => e.from === from && e.to === to)) return { graph, error: pick(lang, 'This connection already exists', 'เส้นเชื่อมนี้มีอยู่แล้ว') }
  if (reaches(graph, to, from)) {
    return { graph, error: pick(lang, 'This would make a loop: traffic can only flow forwards', 'เชื่อมแล้วจะเป็นวงวน traffic ต้องไหลไปข้างหน้าเท่านั้น') }
  }
  const edge: SandboxEdge = { id: `e${graph.seq}`, from, to }
  return { graph: { ...graph, edges: [...graph.edges, edge], seq: graph.seq + 1 } }
}

export function disconnect(graph: Graph, edgeId: string): Graph {
  return { ...graph, edges: graph.edges.filter((e) => e.id !== edgeId) }
}

// --- Reading ---

export const nodeById = (graph: Graph, id: string): SandboxNode | undefined => graph.nodes.find((n) => n.id === id)
export const outEdges = (graph: Graph, id: string): SandboxEdge[] => graph.edges.filter((e) => e.from === id)
export const inEdges = (graph: Graph, id: string): SandboxEdge[] => graph.edges.filter((e) => e.to === id)

/**
 * Where user traffic enters: nodes nobody points at that point at something.
 * With no connections at all, every node is an entry (a lone server still gets traffic).
 */
export function entryIds(graph: Graph): string[] {
  const hasIn = new Set(graph.edges.map((e) => e.to))
  const hasOut = new Set(graph.edges.map((e) => e.from))
  const roots = graph.nodes.filter((n) => !hasIn.has(n.id))
  const connected = roots.filter((n) => hasOut.has(n.id))
  return (connected.length > 0 ? connected : roots).map((n) => n.id)
}

/** Node ids in an order where every node comes after the nodes pointing at it. */
export function topoOrder(graph: Graph): string[] {
  const indegree = new Map(graph.nodes.map((n) => [n.id, 0]))
  for (const edge of graph.edges) indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1)
  const queue = graph.nodes.filter((n) => indegree.get(n.id) === 0).map((n) => n.id)
  const order: string[] = []
  while (queue.length > 0) {
    const id = queue.shift() as string
    order.push(id)
    for (const edge of graph.edges) {
      if (edge.from !== id) continue
      const left = (indegree.get(edge.to) ?? 0) - 1
      indegree.set(edge.to, left)
      if (left === 0) queue.push(edge.to)
    }
  }
  return order
}

/** Every node that can reach `id` by following connections. */
export function ancestors(graph: Graph, id: string): Set<string> {
  const found = new Set<string>()
  const queue = [id]
  while (queue.length > 0) {
    const current = queue.shift() as string
    for (const edge of graph.edges) {
      if (edge.to === current && !found.has(edge.from)) {
        found.add(edge.from)
        queue.push(edge.from)
      }
    }
  }
  return found
}

/** "t3.small #2": the label, numbered when the graph has several of the same service. */
export function nodeName(graph: Graph, id: string): string {
  const node = nodeById(graph, id)
  if (node === undefined) return id
  const same = graph.nodes.filter((n) => n.type === node.type)
  const label = SPEC[node.type].label
  return same.length > 1 ? `${label} #${same.findIndex((n) => n.id === id) + 1}` : label
}

/** Monthly cost in USD: price times the minimum size of an auto scaling group. */
export function monthlyCost(graph: Graph): number {
  const total = graph.nodes.reduce((sum, n) => sum + SPEC[n.type].cost * (n.asg === undefined ? 1 : n.asg.min), 0)
  return Math.round(total * 100) / 100
}

/** A string that is equal for graphs with the same services, settings and links, whatever the ids. */
export function graphSignature(graph: Graph): string {
  const label = (id: string) => {
    const n = nodeById(graph, id)
    return n === undefined ? id : `${n.type}${n.asg === undefined ? '' : `(${n.asg.min}-${n.asg.max})`}`
  }
  const nodes = graph.nodes.map((n) => label(n.id)).sort()
  const edges = graph.edges.map((e) => `${label(e.from)}>${label(e.to)}`).sort()
  return `${nodes.join(',')}|${edges.join(',')}`
}
