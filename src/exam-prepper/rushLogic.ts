import type { RandomFn } from '../types'
import { shuffle } from '../utils/shuffle'
import type { ExamQuestion } from './types'

/** Rush mode: answer as many single-answer questions as possible in one minute. */
export const RUSH_SECONDS = 60
export const RUSH_KEY = 'cloud-junior-rush'

/** Questions with exactly one correct answer (the only ones that fit a one-tap round), in random order. */
export function rushDeck(bank: readonly ExamQuestion[], rng: RandomFn = Math.random): ExamQuestion[] {
  return shuffle(
    bank.filter((question) => question.correct.length === 1),
    rng,
  )
}

/** Best score per course. */
export type RushBest = Record<string, number>

export function parseRush(raw: string | null): RushBest {
  if (raw === null) return {}
  try {
    const value = JSON.parse(raw) as Record<string, unknown> | null
    const best: RushBest = {}
    for (const [course, score] of Object.entries(value ?? {})) {
      if (course.length <= 16 && typeof score === 'number' && Number.isFinite(score) && score >= 0) best[course] = Math.floor(score)
    }
    return best
  } catch {
    return {}
  }
}

/** Updates the best score; `record` is true when `score` beats the old best (a first score of 0 is not a record). */
export function withScore(best: RushBest, course: string, score: number): { best: RushBest; record: boolean } {
  const old = best[course] ?? 0
  return score > old ? { best: { ...best, [course]: score }, record: true } : { best, record: false }
}
