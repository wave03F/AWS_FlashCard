import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Confetti } from '../components/ui/Confetti'
import { IconBolt, IconExamTaker, IconMap, IconStopwatch } from '../components/ui/Icons'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import { useLang } from '../i18n/LanguageContext'
import { EXAM_PREPPER_PATH, ExamPrepperDialog } from './ExamPrepperDialog'
import { JOURNEY_SEARCH, MOCK_SEARCH, RUSH_SEARCH, buildExam, chronologicalOrder, isAnswerCorrect, parseExamSearch, studySearch } from './examSettings'
import type { ExamSettings } from './examSettings'
import { playSound, prefersReducedMotion, useCountUp, useFocusAidsSetting, useHighlightSetting } from './feedback'
import { BrakeNotice, ConditionChecklist, FocusAidsToggle } from './FocusAids'
import { brakeReasons, checklistItems, toggleEliminated } from './focusAidsLogic'
import type { BrakeReason } from './focusAidsLogic'
import { ComboBadge, GoalReached, HighlightToggle, MusicToggle, SoundToggle } from './GameBits'
import { MascotSay } from './mascot/Mascot'
import { eventAfterAnswer, eventForScore } from './mascot/mascotLines'
import { ComboBurst } from './mascot/Scenes'
import { useMusic } from './music'
import { recordPracticeInBrowser } from './practiceStore'
import { useExamBank } from './questions'
import { QuestionCard } from './QuestionCard'
import { BossExam, MockExam } from './MockExam'
import { RushMode } from './RushMode'
import type { Confidence } from './journey/journeyLogic'
import { JourneyPage } from './journey/JourneyPage'
import { recordJourneyAnswer } from './journey/journeyStore'
import { ConfidencePicker } from './journey/JourneyUI'
import { bossKey, buildStages } from './journey/stages'
import { StudyMode } from './StudyMode'
import { recordAnswerInBrowser, useStudyList } from './studyStore'
import type { ExamQuestion } from './types'

/** Exam Prepper page. The query string (set by the dialog) decides what it shows. */
export function ExamPrepperPage() {
  const course = useCourse()
  const { search, key } = useLocation()
  const { view, settings, study, print, stage: stageId } = useMemo(() => parseExamSearch(search), [search])
  const { bank, status } = useExamBank(course.id)
  const stages = useMemo(() => (stageId === '' ? [] : buildStages(bank, course)), [bank, course, stageId])
  if (status === 'loading') return <BankMessage loading />
  if (status === 'error') return <BankMessage />
  const stage = stages.find((s) => s.id === stageId)

  if (view === 'journey' && bank.length > 0) return <JourneyPage bank={bank} />
  if (view === 'rush' && bank.length > 0) return <RushMode key={key} bank={bank} />
  if (view === 'boss' && bank.length > 0) {
    if (stage === undefined) return <JourneyPage bank={bank} />
    const keyOfBoss = bossKey(course.id, stage.id)
    return <BossExam key={keyOfBoss} bank={stage.questions} stage={stage} bossKey={keyOfBoss} />
  }
  // `key` changes on every navigation, so generating the same setup again starts a fresh exam.
  if (view === 'exam' && bank.length > 0) return <ExamSession key={key} bank={stage?.questions ?? bank} settings={settings} />
  if (view === 'all' && bank.length > 0) return <AllQuestions bank={bank} print={print} />
  if (view === 'study' && bank.length > 0) return <StudyMode bank={bank} settings={study} />
  if (view === 'mock' && bank.length > 0) return <MockExam bank={bank} />
  return <Intro bank={bank} />
}

/** Shown while the course's question bank loads, or when loading failed. */
function BankMessage({ loading = false }: { loading?: boolean }) {
  const { tr } = useLang()
  return (
    <section role={loading ? 'status' : 'alert'} className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-md ring-1 ring-slate-200">
      {loading
        ? tr('Loading the question bank…', 'กำลังโหลดคลังข้อสอบ…')
        : tr('Could not load the questions. Check your connection and reload the page.', 'โหลดข้อสอบไม่สำเร็จ ตรวจการเชื่อมต่อแล้วโหลดหน้าใหม่')}
    </section>
  )
}

/** Bookmark props for a question card, backed by the course's bookmark list. */
function useBookmarkFor() {
  const course = useCourse()
  const bookmarks = useStudyList(course.id, 'bookmarks')
  return (id: string) => ({ on: bookmarks.has(id), toggle: () => bookmarks.toggle(id) })
}

/** Links into study mode, with the size of the learner's own lists. */
function StudyLinks({ tone }: { tone: 'light' | 'dark' }) {
  const course = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()
  const { bank } = useExamBank(course.id)
  const wrong = useStudyList(course.id, 'wrong')
  const bookmarks = useStudyList(course.id, 'bookmarks')
  const inBank = (ids: readonly string[]) => bank.filter((q) => ids.includes(q.id)).length
  const wrongCount = inBank(wrong.ids)
  const bookmarkCount = inBank(bookmarks.ids)
  const to = (filter: 'all' | 'wrong' | 'bookmarks') =>
    `${coursePath(EXAM_PREPPER_PATH)}${studySearch({ filter, reveal: 'instant', query: '' })}`

  const pill =
    tone === 'light'
      ? 'rounded-full bg-white/15 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/40 hover:bg-white/25'
      : 'rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-2 ring-sky-300 hover:bg-sky-50'

  return (
    <>
      <Link to={`${coursePath(EXAM_PREPPER_PATH)}${JOURNEY_SEARCH}`} className={pill}>
        <IconMap /> Cloud Journey
      </Link>
      <Link to={`${coursePath(EXAM_PREPPER_PATH)}${RUSH_SEARCH}`} className={pill}>
        <span className="inline-flex items-center gap-1.5">
          <IconBolt className="h-4 w-4" />
          Rush 60s
        </span>
      </Link>
      <Link to={`${coursePath(EXAM_PREPPER_PATH)}${MOCK_SEARCH}`} className={pill}>
        <IconStopwatch /> {tr(`Mock exam · ${course.mockExam.questions} Q / ${course.mockExam.minutes} min`, `สอบจำลอง · ${course.mockExam.questions} ข้อ / ${course.mockExam.minutes} นาที`)}
      </Link>
      <Link to={to('all')} className={pill}>
        {tr('Study mode', 'โหมดทบทวน')}
      </Link>
      {wrongCount > 0 && (
        <Link to={to('wrong')} className={pill}>
          {tr('Review wrong answers', 'ทบทวนข้อที่ตอบผิด')} · <span className="tabular-nums">{wrongCount}</span>
        </Link>
      )}
      {bookmarkCount > 0 && (
        <Link to={to('bookmarks')} className={pill}>
          {tr('Bookmarks', 'บุ๊กมาร์ก')} · <span className="tabular-nums">{bookmarkCount}</span>
        </Link>
      )}
    </>
  )
}

function Intro({ bank }: { bank: readonly ExamQuestion[] }) {
  const course = useCourse()
  const { tr } = useLang()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <section className="prepper-glow rounded-2xl p-7 text-white shadow-lg sm:p-9">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white/85">
          <IconExamTaker className="h-6 w-6" /> {course.name}
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Exam Prepper</h1>
        <p className="mt-2 max-w-2xl text-base font-medium text-white/90">
          {tr(
            `An exam-style question bank for ${course.code}. Take a practice exam, or study each question with highlighted clues and explanations.`,
            `คลังข้อสอบแนว ${course.code} ทำข้อสอบจำลอง หรือทบทวนทีละข้อพร้อมไฮไลท์คำใบ้และคำอธิบาย`,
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
          {bank.length > 0 && <StudyLinks tone="light" />}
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
  const course = useCourse()
  const { tr } = useLang()
  const bookmarkFor = useBookmarkFor()
  const [highlightOn] = useHighlightSetting()
  const [focusAids] = useFocusAidsSetting()
  const [eliminated, setEliminated] = useState<number[]>([])
  const [checked, setChecked] = useState<number[]>([])
  const [brake, setBrake] = useState<BrakeReason[]>([])
  const shownAt = useRef(Date.now())
  const [questions, setQuestions] = useState(() => buildExam(bank, settings))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [answers, setAnswers] = useState<number[][]>([])
  const [finished, setFinished] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [combo, setCombo] = useState(0)
  const [goalJustMet, setGoalJustMet] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [confidence, setConfidence] = useState<Confidence | undefined>(undefined)
  const [wrongRun, setWrongRun] = useState(0)
  const [lastCorrect, setLastCorrect] = useState(true)

  /** Deals a fresh exam with the same settings and starts from question 1. */
  const retry = () => {
    setQuestions(buildExam(bank, settings))
    setIndex(0)
    setPicked([])
    setSubmitted(false)
    setAnswers([])
    setFinished(false)
    setCombo(0)
    setWrongRun(0)
    setGoalJustMet(false)
    setAttempt((value) => value + 1)
    resetQuestionAids()
    window.scrollTo({ top: 0 })
  }

  const current = questions[index]
  const isMulti = current !== undefined && current.correct.length > 1
  const checklist = current === undefined ? [] : checklistItems(current, tr)
  useMusic(!finished && current !== undefined)

  /** Clears cross-outs, ticks and the brake, and restarts the reading timer for a new question. */
  function resetQuestionAids() {
    setEliminated([])
    setChecked([])
    setBrake([])
    setConfidence(undefined)
    shownAt.current = Date.now()
  }

  const togglePick = (choice: number) => {
    if (submitted) return
    setBrake([])
    // Picking a crossed-out option brings it back.
    setEliminated((list) => list.filter((value) => value !== choice))
    setPicked((list) =>
      isMulti ? (list.includes(choice) ? list.filter((c) => c !== choice) : [...list, choice]) : [choice],
    )
  }

  const eliminate = (choice: number) => {
    if (submitted) return
    setEliminated((list) => toggleEliminated(list, choice))
    // A crossed-out option cannot stay picked.
    setPicked((list) => list.filter((value) => value !== choice))
  }

  const toggleChecked = (item: number) => {
    setBrake([])
    setChecked((list) => (list.includes(item) ? list.filter((value) => value !== item) : [...list, item]))
  }

  const submit = (force = false) => {
    if (picked.length === 0 || current === undefined) return
    if (!force) {
      const reasons = brakeReasons({
        enabled: focusAids,
        elapsedMs: Date.now() - shownAt.current,
        checklistTotal: checklist.length,
        checklistDone: checked.length,
      })
      if (reasons.length > 0) {
        setBrake(reasons)
        return
      }
    }
    setBrake([])
    setAnswers((list) => [...list, picked])
    const correct = isAnswerCorrect(current, picked)
    // Wrong answers go to the study list; a right answer takes the question off it.
    recordAnswerInBrowser(course.id, current.id, correct)
    const goalMet = recordPracticeInBrowser()
    if (goalMet) setGoalJustMet(true)
    const nextCombo = correct ? combo + 1 : 0
    recordJourneyAnswer({
      questionId: current.id,
      correct,
      mode: 'exam',
      ...(confidence === undefined ? {} : { confidence }),
      ...(settings.showAnswer ? { combo: nextCombo } : {}),
    })
    // Combo and sounds give the result away, so only use them when answers are shown.
    setLastCorrect(correct)
    setWrongRun((value) => (correct ? 0 : value + 1))
    if (settings.showAnswer) {
      setCombo(nextCombo)
      playSound(goalMet ? 'goal' : correct ? 'correct' : 'wrong')
    }
    // Without instant feedback there is nothing to read, so go straight on.
    if (settings.showAnswer || settings.showDiscussion) setSubmitted(true)
    else advance()
  }

  const advance = () => {
    setPicked([])
    setSubmitted(false)
    resetQuestionAids()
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
        <StudyLinks tone="dark" />
      </div>
    )
    return (
      <div className="flex flex-col gap-5">
        <ResultHero key={attempt} percent={percent} score={score} total={questions.length}>
          {actions}
        </ResultHero>
        {questions.map((question, i) => (
          <QuestionCard
            key={question.id}
            number={i + 1}
            question={question}
            picked={answers[i] ?? []}
            reveal
            showDiscussion
            highlight
            bookmark={bookmarkFor(question.id)}
          />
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
        <span className="ml-auto flex flex-wrap items-center gap-2">
          <HighlightToggle />
          <FocusAidsToggle />
          <SoundToggle />
          <MusicToggle />
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-green-400 transition-[width] duration-500"
          style={{ width: `${((index + (submitted ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <QuestionCard
        number={index + 1}
        question={current}
        picked={picked}
        reveal={submitted && settings.showAnswer}
        showDiscussion={submitted && settings.showDiscussion}
        // Before submitting, the toggle only marks phrases; hint tooltips would give the answer away.
        highlight={submitted || highlightOn}
        hints={submitted}
        bookmark={bookmarkFor(current.id)}
        animateFeedback
        eliminated={eliminated}
        onEliminate={submitted ? undefined : eliminate}
        onPick={submitted ? undefined : togglePick}
      />

      {focusAids && !submitted && <ConditionChecklist items={checklist} checked={checked} onToggle={toggleChecked} />}
      {!submitted && <ConfidencePicker value={confidence} onChange={setConfidence} />}
      {brake.length > 0 && !submitted && (
        <BrakeNotice
          reasons={brake}
          missing={Math.max(checklist.length - checked.length, 0)}
          onReadAgain={() => {
            setBrake([])
            shownAt.current = Date.now()
            window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
          }}
          onSubmitAnyway={() => submit(true)}
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <button
            type="button"
            disabled={picked.length === 0}
            onClick={() => submit()}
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
        {submitted && settings.showAnswer && <ComboBadge combo={combo} />}
        {submitted && goalJustMet && <GoalReached />}
      </div>
      {/* The mascot reacts to the result, so only show it when the answer is shown anyway. */}
      {submitted && settings.showAnswer && (
        <>
          <MascotSay event={eventAfterAnswer(lastCorrect, combo, wrongRun)} tick={index} />
          <ComboBurst combo={combo} />
        </>
      )}
    </div>
  )
}

const PASS_PERCENT = 70

/** Score card: counts up, and celebrates with confetti and a sound at 70% or more. */
function ResultHero({ percent, score, total, children }: { percent: number; score: number; total: number; children: ReactNode }) {
  const { tr } = useLang()
  const passed = percent >= PASS_PERCENT
  const shown = useCountUp(percent)

  useEffect(() => {
    if (passed) playSound('pass')
  }, [passed])

  const message = passed
    ? percent === 100
      ? tr('Perfect score! You nailed every question.', 'เต็ม 100! ตอบถูกทุกข้อ')
      : tr('You passed! Keep the streak going.', 'ผ่านแล้ว! ฝึกต่อให้ต่อเนื่องนะ')
    : percent >= 50
      ? tr(`Almost there. ${PASS_PERCENT}% passes. Review the wrong answers and try again.`, `อีกนิดเดียว ผ่านที่ ${PASS_PERCENT}% ทบทวนข้อที่ผิดแล้วลองใหม่`)
      : tr('Every attempt teaches you something. Study the explanations below, then go again.', 'ทุกครั้งที่ทำคือการเรียนรู้ อ่านคำอธิบายด้านล่างแล้วลองอีกครั้ง')

  return (
    <section className="relative overflow-hidden rounded-xl bg-white p-8 text-center shadow-md ring-1 ring-slate-200">
      {passed && <Confetti />}
      <p className="text-sm font-medium text-slate-500">Exam Prepper</p>
      <div className="mt-2 flex items-center justify-center gap-4">
        <p className={`text-6xl font-black tabular-nums ${passed ? 'text-green-600' : 'text-orange-600'}`} aria-label={`${percent}%`}>
          {shown}%
        </p>
        {passed && (
          <span className="pass-badge rounded-xl bg-green-500 px-3 py-1.5 text-lg font-black uppercase tracking-wide text-white shadow-[0_4px_0_#15803d]">
            {tr('Passed', 'ผ่าน')}
          </span>
        )}
      </div>
      <p className="mt-1 text-slate-600">
        {tr('Correct', 'ตอบถูก')} <strong className="tabular-nums">{score}</strong> {tr('out of', 'จาก')}{' '}
        <span className="tabular-nums">{total}</span>
      </p>
      <p className={`mt-2 font-bold ${passed ? 'text-green-700' : 'text-slate-700'}`}>{message}</p>
      <MascotSay event={eventForScore(percent)} tick={percent} className="mt-3 justify-center" />
      <div className="mt-6">{children}</div>
    </section>
  )
}

/** Every question with its answers; with `print`, opens the print dialog (save as PDF). */
function AllQuestions({ bank, print }: { bank: readonly ExamQuestion[]; print: boolean }) {
  const course = useCourse()
  const { tr } = useLang()
  const bookmarkFor = useBookmarkFor()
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
        <QuestionCard
          key={question.id}
          number={i + 1}
          question={question}
          picked={[]}
          reveal
          showDiscussion
          highlight
          bookmark={bookmarkFor(question.id)}
        />
      ))}
    </div>
  )
}
