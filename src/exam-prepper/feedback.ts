import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * Small "game feel" helpers for Exam Prepper: synthesized sounds (no audio files),
 * a sound on/off setting, reduced-motion detection and a count-up number.
 */

export const SOUND_KEY = 'cloud-junior-sound'

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

// --- Sound setting (off unless the learner turns it on) ---

const soundListeners = new Set<() => void>()

function soundOn(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'on'
  } catch {
    return false
  }
}

export function useSoundSetting(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(
    (listener) => {
      soundListeners.add(listener)
      return () => soundListeners.delete(listener)
    },
    soundOn,
    () => false,
  )
  const set = (next: boolean) => {
    try {
      window.localStorage.setItem(SOUND_KEY, next ? 'on' : 'off')
    } catch {
      // Ignore: the toggle just won't persist.
    }
    for (const listener of soundListeners) listener()
    if (next) playSound('correct')
  }
  return [on, set]
}

// --- On/off exam settings kept in localStorage (all off unless the learner turns them on) ---

export const HIGHLIGHT_KEY = 'cloud-junior-exam-highlight'
export const FOCUS_AIDS_KEY = 'cloud-junior-exam-focus-aids'

/** A remembered on/off switch; every component using the same key stays in sync. */
function createFlag(key: string): () => [boolean, (on: boolean) => void] {
  const listeners = new Set<() => void>()
  const read = () => {
    try {
      return window.localStorage.getItem(key) === 'on'
    } catch {
      return false
    }
  }
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }
  return function useFlag() {
    const on = useSyncExternalStore(subscribe, read, () => false)
    const set = (next: boolean) => {
      try {
        window.localStorage.setItem(key, next ? 'on' : 'off')
      } catch {
        // Ignore: the toggle just won't persist.
      }
      for (const listener of listeners) listener()
    }
    return [on, set]
  }
}

/** Mark key phrases in exam questions before answering (no hints). */
export const useHighlightSetting = createFlag(HIGHLIGHT_KEY)
/** Pre-answer checklist and the "answered very fast" brake. */
export const useFocusAidsSetting = createFlag(FOCUS_AIDS_KEY)

// --- Sounds ---

export type SoundName = 'correct' | 'wrong' | 'pass' | 'goal' | 'levelup' | 'badge' | 'bossIntro' | 'victory' | 'ko'

let audio: AudioContext | null = null

/** Note sequences: [frequency Hz, start s, length s]. */
const SOUNDS: Record<SoundName, { wave: OscillatorType; notes: [number, number, number][]; volume: number }> = {
  correct: { wave: 'sine', volume: 0.18, notes: [[660, 0, 0.12], [990, 0.09, 0.18]] },
  wrong: { wave: 'triangle', volume: 0.16, notes: [[220, 0, 0.16], [185, 0.12, 0.22]] },
  pass: { wave: 'sine', volume: 0.18, notes: [[523, 0, 0.16], [659, 0.12, 0.16], [784, 0.24, 0.16], [1047, 0.36, 0.4]] },
  goal: { wave: 'sine', volume: 0.16, notes: [[784, 0, 0.12], [988, 0.1, 0.12], [1319, 0.2, 0.3]] },
  // Rising arpeggio with a held top note.
  levelup: { wave: 'triangle', volume: 0.2, notes: [[392, 0, 0.12], [494, 0.1, 0.12], [587, 0.2, 0.12], [784, 0.3, 0.12], [988, 0.4, 0.5]] },
  badge: { wave: 'sine', volume: 0.16, notes: [[1175, 0, 0.1], [1568, 0.08, 0.1], [2093, 0.16, 0.35]] },
  // Low hits that build, then a sharp stab.
  bossIntro: { wave: 'sawtooth', volume: 0.1, notes: [[110, 0, 0.18], [110, 0.22, 0.18], [147, 0.44, 0.18], [196, 0.66, 0.5]] },
  victory: { wave: 'square', volume: 0.08, notes: [[523, 0, 0.12], [523, 0.14, 0.12], [523, 0.28, 0.12], [659, 0.42, 0.2], [784, 0.62, 0.2], [1047, 0.82, 0.6]] },
  ko: { wave: 'triangle', volume: 0.16, notes: [[330, 0, 0.2], [294, 0.2, 0.2], [262, 0.4, 0.2], [196, 0.6, 0.6]] },
}

/** Plays a short sound if sound is turned on. Never throws. */
export function playSound(name: SoundName): void {
  if (!soundOn()) return
  try {
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (Context === undefined) return
    audio ??= new Context()
    if (audio.state === 'suspended') void audio.resume()
    const { wave, notes, volume } = SOUNDS[name]
    const start = audio.currentTime + 0.01
    for (const [frequency, offset, length] of notes) {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.type = wave
      osc.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, start + offset)
      gain.gain.exponentialRampToValueAtTime(volume, start + offset + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + length)
      osc.connect(gain).connect(audio.destination)
      osc.start(start + offset)
      osc.stop(start + offset + length + 0.05)
    }
  } catch {
    // Audio not available: stay silent.
  }
}

// --- Count-up number for the score ---

/** Animates from 0 to `target` over `ms`; jumps straight there with reduced motion. */
export function useCountUp(target: number, ms = 900): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0))
  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target)
      return
    }
    let frame = 0
    const started = performance.now()
    const tick = (now: number) => {
      // rAF timestamps can be slightly earlier than `started`, so clamp to 0..1.
      const t = Math.min(Math.max((now - started) / ms, 0), 1)
      setValue(Math.round(target * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    // Frames pause in background tabs; make sure the real number always shows.
    const fallback = window.setTimeout(() => setValue(target), ms + 150)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(fallback)
    }
  }, [target, ms])
  return value
}
