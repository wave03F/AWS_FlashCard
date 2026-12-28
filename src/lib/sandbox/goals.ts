import { spofNodes } from './score'
import type { SimResult } from './simulate'
import type { Graph, Scenario } from './types'

export type GoalId = 'survive' | 'budget' | 'no-spof'

export interface Goal {
  id: GoalId
  label: string
  met: boolean
}

/** The goals of a scenario. Passing needs every one; there is still no single "right" design. */
export function goalsFor(graph: Graph, result: Pick<SimResult, 'uptime' | 'bottleneckId' | 'monthlyCost'>, scenario: Scenario): Goal[] {
  const goals: Goal[] = [
    { id: 'survive', label: 'รับ traffic ได้ถึง peak โดยไม่มี node ล่ม (uptime 100%)', met: result.bottleneckId === null && result.uptime === 100 },
    { id: 'budget', label: `ค่าใช้จ่ายไม่เกินงบ $${scenario.budget}/เดือน`, met: result.monthlyCost <= scenario.budget },
  ]
  if (scenario.requireNoSpof === true) {
    goals.push({ id: 'no-spof', label: 'ไม่มี single point of failure', met: graph.nodes.length > 0 && spofNodes(graph).length === 0 })
  }
  return goals
}

export const allMet = (goals: readonly Goal[]): boolean => goals.every((goal) => goal.met)

// --- Saved progress: which scenarios the learner has passed (this browser only) ---

export const PROGRESS_KEY = 'cloud-junior-sandbox-progress'

/** Scenario id -> ISO date it was first passed. Unknown ids and bad values are dropped. */
export type Progress = Record<string, string>

export function parseProgress(raw: string | null, known: readonly string[]): Progress {
  if (raw === null) return {}
  try {
    const value = JSON.parse(raw) as Record<string, unknown> | null
    const out: Progress = {}
    for (const [id, date] of Object.entries(value ?? {})) {
      if (known.includes(id) && typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) out[id] = date
    }
    return out
  } catch {
    return {}
  }
}

/** Marks a scenario as passed; the first date is kept. */
export function withPassed(progress: Progress, id: string, date: string): Progress {
  return progress[id] === undefined ? { ...progress, [id]: date } : progress
}
