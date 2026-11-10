import { afterEach, describe, expect, it, vi } from 'vitest'
import { defaultProgress } from './storage'
import {
  ONLINE_STORAGE_KEY,
  OnlineApiError,
  buildOnlineStats,
  fetchBoards,
  generateSecret,
  loadOnlineSettings,
  saveProfile,
} from './onlineApi'

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return { getItem: (key: string) => data.get(key) ?? null }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('generateSecret', () => {
  it('returns 64 lowercase hex characters and differs between calls', () => {
    const a = generateSecret()
    expect(a).toMatch(/^[a-f0-9]{64}$/)
    expect(generateSecret()).not.toBe(a)
  })
})

describe('loadOnlineSettings', () => {
  it('creates a disabled identity when nothing is stored or data is broken', () => {
    for (const storage of [fakeStorage(), fakeStorage({ [ONLINE_STORAGE_KEY]: '{oops' })]) {
      const settings = loadOnlineSettings(storage)
      expect(settings.enabled).toBe(false)
      expect(settings.secret).toMatch(/^[a-f0-9]{64}$/)
    }
  })

  it('restores a stored identity', () => {
    const secret = 'c'.repeat(64)
    const stored = JSON.stringify({ enabled: true, secret, publicId: 'abc', lastSyncedAt: 'x' })
    expect(loadOnlineSettings(fakeStorage({ [ONLINE_STORAGE_KEY]: stored }))).toEqual({
      enabled: true,
      secret,
      publicId: 'abc',
      lastSyncedAt: 'x',
    })
  })
})

describe('buildOnlineStats', () => {
  it('maps local progress and keeps only known modes', () => {
    const progress = defaultProgress()
    progress.matchGame.bestTime = { meaning: 40, legacy: 5 }
    progress.matchGame.bestScore = { meaning: 12 }
    progress.quiz = { ...progress.quiz, quizzesTaken: 2, bestPercent: 80, totalAnswered: 20, totalCorrect: 15 }
    const stats = buildOnlineStats(progress, 7)
    expect(stats).toMatchObject({
      masteredCount: 7,
      quizBestPercent: 80,
      quizAnswered: 20,
      quizCorrect: 15,
      bestTime: { meaning: 40 },
      bestAttempts: { meaning: 12 },
    })
  })
})

describe('request helpers', () => {
  it('sends the profile as JSON with PUT', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ ok: true, publicId: 'p', name: 'A' }), {
        headers: { 'content-type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const stats = buildOnlineStats(defaultProgress(), 0)
    await expect(saveProfile('d'.repeat(64), 'A', stats)).resolves.toMatchObject({ publicId: 'p' })
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/profile')
    expect(init.method).toBe('PUT')
    expect(JSON.parse(init.body as string)).toMatchObject({ name: 'A', stats })
  })

  it('explains when the API is not wired up yet (HTML instead of JSON)', async () => {
    vi.stubGlobal('fetch', async () => new Response('<html>', { headers: { 'content-type': 'text/html' } }))
    await expect(fetchBoards()).rejects.toThrow(OnlineApiError)
  })

  it('reports server errors and network failures as OnlineApiError', async () => {
    vi.stubGlobal('fetch', async () =>
      new Response(JSON.stringify({ error: 'Invalid secret' }), {
        status: 400,
        headers: { 'content-type': 'application/json' },
      }),
    )
    await expect(fetchBoards()).rejects.toThrow('Invalid secret')

    vi.stubGlobal('fetch', async () => {
      throw new TypeError('offline')
    })
    await expect(fetchBoards()).rejects.toThrow(OnlineApiError)
  })
})
