import { IconCheck, IconCross, IconStar, IconWarning } from '../components/ui/Icons'
import { useLang } from '../i18n/LanguageContext'
import { useCourse } from '../courses/CourseContext'
import { HighlightedText } from './HighlightedText'
import { questionWarnings } from './focusAidsLogic'
import { reportIssueUrl } from './report'
import type { ExamQuestion } from './types'

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

export interface QuestionCardProps {
  number: number
  question: ExamQuestion
  picked: readonly number[]
  /** Mark correct answers (and wrong picks). */
  reveal: boolean
  showDiscussion: boolean
  /** Highlight clue phrases and question keywords in the question text. */
  highlight?: boolean
  /** With `highlight`: show hint tooltips (default true). Off before an exam answer is submitted. */
  hints?: boolean
  /** Shows a star button when given. */
  bookmark?: { on: boolean; toggle: () => void }
  /** Bounce right picks and shake wrong picks when the answer is revealed. */
  animateFeedback?: boolean
  /** Show "Report a problem" once the answer is revealed (default true). */
  report?: boolean
  /** Options the learner crossed out. */
  eliminated?: readonly number[]
  /** Shows a ✕ button per option to cross it out or bring it back. */
  onEliminate?: (choice: number) => void
  /** NOT / "pick N" banners while answering (default true). The mock exam turns them off, like the real exam. */
  warnings?: boolean
  /** Omit to make the card read-only. */
  onPick?: (choice: number) => void
}

/** The localized explanation of a question, if it has one. */
export function useExplanation(question: ExamQuestion): string | undefined {
  const { tr } = useLang()
  if (question.explanation === undefined) return undefined
  return tr(question.explanation, question.explanationTh ?? question.explanation)
}

/** Star toggle used on question cards and in study mode. */
export function BookmarkButton({ on, toggle }: { on: boolean; toggle: () => void }) {
  const { tr } = useLang()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? tr('Remove bookmark', 'เอาออกจากบุ๊กมาร์ก') : tr('Bookmark this question', 'บุ๊กมาร์กข้อนี้')}
      title={on ? tr('Remove bookmark', 'เอาออกจากบุ๊กมาร์ก') : tr('Bookmark this question', 'บุ๊กมาร์กข้อนี้')}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ring-2 transition-colors print:hidden ${
        on ? 'bg-amber-50 ring-amber-300' : 'bg-white ring-slate-200 hover:bg-slate-50'
      }`}
    >
      <IconStar filled={on} className="h-5 w-5" />
    </button>
  )
}

export function QuestionCard({
  number,
  question,
  picked,
  reveal,
  showDiscussion,
  highlight = false,
  hints = true,
  bookmark,
  animateFeedback = false,
  report = true,
  eliminated = [],
  onEliminate,
  warnings = true,
  onPick,
}: QuestionCardProps) {
  const { tr } = useLang()
  const course = useCourse()
  const explanation = useExplanation(question)
  const correct = new Set(question.correct)
  const isMulti = question.correct.length > 1
  const domain = course.examDomains?.find((d) => d.id === question.domain)
  // The real exam does not show the domain, so only name it once the answer is shown.
  const domainLabel = reveal && question.domain !== undefined ? (domain === undefined ? question.domain : tr(domain.en, domain.th)) : undefined

  return (
    <article className="break-inside-avoid rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200 print:shadow-none">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
          {tr('Question', 'ข้อ')} {number}
          {domainLabel !== undefined && ` · ${domainLabel}`}
        </p>
        {bookmark !== undefined && <BookmarkButton on={bookmark.on} toggle={bookmark.toggle} />}
      </div>
      <p className="mt-1 whitespace-pre-line text-[15px] font-semibold leading-relaxed text-slate-900">
        {highlight ? <HighlightedText text={question.question} keywords={question.keywords} hints={hints} /> : question.question}
      </p>
      {onPick !== undefined && warnings ? (
        <QuestionWarningsBanner question={question} picked={picked.length} />
      ) : (
        isMulti && (
          <p className="mt-1 text-xs font-semibold text-indigo-600">
            {tr(`Choose ${question.correct.length}`, `เลือก ${question.correct.length} ข้อ`)}
          </p>
        )
      )}

      <ul className="mt-3 flex flex-col gap-2">
        {question.choices.map((choice, index) => {
          const isPicked = picked.includes(index)
          const isRight = correct.has(index)
          const isOut = eliminated.includes(index)
          let tone = isPicked ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-white'
          if (reveal && isRight) tone = 'border-green-400 bg-green-50'
          else if (reveal && isPicked) tone = 'border-red-400 bg-red-50'
          if (animateFeedback && reveal && isPicked) tone += isRight ? ' answer-pop' : ' answer-shake'
          if (isOut && !(reveal && isRight)) tone += ' opacity-50'

          const content = (
            <>
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                {LETTERS[index] ?? index + 1}
              </span>
              <span className={`flex-1 text-[15px] leading-relaxed text-slate-800 ${isOut ? 'line-through decoration-2 decoration-slate-400' : ''}`}>
                {choice}
              </span>
              {reveal && isRight && <IconCheck />}
              {reveal && isPicked && !isRight && <IconCross />}
            </>
          )

          return (
            <li key={index} className="flex items-stretch gap-2">
              {onPick === undefined ? (
                <div className={`flex flex-1 items-start gap-3 rounded-lg border-2 p-3 ${tone}`}>{content}</div>
              ) : (
                <button
                  type="button"
                  aria-pressed={isPicked}
                  onClick={() => onPick(index)}
                  className={`flex flex-1 items-start gap-3 rounded-lg border-2 p-3 text-left transition-colors hover:border-indigo-300 ${tone}`}
                >
                  {content}
                </button>
              )}
              {onEliminate !== undefined && (
                <button
                  type="button"
                  onClick={() => onEliminate(index)}
                  aria-pressed={isOut}
                  aria-label={
                    isOut
                      ? tr(`Bring back option ${LETTERS[index]}`, `เอาตัวเลือก ${LETTERS[index]} กลับมา`)
                      : tr(`Cross out option ${LETTERS[index]}`, `ตัดตัวเลือก ${LETTERS[index]} ทิ้ง`)
                  }
                  title={isOut ? tr('Bring back', 'เอากลับมา') : tr('Cross out (I think this is wrong)', 'ตัดทิ้ง (คิดว่าข้อนี้ผิด)')}
                  className={`grid w-10 shrink-0 place-items-center rounded-lg border-2 text-base font-black transition-colors ${
                    isOut ? 'border-slate-300 bg-slate-100 text-slate-600' : 'border-slate-200 bg-white text-slate-300 hover:border-red-300 hover:text-red-500'
                  }`}
                >
                  {isOut ? '↺' : '✕'}
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {showDiscussion && explanation !== undefined && (
        <section className="mt-3 rounded-lg bg-amber-50 p-4">
          <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-amber-700">{tr('Discussion', 'คำอธิบาย')}</h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-amber-900">{explanation}</p>
        </section>
      )}
      {reveal && report && (
        <div className="mt-2 flex justify-end">
          <ReportLink question={question} />
        </div>
      )}
    </article>
  )
}

/** Loud reminders for the two conditions people miss most: NOT/EXCEPT and "choose N". */
function QuestionWarningsBanner({ question, picked }: { question: ExamQuestion; picked: number }) {
  const { tr } = useLang()
  const { negative, pickCount } = questionWarnings(question)
  if (!negative && pickCount < 2) return null
  return (
    <div className="mt-2 flex flex-wrap gap-2" role="note">
      {negative && (
        <p className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-bold text-red-700 ring-2 ring-red-200">
          <IconWarning className="mr-1 h-[1.25em] w-[1.25em]" /> {tr('This question asks what is NOT true', 'ข้อนี้ถามสิ่งที่ "ไม่ใช่" (NOT)')}
        </p>
      )}
      {pickCount > 1 && (
        <p
          className={`rounded-lg px-3 py-1.5 text-sm font-bold ring-2 ${
            picked === pickCount ? 'bg-green-50 text-green-700 ring-green-200' : 'bg-indigo-50 text-indigo-700 ring-indigo-200'
          }`}
        >
          {tr(`Pick ${pickCount} answers`, `เลือก ${pickCount} ข้อ`)} ·{' '}
          <span className="tabular-nums">
            {tr(`${picked} of ${pickCount} picked`, `เลือกแล้ว ${picked}/${pickCount}`)}
          </span>
        </p>
      )}
    </div>
  )
}

/** Opens a pre-filled GitHub issue so testers can flag a wrong answer or explanation. */
export function ReportLink({ question }: { question: ExamQuestion }) {
  const course = useCourse()
  const { tr } = useLang()
  const href = reportIssueUrl(question, course.code, typeof window === 'undefined' ? '' : window.location.href)
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 underline-offset-2 hover:text-red-600 hover:underline print:hidden"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
        <path d="M5 21V4h9l.5 2H20v9h-6l-.5-2H7v8z" />
      </svg>
      {tr('Report a problem with this question', 'แจ้งเฉลยหรือคำอธิบายผิด')}
      <span className="sr-only">{tr('(opens GitHub in a new tab)', '(เปิด GitHub ในแท็บใหม่)')}</span>
    </a>
  )
}
