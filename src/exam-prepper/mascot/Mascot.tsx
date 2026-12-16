import { useLang } from '../../i18n/LanguageContext'
import { mascotLine, moodFor } from './mascotLines'
import type { MascotEvent, MascotMood } from './mascotLines'

/** A small cloud with a face. Pure SVG, so it needs no image files. */
export function Mascot({ mood = 'idle', className = 'h-16 w-20' }: { mood?: MascotMood; className?: string }) {
  const animation = mood === 'sad' ? 'mascot-sad' : mood === 'happy' || mood === 'cheer' ? 'mascot-bounce' : ''
  return (
    <svg viewBox="0 0 96 80" role="img" aria-label={`Cloud mascot, ${mood}`} className={`${className} ${animation}`}>
      <ellipse cx="48" cy="72" rx="26" ry="3.5" fill="#0f172a" opacity="0.1" />
      <path
        d="M24 66 C10 66 6 48 22 44 C20 28 38 20 48 30 C56 16 80 22 78 40 C94 42 92 66 76 66 Z"
        fill="#ffffff"
        stroke="#38bdf8"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="33" cy="57" r="4" fill="#fda4af" opacity="0.6" />
      <circle cx="63" cy="57" r="4" fill="#fda4af" opacity="0.6" />
      {mood === 'happy' || mood === 'cheer' ? (
        <g fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round">
          <path d="M33 51 Q38 45 43 51" />
          <path d="M53 51 Q58 45 63 51" />
        </g>
      ) : mood === 'sad' ? (
        <g fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round">
          <path d="M34 49 Q38 53 43 50" />
          <path d="M62 49 Q58 53 53 50" />
        </g>
      ) : (
        <g fill="#0f172a">
          <circle cx="38" cy="50" r="3.2" />
          <circle cx="58" cy="50" r="3.2" />
        </g>
      )}
      {mood === 'cheer' ? (
        <path d="M41 57 Q48 69 55 57 Z" fill="#be123c" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
      ) : mood === 'happy' ? (
        <path d="M42 58 Q48 65 54 58" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
      ) : mood === 'sad' ? (
        <path d="M42 63 Q48 57 54 63" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
      ) : mood === 'think' ? (
        <circle cx="48" cy="61" r="2.6" fill="none" stroke="#0f172a" strokeWidth="2.4" />
      ) : (
        <path d="M43 59 Q48 63 53 59" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {mood === 'sad' && <path d="M66 52 Q69 57 66 60 Q63 57 66 52 Z" fill="#38bdf8" />}
      {mood === 'cheer' && (
        <g fill="#fbbf24">
          <path d="M14 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" />
          <path d="M82 14 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z" />
        </g>
      )}
      {mood === 'think' && (
        <g fill="#94a3b8">
          <circle cx="76" cy="26" r="2" />
          <circle cx="82" cy="18" r="3" />
        </g>
      )}
    </svg>
  )
}

/** The mascot with a speech bubble for one event. `tick` picks which of the lines to say. */
export function MascotSay({ event, tick = 0, className = '' }: { event: MascotEvent; tick?: number; className?: string }) {
  const { tr } = useLang()
  const line = mascotLine(event, tick)
  return (
    <div role="status" className={`flex items-center gap-2 ${className}`}>
      <Mascot mood={moodFor(event)} className="h-14 w-[4.5rem] shrink-0" />
      <p className="relative rounded-2xl rounded-bl-sm bg-white px-3.5 py-2 text-sm font-bold text-slate-700 shadow ring-2 ring-sky-200">
        {tr(line.en, line.th)}
      </p>
    </div>
  )
}
