import { describe, expect, it } from 'vitest'
import {
  BOARD_SIZE,
  buildBoards,
  createHandler,
  mergeProfile,
  parseProfileInput,
  playerIdFromSecret,
  publicIdOf,
  sanitizeName,
} from './logic.mjs'

const SECRET = 'a'.repeat(64)
const OTHER_SECRET = 'b'.repeat(64)

/** In-memory stand-in for DynamoDB. */
function memoryStore() {
  const items = new Map()
  return {
    items,
    async get(id) {
      return items.get(id)
    },
    async put(item) {
      items.set(item.playerId, structuredClone(item))
    },
    async remove(id) {
      items.delete(id)
    },
    async scanAll() {
      return [...items.values()]
    },
  }
}

function event(method, path, body, headers = {}) {
  return {
    rawPath: path,
    requestContext: { http: { method } },
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    isBase64Encoded: false,
  }
}

const parse = (response) => JSON.parse(response.body)

describe('sanitizeName', () => {
  it('trims, collapses spaces, strips control characters and caps length', () => {
    expect(sanitizeName('  สมชาย \n  ใจดี\u0000 ')).toBe('สมชาย ใจดี')
    expect(sanitizeName('x'.repeat(50))).toHaveLength(20)
    expect(sanitizeName(42)).toBe('')
  })
})

describe('parseProfileInput', () => {
  it('rejects a malformed secret or an empty name', () => {
    expect(() => parseProfileInput({ secret: 'short', name: 'a' })).toThrow('Invalid secret')
    expect(() => parseProfileInput({ secret: SECRET, name: '   ' })).toThrow('Name is required')
    expect(() => parseProfileInput(null)).toThrow()
  })

  it('clamps numbers and drops unknown modes', () => {
    const { stats } = parseProfileInput({
      secret: SECRET,
      name: 'Poi',
      stats: {
        quizBestPercent: 250,
        quizAnswered: 10,
        quizCorrect: 99,
        masteredCount: -5,
        bestTime: { meaning: 42.4, hacker: 1, keyword: 0, caf: 'fast' },
      },
    })
    expect(stats.quizBestPercent).toBe(100)
    expect(stats.quizCorrect).toBe(10)
    expect(stats.masteredCount).toBe(0)
    expect(stats.bestTime).toEqual({ meaning: 42 })
  })
})

describe('mergeProfile', () => {
  it('keeps personal bests from the stored item while taking current counters', () => {
    const input = parseProfileInput({
      secret: SECRET,
      name: 'New name',
      stats: { masteredCount: 3, quizBestPercent: 50, bestTime: { meaning: 90, waf: 30 } },
    })
    const existing = {
      playerId: 'p',
      createdAt: '2026-01-01T00:00:00.000Z',
      masteredCount: 40,
      quizBestPercent: 80,
      bestTime: { meaning: 60 },
    }
    const merged = mergeProfile(existing, 'p', input, '2026-10-22T00:00:00.000Z')
    expect(merged.name).toBe('New name')
    expect(merged.createdAt).toBe('2026-01-01T00:00:00.000Z')
    expect(merged.masteredCount).toBe(3)
    expect(merged.quizBestPercent).toBe(80)
    expect(merged.bestTime).toEqual({ meaning: 60, waf: 30 })
  })
})

describe('buildBoards', () => {
  it('ranks match times ascending and other boards descending, without leaking ids', () => {
    const items = [
      { playerId: 'p1'.padEnd(64, '0'), name: 'A', updatedAt: '1', bestTime: { meaning: 50 }, masteredCount: 5, quizzesTaken: 1, quizBestPercent: 70, quizAnswered: 10, quizCorrect: 7, bonusBest: 3 },
      { playerId: 'p2'.padEnd(64, '0'), name: 'B', updatedAt: '2', bestTime: { meaning: 40 }, masteredCount: 9, quizzesTaken: 2, quizBestPercent: 90, quizAnswered: 20, quizCorrect: 15, bonusBest: 0 },
    ]
    const boards = buildBoards(items)
    expect(boards.totalPlayers).toBe(2)
    expect(boards.match.meaning.map((row) => row.name)).toEqual(['B', 'A'])
    expect(boards.match.keyword).toEqual([])
    expect(boards.quiz.map((row) => [row.name, row.accuracy])).toEqual([['B', 75], ['A', 70]])
    expect(boards.mastered[0].name).toBe('B')
    expect(boards.bonus.map((row) => row.name)).toEqual(['A'])
    expect(JSON.stringify(boards)).not.toContain(items[0].playerId)
  })

  it('caps every board at BOARD_SIZE rows', () => {
    const items = Array.from({ length: BOARD_SIZE + 5 }, (_, i) => ({
      playerId: String(i).padStart(64, '0'),
      name: `P${i}`,
      updatedAt: String(i),
      masteredCount: i + 1,
    }))
    expect(buildBoards(items).mastered).toHaveLength(BOARD_SIZE)
  })
})

describe('handler', () => {
  it('saves a profile, shows it on the leaderboard, then deletes it', async () => {
    const store = memoryStore()
    const handler = createHandler({ store, now: () => '2026-10-22T00:00:00.000Z' })

    const saved = await handler(
      event('PUT', '/api/profile', { secret: SECRET, name: 'Poi', stats: { bestTime: { caf: 33 } } }),
    )
    expect(saved.statusCode).toBe(200)
    expect(parse(saved).publicId).toBe(publicIdOf(playerIdFromSecret(SECRET)))
    // The raw secret is never persisted.
    expect(JSON.stringify([...store.items.values()])).not.toContain(SECRET)

    const board = parse(await handler(event('GET', '/api/leaderboard')))
    expect(board.match.caf).toEqual([
      expect.objectContaining({ name: 'Poi', seconds: 33, publicId: parse(saved).publicId }),
    ])

    const deleted = await handler(event('POST', '/api/profile/delete', { secret: SECRET }))
    expect(deleted.statusCode).toBe(200)
    expect(store.items.size).toBe(0)
  })

  it('keeps players separate by secret', async () => {
    const store = memoryStore()
    const handler = createHandler({ store })
    await handler(event('PUT', '/api/profile', { secret: SECRET, name: 'A' }))
    await handler(event('PUT', '/api/profile', { secret: OTHER_SECRET, name: 'A' }))
    expect(store.items.size).toBe(2)
  })

  it('returns 400 for bad input, 405 for unknown routes, never 403/404', async () => {
    const handler = createHandler({ store: memoryStore() })
    const bad = await handler({ ...event('PUT', '/api/profile'), body: '{not json' })
    expect(bad.statusCode).toBe(400)
    expect((await handler(event('GET', '/api/nope'))).statusCode).toBe(405)
    const big = await handler(event('PUT', '/api/profile', { secret: SECRET, name: 'x'.repeat(5000) }))
    expect(big.statusCode).toBe(413)
  })

  it('requires the origin header when ORIGIN_SECRET is configured', async () => {
    const handler = createHandler({ store: memoryStore(), originSecret: 'cf-secret' })
    expect((await handler(event('GET', '/api/leaderboard'))).statusCode).toBe(401)
    const ok = await handler(event('GET', '/api/leaderboard', undefined, { 'x-origin-verify': 'cf-secret' }))
    expect(ok.statusCode).toBe(200)
  })

  it('answers 500 without details when the store fails', async () => {
    const store = { ...memoryStore(), scanAll: async () => { throw new Error('boom') } }
    const handler = createHandler({ store })
    const original = console.error
    console.error = () => {}
    const response = await handler(event('GET', '/api/leaderboard'))
    console.error = original
    expect(response.statusCode).toBe(500)
    expect(response.body).not.toContain('boom')
  })
})
