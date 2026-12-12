import { parseExamText } from '../parseExamText'
import type { ExamQuestion } from '../types'

/**
 * Exam Prepper questions for AWS Certified Data Engineer - Associate (DEA-C01).
 * No questions yet; see the steps in ./saa.ts (use ./dea/part-N.txt and DEA_COURSE domains).
 */
const PARTS: string[] = []

export const DEA_EXAM_PARSE = parseExamText(PARTS.join('\n\n'), 'dea')

export const DEA_EXAM_QUESTIONS: ExamQuestion[] = DEA_EXAM_PARSE.questions
