import { describe, expect, it } from 'vitest'
import {
  createMockSession,
  domainBreakdown,
  examMinutes,
  formatClock,
  gradeMock,
  readMockSession,
  remainingMs,
  scaledScore,
  summarize,
} from './mockExamLogic'
import type { ExamQuestion } from './types'

const FORMAT = { questions: 65, minutes: 90, extraMinutes: 30, passScore: 700 }
const bank: ExamQuestion[] = Array.from({ length: 100 }, (_, i) => ({
  id: `x-${String(i + 1).padStart(3, '0')}`,
  question: `Q${i + 1}`,
  choices: ['a', 'b', 'c', 'd'],
  correct: [i % 4],
}))
const byId = new Map(bank.map((q) => [q.id, q]))
const questionsOf = (ids: string[]) => ids.map((id) => byId.get(id) as ExamQuestion)

describe('mock exam', () => {
  it('deals 65 unique questions with a 90 or 120 minute deadline', () => {
    const session = createMockSession(bank, FORMAT, false, 1_000)
    expect(session.ids).toHaveLength(65)
    expect(new Set(session.ids).size).toBe(65)
    expect(session.deadline - session.startedAt).toBe(90 * 60_000)
    expect(createMockSession(bank, FORMAT, true, 0).deadline).toBe(120 * 60_000)
    expect(examMinutes(FORMAT, true)).toBe(120)
    expect(createMockSession(bank.slice(0, 10), FORMAT, false, 0).ids).toHaveLength(10)
  })

  it('counts time down on the wall clock and formats it', () => {
    const session = createMockSession(bank, FORMAT, false, 0)
    expect(remainingMs(session, 30 * 60_000)).toBe(60 * 60_000)
    expect(remainingMs(session, 200 * 60_000)).toBe(0)
    expect(formatClock(90 * 60_000)).toBe('1:30:00')
    expect(formatClock(4 * 60_000 + 7_000)).toBe('4:07')
    expect(formatClock(500)).toBe('0:01')
  })

  it('scales scores to 100-1000 and passes at 700', () => {
    expect(scaledScore(0, 65)).toBe(100)
    expect(scaledScore(65, 65)).toBe(1000)
    const session = createMockSession(bank, FORMAT, false, 0)
    const questions = questionsOf(session.ids)
    // Answer 44 right (scaled 709), 21 wrong or blank.
    session.answers = questions.map((q, i) => (i < 44 ? q.correct : i < 60 ? [(q.correct[0] + 1) % 4] : []))
    session.finishedAt = 10 * 60_000
    const result = gradeMock(session, questions, FORMAT)
    expect(result).toMatchObject({ correct: 44, total: 65, score: 709, passed: true, usedMs: 10 * 60_000 })
    expect(result.wrong).toHaveLength(21)
    expect(summarize(session)).toMatchObject({ answered: 60, total: 65 })
    expect(summarize(session).unanswered).toEqual([60, 61, 62, 63, 64])
  })

  it('scores each exam domain separately', () => {
    const tagged = bank.slice(0, 4).map((q, i) => ({ ...q, domain: i < 3 ? 'secure' : 'cost' }))
    const session = createMockSession(tagged, FORMAT, false, 0, () => 0.5)
    const questions = session.ids.map((id) => tagged.find((q) => q.id === id) as ExamQuestion)
    session.answers = questions.map((q) => (q.domain === 'secure' && q.id !== 'x-001' ? q.correct : []))
    expect(domainBreakdown(session, questions, ['secure', 'resilient', 'cost'])).toEqual([
      { id: 'secure', correct: 2, total: 3, percent: 67 },
      { id: 'cost', correct: 0, total: 1, percent: 0 },
    ])
  })

  it('restores a saved session and rejects broken or outdated ones', () => {
    const session = createMockSession(bank, FORMAT, true, 5)
    session.answers[0] = [2]
    session.flagged = [3]
    expect(readMockSession(JSON.stringify(session), bank)).toEqual(session)
    expect(readMockSession(null, bank)).toBeNull()
    expect(readMockSession('{oops', bank)).toBeNull()
    expect(readMockSession(JSON.stringify({ ...session, ids: ['gone', ...session.ids.slice(1)] }), bank)).toBeNull()
    expect(readMockSession(JSON.stringify({ ...session, answers: [[99]] }), bank)).toBeNull()
    expect(readMockSession(JSON.stringify({ ...session, flagged: [999] }), bank)).toBeNull()
  })
})
