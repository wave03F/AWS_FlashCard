import { useEffect, useSyncExternalStore } from 'react'
import { COSMETICS_KEY, activeCosmetics, parseCosmetics } from './cosmetics'
import type { Cosmetics } from './cosmetics'
import { levelForXp } from './journeyLogic'
import { useJourney } from './journeyStore'

const listeners = new Set<() => void>()
let cached: { raw: string | null; value: Cosmetics } | null = null

function raw(): string | null {
  try {
    return window.localStorage.getItem(COSMETICS_KEY)
  } catch {
    return null
  }
}

function snapshot(): Cosmetics {
  const current = raw()
  if (cached === null || cached.raw !== current) cached = { raw: current, value: parseCosmetics(current) }
  return cached.value
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The theme and frame in use (locked choices already replaced by the defaults) and a way to change them. */
export function useCosmetics() {
  const journey = useJourney()
  const choice = useSyncExternalStore(subscribe, snapshot, () => parseCosmetics(null))
  const active = activeCosmetics(choice, levelForXp(journey.xp), journey.badges)
  const choose = (change: Partial<Cosmetics>) => {
    try {
      window.localStorage.setItem(COSMETICS_KEY, JSON.stringify({ ...choice, ...change }))
    } catch {
      // Storage blocked: the choice just is not kept.
    }
    for (const listener of listeners) listener()
  }
  return { ...active, choose }
}

/** Puts the chosen theme on <html> so the banner colours change everywhere. Mount once. */
export function useApplyTheme(): void {
  const { theme } = useCosmetics()
  useEffect(() => {
    document.documentElement.dataset.journeyTheme = theme
    return () => {
      delete document.documentElement.dataset.journeyTheme
    }
  }, [theme])
}
