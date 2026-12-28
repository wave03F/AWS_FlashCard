import type { ReactNode } from 'react'
import { SPEC } from '../../lib/sandbox/spec'
import type { ServiceType, Tier } from '../../lib/sandbox/spec'

/** Flat SVG icons for the sandbox, so every device draws the same picture (no emoji). */

// Deep enough to stand out on the pale blue icon tiles of the light theme.
const TIER_COLOR: Record<Tier, string> = {
  edge: '#0284c7',
  lb: '#7c3aed',
  compute: '#ea580c',
  data: '#059669',
  cache: '#db2777',
}

function Svg({ className = 'h-5 w-5', children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={`shrink-0 ${className}`} fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

/** One icon per kind of service, tinted by its tier. */
export function ServiceIcon({ type, className }: { type: ServiceType; className?: string }) {
  const tier = SPEC[type].tier
  const c = TIER_COLOR[tier]
  switch (tier) {
    case 'edge':
      return (
        <Svg className={className}>
          <circle cx="12" cy="12" r="9" stroke={c} />
          <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" stroke={c} />
        </Svg>
      )
    case 'lb':
      return (
        <Svg className={className}>
          <path d="M3 12h6M9 12l6-6h6M9 12l6 6h6" stroke={c} />
          <path d="M18 3l3 3-3 3M18 15l3 3-3 3" stroke={c} />
        </Svg>
      )
    case 'compute':
      return (
        <Svg className={className}>
          <rect x="3" y="4" width="18" height="7" rx="2" stroke={c} />
          <rect x="3" y="13" width="18" height="7" rx="2" stroke={c} />
          <circle cx="7" cy="7.5" r="0.9" fill={c} stroke="none" />
          <circle cx="7" cy="16.5" r="0.9" fill={c} stroke="none" />
        </Svg>
      )
    case 'data':
      return (
        <Svg className={className}>
          <ellipse cx="12" cy="6" rx="8" ry="3" stroke={c} />
          <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" stroke={c} />
        </Svg>
      )
    case 'cache':
      return (
        <Svg className={className}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7z" stroke={c} />
        </Svg>
      )
  }
}

export function CheckIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" />
      <path d="M8 12.5l3 3 5-6" stroke="currentColor" />
    </Svg>
  )
}

export function CrossIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" />
      <path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" />
    </Svg>
  )
}

export function WarningIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M12 3l10 18H2z" stroke="currentColor" />
      <path d="M12 10v5M12 18v.01" stroke="currentColor" />
    </Svg>
  )
}

export function CloseIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" />
    </Svg>
  )
}
