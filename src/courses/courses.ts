import { aifExamKeywordsFor } from '../data/aif/aifExamKeywords'
import { AIF_MATCH_PRESETS, aifMatchDecks, aifMatchGroupById } from '../data/aif/aifMatchDecks'
import { aifQuizQuestions } from '../data/aif/aifQuiz'
import { AIF_SERVICE_IDS, aifServices } from '../data/aif/aifServices'
import { AIF_TOPICS } from '../data/aif/topics'
import { SERVICE_IDS, awsServices, categoryCounts, countByCategory } from '../data/awsServices'
import { examKeywordsFor } from '../data/examKeywords'
import { TRACKED_IDS } from '../data/frameworkMatch'
import type { MatchPreset } from '../data/matchDecks'
import { MATCH_PRESETS, matchDecks, matchGroupById } from '../data/matchDecks'
import { quizQuestions } from '../data/quizQuestions'
import type { Topic } from '../data/topics/topicTypes'
import type {
  AWSService,
  Category,
  CategoryFilterValue,
  MatchDeck,
  MatchGroup,
  MatchMode,
  QuizDomain,
  QuizQuestion,
} from '../types'
import { AIF_CATEGORIES, AIF_QUIZ_DOMAINS, CATEGORIES, QUIZ_DOMAINS } from '../types'

export type CourseId = 'clf' | 'aif'

export interface CourseLink {
  /** Path relative to the course base, e.g. "/learn". "" is the course home. */
  to: string
  /** English label (default language). */
  label: string
  /** Thai label. */
  labelTh: string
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
  /** Tabs under the "More" menu; empty hides the menu. */
  moreLinks: readonly CourseLink[]
  /** Whether the online leaderboard (backed by the Lambda API) applies. */
  hasOnlineLeaderboard: boolean
  /** Scenario quiz bank and its exam domains, in exam-guide order. */
  quiz: { questions: readonly QuizQuestion[]; domains: readonly QuizDomain[] }
  /** Decks, lookup and quick-start presets of the Custom Match builder. */
  matchDecks: readonly MatchDeck[]
  matchGroupById: ReadonlyMap<string, MatchGroup>
  matchPresets: readonly MatchPreset[]
  /** Data-driven topic pages (route = topic id). CLF uses hand-built pages instead. */
  topics: readonly Topic[]
  /** Real exam format used by the Exam Prepper mock exam. */
  mockExam: MockExamFormat
}

/** Length, time limit and passing score of the real exam (from the AWS exam guide). */
export interface MockExamFormat {
  questions: number
  minutes: number
  /** Extra minutes of the "English as a second language" accommodation. */
  extraMinutes: number
  /** Passing score on AWS's 100-1000 scale. */
  passScore: number
}

/** Foundational exams (CLF-C02, AIF-C01): 65 questions, 90 minutes, 700 to pass. */
const FOUNDATIONAL_EXAM: MockExamFormat = { questions: 65, minutes: 90, extraMinutes: 30, passScore: 700 }

/**
 * The online leaderboard needs the Lambda API, which is not deployed yet. It stays
 * hidden (menu, page, footer note) until the build sets VITE_ONLINE_LEADERBOARD=on.
 */
export const ONLINE_LEADERBOARD_ENABLED: boolean = import.meta.env.VITE_ONLINE_LEADERBOARD === 'on'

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
    { to: '', label: 'Home', labelTh: 'หน้าแรก' },
    { to: '/learn', label: 'Learn', labelTh: 'เรียนรู้' },
    { to: '/flashcards', label: 'Flash Cards', labelTh: 'Flash Cards' },
    { to: '/match', label: 'Match Game', labelTh: 'เกมจับคู่' },
    ...(ONLINE_LEADERBOARD_ENABLED ? [{ to: '/leaderboard', label: 'Leaderboard', labelTh: 'อันดับออนไลน์' }] : []),
  ],
  moreLinks: [
    { to: '/quiz', label: 'Quiz', labelTh: 'ควิซ' },
    { to: '/well-architected', label: 'Well-Architected', labelTh: 'Well-Architected' },
    { to: '/caf', label: 'CAF', labelTh: 'CAF' },
    { to: '/pricing', label: 'Pricing', labelTh: 'Pricing' },
    { to: '/support', label: 'Support Plans', labelTh: 'Support Plans' },
    { to: '/responsibility', label: 'Shared Responsibility', labelTh: 'Shared Responsibility' },
    { to: '/custom-match', label: 'Custom Match', labelTh: 'จับคู่กำหนดเอง' },
  ],
  hasOnlineLeaderboard: ONLINE_LEADERBOARD_ENABLED,
  quiz: { questions: quizQuestions, domains: QUIZ_DOMAINS },
  matchDecks,
  matchGroupById,
  matchPresets: MATCH_PRESETS,
  topics: [],
  mockExam: FOUNDATIONAL_EXAM,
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
    { to: '', label: 'Home', labelTh: 'หน้าแรก' },
    { to: '/learn', label: 'Learn', labelTh: 'เรียนรู้' },
    { to: '/flashcards', label: 'Flash Cards', labelTh: 'Flash Cards' },
    { to: '/match', label: 'Match Game', labelTh: 'เกมจับคู่' },
  ],
  moreLinks: [
    { to: '/quiz', label: 'Quiz', labelTh: 'ควิซ' },
    ...AIF_TOPICS.map((topic) => ({ to: `/${topic.id}`, label: topic.title, labelTh: topic.title })),
    { to: '/custom-match', label: 'Custom Match', labelTh: 'จับคู่กำหนดเอง' },
  ],
  hasOnlineLeaderboard: false,
  quiz: { questions: aifQuizQuestions, domains: AIF_QUIZ_DOMAINS },
  matchDecks: aifMatchDecks,
  matchGroupById: aifMatchGroupById,
  matchPresets: AIF_MATCH_PRESETS,
  topics: AIF_TOPICS,
  mockExam: FOUNDATIONAL_EXAM,
}

export const COURSES: readonly CourseConfig[] = [CLF_COURSE, AIF_COURSE]
