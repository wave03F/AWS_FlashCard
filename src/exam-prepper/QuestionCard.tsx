import { IconCheck, IconCross, IconStar } from '../components/ui/Icons'
import { useLang } from '../i18n/LanguageContext'
import { HighlightedText } from './HighlightedText'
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
  /** Shows a star button when given. */
  bookmark?: { on: boolean; toggle: () => void }
  /** Bounce right picks and shake wrong picks when the answer is revealed. */
  animateFeedback?: boolean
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
  bookmark,
  animateFeedback = false,
  onPick,
}: QuestionCardProps) {
  const { tr } = useLang()
  const explanation = useExplanation(question)
  const correct = new Set(question.correct)
  const isMulti = question.correct.length > 1

  return (
    <article className="break-inside-avoid rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200 print:shadow-none">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
          {tr('Question', 'ข้อ')} {number}
          {question.domain !== undefined && ` · ${question.domain}`}
        </p>
        {bookmark !== undefined && <BookmarkButton on={bookmark.on} toggle={bookmark.toggle} />}
      </div>
      <p className="mt-1 whitespace-pre-line text-[15px] font-semibold leading-relaxed text-slate-900">
        {highlight ? <HighlightedText text={question.question} keywords={question.keywords} /> : question.question}
      </p>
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
          if (animateFeedback && reveal && isPicked) tone += isRight ? ' answer-pop' : ' answer-shake'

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

      {showDiscussion && explanation !== undefined && (
        <section className="mt-3 rounded-lg bg-amber-50 p-4">
          <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-amber-700">{tr('Discussion', 'คำอธิบาย')}</h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-amber-900">{explanation}</p>
        </section>
      )}
    </article>
  )
}
