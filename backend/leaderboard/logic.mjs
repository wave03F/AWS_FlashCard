// Pure request handling for the leaderboard Lambda. No AWS SDK imports here so
// the logic can be unit-tested locally; index.mjs wires in DynamoDB.
import { createHash, timingSafeEqual } from 'node:crypto'

/** Match Game modes accepted from the client (mirrors MATCH_MODES in the app). */
export const MATCH_MODES = ['meaning', 'keyword', 'caf', 'waf']

/** Rows returned per board. */
export const BOARD_SIZE = 20

/** Largest accepted request body, in bytes. */
export const MAX_BODY_BYTES = 4096

const MAX_NAME_LENGTH = 20
const MAX_COUNT = 1_000_000
const MAX_SECONDS = 24 * 60 * 60
const SECRET_PATTERN = /^[a-f0-9]{64}$/

// NOTE: never answer 403 or 404. The CloudFront distribution rewrites those
// codes to /index.html (needed for the SPA), which would hide API errors.
export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/** Server-side id derived from the browser secret; the secret is never stored. */
export function playerIdFromSecret(secret) {
  return createHash('sha256').update(secret).digest('hex')
}

/** Short id that is safe to publish, used to highlight "you" on the boards. */
export function publicIdOf(playerId) {
  return playerId.slice(0, 12)
}

/** Strips control characters, collapses whitespace and caps the length. */
export function sanitizeName(value) {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH)
}

function toCount(value, max = MAX_COUNT) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0
  return Math.min(max, Math.max(0, Math.round(value)))
}

/** Keeps only known modes with a plausible positive integer value. */
function toModeMap(value, max) {
  const result = {}
  if (typeof value !== 'object' || value === null) return result
  for (const mode of MATCH_MODES) {
    const raw = value[mode]
    if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 1) {
      result[mode] = Math.min(max, Math.round(raw))
    }
  }
  return result
}

/** Validates the PUT /api/profile body and returns a clean profile. */
export function parseProfileInput(body) {
  if (typeof body !== 'object' || body === null) throw new HttpError(400, 'Body must be a JSON object')
  if (typeof body.secret !== 'string' || !SECRET_PATTERN.test(body.secret)) {
    throw new HttpError(400, 'Invalid secret')
  }
  const name = sanitizeName(body.name)
  if (name.length === 0) throw new HttpError(400, 'Name is required')

  const stats = typeof body.stats === 'object' && body.stats !== null ? body.stats : {}
  const quizAnswered = toCount(stats.quizAnswered)

  return {
    secret: body.secret,
    name,
    stats: {
      masteredCount: toCount(stats.masteredCount, 1000),
      streak: toCount(stats.streak, 10_000),
      gamesPlayed: toCount(stats.gamesPlayed),
      bonusBest: toCount(stats.bonusBest),
      quizzesTaken: toCount(stats.quizzesTaken),
      quizBestPercent: toCount(stats.quizBestPercent, 100),
      quizAnswered,
      quizCorrect: Math.min(toCount(stats.quizCorrect), quizAnswered),
      bestTime: toModeMap(stats.bestTime, MAX_SECONDS),
      bestAttempts: toModeMap(stats.bestAttempts, MAX_COUNT),
    },
  }
}

function mergeModeMap(previous = {}, next = {}) {
  const merged = { ...previous }
  for (const [mode, value] of Object.entries(next)) {
    merged[mode] = merged[mode] === undefined ? value : Math.min(merged[mode], value)
  }
  return merged
}

/**
 * Builds the item to store. Current counters come from the latest snapshot,
 * while personal bests never get worse, even if the browser data was reset.
 */
export function mergeProfile(existing, playerId, input, nowIso) {
  const s = input.stats
  const old = existing ?? {}
  return {
    playerId,
    name: input.name,
    createdAt: old.createdAt ?? nowIso,
    updatedAt: nowIso,
    masteredCount: s.masteredCount,
    streak: s.streak,
    gamesPlayed: Math.max(old.gamesPlayed ?? 0, s.gamesPlayed),
    quizzesTaken: Math.max(old.quizzesTaken ?? 0, s.quizzesTaken),
    quizAnswered: Math.max(old.quizAnswered ?? 0, s.quizAnswered),
    quizCorrect: Math.max(old.quizCorrect ?? 0, s.quizCorrect),
    quizBestPercent: Math.max(old.quizBestPercent ?? 0, s.quizBestPercent),
    bonusBest: Math.max(old.bonusBest ?? 0, s.bonusBest),
    bestTime: mergeModeMap(old.bestTime, s.bestTime),
    bestAttempts: mergeModeMap(old.bestAttempts, s.bestAttempts),
  }
}

/** Public view of a stored item: no playerId, only the short public id. */
function publicRow(item) {
  return { publicId: publicIdOf(item.playerId), name: item.name, updatedAt: item.updatedAt }
}

function byUpdated(a, b) {
  return String(a.updatedAt).localeCompare(String(b.updatedAt))
}

/** Ranks every category from the full list of stored players. */
export function buildBoards(items, size = BOARD_SIZE) {
  const match = {}
  for (const mode of MATCH_MODES) {
    match[mode] = items
      .filter((item) => item.bestTime?.[mode] !== undefined)
      .map((item) => ({
        ...publicRow(item),
        seconds: item.bestTime[mode],
        attempts: item.bestAttempts?.[mode] ?? null,
      }))
      .sort((a, b) => a.seconds - b.seconds || (a.attempts ?? 1e9) - (b.attempts ?? 1e9) || byUpdated(a, b))
      .slice(0, size)
  }

  const quiz = items
    .filter((item) => (item.quizzesTaken ?? 0) > 0)
    .map((item) => ({
      ...publicRow(item),
      bestPercent: item.quizBestPercent ?? 0,
      accuracy: item.quizAnswered > 0 ? Math.round((item.quizCorrect / item.quizAnswered) * 100) : 0,
      quizzesTaken: item.quizzesTaken,
    }))
    .sort((a, b) => b.bestPercent - a.bestPercent || b.accuracy - a.accuracy || byUpdated(a, b))
    .slice(0, size)

  const mastered = items
    .filter((item) => (item.masteredCount ?? 0) > 0)
    .map((item) => ({ ...publicRow(item), masteredCount: item.masteredCount, streak: item.streak ?? 0 }))
    .sort((a, b) => b.masteredCount - a.masteredCount || b.streak - a.streak || byUpdated(a, b))
    .slice(0, size)

  const bonus = items
    .filter((item) => (item.bonusBest ?? 0) > 0)
    .map((item) => ({ ...publicRow(item), score: item.bonusBest }))
    .sort((a, b) => b.score - a.score || byUpdated(a, b))
    .slice(0, size)

  return { totalPlayers: items.length, match, quiz, mastered, bonus }
}

function json(status, payload) {
  return {
    statusCode: status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    body: JSON.stringify(payload),
  }
}

function readBody(event) {
  const raw = event.body ?? ''
  const text = event.isBase64Encoded ? Buffer.from(raw, 'base64').toString('utf8') : raw
  if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) throw new HttpError(413, 'Body too large')
  try {
    return JSON.parse(text)
  } catch {
    throw new HttpError(400, 'Body must be valid JSON')
  }
}

function headerOf(event, name) {
  const headers = event.headers ?? {}
  return headers[name] ?? headers[name.toLowerCase()]
}

function secretsMatch(expected, actual) {
  if (typeof actual !== 'string') return false
  const a = Buffer.from(expected)
  const b = Buffer.from(actual)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * Creates the Lambda handler.
 * @param {object} deps
 * @param {{ get(id: string): Promise<object|undefined>, put(item: object): Promise<void>,
 *           remove(id: string): Promise<void>, scanAll(): Promise<object[]> }} deps.store
 * @param {string} [deps.originSecret] when set, requests must carry it in x-origin-verify
 * @param {() => string} [deps.now]
 */
export function createHandler({ store, originSecret, now = () => new Date().toISOString() }) {
  return async function handler(event) {
    try {
      // Only CloudFront knows this header value, so direct calls to the
      // Function URL are rejected.
      if (originSecret && !secretsMatch(originSecret, headerOf(event, 'x-origin-verify'))) {
        throw new HttpError(401, 'Unauthorized')
      }

      const method = event.requestContext?.http?.method ?? 'GET'
      const path = (event.rawPath ?? '/').replace(/\/+$/, '')

      if (path === '/api/leaderboard' && method === 'GET') {
        return json(200, buildBoards(await store.scanAll()))
      }

      if (path === '/api/profile' && method === 'PUT') {
        const input = parseProfileInput(readBody(event))
        const playerId = playerIdFromSecret(input.secret)
        const item = mergeProfile(await store.get(playerId), playerId, input, now())
        await store.put(item)
        return json(200, { ok: true, publicId: publicIdOf(playerId), name: item.name })
      }

      // POST instead of DELETE: a DELETE with a body is not reliably forwarded.
      if (path === '/api/profile/delete' && method === 'POST') {
        const body = readBody(event)
        if (typeof body?.secret !== 'string' || !SECRET_PATTERN.test(body.secret)) {
          throw new HttpError(400, 'Invalid secret')
        }
        await store.remove(playerIdFromSecret(body.secret))
        return json(200, { ok: true })
      }

      throw new HttpError(405, 'Route not supported')
    } catch (error) {
      if (error instanceof HttpError) return json(error.status, { error: error.message })
      console.error('Unhandled error', error)
      return json(500, { error: 'Internal error' })
    }
  }
}
