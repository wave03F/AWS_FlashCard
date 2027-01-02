import { entryIds, monthlyCost, nodeById, nodeName, outEdges, topoOrder } from './graph'
import { specOf } from './spec'
import type { Lang } from './lang'
import { pick } from './lang'
import { findSuggestion } from './suggest'
import type { Graph, Scenario } from './types'

// Engine of the Architecture Sandbox. Pure functions only (no React, no DOM, no randomness),
// so the same graph and scenario always give the same result and everything is unit-testable.

export type NodeState = 'ok' | 'warm' | 'hot' | 'dead'

export function stateOf(util: number): NodeState {
  if (util > 1.0) return 'dead'
  if (util > 0.85) return 'hot'
  if (util > 0.6) return 'warm'
  return 'ok'
}

// Latency climbs steeply as a node fills up (queueing theory), it is never linear.
// A learner must see that a "85% busy" node is already slow, not just "15% to spare".
export function latencyOf(util: number, base = 40): number {
  return Math.round(base / Math.max(1 - Math.min(util, 0.99), 0.01))
}

export interface NodeSnapshot {
  id: string
  util: number
  state: NodeState
  latency: number
  /** True when traffic reached this node in this step. */
  reached: boolean
  /** Extra latency of the first request in this step (Lambda cold start), ms. */
  coldStartMs?: number
  /** Attack requests per second this node stopped (WAF, Shield, Cognito). */
  blocked?: number
}

export interface EdgeFlow {
  id: string
  /** Requests per second travelling along the connection (before the target's own limits). */
  rps: number
  /** True when the node at the end is dead, so these requests pile up and are lost. */
  blocked: boolean
}

export interface TimelineStep {
  rps: number
  nodes: NodeSnapshot[]
  edges: EdgeFlow[]
}

export interface Suggestion {
  /** The suggestion in Thai. */
  text: string
  /** The same suggestion in English. */
  textEn: string
  deltaCost: number
  newUptime: number
}

export interface SimResult {
  timeline: TimelineStep[]
  uptime: number
  bottleneckId: string | null
  monthlyCost: number
  usersLost: number
  revenueLost: number
  suggestion: Suggestion | null
  /** The highest rate in the timeline. */
  peakRps: number
  /** Node id -> the first request rate at which that node died. */
  deadAt: Record<string, number>
}

/** What the engine knows without the (expensive) suggestion search. */
export interface Evaluation {
  timeline: TimelineStep[]
  uptime: number
  bottleneckId: string | null
  monthlyCost: number
  peakRps: number
  deadAt: Record<string, number>
}

interface Flow {
  /** Load as the spec's formulas see it (an auto scaling group divides it by its max size). */
  load: number
  /** Real requests per second, so a lost share can be reported as a share of the users. */
  req: number
  /** The part of `req` that is attack traffic. */
  bad: number
}

interface StepOutcome {
  step: TimelineStep
  lost: number
  /** Requests lost at each node that died. */
  lostBy: Map<string, number>
}

function runStep(graph: Graph, rps: number, order: string[], entries: string[], attack: Scenario['attack']): StepOutcome {
  const incoming = new Map<string, Flow>()
  const addFlow = (id: string, load: number, req: number, bad: number) => {
    const was = incoming.get(id) ?? { load: 0, req: 0, bad: 0 }
    incoming.set(id, { load: was.load + load, req: was.req + req, bad: was.bad + bad })
  }
  const badTotal = rps * (attack?.share ?? 0)
  for (const id of entries) addFlow(id, rps / entries.length, rps / entries.length, badTotal / entries.length)

  const snapshots = new Map<string, NodeSnapshot>()
  const edgeRps = new Map<string, number>()
  const lostBy = new Map<string, number>()
  // Nobody to receive the traffic at all (empty graph): every real request is lost.
  // Only requests from real users count as lost; attack traffic that dies is not a lost customer.
  let lost = entries.length === 0 ? rps - badTotal : 0

  for (const id of order) {
    const node = nodeById(graph, id)
    if (node === undefined) continue
    const spec = specOf(node.type)
    const inc = incoming.get(id)
    if (inc === undefined || (inc.req === 0 && inc.load === 0)) {
      snapshots.set(id, { id, util: 0, state: 'ok', latency: latencyOf(0), reached: false })
      continue
    }
    // 3. Capacity grows with the largest size the auto scaling group may reach.
    const capacity = spec.cap * (node.asg === undefined ? 1 : node.asg.max)
    // 4. Utilisation.
    const util = inc.load / capacity
    const state = stateOf(util)
    snapshots.set(id, {
      id,
      util,
      state,
      latency: latencyOf(util),
      reached: true,
      ...(spec.coldStart === undefined ? {} : { coldStartMs: spec.coldStart }),
    })
    // 5. A node over its limit dies and stops the flow.
    if (state === 'dead') {
      lost += inc.req - inc.bad
      lostBy.set(id, inc.req)
      continue
    }
    let load = inc.load
    let req = inc.req
    let bad = inc.bad
    // 1. A security service stops part of the attack traffic of the kind it knows.
    const filter = attack === undefined ? undefined : spec.filters?.[attack.kind]
    if (filter !== undefined && bad > 0 && req > 0) {
      const removed = bad * filter
      load *= (req - removed) / req
      req -= removed
      bad -= removed
      snapshots.set(id, { ...(snapshots.get(id) as NodeSnapshot), blocked: removed })
    }
    // 2. A CDN or cache absorbs part of the traffic before the next node sees it.
    if (spec.offload !== undefined) {
      load *= 1 - spec.offload
      req *= 1 - spec.offload
      bad *= 1 - spec.offload
    }
    // 6. An auto scaling group spreads the load over its instances.
    if (node.asg !== undefined) load /= node.asg.max
    const outs = outEdges(graph, id)
    // A fan-out service (SNS) gives every connection the full load; req is still split so
    // the uptime figure does not count the same user twice.
    const loadEach = spec.fanout === true ? load : load / outs.length
    for (const edge of outs) {
      edgeRps.set(edge.id, spec.fanout === true ? req : req / outs.length)
      addFlow(edge.to, loadEach, req / outs.length, bad / outs.length)
    }
  }

  const dead = new Set([...snapshots.values()].filter((s) => s.state === 'dead').map((s) => s.id))
  return {
    step: {
      rps,
      nodes: graph.nodes.map((n) => snapshots.get(n.id) as NodeSnapshot),
      edges: graph.edges.map((e) => ({ id: e.id, rps: edgeRps.get(e.id) ?? 0, blocked: dead.has(e.to) && (edgeRps.get(e.id) ?? 0) > 0 })),
    },
    lost,
    lostBy,
  }
}

/** Runs the whole timeline. This is the engine without the suggestion search. */
export function evaluate(graph: Graph, scenario: Scenario): Evaluation {
  const order = topoOrder(graph)
  const entries = entryIds(graph)
  const outcomes = scenario.steps.map((rps) => runStep(graph, rps, order, entries, scenario.attack))
  const peakRps = scenario.steps[scenario.steps.length - 1] ?? 0
  // Uptime is measured on the requests of real users only.
  const peakGood = peakRps * (1 - (scenario.attack?.share ?? 0))
  const last = outcomes[outcomes.length - 1]

  const deadAt: Record<string, number> = {}
  for (const outcome of outcomes) {
    for (const snapshot of outcome.step.nodes) {
      if (snapshot.state === 'dead' && deadAt[snapshot.id] === undefined) deadAt[snapshot.id] = outcome.step.rps
    }
  }

  // The bottleneck is the dead node that loses the most requests at the peak.
  let bottleneckId: string | null = null
  let most = 0
  if (last !== undefined) {
    for (const [id, amount] of last.lostBy) {
      if (amount > most || bottleneckId === null) {
        bottleneckId = id
        most = amount
      }
    }
  }
  // 7. Uptime is the share of requests that were not stuck in front of a dead node.
  const lost = last?.lost ?? 0
  const uptime = peakGood <= 0 || lost <= 0 ? 100 : Math.min(Math.max(Math.round((1 - lost / peakGood) * 100), 0), 100)
  return {
    timeline: outcomes.map((o) => o.step),
    uptime,
    bottleneckId,
    monthlyCost: monthlyCost(graph),
    peakRps,
    deadAt,
  }
}

/** True when nothing died and no traffic was left without a home. */
export function isHealthy(evaluation: Pick<Evaluation, 'bottleneckId' | 'uptime'>): boolean {
  return evaluation.bottleneckId === null && evaluation.uptime === 100
}

/** Full result: the timeline, uptime, money and people lost, and a computed suggestion. */
export function simulate(graph: Graph, scenario: Scenario): SimResult {
  const base = evaluate(graph, scenario)
  const peakGood = base.peakRps * (1 - (scenario.attack?.share ?? 0))
  const usersLost = Math.round((1 - base.uptime / 100) * peakGood * 60 * scenario.conversion)
  const suggestion =
    isHealthy(base) || graph.nodes.length === 0 ? null : findSuggestion(graph, base, (g) => evaluate(g, scenario), scenario.attack?.kind)
  return {
    ...base,
    usersLost,
    revenueLost: usersLost * scenario.revenuePerOrder,
    suggestion,
  }
}

/** Short Thai sentences about what changed at `index`, for the live region and the log. */
export function describeStep(graph: Graph, result: Pick<SimResult, 'timeline'>, index: number, lang: Lang = 'th'): string[] {
  const step = result.timeline[index]
  if (step === undefined) return []
  const before = index > 0 ? result.timeline[index - 1] : undefined
  const events: string[] = []
  for (const snapshot of step.nodes) {
    const was = before?.nodes.find((n) => n.id === snapshot.id)?.state ?? 'ok'
    if (snapshot.state === was) continue
    const name = nodeName(graph, snapshot.id)
    const rate = step.rps.toLocaleString('en-US')
    const cpu = `${Math.round(snapshot.util * 100)}%`
    if (snapshot.state === 'dead') events.push(pick(lang, `${name} went down at ${rate} req/s (load ${cpu})`, `${name} ล่มที่ ${rate} req/s (โหลด ${cpu})`))
    else if (snapshot.state === 'hot') events.push(pick(lang, `${name} got hot at ${rate} req/s (${cpu})`, `${name} เริ่มร้อนที่ ${rate} req/s (${cpu})`))
    else if (snapshot.state === 'warm') events.push(pick(lang, `${name} warmed up at ${rate} req/s (${cpu})`, `${name} เริ่มอุ่นที่ ${rate} req/s (${cpu})`))
  }
  return events
}
