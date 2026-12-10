import type { QuizQuestion } from '../../types'
import { AIF_QUIZ_1 } from './aifQuiz-1'
import { AIF_QUIZ_2 } from './aifQuiz-2'

/** Every AIF-C01 practice question, in exam-guide domain order. */
export const aifQuizQuestions: QuizQuestion[] = [...AIF_QUIZ_1, ...AIF_QUIZ_2]
