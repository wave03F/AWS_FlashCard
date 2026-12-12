import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SkyBackground } from './components/layout/SkyBackground'
import { CourseLayout } from './courses/CourseLayout'
import { ExamPrepperPage } from './exam-prepper/ExamPrepperPage'
import { AIF_COURSE, CLF_COURSE, EXAM_ONLY_COURSES, ONLINE_LEADERBOARD_ENABLED } from './courses/courses'
import { CafPage } from './pages/CafPage'
import { CustomMatchPage } from './pages/CustomMatchPage'
import { FlashCardPage } from './pages/FlashCardPage'
import { HomePage } from './pages/HomePage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { LearnPage } from './pages/LearnPage'
import { MatchGamePage } from './pages/MatchGamePage'
import { PortalPage } from './pages/PortalPage'
import { PricingPage } from './pages/PricingPage'
import { QuizPage } from './pages/QuizPage'
import { ResponsibilityPage } from './pages/ResponsibilityPage'
import { SupportPlanPage } from './pages/SupportPlanPage'
import { TopicPage } from './pages/TopicPage'
import { WellArchitectedPage } from './pages/WellArchitectedPage'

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
    <Routes>
      <Route path="/" element={<PortalPage />} />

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
  )
}
