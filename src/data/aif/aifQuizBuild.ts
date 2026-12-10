import { bilingualObject } from '../../i18n/bilingual'
import type { QuizDomain, QuizQuestion } from '../../types'

/** The text of one quiz question in one language. */
export interface QuizText {
  scenario: string
  question: string
  /** Exactly four options; the first one is the correct answer (options are shuffled when served). */
  choices: [string, string, string, string]
  explanation: string
}

/**
 * Builds one bilingual AIF-C01 question. The correct answer is always written
 * first; `prepareQuestions` shuffles the options for every session.
 */
export function aifQuestion(id: string, domain: QuizDomain, en: QuizText, th: QuizText): QuizQuestion {
  return bilingualObject({ id, domain, correctIndex: 0 }, en, th) as QuizQuestion
}
