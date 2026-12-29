import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconBolt, IconExamTaker, IconMap, IconStopwatch } from '../components/ui/Icons'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import { COURSE_LOGOS } from '../courses/courseLogos'
import { useLang } from '../i18n/LanguageContext'
import { DEFAULT_EXAM_SETTINGS, DEFAULT_STUDY_SETTINGS, JOURNEY_SEARCH, MOCK_SEARCH, examSearch, lastUpdated, studySearch } from './examSettings'
import type { ExamSettings } from './examSettings'
import { useExamBank } from './questions'

/** Route segment of the Exam Prepper page inside each course. */
export const EXAM_PREPPER_PATH = '/exam-prepper'

interface ExamPrepperDialogProps {
  open: boolean
  onClose: () => void
}

type ToggleKey = Exclude<keyof ExamSettings, 'count'>

/** Formats "YYYY-MM-DD" as e.g. "23 Nov 2026" (or the Thai equivalent). */
function formatDate(iso: string, lang: 'en' | 'th'): string {
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** A pill on/off switch; the whole row is the hit area. */
function ToggleRow({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={[
        'flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left ring-2 transition-colors',
        checked ? 'bg-sky-50 ring-sky-300' : 'bg-white ring-slate-200 hover:bg-slate-50',
      ].join(' ')}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold text-slate-800">{label}</span>
        <span className="block text-xs text-slate-500">{hint}</span>
      </span>
      <span
        aria-hidden="true"
        className={[
          'relative h-7 w-12 shrink-0 rounded-full shadow-[inset_0_-3px_0_rgba(0,0,0,0.15)] transition-colors',
          checked ? 'bg-sky-500' : 'bg-gray-300',
        ].join(' ')}
      >
        <span
          className={[
            'absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left]',
            checked ? 'left-6' : 'left-1',
          ].join(' ')}
        />
      </span>
    </button>
  )
}

/** Exam setup dialog: bank info, session options, and the three ways in. */
export function ExamPrepperDialog({ open, onClose }: ExamPrepperDialogProps) {
  const course = useCourse()
  const coursePath = useCoursePath()
  const navigate = useNavigate()
  const { lang, tr } = useLang()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  const { bank, status } = useExamBank(course.id)
  const loading = status === 'loading'
  const total = bank.length
  const updated = lastUpdated(bank)
  const [settings, setSettings] = useState<ExamSettings>(DEFAULT_EXAM_SETTINGS)
  // The default size, but never above what the bank holds (banks smaller than 5 are possible).
  const [countText, setCountText] = useState(String(DEFAULT_EXAM_SETTINGS.count))
  useEffect(() => {
    if (total > 0) setCountText((text) => String(Math.min(Number.parseInt(text, 10) || DEFAULT_EXAM_SETTINGS.count, total)))
  }, [total])

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const typed = Number.parseInt(countText, 10) || 0
  const count = Math.min(Math.max(typed, 0), total)
  const canStart = total > 0 && count > 0
  const step = (delta: number) => setCountText(String(Math.min(Math.max(typed + delta, 1), Math.max(total, 1))))

  const go = (search: string) => {
    onClose()
    navigate(`${coursePath(EXAM_PREPPER_PATH)}${search}`)
  }

  const toggle = (key: ToggleKey) => setSettings((current) => ({ ...current, [key]: !current[key] }))

  const options: { key: ToggleKey; label: string; hint: string }[] = [
    {
      key: 'showAnswer',
      label: tr('Display correct answer after answering', 'แสดงคำตอบที่ถูกหลังตอบ'),
      hint: tr('See right and wrong right away', 'รู้ทันทีว่าถูกหรือผิด'),
    },
    {
      key: 'showDiscussion',
      label: tr('Display discussion after answering', 'แสดงคำอธิบายหลังตอบ'),
      hint: tr('Read why each answer is right', 'อ่านเหตุผลของคำตอบแต่ละข้อ'),
    },
    {
      key: 'mostRecent',
      label: tr('Use most recent questions', 'ใช้ข้อสอบล่าสุด'),
      hint: tr('Take the newest questions instead of a random mix', 'เอาข้อที่เพิ่มล่าสุดแทนการสุ่ม'),
    },
    {
      key: 'chronological',
      label: tr('Show questions chronologically', 'เรียงข้อตามลำดับเวลา'),
      hint: tr('Keep the order they were added in', 'เรียงตามลำดับที่เพิ่มเข้าคลัง'),
    },
  ]

  const stepButton =
    'grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-xl font-black text-slate-700 ring-2 ring-slate-200 transition-colors hover:bg-sky-50 disabled:opacity-40'
  const outlineButton =
    'inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-extrabold text-slate-700 ring-2 ring-sky-300 shadow-[0_3px_0_rgba(22,80,140,0.18)] transition-colors hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (event.target === event.currentTarget) onClose()
      }}
      className="max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-white p-0 text-slate-900 shadow-xl ring-4 ring-white backdrop:bg-sky-950/55 backdrop:backdrop-blur-sm"
    >
      {/* Header strip in the Exam Prepper gradient. */}
      <div className="prepper-glow relative flex items-center gap-3 px-5 py-4 text-white sm:gap-4 sm:px-6 sm:py-5">
        <img src={COURSE_LOGOS[course.id]} alt="" aria-hidden="true" className="h-12 w-12 shrink-0 drop-shadow-[0_3px_0_rgba(0,0,0,0.2)] sm:h-16 sm:w-16" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-white/85">
            <IconExamTaker className="h-5 w-5" /> Exam Prepper
          </p>
          <h2 id={titleId} className="mt-0.5 text-base font-black leading-tight sm:text-xl">
            {course.name} <span className="whitespace-nowrap">{course.code}</span>
          </h2>
          <p className="text-sm font-semibold text-white/85">Amazon</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={tr('Close', 'ปิด')}
          className="grid h-10 w-10 shrink-0 place-items-center self-start rounded-full bg-white/20 ring-2 ring-white/50 transition-colors hover:bg-white/30"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col gap-5 p-6">
        {/* Bank info as stat tiles, like the course home page. */}
        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-sky-50 px-4 py-3 ring-2 ring-sky-100">
            <dt className="text-xs font-bold text-sky-700">{tr('Total questions available', 'จำนวนข้อทั้งหมด')}</dt>
            <dd className="mt-0.5 text-3xl font-black tabular-nums text-slate-900">{loading ? '…' : total}</dd>
          </div>
          <div className="rounded-2xl bg-amber-50 px-4 py-3 ring-2 ring-amber-100">
            <dt className="text-xs font-bold text-amber-700">{tr('Last updated', 'อัปเดตล่าสุด')}</dt>
            <dd className="mt-1.5 text-lg font-black text-slate-900">{updated === null ? '—' : formatDate(updated, lang)}</dd>
          </div>
        </dl>

        {/* Number of questions with a stepper. */}
        <div className="flex items-center gap-4">
          <label htmlFor={`${titleId}-count`} className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold text-slate-800">{tr('Number of questions', 'จำนวนข้อ')}</span>
            <span className="block text-xs text-slate-500">
              {total > 0 ? tr(`Up to ${total}`, `สูงสุด ${total} ข้อ`) : tr('No questions yet', 'ยังไม่มีข้อสอบ')}
            </span>
          </label>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => step(-1)} disabled={typed <= 1} aria-label={tr('Fewer questions', 'ลดจำนวนข้อ')} className={stepButton}>
              −
            </button>
            <input
              id={`${titleId}-count`}
              type="number"
              inputMode="numeric"
              min={1}
              max={Math.max(total, 1)}
              value={countText}
              onChange={(event) => setCountText(event.target.value)}
              className="h-11 w-20 rounded-xl border-0 bg-slate-50 text-center text-xl font-black tabular-nums text-slate-900 ring-2 ring-slate-200 [appearance:textfield] focus:outline-none focus:ring-sky-400 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button type="button" onClick={() => step(1)} disabled={total > 0 && typed >= total} aria-label={tr('More questions', 'เพิ่มจำนวนข้อ')} className={stepButton}>
              +
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {options.map((option) => (
            <ToggleRow
              key={option.key}
              label={option.label}
              hint={option.hint}
              checked={settings[option.key]}
              onChange={() => toggle(option.key)}
            />
          ))}
        </div>

        {loading && (
          <p role="status" className="rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-900 ring-2 ring-sky-100">
            {tr('Loading the question bank…', 'กำลังโหลดคลังข้อสอบ…')}
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-2 ring-red-200">
            {tr('Could not load the questions. Check your connection and reload the page.', 'โหลดข้อสอบไม่สำเร็จ ตรวจการเชื่อมต่อแล้วโหลดหน้าใหม่')}
          </p>
        )}
        {status === 'ready' && total === 0 && (
          <p role="status" className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 ring-2 ring-amber-200">
            {tr('No questions in this bank yet. Check back soon.', 'ยังไม่มีข้อสอบในคลังนี้ แวะกลับมาเร็ว ๆ นี้')}
          </p>
        )}

        <div className="flex flex-col gap-3">
          <button
            type="button"
            disabled={!canStart}
            onClick={() => go(examSearch('exam', { ...settings, count }))}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-3.5 text-lg text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <IconBolt className="h-5 w-5" />
            {tr('Generate exam', 'สร้างชุดข้อสอบ')}
            {canStart && <span className="text-sm font-bold opacity-90">· {count}</span>}
          </button>
          <button
            type="button"
            disabled={total === 0}
            onClick={() => go(MOCK_SEARCH)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-base font-extrabold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <IconStopwatch /> {tr('Mock exam', 'สอบจำลองเหมือนจริง')}
            <span className="text-xs font-bold opacity-90">
              {tr(
                `· ${course.mockExam.questions} questions · ${course.mockExam.minutes} min`,
                `· ${course.mockExam.questions} ข้อ · ${course.mockExam.minutes} นาที`,
              )}
            </span>
          </button>
          <button
            type="button"
            disabled={total === 0}
            onClick={() => go(JOURNEY_SEARCH)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-base font-extrabold text-white transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <IconMap /> Cloud Journey
            <span className="text-xs font-bold opacity-90">{tr('· stages, missions, badges', '· ด่าน ภารกิจ เหรียญรางวัล')}</span>
          </button>
          <button
            type="button"
            disabled={total === 0}
            onClick={() => go(studySearch(DEFAULT_STUDY_SETTINGS))}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-base font-extrabold text-white transition-colors hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            {tr('Study mode', 'โหมดทบทวน')}
            <span className="text-xs font-bold opacity-90">{tr('· highlights + explanations', '· ไฮไลท์คำใบ้ + คำอธิบาย')}</span>
          </button>
          <div className="flex gap-3">
            <button type="button" disabled={total === 0} onClick={() => go(examSearch('all', settings))} className={outlineButton}>
              {tr('View all questions', 'ดูข้อทั้งหมด')}
            </button>
            <button
              type="button"
              disabled={total === 0}
              onClick={() => go(examSearch('all', settings, true))}
              aria-label={tr('Download all questions as PDF', 'ดาวน์โหลดข้อทั้งหมดเป็น PDF')}
              className={outlineButton}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-red-500" fill="currentColor">
                <path d="M11 3h2v9.6l3.3-3.3 1.4 1.4L12 16.4l-5.7-5.7 1.4-1.4L11 12.6zM4 18h16v3H4z" />
              </svg>
              PDF
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
