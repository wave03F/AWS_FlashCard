import { describe, expect, it } from 'vitest'
import { parseExamText } from '../parseExamText'
import { CLF_EXAM_PARSE } from './clf'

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

  it('mark "Choose two" questions with exactly two answers', () => {
    for (const q of CLF_EXAM_PARSE.questions) {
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
      ['Question 7', 'Pick two?', 'A. One', 'B. Two', 'C. Three', 'Answer: A, C', 'Note: Because.', 'Date: 2026-01-02'].join('\n'),
      'x',
    )
    expect(errors).toEqual([])
    expect(questions).toEqual([
      { id: 'x-007', question: 'Pick two?', choices: ['One', 'Two', 'Three'], correct: [0, 2], explanation: 'Because.', addedAt: '2026-01-02' },
    ])
  })

  it('reports missing answers and out-of-range letters', () => {
    const { errors } = parseExamText('Question 1\nQ?\nA. a\nB. b\n\nQuestion 2\nQ?\nA. a\nB. b\nAnswer: D', 'x')
    expect(errors).toEqual(['Question 1: no Answer line', 'Question 2: Answer "D" points past the last option'])
  })
})
