import { useCallback, useSyncExternalStore } from 'react'
import type { CourseId } from '../courses/courses'

/**
 * Per-course question lists kept in localStorage:
 * - "wrong": questions answered wrong and not yet answered right since
 * - "bookmarks": questions the learner starred
 */
export type StudyListKind = 'wrong' | 'bookmarks'

type Store = Pick<Storage, 'getItem' | 'setItem'>

export function studyListKey(course: CourseId, kind: StudyListKind): string {
  return `cloud-junior-exam-${course}-${kind}`
}

/** Reads a list of question ids. Anything malformed counts as an empty list. */
export function readStudyList(storage: Store, course: CourseId, kind: StudyListKind): string[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(studyListKey(course, kind)) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && id.length <= 32))]
  } catch {
    return []
  }
}

export function writeStudyList(storage: Store, course: CourseId, kind: StudyListKind, ids: readonly string[]): void {
  try {
    storage.setItem(studyListKey(course, kind), JSON.stringify([...new Set(ids)]))
  } catch {
    // Storage full or blocked (private mode): the lists are a convenience, so ignore.
  }
}

/** Updates the wrong-answer list after one answer: wrong adds the id, right removes it. */
export function recordAnswer(storage: Store, course: CourseId, id: string, correct: boolean): void {
  const ids = readStudyList(storage, course, 'wrong')
  const next = correct ? ids.filter((value) => value !== id) : ids.includes(id) ? ids : [...ids, id]
  if (next.length !== ids.length) {
    writeStudyList(storage, course, 'wrong', next)
    notify()
  }
}

// --- React binding: one cached snapshot per key, refreshed on change. ---

const listeners = new Set<() => void>()
const cache = new Map<string, { raw: string | null; ids: string[] }>()

function notify(): void {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key?.startsWith('cloud-junior-exam-')) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function snapshot(course: CourseId, kind: StudyListKind): string[] {
  const key = studyListKey(course, kind)
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(key)
  } catch {
    raw = null
  }
  const cached = cache.get(key)
  if (cached !== undefined && cached.raw === raw) return cached.ids
  const ids = readStudyList({ getItem: () => raw, setItem: () => undefined }, course, kind)
  cache.set(key, { raw, ids })
  return ids
}

const EMPTY: string[] = []

/** Live list of ids plus helpers; components re-render when it changes. */
export function useStudyList(course: CourseId, kind: StudyListKind) {
  const ids = useSyncExternalStore(
    subscribe,
    () => snapshot(course, kind),
    () => EMPTY,
  )

  const toggle = useCallback(
    (id: string) => {
      const current = snapshot(course, kind)
      writeStudyList(
        window.localStorage,
        course,
        kind,
        current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
      )
      notify()
    },
    [course, kind],
  )

  const clear = useCallback(() => {
    writeStudyList(window.localStorage, course, kind, [])
    notify()
  }, [course, kind])

  return { ids, has: (id: string) => ids.includes(id), toggle, clear }
}

/** Records an answer in the wrong-answer list of the browser's localStorage. */
export function recordAnswerInBrowser(course: CourseId, id: string, correct: boolean): void {
  try {
    recordAnswer(window.localStorage, course, id, correct)
  } catch {
    // No storage available: nothing to record.
  }
}
