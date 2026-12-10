import type { CSSProperties } from 'react'

/** More hero sprites: sparkle and a cargo ship. Same outline style as TechSprites. */
const INK = '#12457f'

interface SpriteProps {
  className?: string
  style?: CSSProperties
}

/** Four-point star used for twinkling highlights. */
export function Sparkle({ className, style }: SpriteProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path
        d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z"
        fill="#ffffff"
      />
    </svg>
  )
}

/** Cargo ship with stacked containers, drawn inside the sea SVG (origin at the waterline centre). */
export function CargoShip() {
  const containers: ReadonlyArray<readonly [number, number, string]> = [
    [-52, -28, '#ff9900'],
    [-26, -28, '#4fc0fb'],
    [0, -28, '#ff5a4f'],
    [-39, -50, '#4fc0fb'],
    [-13, -50, '#ffd43b'],
  ]
  return (
    <g>
      <path d="M-78 0 H78 L62 22 H-62Z" fill="#16304e" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-70 8 H70" stroke="#ff9900" strokeWidth="5" strokeLinecap="round" />
      {containers.map(([x, y, fill]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="26" height="22" rx="3" fill={fill} stroke={INK} strokeWidth="3" />
      ))}
      <rect x="34" y="-34" width="30" height="34" rx="5" fill="#ffffff" stroke={INK} strokeWidth="4" />
      <rect x="40" y="-28" width="18" height="10" rx="3" fill="#4fc0fb" />
      <rect x="44" y="-50" width="10" height="16" rx="3" fill="#ff5a4f" stroke={INK} strokeWidth="3" />
    </g>
  )
}
