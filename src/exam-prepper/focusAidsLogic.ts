import type { ExamQuestion } from './types'

/**
 * Helpers for the focus aids (made for learners who lose track of conditions):
 * warnings for negative / multiple-answer questions, the pre-answer checklist
 * and the "answered very fast" brake. Nothing here reveals the answer: it only
 * uses the question text, its keywords and how many answers it needs.
 */

/** Answers given faster than this (ms) trigger the "read it again?" brake. */
export const FAST_ANSWER_MS = 5000

export interface QuestionWarnings {
  /** The question asks for what is NOT true / EXCEPT. */
  negative: boolean
  /** Number of answers to pick (1 for single choice). */
  pickCount: number
}

export function questionWarnings(question: ExamQuestion): QuestionWarnings {
  return {
    // Only capitalised NOT / EXCEPT, the way exam questions flag a negative question.
    negative: /\b(?:NOT|EXCEPT)\b/.test(question.question),
    pickCount: question.correct.length,
  }
}

/** Checklist items: the question's keywords, plus a reminder for negative and multi-answer questions. */
export function checklistItems(question: ExamQuestion, tr: (en: string, th: string) => string): string[] {
  const warnings = questionWarnings(question)
  const items = [...(question.keywords ?? [])]
  if (warnings.negative) items.push(tr('I picked what is NOT true', 'เลือกสิ่งที่ "ไม่ใช่" ตามโจทย์แล้ว'))
  if (warnings.pickCount > 1)
    items.push(tr(`I picked exactly ${warnings.pickCount} answers`, `เลือกครบ ${warnings.pickCount} ข้อแล้ว`))
  return items
}

export type BrakeReason = 'fast' | 'checklist'

/** Why an answer should be held back for a second look, or an empty list to submit right away. */
export function brakeReasons(options: {
  enabled: boolean
  elapsedMs: number
  checklistTotal: number
  checklistDone: number
}): BrakeReason[] {
  if (!options.enabled) return []
  const reasons: BrakeReason[] = []
  if (options.elapsedMs < FAST_ANSWER_MS) reasons.push('fast')
  if (options.checklistDone < options.checklistTotal) reasons.push('checklist')
  return reasons
}

/** Toggles an option in the crossed-out list. */
export function toggleEliminated(list: readonly number[], index: number): number[] {
  return list.includes(index) ? list.filter((value) => value !== index) : [...list, index]
}
