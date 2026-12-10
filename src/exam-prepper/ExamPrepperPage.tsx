import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { IconBolt, IconCheck, IconCross } from '../components/ui/Icons'
import { useCourse } from '../courses/CourseContext'
import { useLang } from '../i18n/LanguageContext'
import { ExamPrepperDialog } from './ExamPrepperDialog'
import { buildExam, chronologicalOrder, isAnswerCorrect, parseExamSearch } from './examSettings'
import type { ExamSettings } from './examSettings'
import { EXAM_QUESTIONS } from './questions'
import type { ExamQuestion } from './types'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

/** Exam Prepper page. The query string (set by the dialog) decides what it shows. */
export function ExamPrepperPage() {
  const course = useCourse()
  const { search, key } = useLocation()
  const { view, settings, print } = useMemo(() => parseExamSearch(search), [search])
  const bank = EXAM_QUESTIONS[course.id]

  // `key` changes on every navigation, so generating the same setup again starts a fresh exam.
  if (view === 'exam' && bank.length > 0) return <ExamSession key={key} bank={bank} settings={settings} />
  if (view === 'all' && bank.length > 0) return <AllQuestions bank={bank} print={print} />
  return <Intro bank={bank} />
}

function Intro({ bank }: { bank: readonly ExamQuestion[] }) {
  const course = useCourse()
  const { tr } = useLang()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <section className="prepper-glow rounded-2xl p-7 text-white shadow-lg sm:p-9">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white/85">
          <IconBolt className="h-5 w-5" /> {course.name}
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Exam Prepper</h1>
        <p className="mt-2 max-w-2xl text-base font-medium text-white/90">
          {tr(
            `An exam-style question bank for ${course.code}, with more practice features on the way.`,
            `คลังข้อสอบแนว ${course.code} พร้อมฟีเจอร์ฝึกเพิ่มเติมที่กำลังจะมา`,
          )}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <p className="inline-flex items-baseline gap-2 rounded-xl bg-white/15 px-4 py-2 ring-1 ring-white/30">
            <span className="text-3xl font-black tabular-nums">{bank.length}</span>
            <span className="text-sm font-semibold">{tr('questions in the bank', 'ข้อในคลัง')}</span>
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            className="rounded-full bg-white px-5 py-2.5 text-sm font-black text-fuchsia-700 shadow-md"
          >
            {tr('Set up an exam', 'ตั้งค่าชุดข้อสอบ')} →
          </button>
        </div>
      </section>

      {bank.length === 0 && (
        <section className="rounded-xl bg-white p-8 text-center shadow-md ring-1 ring-slate-200">
          <h2 className="text-xl font-bold text-slate-900">{tr('Coming soon', 'เร็ว ๆ นี้')}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {tr(
              `The ${course.code} question bank is being prepared. Check back soon.`,
              `กำลังเตรียมคลังข้อสอบของ ${course.code} แวะกลับมาเร็ว ๆ นี้`,
            )}
          </p>
        </section>
      )}

      <ExamPrepperDialog open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

/** One exam session: answer, optionally see the result and discussion, then a score. */
function ExamSession({ bank, settings }: { bank: readonly ExamQuestion[]; settings: ExamSettings }) {
  const { tr } = useLang()
  const [questions, setQuestions] = useState(() => buildExam(bank, settings))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [answers, setAnswers] = useState<number[][]>([])
  const [finished, setFinished] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  /** Deals a fresh exam with the same settings and starts from question 1. */
  const retry = () => {
    setQuestions(buildExam(bank, settings))
    setIndex(0)
    setPicked([])
    setSubmitted(false)
    setAnswers([])
    setFinished(false)
    window.scrollTo({ top: 0 })
  }

  const current = questions[index]
  const isMulti = current !== undefined && current.correct.length > 1

  const togglePick = (choice: number) => {
    if (submitted) return
    setPicked((list) =>
      isMulti ? (list.includes(choice) ? list.filter((c) => c !== choice) : [...list, choice]) : [choice],
    )
  }

  const submit = () => {
    if (picked.length === 0 || current === undefined) return
    setAnswers((list) => [...list, picked])
    // Without instant feedback there is nothing to read, so go straight on.
    if (settings.showAnswer || settings.showDiscussion) setSubmitted(true)
    else advance()
  }

  const advance = () => {
    setPicked([])
    setSubmitted(false)
    if (index + 1 >= questions.length) setFinished(true)
    else setIndex((value) => value + 1)
  }

  if (finished || current === undefined) {
    const score = questions.filter((q, i) => isAnswerCorrect(q, answers[i] ?? [])).length
    const percent = questions.length === 0 ? 0 : Math.round((score / questions.length) * 100)
    const actions = (
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={retry}
          className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-6 py-3 text-base text-white hover:bg-orange-600"
        >
          <IconBolt className="h-5 w-5" />
          {tr('Try again', 'ทำใหม่อีกครั้ง')}
        </button>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          aria-haspopup="dialog"
          className="rounded-2xl bg-white px-6 py-3 text-base font-extrabold text-slate-700 shadow-[0_3px_0_rgba(22,80,140,0.18)] ring-2 ring-sky-300 hover:bg-sky-50"
        >
          {tr('Change settings', 'ตั้งค่าใหม่')}
        </button>
      </div>
    )
    return (
      <div className="flex flex-col gap-5">
        <section className="rounded-xl bg-white p-8 text-center shadow-md ring-1 ring-slate-200">
          <p className="text-sm font-medium text-slate-500">Exam Prepper</p>
          <p className={`mt-2 text-5xl font-bold tabular-nums ${percent >= 70 ? 'text-green-600' : 'text-orange-600'}`}>
            {percent}%
          </p>
          <p className="mt-1 text-slate-600">
            {tr('Correct', 'ตอบถูก')} <strong className="tabular-nums">{score}</strong> {tr('out of', 'จาก')}{' '}
            <span className="tabular-nums">{questions.length}</span>
          </p>
          <div className="mt-6">{actions}</div>
        </section>
        {questions.map((question, i) => (
          <QuestionCard key={question.id} number={i + 1} question={question} picked={answers[i] ?? []} reveal showDiscussion />
        ))}
        <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">{actions}</section>
        <ExamPrepperDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Exam Prepper</h1>
        <p className="text-sm text-slate-500">
          {tr('Question', 'ข้อ')} <strong className="tabular-nums text-slate-700">{index + 1}</strong> / {questions.length}
        </p>
      </div>

      <QuestionCard
        number={index + 1}
        question={current}
        picked={picked}
        reveal={submitted && settings.showAnswer}
        showDiscussion={submitted && settings.showDiscussion}
        onPick={submitted ? undefined : togglePick}
      />

      <div className="flex gap-2">
        {!submitted ? (
          <button
            type="button"
            disabled={picked.length === 0}
            onClick={submit}
            className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400"
          >
            {tr('Submit answer', 'ส่งคำตอบ')}
          </button>
        ) : (
          <button
            type="button"
            onClick={advance}
            className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
          >
            {index + 1 >= questions.length ? tr('See score', 'ดูคะแนน') : tr('Next question', 'ข้อถัดไป')}
          </button>
        )}
      </div>
    </div>
  )
}

/** Every question with its answers; with `print`, opens the print dialog (save as PDF). */
function AllQuestions({ bank, print }: { bank: readonly ExamQuestion[]; print: boolean }) {
  const course = useCourse()
  const { tr } = useLang()
  const ordered = useMemo(() => chronologicalOrder(bank), [bank])

  useEffect(() => {
    if (!print) return
    const timer = window.setTimeout(() => window.print(), 300)
    return () => window.clearTimeout(timer)
  }, [print])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {course.name} {course.code}
        </h1>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-bold text-white hover:bg-blue-600 print:hidden"
        >
          {tr('Save as PDF', 'บันทึกเป็น PDF')}
        </button>
      </div>
      <p className="text-sm text-slate-600">
        {ordered.length} {tr('questions', 'ข้อ')}
      </p>
      {ordered.map((question, i) => (
        <QuestionCard key={question.id} number={i + 1} question={question} picked={[]} reveal showDiscussion />
      ))}
    </div>
  )
}

interface QuestionCardProps {
  number: number
  question: ExamQuestion
  picked: readonly number[]
  /** Mark correct answers (and wrong picks). */
  reveal: boolean
  showDiscussion: boolean
  /** Omit to make the card read-only. */
  onPick?: (choice: number) => void
}

function QuestionCard({ number, question, picked, reveal, showDiscussion, onPick }: QuestionCardProps) {
  const { tr } = useLang()
  const correct = new Set(question.correct)
  const isMulti = question.correct.length > 1

  return (
    <article className="break-inside-avoid rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200 print:shadow-none">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {tr('Question', 'ข้อ')} {number}
        {question.domain !== undefined && ` · ${question.domain}`}
      </p>
      <p className="mt-1 whitespace-pre-line text-[15px] font-semibold leading-relaxed text-slate-900">{question.question}</p>
      {isMulti && (
        <p className="mt-1 text-xs font-semibold text-indigo-600">
          {tr(`Choose ${question.correct.length}`, `เลือก ${question.correct.length} ข้อ`)}
        </p>
      )}

      <ul className="mt-3 flex flex-col gap-2">
        {question.choices.map((choice, index) => {
          const isPicked = picked.includes(index)
          const isRight = correct.has(index)
          let tone = isPicked ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-white'
          if (reveal && isRight) tone = 'border-green-400 bg-green-50'
          else if (reveal && isPicked) tone = 'border-red-400 bg-red-50'

          const content = (
            <>
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                {LETTERS[index] ?? index + 1}
              </span>
              <span className="flex-1 text-[15px] leading-relaxed text-slate-800">{choice}</span>
              {reveal && isRight && <IconCheck />}
              {reveal && isPicked && !isRight && <IconCross />}
            </>
          )

          return (
            <li key={index}>
              {onPick === undefined ? (
                <div className={`flex items-start gap-3 rounded-lg border-2 p-3 ${tone}`}>{content}</div>
              ) : (
                <button
                  type="button"
                  aria-pressed={isPicked}
                  onClick={() => onPick(index)}
                  className={`flex w-full items-start gap-3 rounded-lg border-2 p-3 text-left transition-colors hover:border-indigo-300 ${tone}`}
                >
                  {content}
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {showDiscussion && question.explanation !== undefined && (
        <section className="mt-3 rounded-lg bg-amber-50 p-4">
          <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-amber-700">{tr('Discussion', 'คำอธิบาย')}</h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-amber-900">{question.explanation}</p>
        </section>
      )}
    </article>
  )
}
