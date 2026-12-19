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

export const COURSE_IDS = ['clf', 'aif', 'saa', 'dva', 'soa', 'dea'] as const
export type CourseId = (typeof COURSE_IDS)[number]

/** One content domain of the exam guide; questions refer to it with `Domain: <id>`. */
export interface ExamDomain {
  id: string
  en: string
  th: string
  /** Share of scored content, in percent. */
  weight: number
}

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
  /**
   * Exam-prep-only course: no services, flash cards, games or quiz yet. The course
   * home goes straight to Exam Prepper and the header hides the service counter.
   */
  examOnly?: boolean
  /** Exam domains for the per-domain breakdown of the mock exam result. */
  examDomains?: readonly ExamDomain[]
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

/** Associate exams (from the AWS exam guides): 65 questions (50 scored), 130 minutes, 720 to pass. */
const ASSOCIATE_EXAM: MockExamFormat = { questions: 65, minutes: 130, extraMinutes: 30, passScore: 720 }

/** An exam-prep-only course: Exam Prepper and the mock exam, no services, games or quiz. */
function examOnlyCourse(
  course: Pick<CourseConfig, 'id' | 'code' | 'name' | 'mockExam'> & { examDomains: readonly ExamDomain[] },
): CourseConfig {
  return {
    ...course,
    basePath: `/${course.id}`,
    storageKey: `aws-flashcards-${course.id}-progress`,
    services: [],
    serviceIds: new Set(),
    trackedIds: new Set(),
    categories: [],
    categoryCounts: countByCategory([]),
    examKeywordsFor: () => [],
    matchModes: [],
    mainLinks: [],
    moreLinks: [],
    hasOnlineLeaderboard: false,
    quiz: { questions: [], domains: [] },
    matchDecks: [],
    matchGroupById: new Map(),
    matchPresets: [],
    topics: [],
    examOnly: true,
  }
}

export const SAA_COURSE = examOnlyCourse({
  id: 'saa',
  code: 'SAA-C03',
  name: 'AWS Certified Solutions Architect - Associate',
  mockExam: ASSOCIATE_EXAM,
  examDomains: [
    { id: 'secure', en: 'Design Secure Architectures', th: 'ออกแบบสถาปัตยกรรมที่ปลอดภัย', weight: 30 },
    { id: 'resilient', en: 'Design Resilient Architectures', th: 'ออกแบบสถาปัตยกรรมที่ทนทาน', weight: 26 },
    { id: 'performance', en: 'Design High-Performing Architectures', th: 'ออกแบบสถาปัตยกรรมประสิทธิภาพสูง', weight: 24 },
    { id: 'cost', en: 'Design Cost-Optimized Architectures', th: 'ออกแบบสถาปัตยกรรมที่คุ้มค่า', weight: 20 },
  ],
})

export const DVA_COURSE = examOnlyCourse({
  id: 'dva',
  code: 'DVA-C02',
  name: 'AWS Certified Developer - Associate',
  mockExam: ASSOCIATE_EXAM,
  examDomains: [
    { id: 'development', en: 'Development with AWS Services', th: 'พัฒนาแอปด้วยบริการ AWS', weight: 32 },
    { id: 'security', en: 'Security', th: 'ความปลอดภัย', weight: 26 },
    { id: 'deployment', en: 'Deployment', th: 'การ deploy', weight: 24 },
    { id: 'troubleshooting', en: 'Troubleshooting and Optimization', th: 'แก้ปัญหาและปรับประสิทธิภาพ', weight: 18 },
  ],
})

/** SOA-C03 was renamed from SysOps Administrator to CloudOps Engineer; the exam code stayed SOA. */
export const SOA_COURSE = examOnlyCourse({
  id: 'soa',
  code: 'SOA-C03',
  name: 'AWS Certified CloudOps Engineer - Associate',
  mockExam: ASSOCIATE_EXAM,
  examDomains: [
    { id: 'monitoring', en: 'Monitoring, Logging, Analysis, Remediation, and Performance Optimization', th: 'มอนิเตอร์ log วิเคราะห์ แก้ไข และปรับประสิทธิภาพ', weight: 22 },
    { id: 'reliability', en: 'Reliability and Business Continuity', th: 'ความเสถียรและความต่อเนื่องทางธุรกิจ', weight: 22 },
    { id: 'deployment', en: 'Deployment, Provisioning, and Automation', th: 'การ deploy, provisioning และ automation', weight: 22 },
    { id: 'security', en: 'Security and Compliance', th: 'ความปลอดภัยและ compliance', weight: 16 },
    { id: 'networking', en: 'Networking and Content Delivery', th: 'เครือข่ายและการส่งคอนเทนต์', weight: 18 },
  ],
})

export const DEA_COURSE = examOnlyCourse({
  id: 'dea',
  code: 'DEA-C01',
  name: 'AWS Certified Data Engineer - Associate',
  mockExam: ASSOCIATE_EXAM,
  examDomains: [
    { id: 'ingestion', en: 'Data Ingestion and Transformation', th: 'นำเข้าและแปลงข้อมูล', weight: 34 },
    { id: 'store', en: 'Data Store Management', th: 'จัดการที่เก็บข้อมูล', weight: 26 },
    { id: 'operations', en: 'Data Operations and Support', th: 'ดูแลและสนับสนุนงานข้อมูล', weight: 22 },
    { id: 'security', en: 'Data Security and Governance', th: 'ความปลอดภัยและธรรมาภิบาลข้อมูล', weight: 18 },
  ],
})

/**
 * Exam-prep-only courses, in portal order.
 * The Associate courses are switched off for now (their question banks are empty). To bring them
 * back, swap in the commented line below and uncomment the "associate" group in PortalPage.tsx.
 */
export const EXAM_ONLY_COURSES: readonly CourseConfig[] = []
// export const EXAM_ONLY_COURSES: readonly CourseConfig[] = [SAA_COURSE, DVA_COURSE, SOA_COURSE, DEA_COURSE]

export const COURSES: readonly CourseConfig[] = [CLF_COURSE, AIF_COURSE, ...EXAM_ONLY_COURSES]
