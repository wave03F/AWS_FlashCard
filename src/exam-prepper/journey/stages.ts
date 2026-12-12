import type { CourseConfig, MockExamFormat } from '../../courses/courses'
import { chronologicalOrder } from '../examSettings'
import type { ExamQuestion } from '../types'
import type { JourneyData } from './journeyLogic'

/** Questions per stage when the bank has no domain tags. */
export const STAGE_SIZE = 40
/** Questions a stage needs answered before it earns its first star (or all, if fewer). */
export const STAGE_MIN_ANSWERED = 20

export interface Stage {
  id: string
  en: string
  th: string
  /** Short extra line, e.g. "Q 1–40" or the domain weight. */
  detail: string
  questions: readonly ExamQuestion[]
}

const numberOf = (question: ExamQuestion) => Number(question.id.split('-').at(-1)) || 0

/**
 * Stages of a course: one per exam domain when the questions carry `Domain:`,
 * otherwise blocks of 40 questions in bank order.
 */
export function buildStages(bank: readonly ExamQuestion[], course: Pick<CourseConfig, 'examDomains'>): Stage[] {
  const ordered = chronologicalOrder(bank)
  const domains = course.examDomains ?? []
  if (domains.length > 0 && ordered.some((q) => q.domain !== undefined)) {
    const stages: Stage[] = domains
      .map((domain) => ({
        id: domain.id,
        en: domain.en,
        th: domain.th,
        detail: `${domain.weight}%`,
        questions: ordered.filter((q) => q.domain === domain.id),
      }))
      .filter((stage) => stage.questions.length > 0)
    const untagged = ordered.filter((q) => q.domain === undefined || !domains.some((d) => d.id === q.domain))
    if (untagged.length > 0) stages.push({ id: 'mixed', en: 'Mixed topics', th: 'หลายหัวข้อ', detail: '', questions: untagged })
    return stages
  }
  const stages: Stage[] = []
  for (let start = 0; start < ordered.length; start += STAGE_SIZE) {
    const questions = ordered.slice(start, start + STAGE_SIZE)
    const n = stages.length + 1
    stages.push({
      id: `s${n}`,
      en: `Stage ${n}`,
      th: `ด่าน ${n}`,
      detail: `Q ${numberOf(questions[0])}–${numberOf(questions[questions.length - 1])}`,
      questions,
    })
  }
  return stages
}

export interface StageProgress {
  total: number
  attempted: number
  /** Questions whose latest answer was right. */
  right: number
  /** Percent right among attempted questions. */
  accuracy: number
  /** Questions whose latest answer was wrong. */
  wrongOpen: number
  stars: 0 | 1 | 2 | 3
  bossUnlocked: boolean
  bossPassed: boolean
  bossBest: number
}

export function bossKey(courseId: string, stageId: string): string {
  return `${courseId}:${stageId}`
}

/**
 * Stars: 1 = enough questions answered, 2 = also 70%+ right,
 * 3 = also 85%+ right, nothing left wrong, and the boss beaten.
 */
export function stageProgress(stage: Stage, journey: JourneyData, key: string): StageProgress {
  let attempted = 0
  let right = 0
  for (const question of stage.questions) {
    const record = journey.questions[question.id]
    if (record === undefined) continue
    attempted += 1
    if (record.last === 1) right += 1
  }
  const total = stage.questions.length
  const accuracy = attempted === 0 ? 0 : Math.round((right / attempted) * 100)
  const wrongOpen = attempted - right
  const boss = journey.bosses[key]
  const bossPassed = boss?.passed === true
  const enough = attempted >= Math.min(STAGE_MIN_ANSWERED, total)
  let stars: StageProgress['stars'] = 0
  if (enough) stars = 1
  if (enough && accuracy >= 70) stars = 2
  if (enough && accuracy >= 85 && wrongOpen === 0 && bossPassed) stars = 3
  return { total, attempted, right, accuracy, wrongOpen, stars, bossUnlocked: enough, bossPassed, bossBest: boss?.best ?? 0 }
}

/** A short timed challenge on one stage: 10 questions, 15 minutes, 80% to win. */
export function bossFormat(stage: Stage): MockExamFormat {
  return { questions: Math.min(10, stage.questions.length), minutes: 15, extraMinutes: 0, passScore: 820 }
}
