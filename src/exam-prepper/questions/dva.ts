import { parseExamText } from '../parseExamText'
import type { ExamQuestion } from '../types'

/**
 * Exam Prepper questions for AWS Certified Developer - Associate (DVA-C02).
 * No questions yet; see the steps in ./saa.ts (use ./dva/part-N.txt and DVA_COURSE domains).
 */
const PARTS: string[] = []

export const DVA_EXAM_PARSE = parseExamText(PARTS.join('\n\n'), 'dva')

export const DVA_EXAM_QUESTIONS: ExamQuestion[] = DVA_EXAM_PARSE.questions
