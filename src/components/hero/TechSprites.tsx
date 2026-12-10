/**
 * Flat cartoon sprites drawn as inline SVG for the hero scene. Every shape uses
 * the same navy outline so the set looks like one illustration family.
 */
const INK = '#12457f'
const STROKE = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

interface SpriteProps {
  className?: string
}

export function Rocket({ className }: SpriteProps) {
  return (
    <svg viewBox="0 0 100 170" className={className} aria-hidden="true">
      {/* flame */}
      <path d="M36 120 Q50 175 64 120Z" fill="#ff9900" {...STROKE} />
      <path d="M43 120 Q50 152 57 120Z" fill="#ffe066" />
      {/* fins */}
      <path d="M28 82 L6 122 L30 112Z" fill="#ff9900" {...STROKE} />
      <path d="M72 82 L94 122 L70 112Z" fill="#ff9900" {...STROKE} />
      {/* body */}
      <path d="M50 4 C78 30 82 74 72 114 L28 114 C18 74 22 30 50 4Z" fill="#ffffff" {...STROKE} />
      <path d="M50 4 C60 14 67 26 69 38 L31 38 C33 26 40 14 50 4Z" fill="#ff5a4f" {...STROKE} />
      <circle cx="50" cy="66" r="15" fill="#4fc0fb" {...STROKE} />
      <circle cx="45" cy="61" r="4" fill="#ffffff" />
      <rect x="36" y="114" width="28" height="9" rx="3" fill="#365b85" {...STROKE} />
    </svg>
  )
}

export function Robot({ className }: SpriteProps) {
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true">
      {/* antenna */}
      <line x1="60" y1="10" x2="60" y2="26" {...STROKE} />
      <circle cx="60" cy="8" r="6" fill="#ff9900" {...STROKE} />
      {/* ears */}
      <rect x="8" y="44" width="14" height="24" rx="5" fill="#4fc0fb" {...STROKE} />
      <rect x="98" y="44" width="14" height="24" rx="5" fill="#4fc0fb" {...STROKE} />
      {/* head */}
      <rect x="18" y="24" width="84" height="62" rx="20" fill="#ffffff" {...STROKE} />
      <rect x="28" y="36" width="64" height="38" rx="14" fill="#16304e" {...STROKE} />
      <circle cx="46" cy="53" r="7" fill="#4fc0fb" />
      <circle cx="74" cy="53" r="7" fill="#4fc0fb" />
      <path d="M50 64 Q60 71 70 64" fill="none" stroke="#4fc0fb" strokeWidth="4" strokeLinecap="round" />
      {/* body */}
      <rect x="32" y="92" width="56" height="44" rx="14" fill="#ff9900" {...STROKE} />
      <circle cx="60" cy="113" r="9" fill="#ffe066" {...STROKE} />
      {/* arms */}
      <rect x="12" y="98" width="16" height="30" rx="8" fill="#ffffff" {...STROKE} />
      <rect x="92" y="98" width="16" height="30" rx="8" fill="#ffffff" {...STROKE} />
    </svg>
  )
}

export function Satellite({ className }: SpriteProps) {
  return (
    <svg viewBox="0 0 140 100" className={className} aria-hidden="true">
      <line x1="70" y1="26" x2="70" y2="8" {...STROKE} />
      <circle cx="70" cy="7" r="5" fill="#ff5a4f" {...STROKE} />
      {/* solar panels */}
      <rect x="4" y="34" width="42" height="32" rx="4" fill="#4fc0fb" {...STROKE} />
      <rect x="94" y="34" width="42" height="32" rx="4" fill="#4fc0fb" {...STROKE} />
      <path d="M25 34 V66 M4 50 H46 M115 34 V66 M94 50 H136" stroke={INK} strokeWidth="2.5" fill="none" />
      <line x1="46" y1="50" x2="52" y2="50" {...STROKE} />
      <line x1="88" y1="50" x2="94" y2="50" {...STROKE} />
      {/* body */}
      <rect x="52" y="28" width="36" height="44" rx="8" fill="#ffffff" {...STROKE} />
      <circle cx="70" cy="50" r="9" fill="#ff9900" {...STROKE} />
      <path d="M60 84 Q70 94 80 84" fill="none" {...STROKE} />
      <line x1="70" y1="72" x2="70" y2="84" {...STROKE} />
    </svg>
  )
}

export function Gear({ className }: SpriteProps) {
  const teeth = [0, 45, 90, 135, 180, 225, 270, 315]
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {teeth.map((angle) => (
        <rect
          key={angle}
          x="43"
          y="6"
          width="14"
          height="22"
          rx="3"
          fill="#ffd43b"
          {...STROKE}
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="31" fill="#ffd43b" {...STROKE} />
      <circle cx="50" cy="50" r="13" fill="#9fdcff" {...STROKE} />
    </svg>
  )
}
