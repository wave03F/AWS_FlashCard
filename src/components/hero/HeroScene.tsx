import type { CSSProperties, ReactNode } from 'react'
import { CargoShip, Sparkle } from './ExtraSprites'
import { Gear, Robot, Rocket, Satellite } from './TechSprites'

interface FloatProps {
  /** Tailwind position + size classes for the wrapper. */
  className: string
  /** Static tilt of the sprite, in degrees. */
  tilt?: number
  delay?: string
  children: ReactNode
}

/** Positions a sprite and makes it bob up and down. */
function Float({ className, tilt = 0, delay = '0s', children }: FloatProps) {
  const style: CSSProperties = { rotate: `${tilt}deg` }
  return (
    <div className={`absolute ${className}`} style={style}>
      <div className="animate-bob" style={{ animationDelay: delay }}>
        {children}
      </div>
    </div>
  )
}

const SHADOW = 'drop-shadow-[0_6px_0_rgba(18,69,127,0.25)]'

const SPARKLES: ReadonlyArray<{ left: string; top: string; size: number; delay: string }> = [
  { left: '17%', top: '10%', size: 22, delay: '0s' },
  { left: '68%', top: '8%', size: 20, delay: '-2.2s' },
  { left: '84%', top: '30%', size: 16, delay: '-0.6s' },
  { left: '9%', top: '34%', size: 16, delay: '-1.8s' },
]

/** Builds a repeating wave line: one quadratic bump, then mirrored ones. */
function waveLine(y: number, amp: number, half: number, width = 1600): string {
  const repeats = Math.ceil(width / half)
  return `M0 ${y} q${half / 2} ${-amp} ${half} 0${` t${half} 0`.repeat(repeats)}`
}

/** Sea along the bottom edge: three wave layers, a cargo ship and a sailboat. */
function Sea() {
  return (
    <svg
      viewBox="0 0 1600 440"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-x-0 bottom-0 h-[50vh] min-h-[280px] w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="seaFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a6ecfc" />
          <stop offset="1" stopColor="#7fd6f2" />
        </linearGradient>
        <linearGradient id="seaMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fc9f5" />
          <stop offset="1" stopColor="#34a6e4" />
        </linearGradient>
        <linearGradient id="seaFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f9fe3" />
          <stop offset="1" stopColor="#1769b8" />
        </linearGradient>
      </defs>

      <path d={`${waveLine(215, 12, 100)} V440 H0Z`} fill="url(#seaFar)" />

      <g transform="translate(330 262) scale(0.95)">
        <CargoShip />
      </g>

      <g transform="translate(1180 258)">
        <path d="M-26 0 H26 L18 12 H-18Z" fill="#ff5a4f" />
        <path d="M0 -4 V-44 L22 -4Z" fill="#ffffff" />
        <path d="M-3 -4 V-34 L-20 -4Z" fill="#ffe08a" />
        <line x1="0" y1="-46" x2="0" y2="0" stroke="#365b85" strokeWidth="3" />
      </g>

      <path d={`${waveLine(285, 14, 110)} V440 H0Z`} fill="url(#seaMid)" />
      <path d={waveLine(285, 14, 110)} stroke="rgba(255,255,255,0.6)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d={`${waveLine(350, 16, 130)} V440 H0Z`} fill="url(#seaFront)" />
      <path d={waveLine(350, 16, 130)} stroke="#c6efff" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Everything behind the hero text: sky effects, floating tech, and the sea. */
export function HeroScene() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Deeper blue haze that meets the sea at the horizon. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(35,160,240,0.35) 0%, rgba(35,160,240,0) 35%, rgba(120,214,250,0.0) 55%, rgba(120,214,250,0.9) 100%)',
        }}
      />

      {/* Slowly turning sun rays from the top-right corner. */}
      <div
        className="spin-slow absolute -right-[22rem] -top-[22rem] h-[56rem] w-[56rem] rounded-full opacity-70"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.42) 0deg 7deg, rgba(255,255,255,0) 7deg 22deg)',
          maskImage: 'radial-gradient(circle, #000 0%, transparent 68%)',
          WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 68%)',
          animationDuration: '140s',
        }}
      />

      {SPARKLES.map((s) => (
        <Sparkle
          key={`${s.left}-${s.top}`}
          className="twinkle absolute drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
        />
      ))}

      {/* Left side */}
      <Float className="left-[4%] top-[10%] w-[clamp(44px,7vw,120px)] md:left-[8%] md:top-[16%]" tilt={28}>
        <div className="relative">
          <Rocket className={`h-auto w-full ${SHADOW}`} />
          {/* Smoke trail along the rocket's axis (it rotates with the sprite). */}
          <div className="absolute left-1/2 top-[88%]">
            {['0s', '-0.8s', '-1.6s'].map((delay) => (
              <span
                key={delay}
                className="puff absolute -left-2 h-4 w-4 rounded-full bg-white"
                style={{ animationDelay: delay }}
              />
            ))}
          </div>
        </div>
      </Float>
      <Float className="left-[12%] top-[56%] hidden w-[clamp(44px,5.5vw,96px)] md:block" delay="-2s">
        <Gear className={`spin-slow-reverse h-auto w-full ${SHADOW}`} />
      </Float>

      {/* Right side */}
      <Float className="right-[5%] top-[8%] hidden w-[clamp(70px,10vw,180px)] md:block" tilt={-10} delay="-1.2s">
        <Satellite className={`h-auto w-full ${SHADOW}`} />
      </Float>
      <Float className="right-[4%] top-[52%] w-[clamp(50px,8vw,140px)] md:right-[9%] md:top-[40%]" tilt={6} delay="-0.6s">
        <Robot className={`h-auto w-full ${SHADOW}`} />
      </Float>

      <Sea />
    </div>
  )
}
