import type { CourseId } from '../../courses/courses'
import type { ExamQuestion } from '../types'
import { AIF_EXAM_QUESTIONS } from './aif'
import { CLF_EXAM_QUESTIONS } from './clf'

/** The Exam Prepper question bank of each course. */
export const EXAM_QUESTIONS: Record<CourseId, readonly ExamQuestion[]> = {
  clf: CLF_EXAM_QUESTIONS,
  aif: AIF_EXAM_QUESTIONS,
}
