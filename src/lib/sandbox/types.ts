import type { AttackKind, ServiceType } from './spec'

export interface AsgConfig {
  min: number
  max: number
}

export interface SandboxNode {
  id: string
  type: ServiceType
  asg?: AsgConfig
  x: number
  y: number
}

export interface SandboxEdge {
  id: string
  from: string
  to: string
}

export interface Graph {
  nodes: SandboxNode[]
  edges: SandboxEdge[]
  /** Counter for the next node and edge id, so ids are stable and never reused. */
  seq: number
}

export interface Scenario {
  id: string
  title: string
  story: string
  /** Everyday traffic, requests per second. */
  normalRps: number
  /** The request rates the simulation walks through; the last one is the peak. */
  steps: number[]
  /** Monthly budget, USD. */
  budget: number
  /** Downtime the business can accept, as text. */
  acceptableDowntime: string
  /** Average order value, THB. */
  revenuePerOrder: number
  /** Share of lost visitors who would have bought (assumption). */
  conversion: number
  /** How long each step lasts on screen, ms. */
  stepMs: number
  /** Position in the learning path, 1 = first. */
  level: number
  /** Ideas this scenario teaches, shown as tags. */
  concepts: string[]
  /** What the learner should take away, one or two sentences. */
  lesson: string
  /** A nudge the learner can open if stuck. */
  hint: string
  /** Passing also needs a design with no single point of failure. */
  requireNoSpof?: boolean
  /** 'basics' teaches design ideas; 'tour' makes the learner use specific services. */
  track: 'basics' | 'tour' | 'reference' | 'security'
  /** Services the design must contain and send traffic to (tour levels). */
  requires?: ServiceType[]
  /** Part of the traffic is an attack. `share` of every step's requests is bad (0 to 0.99). */
  attack?: { share: number; kind: AttackKind }
}
