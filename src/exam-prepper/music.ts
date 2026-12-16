import { useEffect, useSyncExternalStore } from 'react'

/**
 * Background lo-fi music, synthesized with Web Audio (no audio files, no licences).
 * Off unless the learner turns it on. It speeds up when `urgent` is set (little time left).
 */

export const MUSIC_KEY = 'cloud-junior-music'
export const MUSIC_VOLUME_KEY = 'cloud-junior-music-volume'
export const DEFAULT_MUSIC_VOLUME = 40

// --- Settings (on/off and volume, kept in localStorage) ---

const listeners = new Set<() => void>()
const notify = () => {
  for (const listener of listeners) listener()
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function musicOn(): boolean {
  try {
    return window.localStorage.getItem(MUSIC_KEY) === 'on'
  } catch {
    return false
  }
}

/** Reads a saved volume; anything that is not a number from 0 to 100 gives the default. */
export function parseVolume(raw: string | null): number {
  if (raw === null || raw.trim() === '') return DEFAULT_MUSIC_VOLUME
  const value = Number(raw)
  return Number.isFinite(value) && value >= 0 && value <= 100 ? Math.round(value) : DEFAULT_MUSIC_VOLUME
}

function musicVolume(): number {
  try {
    return parseVolume(window.localStorage.getItem(MUSIC_VOLUME_KEY))
  } catch {
    return DEFAULT_MUSIC_VOLUME
  }
}

export function useMusicSetting() {
  const on = useSyncExternalStore(subscribe, musicOn, () => false)
  const volume = useSyncExternalStore(subscribe, musicVolume, () => DEFAULT_MUSIC_VOLUME)
  const setOn = (next: boolean) => {
    try {
      window.localStorage.setItem(MUSIC_KEY, next ? 'on' : 'off')
    } catch {
      // Ignore: the toggle just will not persist.
    }
    notify()
  }
  const setVolume = (next: number) => {
    try {
      window.localStorage.setItem(MUSIC_VOLUME_KEY, String(Math.min(Math.max(Math.round(next), 0), 100)))
    } catch {
      // Ignore.
    }
    notify()
  }
  return { on, volume, setOn, setVolume }
}

// --- Engine ---

/** Four-bar loop in C major: Cmaj7, Am7, Dm7, G7 (MIDI notes). */
const CHORDS: readonly (readonly number[])[] = [
  [48, 52, 55, 59],
  [45, 48, 52, 55],
  [50, 53, 57, 60],
  [43, 47, 50, 53],
]
/** C major pentatonic, two octaves, for the sparse melody. */
const MELODY = [72, 74, 76, 79, 81, 84]
const NORMAL_BPM = 74
const URGENT_BPM = 108
/** Output level of the whole mix at volume 100. */
const MAX_GAIN = 0.22

const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

interface Run {
  master: GainNode
  timer: number
  step: number
  nextTime: number
}

let context: AudioContext | null = null
let noise: AudioBuffer | null = null
let run: Run | null = null
let urgent = false
let volume = DEFAULT_MUSIC_VOLUME

function getContext(): AudioContext | null {
  try {
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (Context === undefined) return null
    context ??= new Context()
    return context
  } catch {
    return null
  }
}

function tone(ctx: AudioContext, out: AudioNode, type: OscillatorType, midi: number, at: number, length: number, level: number, cutoff: number) {
  const osc = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq(midi)
  filter.type = 'lowpass'
  filter.frequency.value = cutoff
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(level, at + 0.04)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(filter).connect(gain).connect(out)
  osc.start(at)
  osc.stop(at + length + 0.05)
}

function kick(ctx: AudioContext, out: AudioNode, at: number) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.frequency.setValueAtTime(130, at)
  osc.frequency.exponentialRampToValueAtTime(42, at + 0.14)
  gain.gain.setValueAtTime(0.9, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2)
  osc.connect(gain).connect(out)
  osc.start(at)
  osc.stop(at + 0.22)
}

function hat(ctx: AudioContext, out: AudioNode, at: number, level: number) {
  noise ??= (() => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1
    return buffer
  })()
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = noise
  filter.type = 'highpass'
  filter.frequency.value = 7000
  gain.gain.setValueAtTime(level, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.05)
  source.connect(filter).connect(gain).connect(out)
  source.start(at)
  source.stop(at + 0.08)
}

/** Schedules one sixteenth note of the loop. */
function playStep(ctx: AudioContext, out: AudioNode, step: number, at: number, stepLength: number) {
  const inBar = step % 16
  const chord = CHORDS[Math.floor(step / 16) % CHORDS.length]
  if (inBar === 0) for (const note of chord) tone(ctx, out, 'sine', note + 12, at, stepLength * 15, 0.07, 900)
  if (inBar === 0 || inBar === 10) tone(ctx, out, 'triangle', chord[0] - 12, at, stepLength * 3, 0.32, 400)
  if (inBar === 0 || inBar === 8) kick(ctx, out, at)
  if (inBar % 4 === 2) hat(ctx, out, at, inBar % 8 === 2 ? 0.12 : 0.07)
  // A quiet plucked melody note now and then, always from the pentatonic scale.
  if (inBar % 2 === 0 && Math.random() < 0.28) {
    tone(ctx, out, 'triangle', MELODY[Math.floor(Math.random() * MELODY.length)], at, stepLength * 3, 0.06, 2400)
  }
}

/** Starts the loop (or does nothing if it is already running). Never throws. */
export function startMusic(): void {
  if (run !== null) return
  const ctx = getContext()
  if (ctx === null) return
  try {
    if (ctx.state === 'suspended') void ctx.resume()
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, ctx.currentTime)
    master.gain.linearRampToValueAtTime((volume / 100) * MAX_GAIN, ctx.currentTime + 0.8)
    master.connect(ctx.destination)
    const current: Run = { master, timer: 0, step: 0, nextTime: ctx.currentTime + 0.1 }
    const tick = () => {
      // Schedule slightly ahead so timing stays steady when the page is busy.
      while (current.nextTime < ctx.currentTime + 0.5) {
        const stepLength = 60 / (urgent ? URGENT_BPM : NORMAL_BPM) / 4
        // Swing: every second sixteenth comes a little late.
        const swing = current.step % 2 === 1 ? stepLength * 0.18 : 0
        playStep(ctx, master, current.step, current.nextTime + swing, stepLength)
        current.nextTime += stepLength
        current.step += 1
      }
    }
    current.timer = window.setInterval(tick, 120)
    tick()
    run = current
  } catch {
    run = null
  }
}

/** Fades the music out and stops it. */
export function stopMusic(): void {
  const current = run
  const ctx = context
  if (current === null || ctx === null) return
  run = null
  window.clearInterval(current.timer)
  try {
    current.master.gain.cancelScheduledValues(ctx.currentTime)
    current.master.gain.setValueAtTime(Math.max(current.master.gain.value, 0.0001), ctx.currentTime)
    current.master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4)
    window.setTimeout(() => current.master.disconnect(), 600)
  } catch {
    // Already closed.
  }
}

export function setMusicVolume(next: number): void {
  volume = next
  if (run !== null && context !== null) {
    try {
      run.master.gain.cancelScheduledValues(context.currentTime)
      run.master.gain.linearRampToValueAtTime(Math.max((next / 100) * MAX_GAIN, 0.0001), context.currentTime + 0.1)
    } catch {
      // Ignore.
    }
  }
}

/**
 * Plays the background music while `active` and the learner has it turned on.
 * `fast` raises the tempo (use it when time is nearly up).
 */
export function useMusic(active: boolean, fast = false): void {
  const { on, volume: level } = useMusicSetting()
  useEffect(() => {
    setMusicVolume(level)
  }, [level])
  useEffect(() => {
    urgent = fast
  }, [fast])
  useEffect(() => {
    if (!on || !active) return
    setMusicVolume(level)
    startMusic()
    return () => stopMusic()
    // The volume is applied by the effect above; restarting on every slider move would cut the music.
  }, [on, active])
}
