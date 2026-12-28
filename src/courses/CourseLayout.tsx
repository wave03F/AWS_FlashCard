import { Suspense, useEffect } from 'react'
import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from '../components/layout/Header'
import { OnlineProvider } from '../hooks/OnlineProvider'
import { useLang } from '../i18n/LanguageContext'
import { ProgressProvider } from '../hooks/ProgressProvider'
import { useProgress } from '../hooks/useProgress'
import { useApplyTheme } from '../exam-prepper/journey/cosmeticsStore'
import { JourneyToasts } from '../exam-prepper/journey/JourneyUI'
import { CourseContext } from './CourseContext'
import type { CourseConfig } from './courses'
import { saveLastCourse } from './lastCourse'

interface CourseLayoutProps {
  course: CourseConfig
}

/**
 * Wraps every page of one course: its own progress store, the online
 * leaderboard when the course has one, the header, and the footer.
 */
export function CourseLayout({ course }: CourseLayoutProps) {
  useEffect(() => saveLastCourse(course.id), [course.id])

  const shell = <CourseShell course={course} />
  return (
    <CourseContext.Provider value={course}>
      <ProgressProvider>
        {course.hasOnlineLeaderboard ? <OnlineProvider>{shell}</OnlineProvider> : shell}
      </ProgressProvider>
    </CourseContext.Provider>
  )
}

function CourseShell({ course }: CourseLayoutProps) {
  const { summary } = useProgress()
  const { tr } = useLang()
  useApplyTheme()

  return (
    <div className="relative min-h-screen">
      <Header masteredCount={summary.masteredCount} totalCount={summary.totalServices} />
      <JourneyToasts />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {/* The header stays while the page's own code loads. */}
        <Suspense fallback={<p role="status" className="p-8 text-center text-sm font-semibold text-slate-600">…</p>}>
          <Outlet />
        </Suspense>
      </main>

      <Footer>
        {tr('Study reference for', 'ข้อมูลอ้างอิงสำหรับเตรียมสอบ')} {course.name} ({course.code}) ·{' '}
        {course.hasOnlineLeaderboard
          ? tr(
              'Progress is saved in your browser and only sent to the online leaderboard if you choose to join',
              'ความก้าวหน้าเก็บในเบราว์เซอร์ของคุณ และส่งขึ้นกระดานออนไลน์เฉพาะเมื่อคุณเลือกเข้าร่วม',
            )
          : tr(
              'Progress is saved in your browser, separate from other courses',
              'ความก้าวหน้าเก็บในเบราว์เซอร์ของคุณ แยกจากคอร์สอื่น',
            )}
      </Footer>
    </div>
  )
}

function Footer({ children }: { children: ReactNode }) {
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-8 print:hidden text-center text-xs font-medium text-slate-600">
      <p className="inline-block rounded-full bg-white/70 px-4 py-2">{children}</p>
    </footer>
  )
}
