import type { ExamQuestion } from './types'

/**
 * Reads the plain-text question format used by the files in questions/:
 *
 *   Question 12
 *   A company wants ...            (one or more lines of question text)
 *   A. First option
 *   B. Second option
 *   Answer: B                      (several letters for multiple response: "B, D" or "BD")
 *   Note: optional explanation     (shown as the discussion)
 *   Note-TH: optional Thai explanation (shown instead when the site is in Thai)
 *   Keywords: phrase one; phrase two  (optional, copied from the question text, highlighted in study mode)
 *   Domain: secure                 (optional exam domain id, see CourseConfig.examDomains)
 *   Date: 2026-11-23               (optional, YYYY-MM-DD)
 *
 * Questions are separated by one or more blank lines.
 */

export interface ParseResult {
  questions: ExamQuestion[]
  /** One message per problem, e.g. "Question 12: no Answer line". Empty when the file is valid. */
  errors: string[]
}

const HEADER = /^Question\s+(\d+)\s*$/i
const OPTION = /^([A-H])[.)]\s+(.+)$/
const ANSWER = /^Answer:\s*(.+)$/i
const NOTE = /^(?:Note|Explanation):\s*(.+)$/i
const NOTE_TH = /^Note-TH:\s*(.+)$/i
const KEYWORDS = /^Keywords:\s*(.+)$/i
const DOMAIN = /^Domain:\s*([a-z0-9-]+)\s*$/i
const DATE = /^Date:\s*(\d{4}-\d{2}-\d{2})\s*$/i

export function parseExamText(text: string, idPrefix: string): ParseResult {
  const questions: ExamQuestion[] = []
  const errors: string[] = []
  const blocks = text.replace(/\r\n?/g, '\n').split(/\n\s*\n/)

  for (const block of blocks) {
    const lines = block.split('\n').map((line) => line.trim()).filter((line) => line !== '')
    if (lines.length === 0) continue

    const header = HEADER.exec(lines[0])
    if (header === null) {
      errors.push(`Block starting "${lines[0].slice(0, 40)}": first line must be "Question <number>"`)
      continue
    }
    const label = `Question ${header[1]}`
    const questionLines: string[] = []
    const choices: string[] = []
    let answer: string | null = null
    let note: string | undefined
    let noteTh: string | undefined
    let keywords: string[] | undefined
    let domain: string | undefined
    let date: string | undefined

    for (const line of lines.slice(1)) {
      const option = OPTION.exec(line)
      const answerMatch = ANSWER.exec(line)
      const noteMatch = NOTE.exec(line)
      const noteThMatch = NOTE_TH.exec(line)
      const keywordsMatch = KEYWORDS.exec(line)
      const domainMatch = DOMAIN.exec(line)
      const dateMatch = DATE.exec(line)
      if (answerMatch !== null) answer = answerMatch[1]
      else if (domainMatch !== null) domain = domainMatch[1].toLowerCase()
      else if (noteMatch !== null) note = noteMatch[1]
      else if (noteThMatch !== null) noteTh = noteThMatch[1]
      else if (keywordsMatch !== null)
        keywords = keywordsMatch[1]
          .split(';')
          .map((phrase) => phrase.trim())
          .filter((phrase) => phrase !== '')
      else if (dateMatch !== null) date = dateMatch[1]
      else if (option !== null && option[1].charCodeAt(0) - 65 === choices.length) choices.push(option[2])
      else if (choices.length === 0) questionLines.push(line)
      else errors.push(`${label}: unexpected line "${line.slice(0, 50)}"`)
    }

    if (questionLines.length === 0) errors.push(`${label}: missing question text`)
    if (choices.length < 2) errors.push(`${label}: needs at least 2 options (A., B., ...)`)
    if (answer === null) {
      errors.push(`${label}: no Answer line`)
      continue
    }

    const letters = answer.toUpperCase().replace(/[^A-H]/g, '').split('')
    const correct = [...new Set(letters.map((letter) => letter.charCodeAt(0) - 65))].sort((a, b) => a - b)
    if (correct.length === 0) errors.push(`${label}: Answer has no option letters`)
    if (correct.some((index) => index >= choices.length)) errors.push(`${label}: Answer "${answer}" points past the last option`)

    questions.push({
      id: `${idPrefix}-${header[1].padStart(3, '0')}`,
      question: questionLines.join('\n'),
      choices,
      correct,
      ...(note === undefined ? {} : { explanation: note }),
      ...(noteTh === undefined ? {} : { explanationTh: noteTh }),
      ...(keywords === undefined || keywords.length === 0 ? {} : { keywords }),
      ...(domain === undefined ? {} : { domain }),
      ...(date === undefined ? {} : { addedAt: date }),
    })
  }

  const seen = new Set<string>()
  for (const question of questions) {
    if (seen.has(question.id)) errors.push(`${question.id}: question number used twice`)
    seen.add(question.id)
  }

  return { questions, errors }
}
