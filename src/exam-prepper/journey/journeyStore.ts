import { useSyncExternalStore } from 'react'
import { todayISO } from '../../utils/storage'
import { practiceStats, readPractice } from '../practiceStore'
import { applyAnswer, applyExamResult, parseJourney } from './journeyLogic'
import type { AnswerInput, Clock, ExamResultInput, JourneyData, JourneyEvent } from './journeyLogic'

/** localStorage key of the Cloud Journey document (all courses together). */
export const JOURNEY_KEY = 'cloud-junior-journey'

const listeners = new Set<() => void>()
const eventListeners = new Set<(events: JourneyEvent[]) => void>()
let cached: { raw: string | null; data: JourneyData } | null = null

function rawValue(): string | null {
  try {
    return window.localStorage.getItem(JOURNEY_KEY)
  } catch {
    return null
  }
}

function snapshot(): JourneyData {
  const raw = rawValue()
  if (cached === null || cached.raw !== raw) cached = { raw, data: parseJourney(raw) }
  return cached.data
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === JOURNEY_KEY) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function clock(): Clock {
  const today = todayISO()
  let streak = 0
  try {
    streak = practiceStats(readPractice(window.localStorage), today).streak
  } catch {
    streak = 0
  }
  return { today, hour: new Date().getHours(), streak }
}

function save(data: JourneyData, events: JourneyEvent[]): void {
  try {
    window.localStorage.setItem(JOURNEY_KEY, JSON.stringify(data))
  } catch {
    // Storage full or blocked: rewards just are not kept.
  }
  for (const listener of listeners) listener()
  if (events.length > 0) for (const listener of eventListeners) listener(events)
}

/** Records one answer. Call after recordPracticeInBrowser so the streak includes today. */
export function recordJourneyAnswer(input: AnswerInput): JourneyEvent[] {
  const { data, events } = applyAnswer(snapshot(), input, clock())
  save(data, events)
  return events
}

/** Records a finished mock exam or boss challenge. */
export function recordJourneyExamResult(input: ExamResultInput): JourneyEvent[] {
  const { data, events } = applyExamResult(snapshot(), input, clock())
  save(data, events)
  return events
}

/** Reward events (XP, level up, badges, missions) for the toast layer. */
export function onJourneyEvents(listener: (events: JourneyEvent[]) => void): () => void {
  eventListeners.add(listener)
  return () => {
    eventListeners.delete(listener)
  }
}

const EMPTY = parseJourney(null)

export function useJourney(): JourneyData {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY)
}

/** Today's date, for reading today's missions. */
export function journeyToday(): string {
  return todayISO()
}
