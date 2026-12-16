import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Confetti } from '../components/ui/Confetti'
import { IconBolt, IconStopwatch } from '../components/ui/Icons'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import { useLang } from '../i18n/LanguageContext'
import { EXAM_PREPPER_PATH } from './ExamPrepperDialog'
import { DEFAULT_STUDY_SETTINGS, JOURNEY_SEARCH, isAnswerCorrect, studySearch } from './examSettings'
import { playSound } from './feedback'
import { MusicToggle, SoundToggle } from './GameBits'
import { recordJourneyAnswer } from './journey/journeyStore'
import { MascotSay } from './mascot/Mascot'
import { ComboBurst } from './mascot/Scenes'
import { useMusic } from './music'
import { recordPracticeInBrowser } from './practiceStore'
import { LETTERS, QuestionCard } from './QuestionCard'
import { RUSH_KEY, RUSH_SECONDS, parseRush, rushDeck, withScore } from './rushLogic'
import { recordAnswerInBrowser } from './studyStore'
import type { ExamQuestion } from './types'

type Phase = 'ready' | 'play' | 'done'

function readBest(courseId: string): number {
  try {
    return parseRush(window.localStorage.getItem(RUSH_KEY))[courseId] ?? 0
  } catch {
    return 0
  }
}

/** Saves the score if it is a new best for the course; returns whether it was. */
function saveScore(courseId: string, score: number): boolean {
  try {
    const { best, record } = withScore(parseRush(window.localStorage.getItem(RUSH_KEY)), courseId, score)
    if (record) window.localStorage.setItem(RUSH_KEY, JSON.stringify(best))
    return record
  } catch {
    return false
  }
}

/** 60 seconds, one tap per question, as many right answers as you can. */
export function RushMode({ bank }: { bank: readonly ExamQuestion[] }) {
  const course = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()
  const [phase, setPhase] = useState<Phase>('ready')
  const [deck, setDeck] = useState<ExamQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [missed, setMissed] = useState<ExamQuestion[]>([])
  const [flash, setFlash] = useState<{ choice: number; ok: boolean } | null>(null)
  const [deadline, setDeadline] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const [record, setRecord] = useState(false)
  const best = useMemo(() => readBest(course.id), [course.id, phase])
  const finishing = useRef(false)

  const left = phase === 'play' ? Math.max(deadline - now, 0) : RUSH_SECONDS * 1000
  useMusic(phase === 'play', left <= 15_000)

  const start = () => {
    const cards = rushDeck(bank)
    if (cards.length === 0) return
    finishing.current = false
    setDeck(cards)
    setIndex(0)
    setScore(0)
    setCombo(0)
    setMissed([])
    setFlash(null)
    setRecord(false)
    setNow(Date.now())
    setDeadline(Date.now() + RUSH_SECONDS * 1000)
    setPhase('play')
    window.scrollTo({ top: 0 })
  }

  // The clock runs on real time, so a slow device or a background tab cannot stretch the minute.
  useEffect(() => {
    if (phase !== 'play') return
    const timer = window.setInterval(() => setNow(Date.now()), 200)
    return () => window.clearInterval(timer)
  }, [phase])

  const timeUp = phase === 'play' && now >= deadline
  useEffect(() => {
    if (!timeUp || finishing.current) return
    finishing.current = true
    const isRecord = saveScore(course.id, score)
    setRecord(isRecord)
    setPhase('done')
    playSound(isRecord ? 'victory' : 'pass')
  }, [timeUp, score, course.id])

  const question = deck[index % Math.max(deck.length, 1)]

  const pick = (choice: number) => {
    if (phase !== 'play' || flash !== null || question === undefined || choice >= question.choices.length) return
    const ok = isAnswerCorrect(question, [choice])
    const nextCombo = ok ? combo + 1 : 0
    setFlash({ choice, ok })
    setCombo(nextCombo)
    if (ok) setScore((value) => value + 1)
    else setMissed((list) => [...list, question])
    recordAnswerInBrowser(course.id, question.id, ok)
    recordPracticeInBrowser()
    recordJourneyAnswer({ questionId: question.id, correct: ok, mode: 'exam', combo: nextCombo })
    playSound(ok ? 'correct' : 'wrong')
    window.setTimeout(
      () => {
        setFlash(null)
        setIndex((value) => value + 1)
      },
      ok ? 350 : 900,
    )
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || !/^[1-8]$/.test(event.key)) return
      pick(Number(event.key) - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const journeyLink = `${coursePath(EXAM_PREPPER_PATH)}${JOURNEY_SEARCH}`
  const available = bank.filter((q) => q.correct.length === 1).length

  if (phase === 'ready') {
    return (
      <div className="flex flex-col gap-5">
        <section className="prepper-glow rounded-2xl p-7 text-white shadow-lg sm:p-9">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white/85">
            <IconBolt className="h-5 w-5" /> {course.code}
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Rush · {tr('60 seconds', '60 วินาที')}</h1>
          <p className="mt-2 max-w-xl text-sm font-medium text-white/90">
            {tr(
              'Tap an answer and the next question comes at once. Get as many right as you can before the minute ends.',
              'แตะคำตอบแล้วขึ้นข้อต่อไปทันที ตอบถูกให้ได้มากที่สุดก่อนหมด 1 นาที',
            )}
          </p>
          <p className="mt-4 inline-block rounded-xl bg-white/15 px-4 py-2 ring-1 ring-white/30">
            <span className="text-xs font-semibold text-white/80">{tr('Your best', 'สถิติของคุณ')} </span>
            <span className="text-2xl font-black tabular-nums">{best}</span>
          </p>
        </section>
        <section className="flex flex-col gap-3 rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-slate-700">
            <li>{tr('Only questions with one correct answer are used.', 'ใช้เฉพาะข้อที่มีคำตอบถูกข้อเดียว')}</li>
            <li>{tr('Keys 1-8 pick an option. A wrong answer is saved to your wrong list.', 'กดปุ่ม 1-8 เพื่อเลือกคำตอบ ข้อที่ผิดจะถูกเก็บในรายการข้อผิด')}</li>
            <li>{tr('Answers still earn XP, but a question gives first-correct XP only once.', 'ตอบถูกยังได้ XP แต่แต่ละข้อให้ XP ครั้งแรกครั้งเดียว')}</li>
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={start}
              disabled={available === 0}
              className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-6 py-3 text-lg text-white hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400"
            >
              <IconBolt className="h-5 w-5" />
              {tr('Start the rush', 'เริ่มเลย')}
            </button>
            <SoundToggle />
            <MusicToggle />
          </div>
        </section>
      </div>
    )
  }

  if (phase === 'done') {
    const total = score + missed.length
    const accuracy = total === 0 ? 0 : Math.round((score / total) * 100)
    return (
      <div className="flex flex-col gap-5">
        <section className="relative overflow-hidden rounded-xl bg-white p-8 text-center shadow-md ring-1 ring-slate-200">
          {record && <Confetti />}
          <p className="text-sm font-medium text-slate-500">Rush · {course.code}</p>
          <p className="mt-2 text-6xl font-black tabular-nums text-violet-700" aria-label={`${score}`}>
            {score}
          </p>
          <p className="mt-1 text-slate-600">
            {tr('right in 60 seconds', 'ข้อถูกใน 60 วินาที')} · {tr('accuracy', 'แม่นยำ')} <span className="tabular-nums">{accuracy}%</span> ·{' '}
            {tr('best', 'ดีสุด')} <span className="tabular-nums">{Math.max(best, score)}</span>
          </p>
          {record && <p className="combo-pop mt-2 text-xl font-black text-orange-600">{tr('New record!', 'สถิติใหม่!')}</p>}
          <MascotSay event={record ? 'rushRecord' : 'rush'} tick={score} className="mt-3 justify-center" />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={start} className="inline-flex items-center gap-2 rounded-2xl bg-orange-500 px-6 py-3 text-base text-white hover:bg-orange-600">
              <IconBolt className="h-5 w-5" />
              {tr('Go again', 'เล่นอีกรอบ')}
            </button>
            <Link to={journeyLink} className="rounded-2xl bg-white px-6 py-3 text-base font-extrabold text-slate-700 ring-2 ring-sky-300 hover:bg-sky-50">
              {tr('Back to Cloud Journey', 'กลับไปแผนที่ Cloud Journey')}
            </Link>
            {missed.length > 0 && (
              <Link
                to={`${coursePath(EXAM_PREPPER_PATH)}${studySearch({ ...DEFAULT_STUDY_SETTINGS, filter: 'wrong' })}`}
                className="rounded-2xl bg-white px-6 py-3 text-base font-extrabold text-slate-700 ring-2 ring-sky-300 hover:bg-sky-50"
              >
                {tr('Study the wrong answers', 'ทบทวนข้อที่ผิด')}
              </Link>
            )}
          </div>
        </section>
        {missed.length > 0 && (
          <>
            <h2 className="text-lg font-bold text-slate-900">{tr('Missed in this round', 'ข้อที่พลาดในรอบนี้')}</h2>
            {missed.map((q, i) => (
              <QuestionCard key={`${q.id}-${i}`} number={Number(q.id.split('-').at(-1)) || i + 1} question={q} picked={[]} reveal showDiscussion highlight />
            ))}
          </>
        )}
      </div>
    )
  }

  if (question === undefined) return null
  const seconds = Math.ceil(left / 1000)
  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-2 z-10 flex flex-wrap items-center gap-3 rounded-xl bg-white/95 p-3 shadow-md ring-1 ring-slate-200 backdrop-blur">
        <p
          role="timer"
          aria-label={tr('Time left', 'เวลาที่เหลือ')}
          className={`rounded-lg px-3 py-1.5 font-mono text-lg font-black tabular-nums ${seconds <= 10 ? 'bg-red-500 text-white' : 'bg-slate-900 text-white'}`}
        >
          <IconStopwatch className="h-5 w-5" /> {seconds}s
        </p>
        <p className="text-sm text-slate-600">
          {tr('Right', 'ถูก')} <strong className="text-lg tabular-nums text-slate-900">{score}</strong>
        </p>
        <div className="ml-auto flex items-center gap-2">
          <MusicToggle />
        </div>
        <div className="h-2 basis-full overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
          <div className="h-full rounded-full bg-gradient-to-r from-orange-400 to-pink-500" style={{ width: `${(left / (RUSH_SECONDS * 1000)) * 100}%` }} />
        </div>
      </div>

      <article className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
        <p className="whitespace-pre-line text-[15px] font-semibold leading-relaxed text-slate-900">{question.question}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {question.choices.map((choice, i) => {
            const right = question.correct.includes(i)
            let tone = 'border-slate-200 bg-white hover:bg-sky-50'
            if (flash !== null) {
              if (right) tone = 'border-green-400 bg-green-50'
              else if (flash.choice === i) tone = 'border-red-400 bg-red-50 answer-shake'
              else tone = 'border-slate-200 bg-white opacity-60'
            }
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => pick(i)}
                  disabled={flash !== null}
                  className={`flex w-full items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition-colors ${tone}`}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-black text-slate-600">{LETTERS[i]}</span>
                  <span className="pt-0.5 text-slate-800">{choice}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </article>
      <ComboBurst combo={combo} />
    </div>
  )
}
