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
export type ExamView = 'intro' | 'exam' | 'all' | 'study' | 'mock' | 'journey' | 'boss' | 'rush'

/** Query string of Rush mode (60 seconds, as many answers as possible). */
export const RUSH_SEARCH = '?view=rush'

/** Query string of the timed mock exam. */
export const MOCK_SEARCH = '?view=mock'
/** Query string of the Cloud Journey page (level, missions, map, badges). */
export const JOURNEY_SEARCH = '?view=journey'

/** Query string of a stage's boss challenge. */
export function bossSearch(stageId: string): string {
  return `?${new URLSearchParams({ view: 'boss', stage: stageId }).toString()}`
}

/** Which questions study mode walks through. */
export type StudyFilter = 'all' | 'wrong' | 'misconceptions' | 'bookmarks' | 'review'
export const STUDY_FILTERS: readonly StudyFilter[] = ['all', 'wrong', 'misconceptions', 'bookmarks', 'review']

/** Study mode: show the answer at once, or let the learner answer first. */
export type RevealMode = 'instant' | 'try'

export interface StudySettings {
  filter: StudyFilter
  reveal: RevealMode
  /** Free-text filter on question and option text, e.g. a service name. */
  query: string
}

export const DEFAULT_STUDY_SETTINGS: StudySettings = { filter: 'all', reveal: 'instant', query: '' }

/** Query string for study mode. Defaults are left out to keep links short. */
export function studySearch(settings: StudySettings): string {
  const params = new URLSearchParams({ view: 'study' })
  if (settings.filter !== 'all') params.set('filter', settings.filter)
  if (settings.reveal !== 'instant') params.set('reveal', settings.reveal)
  if (settings.query.trim() !== '') params.set('q', settings.query.trim())
  return `?${params.toString()}`
}

/** True when the explanation flags the answer as uncertain ("Review: ..."). */
export function isMarkedReview(question: ExamQuestion): boolean {
  return question.explanation?.startsWith('Review:') ?? false
}

/** The questions study mode shows, in bank order. */
export function filterStudyQuestions(
  bank: readonly ExamQuestion[],
  settings: Pick<StudySettings, 'filter' | 'query'>,
  lists: { wrong: readonly string[]; bookmarks: readonly string[]; misconceptions?: readonly string[] },
): ExamQuestion[] {
  const wrong = new Set(lists.wrong)
  const bookmarks = new Set(lists.bookmarks)
  const misconceptions = new Set(lists.misconceptions ?? [])
  const query = settings.query.trim().toLowerCase()
  return chronologicalOrder(bank).filter((question) => {
    if (settings.filter === 'wrong' && !wrong.has(question.id)) return false
    if (settings.filter === 'misconceptions' && !misconceptions.has(question.id)) return false
    if (settings.filter === 'bookmarks' && !bookmarks.has(question.id)) return false
    if (settings.filter === 'review' && !isMarkedReview(question)) return false
    if (query === '') return true
    return [question.question, ...question.choices].some((text) => text.toLowerCase().includes(query))
  })
}

/** Builds the query string the dialog navigates to. */
export function examSearch(view: 'exam' | 'all', settings: ExamSettings, print = false): string {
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
export function parseExamSearch(search: string): {
  view: ExamView
  settings: ExamSettings
  study: StudySettings
  print: boolean
  /** Stage id of a boss challenge ("" when absent). */
  stage: string
} {
  const params = new URLSearchParams(search)
  const raw = params.get('view')
  const VIEWS: readonly ExamView[] = ['exam', 'all', 'study', 'mock', 'journey', 'boss', 'rush']
  const view: ExamView = VIEWS.find((v) => v === raw) ?? 'intro'
  const rawFilter = params.get('filter')
  const study: StudySettings = {
    filter: STUDY_FILTERS.find((filter) => filter === rawFilter) ?? DEFAULT_STUDY_SETTINGS.filter,
    reveal: params.get('reveal') === 'try' ? 'try' : 'instant',
    query: (params.get('q') ?? '').slice(0, 80),
  }
  const flag = (key: string, fallback: boolean) => {
    const value = params.get(key)
    return value === null ? fallback : value === '1'
  }
  const count = Number.parseInt(params.get('count') ?? '', 10)
  return {
    view,
    study,
    stage: (params.get('stage') ?? '').replace(/[^a-z0-9-]/gi, '').slice(0, 32),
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
