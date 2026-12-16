import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageContext'
import { playSound, prefersReducedMotion } from '../feedback'

export type SceneKind = 'intro' | 'victory' | 'ko'

const SCENES: Record<SceneKind, { bg: string; title: { en: string; th: string }; sound: 'bossIntro' | 'victory' | 'ko'; ms: number }> = {
  intro: { bg: 'from-slate-900 via-purple-900 to-red-800', title: { en: 'BOSS', th: 'บอส' }, sound: 'bossIntro', ms: 2400 },
  victory: { bg: 'from-amber-400 via-orange-500 to-pink-600', title: { en: 'VICTORY!', th: 'ชนะแล้ว!' }, sound: 'victory', ms: 2600 },
  ko: { bg: 'from-slate-700 via-slate-800 to-slate-950', title: { en: 'K.O.', th: 'แพ้แล้ว' }, sound: 'ko', ms: 2400 },
}

/**
 * Full-screen anime-style scene for a boss fight: intro, victory or K.O.
 * Click, Enter, Space or Escape skips it. Plays its sound if sound is on.
 */
export function BossScene({ kind, name, onDone }: { kind: SceneKind; name?: string; onDone: () => void }) {
  const { tr } = useLang()
  const scene = SCENES[kind]
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    playSound(scene.sound)
    const timer = window.setTimeout(() => done.current(), prefersReducedMotion() ? 1200 : scene.ms)
    const onKey = (event: KeyboardEvent) => {
      if (['Enter', ' ', 'Escape'].includes(event.key)) {
        event.preventDefault()
        done.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [scene])

  return (
    <div
      role="alert"
      onClick={() => done.current()}
      className={`scene fixed inset-0 z-[70] grid cursor-pointer place-items-center overflow-hidden bg-gradient-to-br ${scene.bg} print:hidden`}
    >
      <div className="scene-lines absolute inset-0" aria-hidden="true" />
      <div className="relative text-center text-white">
        <p className="scene-title text-6xl font-black italic tracking-tight sm:text-8xl">{tr(scene.title.en, scene.title.th)}</p>
        {name !== undefined && <p className="scene-sub mt-3 text-xl font-extrabold text-white/90 sm:text-3xl">{name}</p>}
        <p className="scene-sub mt-6 text-xs font-semibold text-white/60">{tr('Click to skip', 'กดเพื่อข้าม')}</p>
      </div>
    </div>
  )
}

/** Full-screen level-up flash with spinning rays. It never blocks clicks and fades by itself. */
export function LevelUpScene({ level, rank, onDone }: { level: number; rank: string; onDone: () => void }) {
  const { tr } = useLang()
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    playSound('levelup')
    const timer = window.setTimeout(() => done.current(), 3000)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div aria-hidden="true" className="level-scene pointer-events-none fixed inset-0 z-[60] grid place-items-center overflow-hidden print:hidden">
      <div className="level-rays absolute left-1/2 top-1/2 h-[200vmax] w-[200vmax] -translate-x-1/2 -translate-y-1/2" />
      <div className="relative text-center text-white">
        <p className="scene-title text-5xl font-black italic sm:text-7xl">{tr('LEVEL UP!', 'เลเวลอัป!')}</p>
        <p className="scene-sub mt-2 text-3xl font-black sm:text-5xl">Lv {level}</p>
        <p className="scene-sub mt-1 text-lg font-extrabold text-white/90">{rank}</p>
      </div>
    </div>
  )
}

/** "COMBO ×5!" in big letters on every 5th right answer in a row. Fades after about a second. */
export function ComboBurst({ combo }: { combo: number }) {
  const [visible, setVisible] = useState(true)
  const show = combo >= 5 && combo % 5 === 0

  useEffect(() => {
    setVisible(true)
    const timer = window.setTimeout(() => setVisible(false), 1300)
    return () => window.clearTimeout(timer)
  }, [combo])

  if (!show || !visible) return null
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[30%] z-40 grid place-items-center print:hidden">
      <p
        key={combo}
        className="combo-burst bg-gradient-to-r from-orange-500 via-pink-500 to-fuchsia-600 bg-clip-text text-6xl font-black italic text-transparent sm:text-8xl"
        style={{ WebkitTextStroke: '3px #fff', paintOrder: 'stroke fill' }}
      >
        COMBO ×{combo}!
      </p>
    </div>
  )
}
