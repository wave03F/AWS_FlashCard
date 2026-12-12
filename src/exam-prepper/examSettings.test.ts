import { describe, expect, it } from 'vitest'
import {
  DEFAULT_EXAM_SETTINGS,
  DEFAULT_STUDY_SETTINGS,
  buildExam,
  chronologicalOrder,
  examSearch,
  filterStudyQuestions,
  isAnswerCorrect,
  lastUpdated,
  parseExamSearch,
  studySearch,
} from './examSettings'
import type { ExamQuestion } from './types'

const q = (id: string, addedAt?: string, correct = [0]): ExamQuestion => ({
  id,
  question: `Question ${id}`,
  choices: ['a', 'b', 'c', 'd'],
  correct,
  addedAt,
})

// File order is deliberately not date order.
const BANK = [q('1', '2026-03-01'), q('2'), q('3', '2026-01-15'), q('4', '2026-05-20'), q('5', '2026-02-10')]

function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

describe('exam prepper settings', () => {
  it('round-trips settings through the query string', () => {
    const settings = { count: 12, showAnswer: false, showDiscussion: true, mostRecent: true, chronological: false }
    expect(parseExamSearch(examSearch('exam', settings))).toEqual({
      view: 'exam',
      settings,
      study: DEFAULT_STUDY_SETTINGS,
      stage: '',
      print: false,
    })
    expect(parseExamSearch(examSearch('all', settings, true))).toMatchObject({ view: 'all', print: true })
    expect(parseExamSearch('')).toEqual({
      view: 'intro',
      settings: DEFAULT_EXAM_SETTINGS,
      study: DEFAULT_STUDY_SETTINGS,
      stage: '',
      print: false,
    })
    expect(parseExamSearch('?view=boss&stage=s3<x>')).toMatchObject({ view: 'boss', stage: 's3x' })
    expect(parseExamSearch('?view=journey').view).toBe('journey')
    expect(parseExamSearch('?view=exam&count=-3').settings.count).toBe(DEFAULT_EXAM_SETTINGS.count)
  })

  it('round-trips study settings and ignores unknown values', () => {
    const study = { filter: 'wrong', reveal: 'try', query: 'Bedrock' } as const
    expect(studySearch(DEFAULT_STUDY_SETTINGS)).toBe('?view=study')
    expect(parseExamSearch(studySearch(study))).toMatchObject({ view: 'study', study })
    expect(parseExamSearch('?view=study&filter=nope&reveal=x').study).toEqual(DEFAULT_STUDY_SETTINGS)
  })

  it('filters study questions by list, Review mark and text', () => {
    const bank = [
      { ...q('a'), explanation: 'Review: unsure' },
      { ...q('b'), choices: ['Amazon Bedrock', 'x'] },
      q('c'),
    ]
    const lists = { wrong: ['c', 'zzz'], bookmarks: ['a'] }
    const ids = (filter: 'all' | 'wrong' | 'bookmarks' | 'review', query = '') =>
      filterStudyQuestions(bank, { filter, query }, lists).map((x) => x.id)
    expect(ids('all')).toEqual(['a', 'b', 'c'])
    expect(ids('wrong')).toEqual(['c'])
    expect(ids('bookmarks')).toEqual(['a'])
    expect(ids('review')).toEqual(['a'])
    expect(ids('all', 'bedrock')).toEqual(['b'])
  })

  it('orders undated questions first, then by date', () => {
    expect(chronologicalOrder(BANK).map((x) => x.id)).toEqual(['2', '3', '5', '1', '4'])
    expect(lastUpdated(BANK)).toBe('2026-05-20')
    expect(lastUpdated([q('x')])).toBeNull()
  })

  it('most recent + chronological takes the newest questions oldest-first', () => {
    const exam = buildExam(BANK, { ...DEFAULT_EXAM_SETTINGS, count: 3, mostRecent: true, chronological: true })
    expect(exam.map((x) => x.id)).toEqual(['5', '1', '4'])
  })

  it('a random sample has the requested size, no repeats, and is clamped to the bank', () => {
    const exam = buildExam(BANK, { ...DEFAULT_EXAM_SETTINGS, count: 3 }, seeded(4))
    expect(exam).toHaveLength(3)
    expect(new Set(exam.map((x) => x.id)).size).toBe(3)
    expect(buildExam(BANK, { ...DEFAULT_EXAM_SETTINGS, count: 99 })).toHaveLength(BANK.length)
  })

  it('a random sample in chronological order keeps bank date order', () => {
    const exam = buildExam(BANK, { ...DEFAULT_EXAM_SETTINGS, count: 4, chronological: true }, seeded(9))
    const order = chronologicalOrder(BANK).map((x) => x.id)
    const positions = exam.map((x) => order.indexOf(x.id))
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
  })

  it('multiple response needs exactly the correct set', () => {
    const multi = q('m', undefined, [1, 3])
    expect(isAnswerCorrect(multi, [3, 1])).toBe(true)
    expect(isAnswerCorrect(multi, [1])).toBe(false)
    expect(isAnswerCorrect(multi, [1, 2, 3])).toBe(false)
  })
})
