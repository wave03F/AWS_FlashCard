import { addNode, ancestors, connect, disconnect, graphSignature, inEdges, nodeById, outEdges, setAsg } from './graph'
import type { Lang } from './lang'
import { pick } from './lang'
import type { Evaluation, Suggestion } from './simulate'
import { SPEC, isEc2, isLoadBalancer } from './spec'
import type { AttackKind, ServiceType } from './spec'
import type { Graph } from './types'

// Finds the cheapest set of changes that makes the learner's design survive the peak, by trying
// the changes on copies of the graph and running the real engine on each. Nothing here is a
// canned answer: change the graph or the spec and the suggestion changes with it.

type Evaluator = (graph: Graph) => Evaluation

const ASG_STEPS = [6, 10, 20]
const SIZE_UP: Partial<Record<ServiceType, ServiceType>> = { ec2_micro: 'ec2_small', ec2_small: 'ec2_large' }

const healthy = (e: Pick<Evaluation, 'bottleneckId' | 'uptime'>) => e.bottleneckId === null && e.uptime === 100

/** Survives the peak and leaves every node some room (none is "hot" at the peak). */
function comfortable(e: Evaluation): boolean {
  const peak = e.timeline[e.timeline.length - 1]
  return healthy(e) && (peak?.nodes.every((n) => n.state !== 'hot') ?? true)
}

const isLoadBalancerType = (type: ServiceType | undefined): boolean => type !== undefined && isLoadBalancer(type)

function hasLoadBalancerAhead(graph: Graph, id: string): boolean {
  return [...ancestors(graph, id)].some((a) => isLoadBalancerType(nodeById(graph, a)?.type))
}

/** Puts a new ALB in front of `id` and turns on auto scaling (2 to 6) for it. */
function withLoadBalancerAndAsg(graph: Graph, id: string): Graph {
  const added = addNode(graph, 'alb')
  let next = added.graph
  for (const edge of inEdges(graph, id)) {
    next = disconnect(next, edge.id)
    next = connect(next, edge.from, added.id).graph
  }
  next = connect(next, added.id, id).graph
  return setAsg(next, id, { min: 2, max: ASG_STEPS[0] })
}

/** Puts a service (the CDN, or a security filter) right behind Route 53, or in front of every entry when there is no Route 53. */
function withCdn(graph: Graph, type: ServiceType = 'cloudfront'): Graph {
  const added = addNode(graph, type)
  let next = added.graph
  const dns = graph.nodes.find((n) => n.type === 'route53' && inEdges(graph, n.id).length === 0)
  if (dns !== undefined) {
    for (const edge of outEdges(graph, dns.id)) {
      next = disconnect(next, edge.id)
      next = connect(next, added.id, edge.to).graph
    }
    return connect(next, dns.id, added.id).graph
  }
  const entries = graph.nodes.filter((n) => inEdges(graph, n.id).length === 0)
  for (const entry of entries) next = connect(next, added.id, entry.id).graph
  return next
}

/** Puts one cache between every compute node and the databases it talks to. */
function withCache(graph: Graph): Graph {
  const added = addNode(graph, 'elasticache')
  let next = added.graph
  for (const edge of graph.edges) {
    const from = nodeById(graph, edge.from)
    const to = nodeById(graph, edge.to)
    if (from === undefined || to === undefined || SPEC[from.type].tier !== 'compute' || SPEC[to.type].tier !== 'data') continue
    next = disconnect(next, edge.id)
    next = connect(next, edge.from, added.id).graph
    next = connect(next, added.id, edge.to).graph
  }
  return next
}

/** Every single change worth trying on `graph`. */
function candidateFixes(graph: Graph, attack?: AttackKind): Graph[] {
  const fixes: Graph[] = []
  for (const node of graph.nodes) {
    if (!isEc2(node.type)) continue
    if (node.asg === undefined) {
      fixes.push(hasLoadBalancerAhead(graph, node.id) ? setAsg(graph, node.id, { min: 2, max: ASG_STEPS[0] }) : withLoadBalancerAndAsg(graph, node.id))
    } else {
      const bigger = ASG_STEPS.find((max) => max > (node.asg as { max: number }).max)
      if (bigger !== undefined) fixes.push(setAsg(graph, node.id, { min: node.asg.min, max: bigger }))
    }
    const larger = SIZE_UP[node.type]
    if (larger !== undefined) fixes.push({ ...graph, nodes: graph.nodes.map((n) => (n.id === node.id ? { ...n, type: larger } : n)) })
  }
  // A relational database that cannot keep up can be swapped for DynamoDB.
  for (const node of graph.nodes) {
    if (node.type !== 'rds_single' && node.type !== 'rds_multi') continue
    fixes.push({ ...graph, nodes: graph.nodes.map((n) => (n.id === node.id ? { ...n, type: 'dynamodb' as const } : n)) })
  }
  if (!graph.nodes.some((n) => n.type === 'cloudfront') && graph.nodes.length > 0) fixes.push(withCdn(graph))
  // Under attack, the security services that know the kind of attack are worth trying.
  if (attack !== undefined && graph.nodes.length > 0) {
    const guards: ServiceType[] = attack === 'volumetric' ? ['shield', 'waf'] : ['waf', 'cognito']
    for (const guard of guards) {
      if (!graph.nodes.some((n) => n.type === guard)) fixes.push(withCdn(graph, guard))
    }
  }
  const hasCompute = graph.nodes.some((n) => SPEC[n.type].tier === 'compute')
  const hasData = graph.nodes.some((n) => SPEC[n.type].tier === 'data')
  if (hasCompute && hasData && !graph.nodes.some((n) => n.type === 'elasticache')) fixes.push(withCache(graph))
  return fixes
}

const money = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1))

/** Describes what changed between the learner's graph and the fixed one, in Thai. */
function describeChange(before: Graph, after: Graph, lang: Lang): string {
  const known = new Set(before.nodes.map((n) => n.id))
  const added = after.nodes.filter((n) => !known.has(n.id))
  const adds: string[] = []
  if (added.some((n) => n.type === 'alb')) adds.push('ALB')
  const scaled = after.nodes.find((n) => {
    const old = nodeById(before, n.id)
    return n.asg !== undefined && (old === undefined ? false : old.asg?.min !== n.asg.min || old.asg?.max !== n.asg.max)
  })
  if (scaled?.asg !== undefined) adds.push(`ASG(${scaled.asg.min}–${scaled.asg.max})`)
  if (added.some((n) => n.type === 'cloudfront')) adds.push('CloudFront')
  if (added.some((n) => n.type === 'elasticache')) adds.push('ElastiCache')
  for (const guard of ['shield', 'waf', 'cognito'] as const) {
    if (added.some((n) => n.type === guard)) adds.push(SPEC[guard].label)
  }
  const swaps = before.nodes.flatMap((n) => {
    const now = nodeById(after, n.id)
    return now !== undefined && now.type !== n.type
      ? [pick(lang, `change ${SPEC[n.type].label} to ${SPEC[now.type].label}`, `เปลี่ยน ${SPEC[n.type].label} เป็น ${SPEC[now.type].label}`)]
      : []
  })
  const parts = [adds.length > 0 ? pick(lang, `add ${adds.join(' + ')}`, `ใส่ ${adds.join(' + ')}`) : '', swaps.join(pick(lang, ' and ', ' และ '))].filter(
    (p) => p !== '',
  )
  return pick(lang, `If you ${parts.join(' and ')}`, `ถ้า${parts.join(' และ')}`)
}

interface Candidate {
  graph: Graph
  uptime: number
  cost: number
}

/**
 * Tries up to three changes in a row, fewest changes first, and returns the cheapest design that
 * survives the peak. When nothing survives it returns the best improvement, or null.
 */
export function findSuggestion(graph: Graph, base: Evaluation, evaluate: Evaluator, attack?: AttackKind): Suggestion | null {
  const seen = new Set([graphSignature(graph)])
  let frontier: Graph[] = [graph]
  const survivors: Candidate[] = []
  const roomy: Candidate[] = []
  let best: Candidate | null = null

  for (let depth = 0; depth < 3 && frontier.length > 0; depth += 1) {
    const next: Graph[] = []
    for (const current of frontier) {
      for (const fixed of candidateFixes(current, attack)) {
        const signature = graphSignature(fixed)
        if (seen.has(signature)) continue
        seen.add(signature)
        const result = evaluate(fixed)
        const candidate: Candidate = { graph: fixed, uptime: result.uptime, cost: result.monthlyCost }
        if (healthy(result)) {
          survivors.push(candidate)
          if (comfortable(result)) roomy.push(candidate)
          // A design that only just survives can still be improved on, so keep looking one level deeper.
          if (!comfortable(result)) next.push(fixed)
        } else {
          next.push(fixed)
          if (candidate.uptime > base.uptime && (best === null || candidate.uptime > best.uptime || (candidate.uptime === best.uptime && candidate.cost < best.cost))) {
            best = candidate
          }
        }
      }
    }
    // Fewest changes first: stop at the first depth with a design that survives with room to spare.
    if (roomy.length > 0) break
    frontier = next
  }

  const cheapest = (list: Candidate[]) => [...list].sort((a, b) => a.cost - b.cost)[0]
  const chosen = roomy.length > 0 ? cheapest(roomy) : survivors.length > 0 ? cheapest(survivors) : best
  if (chosen === null) return null
  const deltaCost = Math.round((chosen.cost - base.monthlyCost) * 100) / 100
  const sign = deltaCost < 0 ? '−' : '+'
  const amount = `${sign}$${money(Math.abs(deltaCost))}`
  return {
    text: `${describeChange(graph, chosen.graph, 'th')} → uptime ${chosen.uptime}% · ${amount}/เดือน`,
    textEn: `${describeChange(graph, chosen.graph, 'en')} → uptime ${chosen.uptime}% · ${amount}/month`,
    deltaCost,
    newUptime: chosen.uptime,
  }
}
