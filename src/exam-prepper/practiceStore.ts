import { useSyncExternalStore } from 'react'
import { todayISO } from '../utils/storage'

/**
 * Daily practice counter for Exam Prepper (all courses together): how many
 * questions were answered on each day. Drives the streak and the daily goal.
 */
export const PRACTICE_KEY = 'cloud-junior-practice'
export const DAILY_GOAL = 10
/** Days of history to keep; enough for any streak the header shows. */
const KEEP_DAYS = 400

type Store = Pick<Storage, 'getItem' | 'setItem'>
export type PracticeDays = Record<string, number>

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function readPractice(storage: Store): PracticeDays {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(PRACTICE_KEY) ?? '{}')
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const days: PracticeDays = {}
    for (const [date, count] of Object.entries(parsed)) {
      if (ISO_DATE.test(date) && typeof count === 'number' && Number.isFinite(count) && count > 0) {
        days[date] = Math.min(Math.floor(count), 100_000)
      }
    }
    return days
  } catch {
    return {}
  }
}

/** Adds one answered question to `today` and drops old days. */
export function addPractice(days: PracticeDays, today: string): PracticeDays {
  const next: PracticeDays = { ...days, [today]: (days[today] ?? 0) + 1 }
  const dates = Object.keys(next).sort()
  for (const date of dates.slice(0, Math.max(0, dates.length - KEEP_DAYS))) delete next[date]
  return next
}

function previousDay(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

export interface PracticeStats {
  today: number
  goal: number
  goalMet: boolean
  /** Consecutive days with practice, ending today (or yesterday if today has none yet). */
  streak: number
}

export function practiceStats(days: PracticeDays, today: string, goal = DAILY_GOAL): PracticeStats {
  let day = (days[today] ?? 0) > 0 ? today : previousDay(today)
  let streak = 0
  while ((days[day] ?? 0) > 0) {
    streak += 1
    day = previousDay(day)
  }
  const done = days[today] ?? 0
  return { today: done, goal, goalMet: done >= goal, streak }
}

// --- Browser binding ---

const listeners = new Set<() => void>()
let cached: { raw: string | null; days: PracticeDays } | null = null

function rawValue(): string | null {
  try {
    return window.localStorage.getItem(PRACTICE_KEY)
  } catch {
    return null
  }
}

function snapshot(): PracticeDays {
  const raw = rawValue()
  if (cached === null || cached.raw !== raw) cached = { raw, days: readPractice({ getItem: () => raw, setItem: () => undefined }) }
  return cached.days
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === PRACTICE_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const EMPTY: PracticeDays = {}

/** Counts one answered question for today. Returns true when this answer reached the daily goal. */
export function recordPracticeInBrowser(): boolean {
  const today = todayISO()
  const before = snapshot()
  const next = addPractice(before, today)
  try {
    window.localStorage.setItem(PRACTICE_KEY, JSON.stringify(next))
  } catch {
    return false
  }
  for (const listener of listeners) listener()
  return (before[today] ?? 0) < DAILY_GOAL && (next[today] ?? 0) >= DAILY_GOAL
}

export function usePracticeStats(): PracticeStats {
  const days = useSyncExternalStore(subscribe, snapshot, () => EMPTY)
  return practiceStats(days, todayISO())
}
