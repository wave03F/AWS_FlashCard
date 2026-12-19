import type { ReactNode } from 'react'
import { useLang } from '../../i18n/LanguageContext'
import type { SkinId } from '../journey/cosmetics'
import { useCosmetics } from '../journey/cosmeticsStore'
import { mascotLine, moodFor } from './mascotLines'
import type { MascotEvent, MascotMood } from './mascotLines'

const OUTLINE = '#0f172a'

interface SkinArt {
  fill: string
  stroke: string
  /** Colour of the eyes and mouth (light on the dark skin). */
  ink: string
  /** Drawn behind the cloud. */
  behind?: ReactNode
  /** Drawn on top of the cloud (hats, bands, decorations). */
  front?: ReactNode
}

/** Flat shapes only, on the same 96x80 canvas as the cloud, so every skin works with every mood. */
const SKINS: Record<SkinId, SkinArt> = {
  classic: { fill: '#ffffff', stroke: '#38bdf8', ink: OUTLINE },
  sunny: {
    fill: '#fff7d6',
    stroke: '#f59e0b',
    ink: OUTLINE,
    front: (
      <g>
        <g stroke="#f59e0b" strokeWidth="2" strokeLinecap="round">
          <path d="M82 6v4M82 24v4M72 17h4M88 17h4M75 10l3 3M89 10l-3 3M75 24l3-3M89 24l-3-3" />
        </g>
        <circle cx="82" cy="17" r="5" fill="#fbbf24" stroke={OUTLINE} strokeWidth="1.5" />
      </g>
    ),
  },
  sprout: {
    fill: '#f0fdf4',
    stroke: '#4ade80',
    ink: OUTLINE,
    front: (
      <g stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M48 28 V18" fill="none" />
        <path d="M48 20 C42 10 33 12 32 17 C37 22 44 22 48 20Z" fill="#4ade80" />
        <path d="M48 18 C50 8 60 6 64 11 C61 17 54 19 48 18Z" fill="#86efac" />
      </g>
    ),
  },
  storm: {
    fill: '#e2e8f0',
    stroke: '#64748b',
    ink: OUTLINE,
    front: (
      <g stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round">
        <path d="M76 56 l-7 11 h5 l-3 10 9-13 h-5 z" fill="#fbbf24" />
      </g>
    ),
  },
  rainbow: {
    fill: '#ffffff',
    stroke: '#a78bfa',
    ink: OUTLINE,
    behind: (
      <g fill="none" strokeWidth="4" strokeLinecap="round">
        <path d="M8 46 A40 40 0 0 1 88 46" stroke="#f87171" />
        <path d="M13 46 A35 35 0 0 1 83 46" stroke="#fb923c" />
        <path d="M18 46 A30 30 0 0 1 78 46" stroke="#facc15" />
        <path d="M23 46 A25 25 0 0 1 73 46" stroke="#4ade80" />
        <path d="M28 46 A20 20 0 0 1 68 46" stroke="#60a5fa" />
      </g>
    ),
  },
  wizard: {
    fill: '#faf5ff',
    stroke: '#a855f7',
    ink: OUTLINE,
    front: (
      <g stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round">
        <path d="M32 29 L49 3 L66 29 Z" fill="#6d28d9" />
        <ellipse cx="49" cy="29" rx="21" ry="4.5" fill="#7c3aed" />
        <path d="M49 11 l1.6 3.4 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#fde047" stroke="none" />
      </g>
    ),
  },
  sakura: {
    fill: '#fff1f2',
    stroke: '#fb7185',
    ink: OUTLINE,
    front: (
      <g fill="#fda4af" stroke="#fb7185" strokeWidth="1">
        <circle cx="68" cy="24" r="3.4" />
        <circle cx="74" cy="28" r="3.4" />
        <circle cx="72" cy="20" r="3.4" />
        <circle cx="64" cy="29" r="3.4" />
        <circle cx="69" cy="26" r="2.2" fill="#fde047" stroke="none" />
        <ellipse cx="12" cy="30" rx="3" ry="2" transform="rotate(-30 12 30)" />
        <ellipse cx="86" cy="58" rx="3" ry="2" transform="rotate(25 86 58)" />
        <ellipse cx="9" cy="62" rx="3" ry="2" transform="rotate(10 9 62)" />
      </g>
    ),
  },
  night: {
    fill: '#312e81',
    stroke: '#818cf8',
    ink: '#e0e7ff',
    front: (
      <g>
        <path d="M80 8 a8 8 0 1 0 6 13 a6.5 6.5 0 1 1 -6 -13z" fill="#fde68a" stroke={OUTLINE} strokeWidth="1.2" />
        <g fill="#fde68a">
          <path d="M16 18l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" />
          <path d="M62 8l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" />
          <path d="M10 42l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z" />
        </g>
      </g>
    ),
  },
  ninja: {
    fill: '#f1f5f9',
    stroke: '#475569',
    ink: OUTLINE,
    front: (
      <g stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round">
        <path d="M27 40 Q48 34 69 40 L69 45 Q48 39 27 45 Z" fill="#dc2626" />
        <path d="M69 41 l10-4 -3 6 7 3 -14-1z" fill="#ef4444" />
        <path d="M44 38 h8 v4 h-8z" fill="#cbd5e1" strokeWidth="1.2" />
      </g>
    ),
  },
  crown: {
    fill: '#fffbeb',
    stroke: '#f59e0b',
    ink: OUTLINE,
    front: (
      <g stroke={OUTLINE} strokeWidth="1.6" strokeLinejoin="round">
        <path d="M33 30 L35 13 L42 21 L49 8 L56 21 L63 13 L65 30 Z" fill="#fbbf24" />
        <circle cx="49" cy="25" r="2.2" fill="#ef4444" stroke="none" />
        <circle cx="39" cy="26" r="1.6" fill="#60a5fa" stroke="none" />
        <circle cx="59" cy="26" r="1.6" fill="#4ade80" stroke="none" />
      </g>
    ),
  },
}

/**
 * A small cloud with a face. Pure SVG, so it needs no image files.
 * `skin` previews a specific skin; without it the learner's chosen skin is used.
 */
export function Mascot({ mood = 'idle', className = 'h-16 w-20', skin }: { mood?: MascotMood; className?: string; skin?: SkinId }) {
  const chosen = useCosmetics().skin
  const art = SKINS[skin ?? chosen]
  const ink = art.ink
  const animation = mood === 'sad' ? 'mascot-sad' : mood === 'happy' || mood === 'cheer' ? 'mascot-bounce' : ''
  return (
    <svg viewBox="0 0 96 80" role="img" aria-label={`Cloud mascot, ${mood}`} className={`${className} ${animation}`}>
      <ellipse cx="48" cy="72" rx="26" ry="3.5" fill={OUTLINE} opacity="0.1" />
      {art.behind}
      <path
        d="M24 66 C10 66 6 48 22 44 C20 28 38 20 48 30 C56 16 80 22 78 40 C94 42 92 66 76 66 Z"
        fill={art.fill}
        stroke={art.stroke}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="33" cy="57" r="4" fill="#fda4af" opacity="0.6" />
      <circle cx="63" cy="57" r="4" fill="#fda4af" opacity="0.6" />
      {mood === 'happy' || mood === 'cheer' ? (
        <g fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round">
          <path d="M33 51 Q38 45 43 51" />
          <path d="M53 51 Q58 45 63 51" />
        </g>
      ) : mood === 'sad' ? (
        <g fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round">
          <path d="M34 49 Q38 53 43 50" />
          <path d="M62 49 Q58 53 53 50" />
        </g>
      ) : (
        <g fill={ink}>
          <circle cx="38" cy="50" r="3.2" />
          <circle cx="58" cy="50" r="3.2" />
        </g>
      )}
      {mood === 'cheer' ? (
        <path d="M41 57 Q48 69 55 57 Z" fill="#be123c" stroke={ink} strokeWidth="2" strokeLinejoin="round" />
      ) : mood === 'happy' ? (
        <path d="M42 58 Q48 65 54 58" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
      ) : mood === 'sad' ? (
        <path d="M42 63 Q48 57 54 63" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
      ) : mood === 'think' ? (
        <circle cx="48" cy="61" r="2.6" fill="none" stroke={ink} strokeWidth="2.4" />
      ) : (
        <path d="M43 59 Q48 63 53 59" fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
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
      {art.front}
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
