import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { IconBolt } from '../components/ui/Icons'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import { useLang } from '../i18n/LanguageContext'
import { EXAM_PREPPER_PATH, ExamPrepperDialog } from './ExamPrepperDialog'
import { EXAM_QUESTIONS } from './questions'

function NewBadge() {
  return (
    <span className="rounded-full bg-sunny-300 px-1.5 py-0.5 text-[10px] font-black uppercase leading-none tracking-wide text-slate-900">
      New
    </span>
  )
}

/** Compact, highlighted pill for the header; opens the exam setup dialog. */
export function ExamPrepperHeaderButton() {
  const coursePath = useCoursePath()
  const { pathname } = useLocation()
  const { tr } = useLang()
  const [open, setOpen] = useState(false)
  const isActive = pathname === coursePath(EXAM_PREPPER_PATH)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={tr('Open Exam Prepper', 'เปิด Exam Prepper')}
        className={[
          'prepper-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-white',
          isActive ? 'ring-4 ring-fuchsia-200' : '',
        ].join(' ')}
      >
        <IconBolt className="h-4 w-4" />
        Exam Prepper
        <NewBadge />
      </button>
      <ExamPrepperDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}

/** Large banner for the course home page; opens the exam setup dialog. */
export function ExamPrepperBanner() {
  const course = useCourse()
  const { tr } = useLang()
  const [open, setOpen] = useState(false)
  const count = EXAM_QUESTIONS[course.id].length

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={tr(`Open Exam Prepper for ${course.code}`, `เปิด Exam Prepper ของ ${course.code}`)}
        className="prepper-glow group flex w-full flex-wrap items-center gap-5 rounded-2xl p-6 text-left text-white sm:p-7"
      >
        <span
          aria-hidden="true"
          className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/20 ring-2 ring-white/40"
        >
          <IconBolt className="h-10 w-10" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-tight sm:text-3xl">Exam Prepper</span>
            <NewBadge />
          </span>
          <span className="mt-1 block text-sm font-semibold text-white/90">
            {tr(
              `Exam-style question bank for ${course.code}${count > 0 ? ` · ${count} questions` : ''}`,
              `คลังข้อสอบแนว ${course.code}${count > 0 ? ` · ${count} ข้อ` : ''}`,
            )}
          </span>
        </span>
        <span className="rounded-full bg-white px-5 py-2.5 text-sm font-black text-fuchsia-700 shadow-md transition-transform group-hover:translate-x-1">
          {tr('Start', 'เริ่มเลย')} →
        </span>
      </button>
      <ExamPrepperDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}
