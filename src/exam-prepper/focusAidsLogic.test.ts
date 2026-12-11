import { describe, expect, it } from 'vitest'
import { FAST_ANSWER_MS, brakeReasons, checklistItems, questionWarnings, toggleEliminated } from './focusAidsLogic'
import type { ExamQuestion } from './types'

const q = (question: string, correct = [0], keywords?: string[]): ExamQuestion => ({
  id: 'x-001',
  question,
  choices: ['a', 'b', 'c', 'd'],
  correct,
  ...(keywords === undefined ? {} : { keywords }),
})
const en = (text: string) => text

describe('focus aids', () => {
  it('flags capitalised NOT / EXCEPT and multi-answer questions', () => {
    expect(questionWarnings(q('Which is NOT a benefit?'))).toEqual({ negative: true, pickCount: 1 })
    expect(questionWarnings(q('All of these EXCEPT one?'))).toMatchObject({ negative: true })
    expect(questionWarnings(q('It does not matter. Pick two.', [0, 2]))).toEqual({ negative: false, pickCount: 2 })
  })

  it('builds the checklist from keywords plus reminders, never from the answer', () => {
    const items = checklistItems(q('Which is NOT cheap? (Choose two.)', [1, 3], ['NOT cheap', 'Choose two']), en)
    expect(items).toEqual(['NOT cheap', 'Choose two', 'I picked what is NOT true', 'I picked exactly 2 answers'])
    expect(checklistItems(q('Plain question'), en)).toEqual([])
  })

  it('brakes fast answers and unticked conditions only when enabled', () => {
    const base = { elapsedMs: FAST_ANSWER_MS - 1, checklistTotal: 3, checklistDone: 1 }
    expect(brakeReasons({ ...base, enabled: false })).toEqual([])
    expect(brakeReasons({ ...base, enabled: true })).toEqual(['fast', 'checklist'])
    expect(brakeReasons({ enabled: true, elapsedMs: FAST_ANSWER_MS, checklistTotal: 2, checklistDone: 2 })).toEqual([])
  })

  it('toggles crossed-out options', () => {
    expect(toggleEliminated([], 2)).toEqual([2])
    expect(toggleEliminated([1, 2], 2)).toEqual([1])
  })
})
