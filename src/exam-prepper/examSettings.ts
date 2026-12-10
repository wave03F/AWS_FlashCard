import type { RandomFn } from '../types'
import { shuffle } from '../utils/shuffle'
import type { ExamQuestion } from './types'

/** Options chosen in the Exam Prepper dialog. */
export interface ExamSettings {
  count: number
  /** Show which answers are correct right after each answer. */
  showAnswer: boolean
  /** Show the explanation ("discussion") right after each answer. */
  showDiscussion: boolean
  /** Take the newest questions instead of a random sample. */
  mostRecent: boolean
  /** Keep questions in the order they were added instead of shuffling. */
  chronological: boolean
}

export const DEFAULT_EXAM_SETTINGS: ExamSettings = {
  count: 5,
  showAnswer: true,
  showDiscussion: true,
  mostRecent: false,
  chronological: false,
}

/** What the Exam Prepper page shows; it is driven by the URL so it can be bookmarked. */
export type ExamView = 'intro' | 'exam' | 'all'

/** Builds the query string the dialog navigates to. */
export function examSearch(view: Exclude<ExamView, 'intro'>, settings: ExamSettings, print = false): string {
  const params = new URLSearchParams({ view })
  if (view === 'exam') {
    params.set('count', String(settings.count))
    params.set('answer', settings.showAnswer ? '1' : '0')
    params.set('discussion', settings.showDiscussion ? '1' : '0')
    params.set('recent', settings.mostRecent ? '1' : '0')
    params.set('chrono', settings.chronological ? '1' : '0')
  }
  if (print) params.set('print', '1')
  return `?${params.toString()}`
}

/** Reads the view and settings back from the query string, falling back to defaults. */
export function parseExamSearch(search: string): { view: ExamView; settings: ExamSettings; print: boolean } {
  const params = new URLSearchParams(search)
  const raw = params.get('view')
  const view: ExamView = raw === 'exam' || raw === 'all' ? raw : 'intro'
  const flag = (key: string, fallback: boolean) => {
    const value = params.get(key)
    return value === null ? fallback : value === '1'
  }
  const count = Number.parseInt(params.get('count') ?? '', 10)
  return {
    view,
    print: params.get('print') === '1',
    settings: {
      count: Number.isFinite(count) && count > 0 ? count : DEFAULT_EXAM_SETTINGS.count,
      showAnswer: flag('answer', DEFAULT_EXAM_SETTINGS.showAnswer),
      showDiscussion: flag('discussion', DEFAULT_EXAM_SETTINGS.showDiscussion),
      mostRecent: flag('recent', DEFAULT_EXAM_SETTINGS.mostRecent),
      chronological: flag('chrono', DEFAULT_EXAM_SETTINGS.chronological),
    },
  }
}

/** The bank oldest-first: dated questions by date, undated ones first in file order. */
export function chronologicalOrder(bank: readonly ExamQuestion[]): ExamQuestion[] {
  return bank
    .map((question, index) => ({ question, index }))
    .sort((a, b) => {
      const da = a.question.addedAt ?? ''
      const db = b.question.addedAt ?? ''
      return da === db ? a.index - b.index : da < db ? -1 : 1
    })
    .map((item) => item.question)
}

/** Newest `addedAt` in the bank, or null when no question is dated. */
export function lastUpdated(bank: readonly ExamQuestion[]): string | null {
  let newest: string | null = null
  for (const question of bank) {
    if (question.addedAt !== undefined && (newest === null || question.addedAt > newest)) newest = question.addedAt
  }
  return newest
}

/** Picks and orders the questions for one exam session. */
export function buildExam(
  bank: readonly ExamQuestion[],
  settings: ExamSettings,
  rng: RandomFn = Math.random,
): ExamQuestion[] {
  const count = Math.max(0, Math.min(settings.count, bank.length))
  const ordered = chronologicalOrder(bank)
  const picked = settings.mostRecent ? ordered.slice(ordered.length - count) : shuffle(ordered, rng).slice(0, count)
  if (!settings.chronological) return settings.mostRecent ? shuffle(picked, rng) : picked
  const position = new Map(ordered.map((question, index) => [question.id, index]))
  return [...picked].sort((a, b) => (position.get(a.id) ?? 0) - (position.get(b.id) ?? 0))
}

/** True when the picked answer indexes are exactly the correct set. */
export function isAnswerCorrect(question: ExamQuestion, picked: readonly number[]): boolean {
  const correct = new Set(question.correct)
  return picked.length === correct.size && picked.every((index) => correct.has(index))
}
