/** Collectible service cards: one random card for finishing the daily missions. */
export interface Album {
  /** Service id -> ISO date the card was earned. */
  owned: Record<string, string>
}

export const ALBUM_KEY = 'cloud-junior-cards'

export const emptyAlbum = (): Album => ({ owned: {} })

/** Small deterministic hash, so the same date always picks the same card. */
function hash(text: string): number {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0
  return value
}

/**
 * Today's card: a not-yet-owned service chosen by the date, or null when the day already
 * gave a card or the album is complete.
 */
export function pickCard(album: Album, date: string, pool: readonly string[]): string | null {
  if (Object.values(album.owned).includes(date)) return null
  const missing = pool.filter((id) => album.owned[id] === undefined)
  if (missing.length === 0) return null
  return missing[hash(`card-${date}`) % missing.length]
}

/** Adds today's card. `id` is null when nothing was added. */
export function grantCard(album: Album, date: string, pool: readonly string[]): { album: Album; id: string | null } {
  const id = pickCard(album, date, pool)
  return id === null ? { album, id } : { album: { owned: { ...album.owned, [id]: date } }, id }
}

/** Reads the saved album, keeping only entries for services that still exist. */
export function parseAlbum(raw: string | null, pool: ReadonlySet<string>): Album {
  if (raw === null) return emptyAlbum()
  try {
    const value = JSON.parse(raw) as Partial<Album> | null
    const owned: Record<string, string> = {}
    for (const [id, date] of Object.entries(value?.owned ?? {})) {
      if (pool.has(id) && typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) owned[id] = date
    }
    return { owned }
  } catch {
    return emptyAlbum()
  }
}
