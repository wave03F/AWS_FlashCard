import { parseExamText } from '../parseExamText'
import type { ExamQuestion } from '../types'

/**
 * Exam Prepper questions for AWS Certified CloudOps Engineer - Associate (SOA-C03).
 * No questions yet; see the steps in ./saa.ts (use ./soa/part-N.txt and SOA_COURSE domains).
 */
const PARTS: string[] = []

export const SOA_EXAM_PARSE = parseExamText(PARTS.join('\n\n'), 'soa')

export const SOA_EXAM_QUESTIONS: ExamQuestion[] = SOA_EXAM_PARSE.questions
