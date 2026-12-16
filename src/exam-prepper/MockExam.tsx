import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Confetti } from '../components/ui/Confetti'
import { IconBolt, IconFlag, IconStopwatch, IconTrophy } from '../components/ui/Icons'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import type { MockExamFormat } from '../courses/courses'
import { useLang } from '../i18n/LanguageContext'
import { EXAM_PREPPER_PATH } from './ExamPrepperDialog'
import { DEFAULT_STUDY_SETTINGS, isAnswerCorrect, JOURNEY_SEARCH, studySearch } from './examSettings'
import { MusicToggle } from './GameBits'
import { recordJourneyAnswer, recordJourneyExamResult } from './journey/journeyStore'
import { MascotSay } from './mascot/Mascot'
import { eventForScore } from './mascot/mascotLines'
import { BossScene } from './mascot/Scenes'
import { useMusic } from './music'
import { bossFormat } from './journey/stages'
import type { Stage } from './journey/stages'
import { playSound, useCountUp } from './feedback'
import { toggleEliminated } from './focusAidsLogic'
import {
  createMockSession,
  domainBreakdown,
  examMinutes,
  formatClock,
  gradeMock,
  mockStorageKey,
  readMockSession,
  remainingMs,
  summarize,
} from './mockExamLogic'
import type { MockSession } from './mockExamLogic'
import { recordPracticeInBrowser } from './practiceStore'
import { LETTERS, QuestionCard } from './QuestionCard'
import { recordAnswerInBrowser } from './studyStore'
import type { ExamQuestion } from './types'

/** What differs between the full mock exam and a stage's boss challenge. */
interface MockConfig {
  kind: 'mock' | 'boss'
  format: MockExamFormat
  storageKey: string
  title: { en: string; th: string }
  /** "<course>:<stage>" for a boss. */
  bossKey?: string
}

const MockConfigContext = createContext<MockConfig | null>(null)

function useMockConfig(): MockConfig {
  const course = useCourse()
  return (
    useContext(MockConfigContext) ?? {
      kind: 'mock',
      format: course.mockExam,
      storageKey: mockStorageKey(course.id),
      title: { en: 'Mock exam', th: 'สอบจำลองเหมือนจริง' },
    }
  )
}

/** A stage's boss: the mock exam flow on that stage's questions, short and timed. */
export function BossExam({ bank, stage, bossKey }: { bank: readonly ExamQuestion[]; stage: Stage; bossKey: string }) {
  const config: MockConfig = {
    kind: 'boss',
    format: bossFormat(stage),
    storageKey: `cloud-junior-boss-${bossKey.replace(/[^a-z0-9-]/gi, '-')}`,
    title: { en: `Boss · ${stage.en}`, th: `บอส · ${stage.th}` },
    bossKey,
  }
  return (
    <MockConfigContext.Provider value={config}>
      <MockExamInner bank={bank} />
    </MockConfigContext.Provider>
  )
}

/** Mock exam in the real format: start screen, timed exam, review, result. */
export function MockExam({ bank }: { bank: readonly ExamQuestion[] }) {
  return <MockExamInner bank={bank} />
}

function MockExamInner({ bank }: { bank: readonly ExamQuestion[] }) {
  const config = useMockConfig()
  const { tr } = useLang()
  const [intro, setIntro] = useState(false)
  const key = config.storageKey
  const [session, setSession] = useState<MockSession | null>(() => {
    try {
      return readMockSession(window.localStorage.getItem(key), bank)
    } catch {
      return null
    }
  })

  // Save after every change so a refresh or a closed tab can carry on.
  useEffect(() => {
    try {
      if (session === null) window.localStorage.removeItem(key)
      else window.localStorage.setItem(key, JSON.stringify(session))
    } catch {
      // Storage full or blocked: the exam still works, it just cannot resume.
    }
  }, [key, session])

  const questions = useMemo(() => {
    if (session === null) return []
    const byId = new Map(bank.map((q) => [q.id, q]))
    return session.ids.map((id) => byId.get(id)).filter((q): q is ExamQuestion => q !== undefined)
  }, [bank, session?.ids])

  if (session === null) {
    return (
      <MockStart
        bankSize={bank.length}
        onStart={(extra) => {
          setSession(createMockSession(bank, config.format, extra, Date.now()))
          if (config.kind === 'boss') setIntro(true)
        }}
      />
    )
  }
  if (session.finishedAt !== undefined) {
    return <MockResultView session={session} questions={questions} onNew={() => setSession(null)} />
  }
  return (
    <>
      {intro && <BossScene kind="intro" name={tr(config.title.en, config.title.th)} onDone={() => setIntro(false)} />}
      <MockRunner session={session} questions={questions} setSession={setSession} />
    </>
  )
}

function MockStart({ bankSize, onStart }: { bankSize: number; onStart: (extraTime: boolean) => void }) {
  const course = useCourse()
  const { tr } = useLang()
  const config = useMockConfig()
  const format = config.format
  const [extra, setExtra] = useState(false)
  const count = Math.min(format.questions, bankSize)

  const rules = [
    tr('No answers, hints or highlights until you submit, like the real exam.', 'ไม่มีเฉลย คำใบ้ หรือไฮไลท์จนกว่าจะส่ง เหมือนสอบจริง'),
    tr('Move freely between questions, flag any for review and cross out options.', 'ข้ามไปมาระหว่างข้อได้ ติดธงข้อที่อยากกลับมาดู และตัดตัวเลือกทิ้งได้'),
    tr('The timer keeps running even if you leave the page. Progress is saved in this browser.', 'เวลาเดินต่อแม้ออกจากหน้านี้ ความคืบหน้าเก็บไว้ในเบราว์เซอร์นี้'),
    tr('When time runs out, the exam is submitted automatically.', 'หมดเวลาแล้วระบบจะส่งข้อสอบให้อัตโนมัติ'),
    tr('Unanswered questions count as wrong, so answer every question.', 'ข้อที่ไม่ได้ตอบนับเป็นผิด ควรตอบให้ครบทุกข้อ'),
  ]

  return (
    <div className="flex flex-col gap-5">
      <section className="prepper-glow rounded-2xl p-7 text-white shadow-lg sm:p-9">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white/85">
          <IconBolt className="h-5 w-5" /> {course.code}
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{tr(config.title.en, config.title.th)}</h1>
        {config.kind === 'boss' && (
          <p className="mt-1 text-sm font-semibold text-white/90">
            {tr('Random questions from this stage. Score 80% or more to beat the boss.', 'สุ่มข้อจากด่านนี้ ได้ 80% ขึ้นไปถือว่าชนะบอส')}
          </p>
        )}
        <dl className="mt-5 grid max-w-xl grid-cols-3 gap-3">
          {[
            { label: tr('Questions', 'จำนวนข้อ'), value: String(count) },
            { label: tr('Time', 'เวลา'), value: tr(`${examMinutes(format, extra)} min`, `${examMinutes(format, extra)} นาที`) },
            { label: tr('Pass mark', 'คะแนนผ่าน'), value: `${format.passScore}/1000` },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-white/15 px-3 py-2 ring-1 ring-white/30">
              <dt className="text-xs font-semibold text-white/80">{item.label}</dt>
              <dd className="text-2xl font-black tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-slate-700">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        {format.extraMinutes > 0 && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-sky-50 p-4 ring-2 ring-sky-100">
          <input type="checkbox" checked={extra} onChange={(e) => setExtra(e.target.checked)} className="mt-1 h-4 w-4 accent-sky-600" />
          <span>
            <span className="block text-sm font-bold text-slate-800">
              {tr(`+${format.extraMinutes} minutes (English as a second language)`, `+${format.extraMinutes} นาที (ผู้สอบที่ภาษาอังกฤษไม่ใช่ภาษาแม่)`)}
            </span>
            <span className="block text-xs text-slate-500">
              {tr(
                `AWS gives this extra time on request (ESL +30). Total ${examMinutes(format, true)} minutes.`,
                `AWS ให้เวลาเพิ่มนี้เมื่อขอไว้ล่วงหน้า (ESL +30) รวม ${examMinutes(format, true)} นาที`,
              )}
            </span>
          </span>
        </label>
        )}
        {config.kind === 'mock' && count < format.questions && (
          <p className="text-sm text-amber-700">
            {tr(`The bank has only ${bankSize} questions, so this exam uses all of them.`, `คลังมีแค่ ${bankSize} ข้อ ชุดนี้จึงใช้ทั้งหมด`)}
          </p>
        )}
        <button
          type="button"
          onClick={() => onStart(extra)}
          className="inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-orange-500 px-6 py-3 text-lg text-white hover:bg-orange-600"
        >
          <IconBolt className="h-5 w-5" />
          {config.kind === 'boss' ? tr('Fight the boss', 'เริ่มท้าบอส') : tr('Start the mock exam', 'เริ่มสอบ')}
        </button>
      </section>
    </div>
  )
}

interface RunnerProps {
  session: MockSession
  questions: readonly ExamQuestion[]
  setSession: (update: (current: MockSession | null) => MockSession | null) => void
}

function MockRunner({ session, questions, setSession }: RunnerProps) {
  const course = useCourse()
  const config = useMockConfig()
  const { tr } = useLang()
  const [index, setIndex] = useState(() => Math.max(0, session.answers.findIndex((a) => a.length === 0)))
  const [reviewing, setReviewing] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const left = remainingMs(session, now)
  // The music speeds up for the last quarter of the time, at most the last 5 minutes.
  useMusic(true, left <= Math.min(5 * 60_000, (session.deadline - session.startedAt) / 4))
  const summary = summarize(session)
  const current = questions[index]

  const update = (change: (s: MockSession) => MockSession) => setSession((s) => (s === null ? s : change(s)))

  const finishedRef = useRef(false)
  const finish = (timedOut: boolean) => {
    if (finishedRef.current) return
    finishedRef.current = true
    // Record each question once, at the end, so the study lists and streak match the real attempt.
    let correct = 0
    questions.forEach((question, i) => {
      const picked = session.answers[i] ?? []
      const right = isAnswerCorrect(question, picked)
      if (right) correct += 1
      recordAnswerInBrowser(course.id, question.id, right)
      if (picked.length > 0) {
        recordPracticeInBrowser()
        recordJourneyAnswer({ questionId: question.id, correct: right, mode: config.kind })
      }
    })
    const result = gradeMock(session, questions, config.format)
    recordJourneyExamResult({
      kind: config.kind,
      percent: questions.length === 0 ? 0 : Math.round((correct / questions.length) * 100),
      passed: result.passed,
      ...(config.bossKey === undefined ? {} : { bossKey: config.bossKey }),
    })
    update((s) => ({ ...s, finishedAt: Math.min(Date.now(), s.deadline), ...(timedOut ? { timedOut: true } : {}) }))
    window.scrollTo({ top: 0 })
  }

  // Time is up (also right after reopening an expired exam): submit what is there, as the real exam does.
  const timeUp = left === 0
  useEffect(() => {
    if (timeUp) finish(true)
  })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (reviewing || event.altKey || event.ctrlKey || event.metaKey) return
      if (target !== null && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      if (event.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, questions.length - 1))
      else if (event.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [reviewing, questions.length])

  if (current === undefined) return null
  const picked = session.answers[index] ?? []
  const isMulti = current.correct.length > 1
  const isFlagged = session.flagged.includes(index)

  const pick = (choice: number) =>
    update((s) => {
      const answers = s.answers.map((a) => [...a])
      const list = answers[index] ?? []
      answers[index] = isMulti ? (list.includes(choice) ? list.filter((c) => c !== choice) : [...list, choice]) : [choice]
      const eliminated = s.eliminated.map((e, i) => (i === index ? e.filter((c) => c !== choice) : e))
      return { ...s, answers, eliminated }
    })
  const eliminate = (choice: number) =>
    update((s) => ({
      ...s,
      eliminated: s.eliminated.map((e, i) => (i === index ? toggleEliminated(e, choice) : e)),
      answers: s.answers.map((a, i) => (i === index ? a.filter((c) => c !== choice) : a)),
    }))
  const toggleFlag = () =>
    update((s) => ({ ...s, flagged: s.flagged.includes(index) ? s.flagged.filter((f) => f !== index) : [...s.flagged, index] }))
  const goTo = (target: number) => {
    setIndex(target)
    setReviewing(false)
    window.scrollTo({ top: 0 })
  }

  const clockTone = left <= 5 * 60_000 ? 'bg-red-500 text-white' : left <= 15 * 60_000 ? 'bg-amber-100 text-amber-900' : 'bg-slate-900 text-white'

  const header = (
    <div className="sticky top-2 z-10 flex flex-wrap items-center gap-3 rounded-xl bg-white/95 p-3 shadow-md ring-1 ring-slate-200 backdrop-blur">
      <p className={`rounded-lg px-3 py-1.5 font-mono text-lg font-black tabular-nums ${clockTone}`} role="timer" aria-label={tr('Time left', 'เวลาที่เหลือ')}>
        <IconStopwatch className="h-5 w-5" /> {formatClock(left)}
      </p>
      <p className="text-sm text-slate-600">
        {tr('Answered', 'ตอบแล้ว')} <strong className="tabular-nums">{summary.answered}</strong>/{summary.total}
        {summary.flagged.length > 0 && (
          <>
            {' · '}<IconFlag className="h-4 w-4" /> <span className="tabular-nums">{summary.flagged.length}</span>
          </>
        )}
      </p>
      <MusicToggle />
      <button
        type="button"
        onClick={() => setReviewing(true)}
        className="ml-auto rounded-lg bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600"
      >
        {tr('Review & submit', 'ทบทวนและส่ง')}
      </button>
    </div>
  )

  if (reviewing) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <section className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
          <h1 className="text-xl font-bold text-slate-900">{tr('Review before submitting', 'ทบทวนก่อนส่ง')}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {tr(
              `${summary.answered} answered, ${summary.unanswered.length} unanswered, ${summary.flagged.length} flagged. Tap a number to go back to it.`,
              `ตอบแล้ว ${summary.answered} ข้อ ยังไม่ตอบ ${summary.unanswered.length} ข้อ ติดธง ${summary.flagged.length} ข้อ กดที่เลขข้อเพื่อกลับไปแก้`,
            )}
          </p>
          <QuestionPalette session={session} current={-1} onSelect={goTo} />
          {summary.unanswered.length > 0 && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700 ring-2 ring-red-200">
              {tr(
                `${summary.unanswered.length} question(s) have no answer and will count as wrong.`,
                `ยังมี ${summary.unanswered.length} ข้อที่ไม่ได้ตอบ จะนับเป็นผิด`,
              )}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => goTo(summary.unanswered[0] ?? summary.flagged[0] ?? index)}
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-slate-700 ring-2 ring-sky-300 hover:bg-sky-50"
            >
              {summary.unanswered.length > 0
                ? tr('Go to the first unanswered', 'ไปข้อแรกที่ยังไม่ตอบ')
                : summary.flagged.length > 0
                  ? tr('Go to the first flagged', 'ไปข้อแรกที่ติดธง')
                  : tr('Back to the exam', 'กลับไปทำต่อ')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(tr('Submit the exam? You cannot change answers afterwards.', 'ส่งข้อสอบเลยไหม? ส่งแล้วแก้คำตอบไม่ได้'))) finish(false)
              }}
              className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
            >
              {tr('Submit exam', 'ส่งข้อสอบ')}
            </button>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {header}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-bold text-slate-900">
          {tr('Question', 'ข้อ')} <span className="tabular-nums">{index + 1}</span> / <span className="tabular-nums">{questions.length}</span>
        </h1>
        <button
          type="button"
          onClick={toggleFlag}
          aria-pressed={isFlagged}
          className={`rounded-full px-3 py-1.5 text-xs font-bold ring-2 transition-colors ${
            isFlagged ? 'bg-amber-100 text-amber-900 ring-amber-300' : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <IconFlag className="h-4 w-4" /> {isFlagged ? tr('Flagged for review', 'ติดธงไว้แล้ว') : tr('Flag for review', 'ติดธงไว้ทบทวน')}
        </button>
      </div>

      <QuestionCard
        number={index + 1}
        question={current}
        picked={picked}
        reveal={false}
        showDiscussion={false}
        warnings={false}
        report={false}
        eliminated={session.eliminated[index] ?? []}
        onEliminate={eliminate}
        onPick={pick}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-2 ring-slate-200 hover:bg-sky-50 disabled:opacity-40"
        >
          ← {tr('Previous', 'ก่อนหน้า')}
        </button>
        {index + 1 < questions.length ? (
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            className="rounded-lg bg-sky-500 px-5 py-2 text-sm font-bold text-white hover:bg-sky-600"
          >
            {tr('Next', 'ถัดไป')} →
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setReviewing(true)}
            className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600"
          >
            {tr('Review & submit', 'ทบทวนและส่ง')}
          </button>
        )}
      </div>

      <details className="rounded-xl bg-white p-4 shadow-md ring-1 ring-slate-200">
        <summary className="cursor-pointer text-sm font-bold text-slate-700">{tr('All questions', 'ข้อทั้งหมด')}</summary>
        <QuestionPalette session={session} current={index} onSelect={goTo} />
      </details>
    </div>
  )
}

/** Grid of question numbers: answered, flagged and current at a glance. */
function QuestionPalette({ session, current, onSelect }: { session: MockSession; current: number; onSelect: (index: number) => void }) {
  const { tr } = useLang()
  return (
    <div className="mt-3">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-1.5">
        {session.ids.map((id, i) => {
          const answered = (session.answers[i] ?? []).length > 0
          const flagged = session.flagged.includes(i)
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(i)}
              aria-current={i === current ? 'step' : undefined}
              aria-label={`${tr('Question', 'ข้อ')} ${i + 1}${answered ? '' : tr(', unanswered', ' ยังไม่ตอบ')}${flagged ? tr(', flagged', ' ติดธง') : ''}`}
              className={`relative h-10 rounded-lg text-sm font-bold tabular-nums ring-2 transition-colors ${
                answered ? 'bg-sky-500 text-white ring-sky-500' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'
              } ${i === current ? 'outline outline-2 outline-offset-2 outline-orange-500' : ''}`}
            >
              {i + 1}
              {flagged && <span className="absolute -right-1 -top-1 text-xs" aria-hidden="true"><IconFlag className="h-3.5 w-3.5" /></span>}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        <span className="mr-3 inline-block h-3 w-3 rounded bg-sky-500 align-middle" /> {tr('Answered', 'ตอบแล้ว')}
        <span className="mx-3 inline-block h-3 w-3 rounded ring-2 ring-slate-300 align-middle" /> {tr('Not answered', 'ยังไม่ตอบ')}
        <span className="ml-3"><IconFlag className="h-4 w-4" /> {tr('Flagged', 'ติดธง')}</span>
      </p>
    </div>
  )
}

/** Per-domain bars, like the section table on the real score report. Hidden when questions carry no domain. */
function DomainBreakdown({ session, questions }: { session: MockSession; questions: readonly ExamQuestion[] }) {
  const course = useCourse()
  const { tr } = useLang()
  const domains = course.examDomains ?? []
  const { format } = useMockConfig()
  const rows = domainBreakdown(session, questions, domains.map((d) => d.id))
  if (rows.length === 0) return null
  const threshold = Math.round((format.passScore - 100) / 9)
  return (
    <section className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
      <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{tr('Score by domain', 'คะแนนแยกตาม domain')}</h2>
      <ul className="mt-3 flex flex-col gap-3">
        {rows.map((row) => {
          const domain = domains.find((d) => d.id === row.id)
          const strong = row.percent >= threshold
          return (
            <li key={row.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-slate-800">
                  {domain === undefined ? row.id : tr(domain.en, domain.th)}
                  {domain !== undefined && <span className="ml-1 text-xs font-normal text-slate-400">({domain.weight}%)</span>}
                </span>
                <span className={`font-bold tabular-nums ${strong ? 'text-green-700' : 'text-orange-700'}`}>
                  {row.correct}/{row.total} · {row.percent}%
                </span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${strong ? 'bg-green-500' : 'bg-orange-400'}`} style={{ width: `${row.percent}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-xs text-slate-500">
        {tr(
          `Green: at or above ${threshold}%, about the pass level. Orange: review this domain first.`,
          `สีเขียว: ตั้งแต่ ${threshold}% ขึ้นไป ใกล้เกณฑ์ผ่าน สีส้ม: ควรทวน domain นี้ก่อน`,
        )}
      </p>
    </section>
  )
}

type ResultFilter = 'all' | 'wrong' | 'flagged'

function MockResultView({ session, questions, onNew }: { session: MockSession; questions: readonly ExamQuestion[]; onNew: () => void }) {
  const course = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()
  const config = useMockConfig()
  const isBoss = config.kind === 'boss'
  const result = gradeMock(session, questions, config.format)
  const shown = useCountUp(result.score, 1100)
  const [filter, setFilter] = useState<ResultFilter>('all')

  useEffect(() => {
    // A boss fight plays its own victory or K.O. sound in the scene.
    if (result.passed && !isBoss) playSound('pass')
  }, [result.passed, isBoss])

  // The scene only plays for a fight that just ended, not when the finished result is reopened later.
  const [scene, setScene] = useState(() => isBoss && session.finishedAt !== undefined && Date.now() - session.finishedAt < 20_000)
  const percent = result.total === 0 ? 0 : Math.round((result.correct / result.total) * 100)
  const mascotEvent = isBoss ? (result.passed ? 'bossWin' : 'bossLose') : eventForScore(percent)

  const visible = questions
    .map((question, i) => ({ question, i }))
    .filter(({ i }) => (filter === 'wrong' ? result.wrong.includes(i) : filter === 'flagged' ? session.flagged.includes(i) : true))

  const filters: { id: ResultFilter; label: string; count: number }[] = [
    { id: 'all', label: tr('All', 'ทั้งหมด'), count: questions.length },
    { id: 'wrong', label: tr('Wrong or blank', 'ผิดหรือไม่ได้ตอบ'), count: result.wrong.length },
    { id: 'flagged', label: tr('Flagged', 'ติดธง'), count: session.flagged.length },
  ]

  return (
    <div className="flex flex-col gap-5">
      {scene && <BossScene kind={result.passed ? 'victory' : 'ko'} onDone={() => setScene(false)} />}
      <section className="relative overflow-hidden rounded-xl bg-white p-8 text-center shadow-md ring-1 ring-slate-200">
        {result.passed && <Confetti />}
        <p className="text-sm font-medium text-slate-500">
          {tr(config.title.en, config.title.th)} · {course.code}
        </p>
        {isBoss && (
          <p className={`mt-1 text-xl font-black ${result.passed ? 'text-green-700' : 'text-slate-600'}`}>
            {result.passed ? (
              <>
                <IconTrophy className="h-7 w-7" /> {tr('Boss defeated!', 'ชนะบอสแล้ว!')}
              </>
            ) : tr('The boss won this time. Review and try again.', 'รอบนี้บอสชนะ ทบทวนแล้วลองใหม่')}
          </p>
        )}
        <div className="mt-2 flex items-center justify-center gap-4">
          <p className={`text-6xl font-black tabular-nums ${result.passed ? 'text-green-600' : 'text-orange-600'}`} aria-label={`${result.score} / 1000`}>
            {shown}
            <span className="text-2xl text-slate-400">/1000</span>
          </p>
          <span
            className={`pass-badge rounded-xl px-3 py-1.5 text-lg font-black uppercase tracking-wide text-white ${
              result.passed ? 'bg-green-500 shadow-[0_4px_0_#15803d]' : 'bg-slate-500 shadow-[0_4px_0_#334155]'
            }`}
          >
            {result.passed ? tr('Pass', 'ผ่าน') : tr('Fail', 'ไม่ผ่าน')}
          </span>
        </div>
        <p className="mt-1 text-slate-600">
          {tr('Correct', 'ตอบถูก')} <strong className="tabular-nums">{result.correct}</strong> {tr('out of', 'จาก')}{' '}
          <span className="tabular-nums">{result.total}</span> · {tr('pass mark', 'เกณฑ์ผ่าน')} {config.format.passScore} ·{' '}
          {tr('time used', 'ใช้เวลา')} <span className="tabular-nums">{formatClock(result.usedMs)}</span>
        </p>
        {session.timedOut === true && (
          <p className="mt-1 text-sm font-semibold text-red-600">{tr('Time ran out: the exam was submitted automatically.', 'หมดเวลา ระบบส่งข้อสอบให้อัตโนมัติ')}</p>
        )}
        <MascotSay event={mascotEvent} tick={percent} className="mt-3 justify-center" />
        <p className="mx-auto mt-3 max-w-xl text-xs text-slate-500">
          {tr(
            'Estimated score: the real exam uses scaled scoring and includes 15 unscored questions, so treat this as a guide, not a prediction.',
            'คะแนนนี้เป็นค่าประมาณ ข้อสอบจริงคิดคะแนนแบบ scaled และมี 15 ข้อที่ไม่นับคะแนน ใช้เป็นแนวทาง ไม่ใช่การทำนายผล',
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              onNew()
              window.scrollTo({ top: 0 })
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-6 py-3 text-base text-white hover:bg-orange-600"
          >
            <IconBolt className="h-5 w-5" />
            {isBoss ? tr('Fight again', 'ท้าบอสอีกครั้ง') : tr('New mock exam', 'สอบจำลองชุดใหม่')}
          </button>
          {isBoss && (
            <Link
              to={`${coursePath(EXAM_PREPPER_PATH)}${JOURNEY_SEARCH}`}
              className="rounded-2xl bg-white px-6 py-3 text-base font-extrabold text-slate-700 ring-2 ring-sky-300 hover:bg-sky-50"
            >
              {tr('Back to Cloud Journey', 'กลับไปแผนที่ Cloud Journey')}
            </Link>
          )}
          {result.wrong.length > 0 && (
            <Link
              to={`${coursePath(EXAM_PREPPER_PATH)}${studySearch({ ...DEFAULT_STUDY_SETTINGS, filter: 'wrong' })}`}
              className="rounded-2xl bg-white px-6 py-3 text-base font-extrabold text-slate-700 ring-2 ring-sky-300 hover:bg-sky-50"
            >
              {tr('Study the wrong answers', 'ทบทวนข้อที่ผิด')}
            </Link>
          )}
        </div>
      </section>

      <DomainBreakdown session={session} questions={questions} />

      <div className="flex flex-wrap gap-2" role="group" aria-label={tr('Show questions', 'แสดงข้อ')}>
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-bold ring-2 ${
              filter === f.id ? 'bg-sky-500 text-white ring-sky-500' : 'bg-white text-slate-700 ring-slate-200 hover:bg-sky-50'
            }`}
          >
            {f.label} <span className="tabular-nums opacity-80">{f.count}</span>
          </button>
        ))}
      </div>

      {visible.map(({ question, i }) => (
        <div key={question.id} className="flex flex-col gap-1">
          {(session.answers[i] ?? []).length === 0 && (
            <p className="text-xs font-bold text-red-600">
              {tr('Not answered', 'ไม่ได้ตอบ')} · {tr('correct', 'ข้อถูก')} {question.correct.map((c) => LETTERS[c]).join(', ')}
            </p>
          )}
          <QuestionCard number={i + 1} question={question} picked={session.answers[i] ?? []} reveal showDiscussion highlight />
        </div>
      ))}
    </div>
  )
}
