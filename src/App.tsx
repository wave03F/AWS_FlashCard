import { Suspense, lazy } from 'react'
import type { ComponentType } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SkyBackground } from './components/layout/SkyBackground'
import { AIF_COURSE, CLF_COURSE, EXAM_ONLY_COURSES, ONLINE_LEADERBOARD_ENABLED } from './courses/courses'

/**
 * Every page is loaded on demand, so opening one page does not download the code of all the others
 * (the portal, the courses, Exam Prepper and the Architecture Sandbox each get their own chunk).
 */
function page<K extends string, P extends object>(load: () => Promise<Record<K, ComponentType<P>>>, name: K) {
  return lazy(() => load().then((module) => ({ default: module[name] })))
}

const CourseLayout = page(() => import('./courses/CourseLayout'), 'CourseLayout')
const ExamPrepperPage = page(() => import('./exam-prepper/ExamPrepperPage'), 'ExamPrepperPage')
const CafPage = page(() => import('./pages/CafPage'), 'CafPage')
const CustomMatchPage = page(() => import('./pages/CustomMatchPage'), 'CustomMatchPage')
const FlashCardPage = page(() => import('./pages/FlashCardPage'), 'FlashCardPage')
const HomePage = page(() => import('./pages/HomePage'), 'HomePage')
const LeaderboardPage = page(() => import('./pages/LeaderboardPage'), 'LeaderboardPage')
const LearnPage = page(() => import('./pages/LearnPage'), 'LearnPage')
const MatchGamePage = page(() => import('./pages/MatchGamePage'), 'MatchGamePage')
const PortalPage = page(() => import('./pages/PortalPage'), 'PortalPage')
const PricingPage = page(() => import('./pages/PricingPage'), 'PricingPage')
const QuizPage = page(() => import('./pages/QuizPage'), 'QuizPage')
const ResponsibilityPage = page(() => import('./pages/ResponsibilityPage'), 'ResponsibilityPage')
const SupportPlanPage = page(() => import('./pages/SupportPlanPage'), 'SupportPlanPage')
const TopicPage = page(() => import('./pages/TopicPage'), 'TopicPage')
const WellArchitectedPage = page(() => import('./pages/WellArchitectedPage'), 'WellArchitectedPage')
// The sandbox (and React Flow with it) is only downloaded when someone opens /sandbox.
const SandboxPage = lazy(() => import('./pages/SandboxPage'))

/** Cloud Practitioner pages that lived at the site root before courses existed. */
const LEGACY_CLF_PATHS = [
  'learn',
  'well-architected',
  'caf',
  'pricing',
  'support',
  'responsibility',
  'flashcards',
  'quiz',
  'match',
  'custom-match',
  'leaderboard',
] as const

/** Sends an old bookmark such as /flashcards?mode=review to /clf/flashcards?mode=review. */
function LegacyClfRedirect() {
  const { pathname, search, hash } = useLocation()
  return <Navigate to={`${CLF_COURSE.basePath}${pathname}${search}${hash}`} replace />
}

/** Shown for a moment while a page's code downloads. */
function PageFallback() {
  return (
    <p role="status" className="p-8 text-center text-sm font-semibold text-slate-600">
      …
    </p>
  )
}

export default function App() {
  return (
    <>
      <SkyBackground />
      <AppRoutes />
    </>
  )
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<PortalPage />} />
        {/* Opening /sandbox directly never loads this app (see main.tsx); this route serves in-app links. */}
        <Route path="/sandbox" element={<SandboxPage />} />

        <Route path={CLF_COURSE.basePath} element={<CourseLayout course={CLF_COURSE} />}>
          <Route index element={<HomePage />} />
          <Route path="learn" element={<LearnPage />} />
          <Route path="well-architected" element={<WellArchitectedPage />} />
          <Route path="caf" element={<CafPage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="support" element={<SupportPlanPage />} />
          <Route path="responsibility" element={<ResponsibilityPage />} />
          <Route path="flashcards" element={<FlashCardPage />} />
          <Route path="quiz" element={<QuizPage />} />
          <Route path="match" element={<MatchGamePage />} />
          <Route path="custom-match" element={<CustomMatchPage />} />
          {ONLINE_LEADERBOARD_ENABLED && <Route path="leaderboard" element={<LeaderboardPage />} />}
          <Route path="exam-prepper" element={<ExamPrepperPage />} />
          <Route path="*" element={<Navigate to={CLF_COURSE.basePath} replace />} />
        </Route>

        <Route path={AIF_COURSE.basePath} element={<CourseLayout course={AIF_COURSE} />}>
          <Route index element={<HomePage />} />
          <Route path="learn" element={<LearnPage />} />
          <Route path="flashcards" element={<FlashCardPage />} />
          <Route path="quiz" element={<QuizPage />} />
          <Route path="match" element={<MatchGamePage />} />
          <Route path="custom-match" element={<CustomMatchPage />} />
          <Route path="exam-prepper" element={<ExamPrepperPage />} />
          {AIF_COURSE.topics.map((topic) => (
            <Route key={topic.id} path={topic.id} element={<TopicPage key={topic.id} topic={topic} />} />
          ))}
          <Route path="*" element={<Navigate to={AIF_COURSE.basePath} replace />} />
        </Route>

        {/* Exam-prep-only courses: every path lands on Exam Prepper. */}
        {EXAM_ONLY_COURSES.map((course) => (
          <Route key={course.id} path={course.basePath} element={<CourseLayout course={course} />}>
            <Route path="exam-prepper" element={<ExamPrepperPage />} />
            <Route index element={<Navigate to={`${course.basePath}/exam-prepper`} replace />} />
            <Route path="*" element={<Navigate to={`${course.basePath}/exam-prepper`} replace />} />
          </Route>
        ))}

        {LEGACY_CLF_PATHS.map((path) => (
          <Route key={path} path={path} element={<LegacyClfRedirect />} />
        ))}

        {/* Unknown paths fall back to the course picker. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
