/**
 * One Exam Prepper question. Supports the two AWS exam formats:
 * multiple choice (one correct answer) and multiple response (two or more).
 */
export interface ExamQuestion {
  /** Unique within the exam's question file, e.g. "clf-001". */
  id: string
  /** The question text, including any scenario. */
  question: string
  /** Answer options in display order. */
  choices: string[]
  /** Indexes into `choices` of every correct answer. One entry = multiple choice. */
  correct: number[]
  /** Why the answer is right (optional). */
  explanation?: string
  /** Thai version of `explanation`, shown when the site language is Thai (optional). */
  explanationTh?: string
  /** Phrases copied from the question text that decide the answer; highlighted in study mode (optional). */
  keywords?: string[]
  /** Exam domain or topic, for filtering later (optional). */
  domain?: string
  /**
   * Date the question was added, as "YYYY-MM-DD" (optional). Drives "Last
   * updated", "Use most recent questions" and chronological order. Questions
   * without a date count as the oldest, in file order.
   */
  addedAt?: string
}
