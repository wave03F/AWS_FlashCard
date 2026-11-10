import { useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCourse, useCoursePath } from '../../courses/CourseContext'

interface HeaderProps {
  masteredCount: number
  totalCount: number
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-orange-50 text-orange-600'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  ].join(' ')

/** Sticky top bar with the course title, navigation, and a mastered counter. */
export function Header({ masteredCount, totalCount }: HeaderProps) {
  const { pathname } = useLocation()
  const course = useCourse()
  const coursePath = useCoursePath()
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
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <NavLink to={coursePath()} className="flex items-center gap-2" aria-label="กลับไปหน้าแรกของคอร์ส">
          <span
            aria-hidden="true"
            className={[
              'grid h-9 w-9 place-items-center rounded-lg text-sm font-bold text-white',
              course.id === 'aif' ? 'bg-fuchsia-600' : 'bg-orange-500',
            ].join(' ')}
          >
            {course.id === 'aif' ? 'AI' : 'AWS'}
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold text-slate-800">Flash Cards</span>
            <span className="block text-xs text-slate-500">เตรียมสอบ {course.code}</span>
          </span>
        </NavLink>

        <nav aria-label="เมนูหลัก" className="flex flex-wrap items-center gap-1">
          {course.mainLinks.map((link) => (
            <NavLink
              key={link.to}
              to={coursePath(link.to)}
              end={link.to === ''}
              className={linkClass}
            >
              {link.label}
            </NavLink>
          ))}

          {course.moreLinks.length > 0 && (
            <details ref={moreRef} className="relative">
              <summary
                className={[
                  'cursor-pointer list-none rounded-lg px-3 py-2 text-sm font-medium transition-colors [&::-webkit-details-marker]:hidden',
                  isMoreActive
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                ].join(' ')}
              >
                เพิ่มเติม <span aria-hidden="true">▾</span>
              </summary>
              <div className="absolute left-0 z-30 mt-1 flex min-w-48 flex-col gap-0.5 rounded-xl bg-white p-1.5 shadow-lg ring-1 ring-slate-200">
                {course.moreLinks.map((link) => (
                  <NavLink key={link.to} to={coursePath(link.to)} className={linkClass}>
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </details>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <p className="text-sm text-slate-500">
            จำได้แล้ว{' '}
            <strong className="tabular-nums text-indigo-600">
              {masteredCount}/{totalCount}
            </strong>{' '}
            บริการ
          </p>
          <Link
            to="/"
            aria-label="กลับไปหน้าเลือกคอร์ส"
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-100"
          >
            เปลี่ยนคอร์ส
          </Link>
        </div>
      </div>
    </header>
  )
}
