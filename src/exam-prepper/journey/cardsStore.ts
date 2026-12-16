import { useSyncExternalStore } from 'react'
import { SERVICE_IDS, awsServices } from '../../data/awsServices'
import { ALBUM_KEY, grantCard, parseAlbum } from './cardsLogic'
import type { Album } from './cardsLogic'

const POOL: readonly string[] = awsServices.map((service) => service.id)
const listeners = new Set<() => void>()
let cached: { raw: string | null; value: Album } | null = null

function raw(): string | null {
  try {
    return window.localStorage.getItem(ALBUM_KEY)
  } catch {
    return null
  }
}

function snapshot(): Album {
  const current = raw()
  if (cached === null || cached.raw !== current) cached = { raw: current, value: parseAlbum(current, SERVICE_IDS) }
  return cached.value
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const ALBUM_SIZE = POOL.length

export function useAlbum(): Album {
  return useSyncExternalStore(subscribe, snapshot, () => parseAlbum(null, SERVICE_IDS))
}

/** Gives today's card (at most one a day) and returns its service id, or null. */
export function grantDailyCard(date: string): string | null {
  const { album, id } = grantCard(snapshot(), date, POOL)
  if (id === null) return null
  try {
    window.localStorage.setItem(ALBUM_KEY, JSON.stringify(album))
  } catch {
    return null
  }
  for (const listener of listeners) listener()
  return id
}
