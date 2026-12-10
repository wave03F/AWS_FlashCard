import { parseExamText } from '../parseExamText'
import type { ExamQuestion } from '../types'
import part1 from './clf/part-1.txt?raw'
import part2 from './clf/part-2.txt?raw'
import part3 from './clf/part-3.txt?raw'
import part4 from './clf/part-4.txt?raw'
import part5 from './clf/part-5.txt?raw'
import part6 from './clf/part-6.txt?raw'
import part7 from './clf/part-7.txt?raw'

/**
 * Exam Prepper questions for AWS Certified Cloud Practitioner (CLF-C02).
 * Edit the .txt files in ./clf (format: see ../parseExamText.ts and ../README.md).
 * Problems in the files are reported by questions.test.ts.
 */
export const CLF_EXAM_PARSE = parseExamText(
  [part1, part2, part3, part4, part5, part6, part7].join('\n\n'),
  'clf',
)

export const CLF_EXAM_QUESTIONS: ExamQuestion[] = CLF_EXAM_PARSE.questions
