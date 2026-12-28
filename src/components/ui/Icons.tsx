import type { ReactNode } from 'react'

/**
 * Colored game-style icons that replace emoji across the app, so every icon
 * looks the same on every OS and matches the CLOUD JUNIOR theme: flat fills
 * with a navy outline. All icons are decorative (aria-hidden); put the meaning
 * in nearby text or an aria-label.
 */

const INK = '#16304e'

interface IconProps {
  /** Tailwind size / spacing classes. Defaults to 1.25em so it scales with text. */
  className?: string
}

function Svg({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={`inline-block shrink-0 align-[-0.2em] ${className ?? 'h-[1.25em] w-[1.25em]'}`}
      fill="none"
      stroke={INK}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

/** Learn: an open blue book. */
export function IconBook(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 5.5c2.8-1.2 5.8-1.2 9 .8v13c-3.2-2-6.2-2-9-.8z" fill="#4dabf7" />
      <path d="M21 5.5c-2.8-1.2-5.8-1.2-9 .8v13c3.2-2 6.2-2 9-.8z" fill="#a5d8ff" />
      <path d="M5.5 8.5c1.6-.4 3.1-.2 4.5.5M5.5 11.5c1.6-.4 3.1-.2 4.5.5" stroke="#fff" />
    </Svg>
  )
}

/** Flash cards: two stacked cards. */
export function IconCards(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="6.5" y="3" width="13" height="15" rx="2.5" fill="#ffd43b" transform="rotate(10 13 10.5)" />
      <rect x="4" y="5.5" width="13" height="15" rx="2.5" fill="#ff922b" />
      <path d="M7.5 10h6M7.5 13.5h4" stroke="#fff" strokeWidth={2} />
    </Svg>
  )
}

/** Match game: a target with a dart. */
export function IconTarget(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="13" r="8.5" fill="#ff6b6b" />
      <circle cx="11" cy="13" r="5.5" fill="#fff" />
      <circle cx="11" cy="13" r="2.5" fill="#ff6b6b" />
      <path d="M11 13l8.5-8.5" />
      <path d="M17 3.5l2.5 1 1 2.5-2.2.4z" fill="#4dabf7" />
    </Svg>
  )
}

/** Quiz / memory: a pink brain. */
export function IconBrain(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M12 5.2C11 3.5 8.6 3.2 7.3 4.6 5.3 4.4 3.8 6.3 4.5 8.2 2.8 9.4 2.9 12 4.6 13c-.8 1.9.6 4 2.6 3.9.6 1.8 2.9 2.5 4.8 1.3 1.9 1.2 4.2.5 4.8-1.3 2 .1 3.4-2 2.6-3.9 1.7-1 1.8-3.6.1-4.8.7-1.9-.8-3.8-2.8-3.6C15.4 3.2 13 3.5 12 5.2z"
        fill="#f783ac"
      />
      <path d="M12 5.2v13M8.5 9.5c1.2 0 2 .8 2 2M15.5 9.5c-1.2 0-2 .8-2 2M8 14.5h2M14 14.5h2" />
    </Svg>
  )
}

/** Well-Architected: a building with columns. */
export function IconColumns(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 9L12 3.5 21 9z" fill="#ffd43b" />
      <rect x="3.5" y="18" width="17" height="2.5" rx="1" fill="#74c0fc" />
      <path d="M6 9.5v8.5M10 9.5v8.5M14 9.5v8.5M18 9.5v8.5" stroke={INK} strokeWidth={3.4} />
      <path d="M6 9.5v8.5M10 9.5v8.5M14 9.5v8.5M18 9.5v8.5" stroke="#e7f5ff" strokeWidth={1.6} />
    </Svg>
  )
}

/** CAF: a compass. */
export function IconCompass(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" fill="#4dabf7" />
      <circle cx="12" cy="12" r="6.5" fill="#e7f5ff" />
      <path d="M12 12l3.5-5.5L12 12z" />
      <path d="M12 12l3.8-5.8-2.2 7.4z" fill="#ff6b6b" />
      <path d="M12 12l-3.8 5.8 2.2-7.4z" fill="#fff" />
      <circle cx="12" cy="12" r="1" fill={INK} stroke="none" />
    </Svg>
  )
}

/** Pricing: a stack of gold coins. */
export function IconCoins(props: IconProps) {
  return (
    <Svg {...props}>
      <ellipse cx="9" cy="17" rx="6" ry="2.5" fill="#fcc419" />
      <path d="M3 14v3c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-3" fill="#fcc419" />
      <ellipse cx="9" cy="14" rx="6" ry="2.5" fill="#ffe066" />
      <circle cx="16" cy="8.5" r="5.5" fill="#ffd43b" />
      <path d="M16 6v5M14.5 7.2h2.3a1 1 0 010 2h-1.6a1 1 0 000 2h2.3" stroke="#e67700" strokeWidth={1.4} />
    </Svg>
  )
}

/** Support: a life ring. */
export function IconLifebuoy(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" fill="#fff" />
      <path d="M5.6 5.6l3.6 3.6M18.4 5.6l-3.6 3.6M5.6 18.4l3.6-3.6M18.4 18.4l-3.6-3.6" stroke="#ff6b6b" strokeWidth={4.5} strokeLinecap="butt" />
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" fill="#a5d8ff" />
    </Svg>
  )
}

/** Shared responsibility: a shield split between AWS (orange) and the customer (blue). */
export function IconShieldSplit(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3L4.5 6v5.5c0 4.5 3.2 8 7.5 9.5z" fill="#ff922b" />
      <path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5z" fill="#4dabf7" />
      <path d="M12 3v18" />
    </Svg>
  )
}

/** Custom match: mixer sliders. */
export function IconSliders(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="3" width="18" height="18" rx="4" fill="#e7f5ff" />
      <path d="M8 6.5v11M12 6.5v11M16 6.5v11" />
      <rect x="6" y="12" width="4" height="3" rx="1" fill="#ff922b" />
      <rect x="10" y="7.5" width="4" height="3" rx="1" fill="#51cf66" />
      <rect x="14" y="10.5" width="4" height="3" rx="1" fill="#cc5de8" />
    </Svg>
  )
}

/** Leaderboard: a gold trophy. */
export function IconTrophy(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 5H4.5v2a3.5 3.5 0 003.5 3.5M17 5h2.5v2a3.5 3.5 0 01-3.5 3.5" />
      <path d="M7 3.5h10v5a5 5 0 01-10 0z" fill="#fcc419" />
      <path d="M10.5 13.3h3l.5 3.7h-4z" fill="#fcc419" />
      <rect x="7.5" y="17" width="9" height="3.5" rx="1" fill="#ff922b" />
      <path d="M10 6v3" stroke="#fff" strokeWidth={1.8} />
    </Svg>
  )
}

const MEDAL_COLORS = [
  { disc: '#fcc419', ribbon: '#ff6b6b' },
  { disc: '#ced4da', ribbon: '#4dabf7' },
  { disc: '#e8a26a', ribbon: '#51cf66' },
] as const

/** Medal for rank 1, 2 or 3 (gold, silver, bronze). */
export function IconMedal({ rank, ...props }: IconProps & { rank: 1 | 2 | 3 }) {
  const color = MEDAL_COLORS[rank - 1]
  return (
    <Svg {...props}>
      <path d="M7 2.5h4l2 6h-4zM17 2.5h-4l-2 6h4z" fill={color.ribbon} />
      <circle cx="12" cy="15" r="6.5" fill={color.disc} />
      <text
        x="12"
        y="18.4"
        textAnchor="middle"
        fontSize="9"
        fontWeight="800"
        fill={INK}
        stroke="none"
        fontFamily="Prompt, sans-serif"
      >
        {rank}
      </text>
    </Svg>
  )
}

/** Timer / time's up: a stopwatch. */
export function IconStopwatch(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="10" y="1.8" width="4" height="2.5" rx="1" fill="#ff6b6b" />
      <path d="M18.2 6.3l1.4-1.4" />
      <circle cx="12" cy="13.5" r="8" fill="#fff" />
      <path d="M12 13.5V9.2" stroke="#ff6b6b" strokeWidth={2} />
      <path d="M12 13.5l3 2" />
      <circle cx="12" cy="13.5" r="1" fill={INK} stroke="none" />
    </Svg>
  )
}

/** Correct: green circle with a check. */
export function IconCheck(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" fill="#51cf66" />
      <path d="M7.5 12.3l3 3 6-6.3" stroke="#fff" strokeWidth={2.6} />
    </Svg>
  )
}

/** Wrong / not covered: red circle with a cross. */
export function IconCross(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" fill="#ff6b6b" />
      <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" strokeWidth={2.6} />
    </Svg>
  )
}

/** Not included: a soft grey circle with a cross, for table cells. */
export function IconCrossMuted(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" fill="#e3f1fd" stroke="#9cc8ee" />
      <path d="M9 9l6 6M15 9l-6 6" stroke="#6b9bc9" strokeWidth={2.2} />
    </Svg>
  )
}

/** Combo: an orange flame. */
export function IconFire(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M12 21c-4 0-6.8-2.7-6.8-6.4 0-3.3 2.2-5.2 3.4-7.6.4 1.7 1.2 2.7 2.2 3.2C11 7 12.5 4.3 15 2.8c-.3 3 1.3 4.7 2.6 6.4 1 1.4 1.6 3 1.6 5.2C19.2 18.3 16 21 12 21z"
        fill="#ff922b"
      />
      <path d="M12 21c-2 0-3.4-1.4-3.4-3.3 0-2 1.6-3 2.5-4.7.9 1.4 1.6 1.8 2.3 1.5.5 1 2 1.8 2 3.4 0 1.8-1.5 3.1-3.4 3.1z" fill="#ffd43b" />
    </Svg>
  )
}

/** Bonus time: a lightning bolt. */
export function IconBolt(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M13.5 2.5L5 13.5h6l-1.5 8 8.5-11h-6z" fill="#ffd43b" />
    </Svg>
  )
}

/** Exam Prepper: a student at a desk, writing on an exam paper with a pencil. */
export function IconExamTaker(props: IconProps) {
  return (
    <Svg {...props}>
      {/* Head and shoulders. */}
      <circle cx="9" cy="5.6" r="3" fill="#ffd8a8" />
      <path d="M6.2 4.6c.6-2 4.8-2.4 5.7-.2" fill="#6b4226" />
      <path d="M3.5 14.5c0-3.3 2.4-5.3 5.5-5.3s5.5 2 5.5 5.3" fill="#38bdf8" />
      {/* Exam paper with written lines and a tick. */}
      <path d="M10.5 12.5l9-1.6 1.6 7.6-9 1.6z" fill="#ffffff" />
      <path d="M12.6 14.6l4.4-.8M13 16.6l3.4-.6" stroke="#9cc8ee" strokeWidth={1.2} />
      <path d="M17.8 15.6l.9.9 1.6-2" stroke="#16a34a" strokeWidth={1.3} />
      {/* Pencil held over the paper. */}
      <path d="M11.4 10.4l3.8-3.8 1.6 1.6-3.8 3.8-2.2.6z" fill="#ffd43b" />
      <path d="M15.2 6.6l.9-.9 1.6 1.6-.9.9" fill="#ff8787" />
      {/* Desk. */}
      <path d="M2 20.5h20" strokeWidth={2} />
    </Svg>
  )
}

/** Architecture Sandbox: a yellow toy brick with two studs. */
export function IconBrick(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="5.5" width="5" height="4" rx="1.2" fill="#ffd43b" />
      <rect x="14" y="5.5" width="5" height="4" rx="1.2" fill="#ffd43b" />
      <rect x="2.5" y="8.5" width="19" height="11" rx="2.2" fill="#ffd43b" />
      <path d="M5.5 11.5h13" stroke="#fff3bf" strokeWidth={1.6} />
      <path d="M4 16.8h16" stroke="#e8a300" strokeWidth={1.6} />
    </Svg>
  )
}

/** Celebration: a party popper with confetti. */
export function IconParty(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 21l4.5-12.5 8 8z" fill="#ff922b" />
      <path d="M5.3 15.2l3.5 3.5M6.6 11.6l5.8 5.8" stroke="#fff" strokeWidth={1.8} />
      <path d="M3 21l4.5-12.5 8 8z" />
      <path d="M13 3.5c.7 1.5.4 3-.8 4.2" stroke="#cc5de8" strokeWidth={1.8} />
      <path d="M20.5 11c-1.5-.7-3-.4-4.2.8" stroke="#4dabf7" strokeWidth={1.8} />
      <circle cx="18" cy="4.5" r="1.3" fill="#ff6b6b" stroke="none" />
      <circle cx="20" cy="7.8" r="1" fill="#51cf66" stroke="none" />
      <circle cx="15.8" cy="7.5" r="1" fill="#ffd43b" stroke="none" />
    </Svg>
  )
}

const STAR_PATH = 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z'

/** Star: filled yellow, or an empty outline when `filled` is false. */
export function IconStar({ filled = true, ...props }: IconProps & { filled?: boolean }) {
  return (
    <Svg {...props}>
      <path d={STAR_PATH} fill={filled ? '#fcc419' : '#ffffff'} stroke={filled ? INK : '#9cc8ee'} />
      {filled && <path d="M9.4 9.8l1.3-.2" stroke="#fff" strokeWidth={1.6} />}
    </Svg>
  )
}

/** A row of `total` stars with the first `count` filled. */
export function StarRow({ count, total = count, className }: IconProps & { count: number; total?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <IconStar key={index} filled={index < count} className={className} />
      ))}
    </span>
  )
}

/** Flag for review: a red flag on a pole. */
export function IconFlag(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 21V3" />
      <path d="M6 4h12l-2.5 4 2.5 4H6z" fill="#ff6b6b" />
    </Svg>
  )
}

/** Locked: a yellow padlock. */
export function IconLock(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 11V8a4 4 0 018 0v3" />
      <rect x="5" y="11" width="14" height="10" rx="2.5" fill="#ffd43b" />
      <circle cx="12" cy="16" r="1.4" fill={INK} stroke="none" />
    </Svg>
  )
}

/** Cloud Journey: a folded map. */
export function IconMap(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#a5d8ff" />
      <path d="M9 4v14M15 6v14" />
    </Svg>
  )
}

/** Boss challenge: a sword. */
export function IconSword(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20 4l-.8 5.4-8.8 8.8-4.6-4.6 8.8-8.8z" fill="#dee2e6" />
      <path d="M4.5 14.5l5 5" />
      <path d="M3.5 20.5l2.5-2.5" strokeWidth={2.4} />
    </Svg>
  )
}

/** Careful: a yellow warning triangle. */
export function IconWarning(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3L22 20H2z" fill="#ffd43b" />
      <path d="M12 9.5v5" />
      <circle cx="12" cy="17.3" r="1" fill={INK} stroke="none" />
    </Svg>
  )
}

/** Stop and check: a red stop sign. */
export function IconStop(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z" fill="#ff6b6b" />
      <path d="M12 8v5" stroke="#fff" strokeWidth={2} />
      <circle cx="12" cy="16" r="1.1" fill="#fff" stroke="none" />
    </Svg>
  )
}
