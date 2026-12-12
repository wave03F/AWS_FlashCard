import { useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCourse, useCoursePath } from '../../courses/CourseContext'
import { COURSE_LOGOS } from '../../courses/courseLogos'
import { useLang } from '../../i18n/LanguageContext'
import { ExamPrepperHeaderButton } from '../../exam-prepper/ExamPrepperButton'
import { PracticeBadge } from '../../exam-prepper/GameBits'
import { EXAM_PREPPER_PATH } from '../../exam-prepper/ExamPrepperDialog'
import { JOURNEY_SEARCH } from '../../exam-prepper/examSettings'
import { LevelChip } from '../../exam-prepper/journey/JourneyUI'
import { LanguageToggle } from '../ui/LanguageToggle'

interface HeaderProps {
  masteredCount: number
  totalCount: number
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-full px-4 py-2 text-sm font-bold transition-colors',
    isActive
      ? 'bg-orange-500 text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)]'
      : 'text-slate-700 hover:bg-sky-100 hover:text-slate-900',
  ].join(' ')

/** Sticky top bar with the CLOUD JUNIOR logo, navigation, and a mastered counter. */
export function Header({ masteredCount, totalCount }: HeaderProps) {
  const { pathname } = useLocation()
  const course = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()
  const moreRef = useRef<HTMLDetailsElement>(null)
  const isMoreActive = course.moreLinks.some((link) => coursePath(link.to) === pathname)

  // Close the "more" menu after navigating, or when clicking anywhere else.
  useEffect(() => {
    moreRef.current?.removeAttribute('open')
  }, [pathname])

  useEffect(() => {
    const close = (event: MouseEvent) => {
      const menu = moreRef.current
      if (menu !== null && !menu.contains(event.target as Node)) menu.removeAttribute('open')
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])

  return (
    <header className="sticky top-0 z-20 print:hidden border-b-4 border-sky-300 bg-white/90 shadow-md backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <NavLink
          to={course.examOnly ? coursePath('/exam-prepper') : coursePath()}
          className="flex items-center gap-3"
          aria-label={tr('Back to course home', 'กลับไปหน้าแรกของคอร์ส')}
        >
          <img
            src={COURSE_LOGOS[course.id]}
            alt=""
            aria-hidden="true"
            width={56}
            height={56}
            className="h-14 w-14 drop-shadow-[0_3px_0_rgba(22,80,140,0.25)]"
          />
          <span className="leading-tight">
            <span className="title-pop block text-xl leading-none">Cloud Junior</span>
            <span className="mt-1.5 block text-xs font-semibold text-slate-600">
              {tr('Exam prep', 'เตรียมสอบ')} {course.code}
            </span>
          </span>
        </NavLink>

        <nav aria-label={tr('Main menu', 'เมนูหลัก')} className="flex flex-wrap items-center gap-1">
          {course.mainLinks.map((link) => (
            <NavLink
              key={link.to}
              to={coursePath(link.to)}
              end={link.to === ''}
              className={linkClass}
            >
              {tr(link.label, link.labelTh)}
            </NavLink>
          ))}
          {course.moreLinks.length > 0 && (
            <details ref={moreRef} className="relative">
              <summary
                className={[
                  'cursor-pointer list-none rounded-full px-4 py-2 text-sm font-bold transition-colors [&::-webkit-details-marker]:hidden',
                  isMoreActive
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-700 hover:bg-sky-100 hover:text-slate-900',
                ].join(' ')}
              >
                {tr('More', 'เพิ่มเติม')} <span aria-hidden="true">▾</span>
              </summary>
              <div className="absolute left-0 z-30 mt-2 flex min-w-48 flex-col gap-0.5 rounded-2xl bg-white p-2 shadow-lg ring-2 ring-sky-200">
                {course.moreLinks.map((link) => (
                  <NavLink key={link.to} to={coursePath(link.to)} className={linkClass}>
                    {tr(link.label, link.labelTh)}
                  </NavLink>
                ))}
              </div>
            </details>
          )}
          <span className="ml-1">
            <ExamPrepperHeaderButton />
          </span>
        </nav>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
          <Link
            to={`${coursePath(EXAM_PREPPER_PATH)}${JOURNEY_SEARCH}`}
            className="rounded-full bg-white px-2.5 py-1 shadow-sm ring-1 ring-violet-200 hover:bg-violet-50"
            aria-label="Cloud Journey"
          >
            <LevelChip />
          </Link>
          <PracticeBadge />
          {totalCount > 0 && (
            <p className="rounded-full bg-sunny-300 px-3 py-1 text-sm font-bold text-slate-900 shadow-[inset_0_-3px_0_rgba(0,0,0,0.12)]">
              {tr('Mastered', 'จำได้แล้ว')}{' '}
              <strong className="tabular-nums">
                {masteredCount}/{totalCount}
              </strong>{' '}
              {tr('services', 'บริการ')}
            </p>
          )}
          <LanguageToggle />
          <Link
            to="/#courses"
            aria-label={tr('Back to course picker', 'กลับไปหน้าเลือกคอร์ส')}
            className="rounded-full bg-white px-4 py-2 text-xs font-extrabold text-slate-700 ring-2 ring-sky-300 transition-colors hover:bg-sky-100"
          >
            {tr('Change course', 'เปลี่ยนคอร์ส')}
          </Link>
        </div>
      </div>
    </header>
  )
}
