import { parseExamText } from '../parseExamText'
import type { ExamQuestion } from '../types'

/**
 * Exam Prepper questions for AWS Certified Solutions Architect - Associate (SAA-C03).
 *
 * No questions yet. To add them (same steps for dva.ts, soa.ts and dea.ts):
 * 1. Create ./saa/part-1.txt (same format as ../clf/part-1.txt; see ../README.md).
 *    Optional per question: `Domain: <id>` with an id from SAA_COURSE.examDomains
 *    in src/courses/courses.ts, so the mock exam result shows a score per domain.
 * 2. Import it here: `import part1 from './saa/part-1.txt?raw'` and add it to PARTS.
 */
const PARTS: string[] = []

export const SAA_EXAM_PARSE = parseExamText(PARTS.join('\n\n'), 'saa')

export const SAA_EXAM_QUESTIONS: ExamQuestion[] = SAA_EXAM_PARSE.questions
