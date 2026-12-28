import { useSyncExternalStore } from 'react'
import { PROGRESS_KEY, parseProgress, withPassed } from './goals'
import type { Progress } from './goals'
import { SCENARIOS } from './scenarios'

const KNOWN = SCENARIOS.map((s) => s.id)
const listeners = new Set<() => void>()
let cached: { raw: string | null; value: Progress } | null = null

function raw(): string | null {
  try {
    return window.localStorage.getItem(PROGRESS_KEY)
  } catch {
    return null
  }
}

function snapshot(): Progress {
  const current = raw()
  if (cached === null || cached.raw !== current) cached = { raw: current, value: parseProgress(current, KNOWN) }
  return cached.value
}

const EMPTY: Progress = {}

/** Scenarios passed in this browser. */
export function useSandboxProgress(): Progress {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    snapshot,
    () => EMPTY,
  )
}

export function markPassed(id: string): void {
  const today = new Date()
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const next = withPassed(snapshot(), id, date)
  if (next === snapshot()) return
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
  } catch {
    // Storage blocked: progress just is not kept.
  }
  for (const listener of listeners) listener()
}
