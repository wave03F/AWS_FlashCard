import { useId, useMemo } from 'react'
import { useLang } from '../i18n/LanguageContext'
import { highlightSegments } from './keywords'
import type { Segment } from './keywords'

/**
 * Question text with clue phrases and question keywords highlighted. With `hints`
 * (the default) each highlight is a focusable button whose tooltip says what the
 * phrase usually points to. Without hints the phrases are only marked, so an
 * unanswered exam question gets no clue about the answer.
 */
export function HighlightedText({
  text,
  keywords,
  hints = true,
}: {
  text: string
  keywords?: readonly string[]
  hints?: boolean
}) {
  const segments = useMemo(() => highlightSegments(text, keywords), [text, keywords])
  return (
    <>
      {segments.map((segment, index) => {
        if (segment.keyword !== true && segment.clue === undefined) return <span key={index}>{segment.text}</span>
        if (hints) return <Highlight key={index} segment={segment} />
        return (
          <mark key={index} className={`rounded px-0.5 text-inherit underline decoration-2 underline-offset-2 ${toneFor(segment)}`}>
            {segment.text}
          </mark>
        )
      })}
    </>
  )
}

function toneFor(segment: Segment): string {
  return segment.keyword
    ? 'bg-sky-100 text-sky-900 decoration-sky-500'
    : 'bg-amber-100 text-amber-900 decoration-amber-500'
}

function Highlight({ segment }: { segment: Segment }) {
  const { tr } = useLang()
  const tipId = useId()
  const tone = toneFor(segment)
  const hint = segment.clue === undefined ? null : tr(segment.clue.en, segment.clue.th)

  return (
    <span className="group relative">
      <button
        type="button"
        aria-describedby={tipId}
        className={`rounded px-0.5 font-[inherit] underline decoration-2 underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${tone}`}
      >
        {segment.text}
      </button>
      <span
        id={tipId}
        role="tooltip"
        className="pointer-events-none invisible absolute left-0 top-full z-30 mt-1 w-[min(18rem,80vw)] rounded-lg bg-slate-900 p-3 text-left text-xs font-medium leading-relaxed text-white opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 print:hidden"
      >
        {segment.keyword && (
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-sky-300">
            {tr('Key clue in this question', 'คำสำคัญของข้อนี้')}
          </span>
        )}
        {hint ?? tr('This phrase decides which answer fits.', 'วลีนี้เป็นตัวตัดสินว่าคำตอบไหนตรงโจทย์')}
      </span>
    </span>
  )
}
