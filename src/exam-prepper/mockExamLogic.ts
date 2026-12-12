import type { CourseId, MockExamFormat } from '../courses/courses'
import type { RandomFn } from '../types'
import { shuffle } from '../utils/shuffle'
import { isAnswerCorrect } from './examSettings'
import type { ExamQuestion } from './types'

/**
 * Mock exam: the real exam format (e.g. 65 questions in 90 minutes), no feedback
 * until the end, free navigation, flags for review, and a timer that keeps running
 * on the wall clock. The session is saved so a refresh or a closed tab can resume.
 */
export interface MockSession {
  version: 1
  /** Question ids in exam order. */
  ids: string[]
  /** Picked option indexes per question position. */
  answers: number[][]
  flagged: number[]
  /** Crossed-out options per question position. */
  eliminated: number[][]
  startedAt: number
  /** Epoch ms when time runs out. */
  deadline: number
  extraTime: boolean
  /** Epoch ms when the exam was submitted (or timed out); undefined while in progress. */
  finishedAt?: number
  timedOut?: boolean
}

export function mockStorageKey(course: CourseId): string {
  return `cloud-junior-mock-${course}`
}

export function examMinutes(format: MockExamFormat, extraTime: boolean): number {
  return format.minutes + (extraTime ? format.extraMinutes : 0)
}

/** Deals a new mock exam: a random sample of the bank, capped at the bank size. */
export function createMockSession(
  bank: readonly ExamQuestion[],
  format: MockExamFormat,
  extraTime: boolean,
  now: number,
  rng: RandomFn = Math.random,
): MockSession {
  const ids = shuffle([...bank], rng)
    .slice(0, Math.min(format.questions, bank.length))
    .map((q) => q.id)
  return {
    version: 1,
    ids,
    answers: ids.map(() => []),
    flagged: [],
    eliminated: ids.map(() => []),
    startedAt: now,
    deadline: now + examMinutes(format, extraTime) * 60_000,
    extraTime,
  }
}

export function remainingMs(session: MockSession, now: number): number {
  return Math.max(0, session.deadline - now)
}

/** "1:05:09" or "4:07" for the timer. */
export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const pad = (value: number) => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`
}

/**
 * Estimated score on AWS's 100-1000 scale. The real exam scales scores and
 * includes unscored questions, so this is only an approximation of percent correct.
 */
export function scaledScore(correct: number, total: number): number {
  if (total <= 0) return 100
  return Math.round(100 + (900 * correct) / total)
}

export interface MockSummary {
  total: number
  answered: number
  unanswered: number[]
  flagged: number[]
}

export function summarize(session: MockSession): MockSummary {
  const unanswered = session.answers.flatMap((picked, index) => (picked.length === 0 ? [index] : []))
  return {
    total: session.ids.length,
    answered: session.ids.length - unanswered.length,
    unanswered,
    flagged: [...session.flagged].sort((a, b) => a - b),
  }
}

export interface MockResult {
  correct: number
  total: number
  score: number
  passed: boolean
  /** Positions answered wrong (unanswered counts as wrong, as on the real exam). */
  wrong: number[]
  usedMs: number
}

export interface DomainResult {
  id: string
  correct: number
  total: number
  percent: number
}

/** Score per exam domain, in the given domain order. Domains without questions are left out. */
export function domainBreakdown(
  session: MockSession,
  questions: readonly ExamQuestion[],
  domainIds: readonly string[],
): DomainResult[] {
  return domainIds.flatMap((id) => {
    let total = 0
    let correct = 0
    questions.forEach((question, index) => {
      if (question.domain !== id) return
      total += 1
      if (isAnswerCorrect(question, session.answers[index] ?? [])) correct += 1
    })
    return total === 0 ? [] : [{ id, correct, total, percent: Math.round((correct / total) * 100) }]
  })
}

export function gradeMock(
  session: MockSession,
  questions: readonly ExamQuestion[],
  format: MockExamFormat,
): MockResult {
  const wrong: number[] = []
  questions.forEach((question, index) => {
    if (!isAnswerCorrect(question, session.answers[index] ?? [])) wrong.push(index)
  })
  const total = questions.length
  const correct = total - wrong.length
  const score = scaledScore(correct, total)
  const end = session.finishedAt ?? session.deadline
  return {
    correct,
    total,
    score,
    passed: score >= format.passScore,
    wrong,
    usedMs: Math.max(0, Math.min(end, session.deadline) - session.startedAt),
  }
}

const isIndexList = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((item) => Number.isInteger(item) && item >= 0 && item < 8)

/**
 * Reads a saved session. Returns null when it is missing, malformed, or refers to
 * questions that are no longer in the bank (the file may have changed since).
 */
export function readMockSession(raw: string | null, bank: readonly ExamQuestion[]): MockSession | null {
  if (raw === null) return null
  try {
    const value = JSON.parse(raw) as Partial<MockSession>
    const known = new Set(bank.map((q) => q.id))
    const ids = value.ids
    if (value.version !== 1 || !Array.isArray(ids) || ids.length === 0) return null
    if (!ids.every((id) => typeof id === 'string' && known.has(id))) return null
    if (!Array.isArray(value.answers) || value.answers.length !== ids.length || !value.answers.every(isIndexList)) return null
    if (!Array.isArray(value.eliminated) || value.eliminated.length !== ids.length || !value.eliminated.every(isIndexList))
      return null
    if (!Array.isArray(value.flagged) || !value.flagged.every((i) => Number.isInteger(i) && i >= 0 && i < ids.length))
      return null
    if (typeof value.startedAt !== 'number' || typeof value.deadline !== 'number' || value.deadline <= value.startedAt) return null
    return {
      version: 1,
      ids,
      answers: value.answers,
      flagged: value.flagged,
      eliminated: value.eliminated,
      startedAt: value.startedAt,
      deadline: value.deadline,
      extraTime: value.extraTime === true,
      ...(typeof value.finishedAt === 'number' ? { finishedAt: value.finishedAt } : {}),
      ...(value.timedOut === true ? { timedOut: true } : {}),
    }
  } catch {
    return null
  }
}
