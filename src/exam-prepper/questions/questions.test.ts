import { describe, expect, it } from 'vitest'
import { parseExamText } from '../parseExamText'
import { AIF_EXAM_PARSE } from './aif'
import { CLF_EXAM_PARSE } from './clf'
import type { ExamQuestion } from '../types'

/** Ids of questions whose Keywords are missing or not copied from the question text. */
function badKeywords(questions: ExamQuestion[]): string[] {
  return questions
    .filter((q) => !q.keywords || q.keywords.length === 0 || q.keywords.some((k) => !q.question.includes(k)))
    .map((q) => q.id)
}

describe('question keywords', () => {
  it('every CLF and AIF question has keywords taken from its question text', () => {
    expect(badKeywords(CLF_EXAM_PARSE.questions)).toEqual([])
    expect(badKeywords(AIF_EXAM_PARSE.questions)).toEqual([])
  })
})

/** Ids of questions without an English explanation or without Thai text in the Thai one. */
function missingExplanations(questions: ExamQuestion[]): string[] {
  return questions
    .filter((q) => !q.explanation || !q.explanationTh || !/[\u0E00-\u0E7F]/.test(q.explanationTh))
    .map((q) => q.id)
}

describe('CLF-C02 exam question files', () => {
  it('parse without errors', () => {
    expect(CLF_EXAM_PARSE.errors).toEqual([])
  })

  it('contain all 719 questions with unique ids', () => {
    const { questions } = CLF_EXAM_PARSE
    expect(questions).toHaveLength(719)
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
    expect(questions[0].id).toBe('clf-001')
    expect(questions.at(-1)?.id).toBe('clf-719')
  })

  it('give every question an English and a Thai explanation', () => {
    expect(missingExplanations(CLF_EXAM_PARSE.questions)).toEqual([])
  })

  it('mark "Choose two" questions with exactly two answers', () => {
    for (const q of CLF_EXAM_PARSE.questions) {
      const choose = /\(Choose (two|three)\.\)/i.exec(q.question)
      const expected = choose === null ? 1 : choose[1].toLowerCase() === 'two' ? 2 : 3
      expect(q.correct, q.id).toHaveLength(expected)
      for (const index of q.correct) expect(index).toBeLessThan(q.choices.length)
    }
  })
})

describe('AIF-C01 exam question files', () => {
  it('parse without errors', () => {
    expect(AIF_EXAM_PARSE.errors).toEqual([])
  })

  it('contain all 450 questions with unique, ascending ids', () => {
    const { questions } = AIF_EXAM_PARSE
    expect(questions).toHaveLength(450)
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
    expect(questions[0].id).toBe('aif-001')
    expect(questions.at(-1)?.id).toBe('aif-450')
    const ids = questions.map((q) => q.id)
    expect([...ids].sort()).toEqual(ids)
  })

  it('give every question an English and a Thai explanation', () => {
    expect(missingExplanations(AIF_EXAM_PARSE.questions)).toEqual([])
  })

  it('mark "Choose two/three" questions with the matching number of answers', () => {
    for (const q of AIF_EXAM_PARSE.questions) {
      const choose = /\(Choose (two|three)\.\)/i.exec(q.question)
      const expected = choose === null ? 1 : choose[1].toLowerCase() === 'two' ? 2 : 3
      expect(q.correct, q.id).toHaveLength(expected)
      for (const index of q.correct) expect(index).toBeLessThan(q.choices.length)
    }
  })
})

describe('parseExamText', () => {
  it('reads options, multiple answers, notes and dates', () => {
    const { questions, errors } = parseExamText(
      ['Question 7', 'Pick two?', 'A. One', 'B. Two', 'C. Three', 'Answer: A, C', 'Note: Because.', 'Note-TH: เพราะว่า', 'Date: 2026-01-02'].join('\n'),
      'x',
    )
    expect(errors).toEqual([])
    expect(questions).toEqual([
      {
        id: 'x-007',
        question: 'Pick two?',
        choices: ['One', 'Two', 'Three'],
        correct: [0, 2],
        explanation: 'Because.',
        explanationTh: 'เพราะว่า',
        addedAt: '2026-01-02',
      },
    ])
  })

  it('reports missing answers and out-of-range letters', () => {
    const { errors } = parseExamText('Question 1\nQ?\nA. a\nB. b\n\nQuestion 2\nQ?\nA. a\nB. b\nAnswer: D', 'x')
    expect(errors).toEqual(['Question 1: no Answer line', 'Question 2: Answer "D" points past the last option'])
  })
})
