import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import { useLang } from '../i18n/LanguageContext'
import { EXAM_PREPPER_PATH } from './ExamPrepperDialog'
import { filterStudyQuestions, isAnswerCorrect, isMarkedReview, studySearch } from './examSettings'
import type { StudyFilter, StudySettings } from './examSettings'
import { cluesInText } from './keywords'
import { LETTERS, QuestionCard, useExplanation } from './QuestionCard'
import { recordAnswerInBrowser, useStudyList } from './studyStore'
import { playSound } from './feedback'
import { ComboBadge, GoalReached, MusicToggle, SoundToggle } from './GameBits'
import { MascotSay } from './mascot/Mascot'
import { eventAfterAnswer } from './mascot/mascotLines'
import { ComboBurst } from './mascot/Scenes'
import { useMusic } from './music'
import { recordPracticeInBrowser } from './practiceStore'
import { toggleEliminated } from './focusAidsLogic'
import type { ExamQuestion } from './types'
import type { Confidence } from './journey/journeyLogic'
import { recordJourneyAnswer, useJourney } from './journey/journeyStore'
import { ConfidencePicker } from './journey/JourneyUI'

/**
 * Study mode: walk through questions with clue phrases highlighted and the
 * answer plus explanation beside (desktop) or below (mobile) the question.
 */
export function StudyMode({ bank, settings }: { bank: readonly ExamQuestion[]; settings: StudySettings }) {
  const course = useCourse()
  const coursePath = useCoursePath()
  const navigate = useNavigate()
  const { tr } = useLang()
  const wrong = useStudyList(course.id, 'wrong')
  const bookmarks = useStudyList(course.id, 'bookmarks')
  const [queryText, setQueryText] = useState(settings.query)
  const journey = useJourney()

  const update = (next: Partial<StudySettings>) =>
    navigate(`${coursePath(EXAM_PREPPER_PATH)}${studySearch({ ...settings, ...next })}`, { replace: true })

  // Apply the search box after a short pause so typing stays smooth.
  const searchPath = `${coursePath(EXAM_PREPPER_PATH)}${studySearch({ ...settings, query: queryText })}`
  useEffect(() => {
    if (queryText === settings.query) return
    const timer = window.setTimeout(() => navigate(searchPath, { replace: true }), 300)
    return () => window.clearTimeout(timer)
  }, [queryText, settings.query, searchPath, navigate])

  const counts: Record<StudyFilter, number> = {
    all: bank.length,
    wrong: bank.filter((q) => wrong.ids.includes(q.id)).length,
    bookmarks: bank.filter((q) => bookmarks.ids.includes(q.id)).length,
    review: bank.filter(isMarkedReview).length,
    misconceptions: bank.filter((q) => journey.misconceptions.includes(q.id)).length,
  }
  const filterLabels: Record<StudyFilter, string> = {
    all: tr('All', 'ทั้งหมด'),
    wrong: tr('Answered wrong', 'ข้อที่ตอบผิด'),
    bookmarks: tr('Bookmarked', 'บุ๊กมาร์ก'),
    review: tr('Marked Review', 'ข้อที่ควรเช็ก'),
    misconceptions: tr('Misconceptions', 'ความเข้าใจผิด'),
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {tr('Study mode', 'โหมดทบทวน')} <span className="text-base font-semibold text-slate-500">{course.code}</span>
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-slate-500">
            {tr(
              'Keys: ← → move · Space reveal · 1-8 pick · B bookmark',
              'ปุ่มลัด: ← → เปลี่ยนข้อ · Space เฉลย · 1-8 เลือกตัวเลือก · B บุ๊กมาร์ก',
            )}
          </p>
          <SoundToggle />
          <MusicToggle />
        </div>
      </div>

      <section className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-md ring-1 ring-slate-200">
        <div className="flex flex-wrap gap-2" role="group" aria-label={tr('Which questions', 'เลือกชุดคำถาม')}>
          {(Object.keys(filterLabels) as StudyFilter[]).map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={settings.filter === filter}
              onClick={() => update({ filter })}
              className={`rounded-full px-3.5 py-1.5 text-sm font-bold ring-2 transition-colors ${
                settings.filter === filter ? 'bg-sky-500 text-white ring-sky-500' : 'bg-white text-slate-700 ring-slate-200 hover:bg-sky-50'
              }`}
            >
              {filterLabels[filter]} <span className="tabular-nums opacity-80">{counts[filter]}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[14rem] flex-1 items-center gap-2">
            <span className="sr-only">{tr('Search questions', 'ค้นหาคำถาม')}</span>
            <input
              type="search"
              value={queryText}
              onChange={(event) => setQueryText(event.target.value)}
              placeholder={tr('Search a service or word, e.g. Bedrock', 'ค้นหาชื่อบริการหรือคำ เช่น Bedrock')}
              className="h-10 w-full rounded-lg border-0 bg-slate-50 px-3 text-sm ring-2 ring-slate-200 focus:outline-none focus:ring-sky-400"
            />
          </label>
          <div className="flex rounded-full bg-slate-100 p-1" role="group" aria-label={tr('Answer display', 'การแสดงเฉลย')}>
            {(['instant', 'try'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={settings.reveal === mode}
                onClick={() => update({ reveal: mode })}
                className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors ${
                  settings.reveal === mode ? 'bg-white text-slate-900 shadow' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {mode === 'instant' ? tr('Show answer', 'เฉลยทันที') : tr('Answer first', 'ลองตอบก่อน')}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Remount when the question set changes so the position starts at 1. */}
      <StudyDeck
        key={`${settings.filter}|${settings.query}`}
        bank={bank}
        settings={settings}
        wrongIds={wrong.ids}
        bookmarkIds={bookmarks.ids}
        misconceptionIds={journey.misconceptions}
        toggleBookmark={bookmarks.toggle}
        clearWrong={wrong.clear}
      />
    </div>
  )
}

interface StudyDeckProps {
  bank: readonly ExamQuestion[]
  settings: StudySettings
  wrongIds: readonly string[]
  bookmarkIds: readonly string[]
  misconceptionIds: readonly string[]
  toggleBookmark: (id: string) => void
  clearWrong: () => void
}

function StudyDeck({ bank, settings, wrongIds, bookmarkIds, misconceptionIds, toggleBookmark, clearWrong }: StudyDeckProps) {
  const course = useCourse()
  const { tr } = useLang()
  // Freeze the set when the deck opens, so answering a "wrong" question right does not reshuffle it.
  const [questions] = useState(() =>
    filterStudyQuestions(bank, settings, { wrong: wrongIds, bookmarks: bookmarkIds, misconceptions: misconceptionIds }),
  )
  const [confidence, setConfidence] = useState<Confidence | undefined>(undefined)
  const [wrongRun, setWrongRun] = useState(0)
  const [lastCorrect, setLastCorrect] = useState(true)
  useMusic(true)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const [combo, setCombo] = useState(0)
  const [goalJustMet, setGoalJustMet] = useState(false)
  const [eliminated, setEliminated] = useState<number[]>([])

  const current = questions[Math.min(index, questions.length - 1)]
  const reveal = settings.reveal === 'instant' || checked
  const isMulti = current !== undefined && current.correct.length > 1

  const go = (delta: number) => {
    setIndex((value) => Math.min(Math.max(value + delta, 0), questions.length - 1))
    setPicked([])
    setChecked(false)
    setGoalJustMet(false)
    setEliminated([])
    setConfidence(undefined)
  }

  const eliminate = (choice: number) => {
    if (reveal) return
    setEliminated((list) => toggleEliminated(list, choice))
    setPicked((list) => list.filter((value) => value !== choice))
  }

  const pick = (choice: number) => {
    if (reveal || current === undefined || choice >= current.choices.length) return
    setEliminated((list) => list.filter((value) => value !== choice))
    setPicked((list) => (isMulti ? (list.includes(choice) ? list.filter((c) => c !== choice) : [...list, choice]) : [choice]))
  }

  const check = () => {
    if (reveal || current === undefined || picked.length === 0) return
    setChecked(true)
    const correct = isAnswerCorrect(current, picked)
    recordAnswerInBrowser(course.id, current.id, correct)
    const goalMet = recordPracticeInBrowser()
    if (goalMet) setGoalJustMet(true)
    const nextCombo = correct ? combo + 1 : 0
    recordJourneyAnswer({
      questionId: current.id,
      correct,
      mode: 'study',
      combo: nextCombo,
      ...(confidence === undefined ? {} : { confidence }),
    })
    setCombo(nextCombo)
    setLastCorrect(correct)
    setWrongRun((value) => (correct ? 0 : value + 1))
    playSound(goalMet ? 'goal' : correct ? 'correct' : 'wrong')
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const target = event.target as HTMLElement | null
      if (target !== null && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
      const onButton = target?.tagName === 'BUTTON'
      if (event.key === 'ArrowRight') go(1)
      else if (event.key === 'ArrowLeft') go(-1)
      else if ((event.key === ' ' || event.key === 'Enter') && !onButton) {
        event.preventDefault()
        check()
      } else if (/^[1-8]$/.test(event.key)) pick(Number(event.key) - 1)
      else if (event.key.toLowerCase() === 'b' && current !== undefined) toggleBookmark(current.id)
      else return
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (current === undefined) {
    const empty: Record<StudyFilter, string> = {
      all: tr('No question matches this search.', 'ไม่มีข้อที่ตรงกับคำค้นนี้'),
      wrong: tr(
        'No wrong answers saved yet. Questions you miss in an exam or in "Answer first" land here.',
        'ยังไม่มีข้อที่ตอบผิด ข้อที่ตอบผิดตอนทำข้อสอบหรือในโหมด "ลองตอบก่อน" จะถูกเก็บไว้ที่นี่',
      ),
      bookmarks: tr('No bookmarks yet. Tap the star on a question to save it.', 'ยังไม่มีบุ๊กมาร์ก กดดาวที่ข้อไหนก็ได้เพื่อเก็บไว้'),
      review: tr('No question here is marked Review.', 'ไม่มีข้อที่ติด Review'),
      misconceptions: tr(
        'No misconceptions yet. When you pick "Sure" and get it wrong, the question lands here.',
        'ยังไม่มีข้อที่เข้าใจผิด ถ้าเลือก "มั่นใจ" แล้วตอบผิด ข้อนั้นจะมาอยู่ที่นี่',
      ),
    }
    return (
      <section className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-md ring-1 ring-slate-200">
        {settings.query.trim() !== '' && settings.filter !== 'all' ? empty.all : empty[settings.filter]}
      </section>
    )
  }

  const navButton =
    'rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-2 ring-slate-200 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="flex flex-col gap-4">
      <div className="relative z-10 flex flex-wrap items-center gap-3 rounded-xl bg-white p-3 shadow-md ring-1 ring-slate-200">
        <button type="button" onClick={() => go(-1)} disabled={index === 0} className={navButton}>
          ← {tr('Previous', 'ก่อนหน้า')}
        </button>
        <p className="text-sm text-slate-500">
          <strong className="tabular-nums text-slate-800">{index + 1}</strong> / <span className="tabular-nums">{questions.length}</span>
        </p>
        <button type="button" onClick={() => go(1)} disabled={index + 1 >= questions.length} className={navButton}>
          {tr('Next', 'ถัดไป')} →
        </button>
        <input
          type="range"
          min={1}
          max={questions.length}
          value={index + 1}
          onChange={(event) => go(Number(event.target.value) - 1 - index)}
          aria-label={tr('Jump to question', 'ข้ามไปข้อ')}
          className="min-w-[8rem] flex-1 accent-sky-500"
        />
        {settings.filter === 'wrong' && (
          <button type="button" onClick={clearWrong} className="text-xs font-semibold text-slate-500 underline hover:text-slate-700">
            {tr('Clear wrong-answer list', 'ล้างรายการข้อที่ตอบผิด')}
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="flex flex-col gap-3">
          <QuestionCard
            number={Number(current.id.split('-').at(-1)) || index + 1}
            question={current}
            picked={picked}
            reveal={reveal}
            showDiscussion={false}
            highlight
            bookmark={{ on: bookmarkIds.includes(current.id), toggle: () => toggleBookmark(current.id) }}
            animateFeedback={checked}
            eliminated={eliminated}
            onEliminate={reveal ? undefined : eliminate}
            onPick={reveal ? undefined : pick}
          />
          {checked && (
            <>
              <MascotSay event={eventAfterAnswer(lastCorrect, combo, wrongRun)} tick={index} />
              <ComboBurst combo={combo} />
            </>
          )}
          {checked && (combo >= 2 || goalJustMet) && (
            <div className="flex flex-wrap gap-2">
              <ComboBadge combo={combo} />
              {goalJustMet && <GoalReached />}
            </div>
          )}
          {!reveal && <ConfidencePicker value={confidence} onChange={setConfidence} />}
          {!reveal && (
            <button
              type="button"
              disabled={picked.length === 0}
              onClick={check}
              className="self-start rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400"
            >
              {tr('Check answer', 'ตรวจคำตอบ')}
            </button>
          )}
        </div>
        <StudyPanel question={current} reveal={reveal} picked={picked} checked={checked} />
      </div>
    </div>
  )
}

interface StudyPanelProps {
  question: ExamQuestion
  reveal: boolean
  picked: readonly number[]
  checked: boolean
}

/** Answer, explanation and clue list for the current question. */
function StudyPanel({ question, reveal, picked, checked }: StudyPanelProps) {
  const { tr } = useLang()
  const explanation = useExplanation(question)
  const clues = useMemo(() => cluesInText(question.question), [question.question])
  const keywords = question.keywords ?? []
  const right = checked && isAnswerCorrect(question, picked)

  return (
    <aside className="flex flex-col gap-3 lg:sticky lg:top-4">
      <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
        <h2 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{tr('Answer', 'เฉลย')}</h2>
        {reveal ? (
          <>
            {checked && (
              <p className={`mt-1 text-sm font-bold ${right ? 'text-green-600' : 'text-red-600'}`}>
                {right ? tr('Correct!', 'ถูกต้อง!') : tr('Not quite. Saved to your wrong answers.', 'ยังไม่ถูก เก็บไว้ในข้อที่ตอบผิดแล้ว')}
              </p>
            )}
            <p className="mt-1 text-2xl font-black text-green-700">{question.correct.map((i) => LETTERS[i]).join(', ')}</p>
            <ul className="mt-1 text-sm text-slate-700">
              {question.correct.map((i) => (
                <li key={i}>{question.choices[i]}</li>
              ))}
            </ul>
            {explanation !== undefined && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">{explanation}</p>
            )}
          </>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            {tr('Pick your answer, then press Check answer (or Space).', 'เลือกคำตอบ แล้วกด ตรวจคำตอบ (หรือ Space)')}
          </p>
        )}
      </section>

      {(keywords.length > 0 || clues.length > 0) && (
        <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
          <h2 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{tr('Clues in this question', 'คำใบ้ในโจทย์')}</h2>
          {keywords.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {keywords.map((keyword) => (
                <span key={keyword} className="rounded bg-sky-100 px-1.5 py-0.5 text-sm font-semibold text-sky-900">
                  {keyword}
                </span>
              ))}
            </div>
          )}
          {clues.length > 0 && (
            <ul className="mt-3 flex flex-col gap-2">
              {clues.map((clue) => (
                <li key={clue.id} className="text-sm leading-relaxed text-slate-700">
                  <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-amber-400 align-middle" aria-hidden="true" />
                  {tr(clue.en, clue.th)}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-slate-400">
            {tr(
              'Blue = key phrase for this question. Yellow = common exam clue. Hover or tap a highlight for a hint.',
              'สีฟ้า = คำสำคัญของข้อนี้ สีเหลือง = คำใบ้ที่เจอบ่อยในข้อสอบ ชี้หรือแตะคำที่ไฮไลท์เพื่อดูคำอธิบาย',
            )}
          </p>
        </section>
      )}
    </aside>
  )
}
