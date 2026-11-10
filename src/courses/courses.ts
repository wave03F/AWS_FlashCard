import { aifExamKeywordsFor } from '../data/aif/aifExamKeywords'
import { AIF_SERVICE_IDS, aifServices } from '../data/aif/aifServices'
import { SERVICE_IDS, awsServices, categoryCounts, countByCategory } from '../data/awsServices'
import { examKeywordsFor } from '../data/examKeywords'
import { TRACKED_IDS } from '../data/frameworkMatch'
import type { AWSService, Category, CategoryFilterValue, MatchMode } from '../types'
import { AIF_CATEGORIES, CATEGORIES } from '../types'

export type CourseId = 'clf' | 'aif'

export interface CourseLink {
  /** Path relative to the course base, e.g. "/learn". "" is the course home. */
  to: string
  label: string
}

/** Everything that differs between the exam courses. */
export interface CourseConfig {
  id: CourseId
  /** Exam code, e.g. "CLF-C02". */
  code: string
  /** Full certification name. */
  name: string
  /** URL prefix of every page in the course. */
  basePath: string
  /** localStorage key holding this course's progress document. */
  storageKey: string
  services: readonly AWSService[]
  /** Service ids counted in "x / total services". */
  serviceIds: ReadonlySet<string>
  /** Every id the progress store accepts (services plus framework words). */
  trackedIds: ReadonlySet<string>
  /** Ordered categories used by this course. */
  categories: readonly Category[]
  categoryCounts: Record<CategoryFilterValue, number>
  examKeywordsFor: (serviceId: string) => readonly string[]
  matchModes: readonly MatchMode[]
  /** Tabs always visible in the header. */
  mainLinks: readonly CourseLink[]
  /** Tabs under the "เพิ่มเติม" menu; empty hides the menu. */
  moreLinks: readonly CourseLink[]
  /** Whether the online leaderboard (backed by the Lambda API) applies. */
  hasOnlineLeaderboard: boolean
}

export const CLF_COURSE: CourseConfig = {
  id: 'clf',
  code: 'CLF-C02',
  name: 'AWS Certified Cloud Practitioner',
  basePath: '/clf',
  // Unchanged from before courses existed, so saved progress keeps working.
  storageKey: 'aws-flashcards-progress',
  services: awsServices,
  serviceIds: SERVICE_IDS,
  trackedIds: TRACKED_IDS,
  categories: CATEGORIES,
  categoryCounts,
  examKeywordsFor,
  matchModes: ['meaning', 'keyword', 'caf', 'waf'],
  mainLinks: [
    { to: '', label: 'หน้าแรก' },
    { to: '/learn', label: 'เรียนรู้' },
    { to: '/flashcards', label: 'Flash Cards' },
    { to: '/match', label: 'เกมจับคู่' },
    { to: '/leaderboard', label: 'อันดับออนไลน์' },
  ],
  moreLinks: [
    { to: '/quiz', label: 'ควิซ' },
    { to: '/well-architected', label: 'Well-Architected' },
    { to: '/caf', label: 'CAF' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/support', label: 'Support Plans' },
    { to: '/responsibility', label: 'Shared Responsibility' },
    { to: '/custom-match', label: 'จับคู่กำหนดเอง' },
  ],
  hasOnlineLeaderboard: true,
}

export const AIF_COURSE: CourseConfig = {
  id: 'aif',
  code: 'AIF-C01',
  name: 'AWS Certified AI Practitioner',
  basePath: '/aif',
  storageKey: 'aws-flashcards-aif-progress',
  services: aifServices,
  serviceIds: AIF_SERVICE_IDS,
  trackedIds: AIF_SERVICE_IDS,
  categories: AIF_CATEGORIES,
  categoryCounts: countByCategory(aifServices),
  examKeywordsFor: aifExamKeywordsFor,
  matchModes: ['meaning', 'keyword'],
  mainLinks: [
    { to: '', label: 'หน้าแรก' },
    { to: '/learn', label: 'เรียนรู้' },
    { to: '/flashcards', label: 'Flash Cards' },
    { to: '/match', label: 'เกมจับคู่' },
  ],
  moreLinks: [],
  hasOnlineLeaderboard: false,
}

export const COURSES: readonly CourseConfig[] = [CLF_COURSE, AIF_COURSE]
