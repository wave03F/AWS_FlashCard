import { parseExamText } from '../parseExamText'
import type { ExamQuestion } from '../types'
import hotspot from './aif/hotspot.txt?raw'
import part1 from './aif/part-1.txt?raw'
import part2 from './aif/part-2.txt?raw'
import part3 from './aif/part-3.txt?raw'
import part4 from './aif/part-4.txt?raw'
import part5 from './aif/part-5.txt?raw'

/**
 * Exam Prepper questions for AWS Certified AI Practitioner (AIF-C01).
 * Edit the .txt files in ./aif (format: see ../parseExamText.ts and ../README.md).
 * hotspot.txt holds the HOTSPOT questions, rewritten as multiple choice because
 * their original options are images. Questions are sorted by number after parsing.
 * Problems in the files are reported by questions.test.ts.
 */
const parsed = parseExamText([part1, part2, part3, part4, part5, hotspot].join('\n\n'), 'aif')

export const AIF_EXAM_PARSE = {
  ...parsed,
  questions: [...parsed.questions].sort((a, b) => a.id.localeCompare(b.id)),
}

export const AIF_EXAM_QUESTIONS: ExamQuestion[] = AIF_EXAM_PARSE.questions
