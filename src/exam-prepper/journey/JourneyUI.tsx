import { useEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import {
  IconBolt,
  IconBook,
  IconBrain,
  IconCards,
  IconCheck,
  IconCompass,
  IconFire,
  IconLifebuoy,
  IconMedal,
  IconParty,
  IconShieldSplit,
  IconStar,
  IconStopwatch,
  IconTarget,
  IconTrophy,
} from '../../components/ui/Icons'
import { serviceById } from '../../data/awsServices'
import { useLang } from '../../i18n/LanguageContext'
import { playSound, prefersReducedMotion } from '../feedback'
import { LevelUpScene } from '../mascot/Scenes'
import { grantDailyCard } from './cardsStore'
import { BADGES, MISSIONS, levelProgress, rankForLevel } from './journeyLogic'
import type { BadgeId, Confidence, JourneyEvent } from './journeyLogic'
import { journeyToday, onJourneyEvents, useJourney } from './journeyStore'

// --- Confidence picker ---

const CONFIDENCE: readonly { id: Confidence; en: string; th: string; tone: string }[] = [
  { id: 'guess', en: 'Guessing', th: 'เดา', tone: 'bg-slate-100 text-slate-700 ring-slate-300' },
  { id: 'unsure', en: 'Not sure', th: 'ไม่แน่ใจ', tone: 'bg-amber-50 text-amber-800 ring-amber-300' },
  { id: 'sure', en: 'Sure', th: 'มั่นใจ', tone: 'bg-green-50 text-green-800 ring-green-300' },
]

/**
 * Optional "how sure are you?" before submitting. Wrong answers marked "sure"
 * go to the Misconceptions list, the most important ones to review.
 */
export function ConfidencePicker({ value, onChange }: { value: Confidence | undefined; onChange: (value: Confidence | undefined) => void }) {
  const { tr } = useLang()
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tr('How sure are you?', 'มั่นใจแค่ไหน?')}>
      <span className="text-xs font-bold text-slate-500">{tr('How sure are you?', 'มั่นใจแค่ไหน?')}</span>
      {CONFIDENCE.map((option) => {
        const on = value === option.id
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? undefined : option.id)}
            className={`rounded-full px-3 py-1 text-xs font-bold ring-2 transition-colors ${
              on ? option.tone : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {tr(option.en, option.th)}
          </button>
        )
      })}
    </div>
  )
}

// --- Badges ---

export const BADGE_ICONS: Record<BadgeId, { Icon: ComponentType<{ className?: string }>; tone: string }> = {
  'first-step': { Icon: IconCompass, tone: 'from-sky-400 to-sky-600' },
  century: { Icon: IconBook, tone: 'from-indigo-400 to-indigo-600' },
  marathon: { Icon: IconCards, tone: 'from-violet-400 to-violet-700' },
  'perfect-ten': { Icon: IconFire, tone: 'from-orange-400 to-red-500' },
  comeback: { Icon: IconLifebuoy, tone: 'from-rose-400 to-rose-600' },
  calibrated: { Icon: IconTarget, tone: 'from-emerald-400 to-emerald-600' },
  'early-bird': { Icon: IconStar, tone: 'from-amber-300 to-orange-400' },
  'night-owl': { Icon: IconBrain, tone: 'from-slate-500 to-indigo-800' },
  'week-flame': { Icon: IconFire, tone: 'from-amber-400 to-orange-600' },
  'mission-day': { Icon: IconParty, tone: 'from-fuchsia-400 to-pink-600' },
  'mission-week': { Icon: (props) => <IconMedal rank={1} {...props} />, tone: 'from-yellow-300 to-amber-500' },
  'mock-survivor': { Icon: IconStopwatch, tone: 'from-cyan-400 to-blue-600' },
  'exam-ready': { Icon: IconCheck, tone: 'from-green-400 to-green-600' },
  flawless: { Icon: IconTrophy, tone: 'from-yellow-300 to-yellow-500' },
  'boss-slayer': { Icon: IconShieldSplit, tone: 'from-purple-500 to-purple-800' },
  'level-5': { Icon: IconBolt, tone: 'from-blue-500 to-violet-600' },
}

/** Hexagon medal; greyed out until earned. */
export function BadgeMedal({ id, earned, size = 'md' }: { id: BadgeId; earned: boolean; size?: 'sm' | 'md' }) {
  const { Icon, tone } = BADGE_ICONS[id]
  const box = size === 'sm' ? 'h-10 w-10' : 'h-16 w-16'
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center bg-gradient-to-br ${box} ${earned ? tone : 'from-slate-200 to-slate-300'}`}
      style={{ clipPath: 'polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)' }}
    >
      <span className={`grid place-items-center rounded-full bg-white/90 ${size === 'sm' ? 'h-7 w-7' : 'h-11 w-11'} ${earned ? '' : 'opacity-40 grayscale'}`}>
        <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-6 w-6'} />
      </span>
    </span>
  )
}

export function badgeById(id: BadgeId) {
  return BADGES.find((badge) => badge.id === id) ?? BADGES[0]
}

// --- Level chip and bar ---

/** "Lv 3" chip for the header. */
export function LevelChip() {
  const { tr } = useLang()
  const journey = useJourney()
  const { level, fraction } = levelProgress(journey.xp)
  const rank = rankForLevel(level)
  return (
    <span
      className="inline-flex items-center gap-1.5"
      title={`${tr(rank.en, rank.th)} · ${journey.xp} XP`}
    >
      <span className="rounded-md bg-violet-600 px-1.5 py-0.5 text-[11px] font-black text-white">Lv {level}</span>
      <span className="h-1.5 w-10 overflow-hidden rounded-full bg-violet-100" aria-hidden="true">
        <span className="block h-full rounded-full bg-violet-500" style={{ width: `${Math.round(fraction * 100)}%` }} />
      </span>
    </span>
  )
}

// --- Reward toasts ---

interface Toast {
  key: number
  tone: string
  text: string
  big?: boolean
  badge?: BadgeId
}

/**
 * Small reward popups at the bottom right: XP gains (added together for a moment),
 * level ups, badges and missions. Screen readers hear them through a polite live region.
 */
export function JourneyToasts() {
  const { tr } = useLang()
  const [toasts, setToasts] = useState<Toast[]>([])
  const [scene, setScene] = useState<{ level: number; rank: string } | null>(null)
  const next = useRef(1)
  const xpTimer = useRef<number | null>(null)
  const pendingXp = useRef(0)

  useEffect(() => {
    const push = (toast: Omit<Toast, 'key'>, ms = 3200) => {
      const key = next.current++
      setToasts((list) => [...list.slice(-3), { ...toast, key }])
      window.setTimeout(() => setToasts((list) => list.filter((t) => t.key !== key)), ms)
    }
    const flushXp = () => {
      if (pendingXp.current > 0) push({ tone: 'bg-violet-600 text-white', text: `+${pendingXp.current} XP` }, 1800)
      pendingXp.current = 0
      xpTimer.current = null
    }
    const off = onJourneyEvents((events: JourneyEvent[]) => {
      for (const event of events) {
        if (event.type === 'xp') {
          pendingXp.current += event.amount
          if (xpTimer.current === null) xpTimer.current = window.setTimeout(flushXp, 600)
        } else if (event.type === 'level') {
          const rank = rankForLevel(event.level)
          // The full-screen scene plays its own sound; people who prefer less motion get the sound and the toast only.
          if (prefersReducedMotion()) playSound('levelup')
          else setScene({ level: event.level, rank: tr(rank.en, rank.th) })
          push({ tone: 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white', text: tr(`Level up! Level ${event.level}`, `เลเวลอัป! เลเวล ${event.level}`), big: true }, 4200)
        } else if (event.type === 'badge') {
          playSound('badge')
          const badge = badgeById(event.id)
          push({ tone: 'bg-white text-slate-900 ring-2 ring-amber-300', text: tr(`New badge: ${badge.en}`, `ได้ badge ใหม่: ${badge.th}`), badge: event.id }, 4200)
        } else if (event.type === 'mission') {
          push({ tone: 'bg-green-500 text-white', text: tr(`Mission done: ${MISSIONS[event.id].en}`, `ภารกิจสำเร็จ: ${MISSIONS[event.id].th}`) })
        } else if (event.type === 'missions-complete') {
          playSound('goal')
          push({ tone: 'bg-gradient-to-r from-amber-400 to-orange-500 text-white', text: tr(`All daily missions done! +${event.bonus} XP`, `ทำภารกิจวันนี้ครบ! +${event.bonus} XP`), big: true }, 4200)
          const card = grantDailyCard(journeyToday())
          const service = card === null ? undefined : serviceById.get(card)
          if (service !== undefined) {
            push({ tone: 'bg-white text-slate-900 ring-2 ring-sky-300', text: tr(`New card: ${service.name}`, `ได้การ์ดใหม่: ${service.name}`), big: true }, 4800)
          }
        }
      }
    })
    return () => {
      off()
      if (xpTimer.current !== null) window.clearTimeout(xpTimer.current)
    }
  }, [tr])

  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 print:hidden">
      {scene !== null && <LevelUpScene level={scene.level} rank={scene.rank} onDone={() => setScene(null)} />}
      {toasts.map((toast) => (
        <p
          key={toast.key}
          className={`combo-pop flex items-center gap-2 rounded-2xl px-4 py-2 font-black shadow-lg ${toast.big ? 'text-base' : 'text-sm'} ${toast.tone}`}
        >
          {toast.badge !== undefined && <BadgeMedal id={toast.badge} earned size="sm" />}
          {toast.text}
        </p>
      ))}
    </div>
  )
}
