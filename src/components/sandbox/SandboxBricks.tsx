/**
 * Decorative toy-brick pile for the sandbox banner: blocks in the tier colours of the services
 * (orange compute, sky edge, violet load balancer, green database, pink cache), and a yellow
 * block floating down into a dashed empty slot, as if the learner is still building.
 * Flat SVG with the site's navy outline, so it needs no image file.
 */

const INK = '#16304e'
const H = 26

interface Tone {
  fill: string
  dark: string
  light: string
}

const TONE = {
  orange: { fill: '#fb923c', dark: '#c2410c', light: '#fed7aa' },
  sky: { fill: '#38bdf8', dark: '#0369a1', light: '#bae6fd' },
  violet: { fill: '#a78bfa', dark: '#6d28d9', light: '#ddd6fe' },
  green: { fill: '#34d399', dark: '#047857', light: '#a7f3d0' },
  pink: { fill: '#f472b6', dark: '#be185d', light: '#fbcfe8' },
  yellow: { fill: '#ffd43b', dark: '#d97706', light: '#fff3bf' },
} satisfies Record<string, Tone>

/** One brick: studs on top, a highlight along the top and a darker bottom edge. */
function Brick({ x, y, w, tone }: { x: number; y: number; w: number; tone: Tone }) {
  const studs = Math.max(1, Math.floor(w / 28))
  const gap = w / studs
  return (
    <g>
      {Array.from({ length: studs }, (_, i) => {
        const sx = x + gap * i + gap / 2 - 7
        return (
          <g key={i}>
            <rect x={sx} y={y - 7} width={14} height={10} rx={3} fill={tone.fill} stroke={INK} strokeWidth={2.5} />
            <rect x={sx + 3} y={y - 5} width={8} height={2.5} rx={1.2} fill={tone.light} />
          </g>
        )
      })}
      <rect x={x} y={y} width={w} height={H} rx={5} fill={tone.fill} stroke={INK} strokeWidth={2.5} />
      <rect x={x + 6} y={y + 4} width={w - 12} height={4} rx={2} fill={tone.light} opacity={0.85} />
      <rect x={x + 3} y={y + H - 8} width={w - 6} height={5} rx={2.5} fill={tone.dark} opacity={0.45} />
    </g>
  )
}

/** A small four-point sparkle. */
function Sparkle({ x, y, s = 1, delay = '0s' }: { x: number; y: number; s?: number; delay?: string }) {
  return (
    <path
      className="twinkle"
      style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box', animationDelay: delay }}
      d={`M${x} ${y - 8 * s} L${x + 2.2 * s} ${y - 2.2 * s} L${x + 8 * s} ${y} L${x + 2.2 * s} ${y + 2.2 * s} L${x} ${y + 8 * s} L${x - 2.2 * s} ${y + 2.2 * s} L${x - 8 * s} ${y} L${x - 2.2 * s} ${y - 2.2 * s} Z`}
      fill="#ffffff"
    />
  )
}

export function SandboxBricks({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 184" aria-hidden="true" focusable="false" className={className}>
      {/* Soft shadow the pile stands on. */}
      <ellipse cx="132" cy="178" rx="122" ry="6" fill="#000000" opacity="0.14" />

      {/* Bottom row. */}
      <Brick x={18} y={148} w={112} tone={TONE.orange} />
      <Brick x={134} y={148} w={112} tone={TONE.sky} />
      {/* Middle row, offset like a real wall. */}
      <Brick x={58} y={118} w={84} tone={TONE.violet} />
      <Brick x={146} y={118} w={70} tone={TONE.green} />
      {/* Top. */}
      <Brick x={92} y={88} w={56} tone={TONE.pink} />

      {/* The empty slot the yellow brick is about to fill. */}
      <rect x={152} y={88} width={56} height={H} rx={5} fill="#ffffff" fillOpacity={0.18} stroke="#ffffff" strokeWidth={2.5} strokeDasharray="6 5" />
      <path d="M180 66 v12 m-5 -5 l5 5 l5 -5" fill="none" stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />

      {/* The brick being placed, bobbing gently; it stays still when reduced motion is on. */}
      <g className="animate-bob">
        <g transform="rotate(-8 180 38)">
          <Brick x={152} y={26} w={56} tone={TONE.yellow} />
        </g>
      </g>

      <Sparkle x={226} y={22} s={1.1} />
      <Sparkle x={132} y={34} s={0.8} delay="-1.2s" />
      <Sparkle x={252} y={84} s={0.7} delay="-2.1s" />
    </svg>
  )
}
