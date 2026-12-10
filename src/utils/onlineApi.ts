import { trNow } from '../i18n/translateNow'
import type { MatchMode, UserProgress } from '../types'
import { MATCH_MODES } from '../types'

/**
 * Client for the online leaderboard (Lambda behind CloudFront at /api/*).
 *
 * Identity model: each browser generates a random secret once. The server only
 * stores its SHA-256 hash, so knowing someone's public id or name is not enough
 * to overwrite their row. Clearing browser data loses that identity.
 */

/** localStorage key for the online settings, separate from the progress document. */
export const ONLINE_STORAGE_KEY = 'aws-flashcards-online'

/** Optional base URL for local testing, e.g. VITE_API_BASE=https://xxxx.cloudfront.net */
const API_BASE: string = (import.meta.env.VITE_API_BASE as string | undefined) ?? ''

const SECRET_PATTERN = /^[a-f0-9]{64}$/

export interface OnlineSettings {
  /** True once the player chose to appear on the shared leaderboard. */
  enabled: boolean
  /** Random 64-hex-char secret identifying this browser. */
  secret: string
  /** Short id returned by the server, used to highlight the player's own rows. */
  publicId: string
  /** ISO time of the last successful sync; empty when never synced. */
  lastSyncedAt: string
}

/** Stats snapshot sent to the server. Must match parseProfileInput in the Lambda. */
export interface OnlineStats {
  masteredCount: number
  streak: number
  gamesPlayed: number
  bonusBest: number
  quizzesTaken: number
  quizBestPercent: number
  quizAnswered: number
  quizCorrect: number
  bestTime: Partial<Record<MatchMode, number>>
  bestAttempts: Partial<Record<MatchMode, number>>
}

interface BoardRow {
  publicId: string
  name: string
  updatedAt: string
}

export interface MatchBoardRow extends BoardRow {
  seconds: number
  attempts: number | null
}

export interface QuizBoardRow extends BoardRow {
  bestPercent: number
  accuracy: number
  quizzesTaken: number
}

export interface MasteredBoardRow extends BoardRow {
  masteredCount: number
  streak: number
}

export interface BonusBoardRow extends BoardRow {
  score: number
}

export interface OnlineBoards {
  totalPlayers: number
  match: Record<MatchMode, MatchBoardRow[]>
  quiz: QuizBoardRow[]
  mastered: MasteredBoardRow[]
  bonus: BonusBoardRow[]
}

/** Error with a Thai message that can be shown directly to the player. */
export class OnlineApiError extends Error {}

/** 32 random bytes as lowercase hex. */
export function generateSecret(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Reads settings, creating (but not enabling) a fresh secret when needed. */
export function loadOnlineSettings(storage: Pick<Storage, 'getItem'> = window.localStorage): OnlineSettings {
  try {
    const raw = storage.getItem(ONLINE_STORAGE_KEY)
    if (raw !== null) {
      const parsed = JSON.parse(raw) as Partial<OnlineSettings>
      if (typeof parsed.secret === 'string' && SECRET_PATTERN.test(parsed.secret)) {
        return {
          enabled: parsed.enabled === true,
          secret: parsed.secret,
          publicId: typeof parsed.publicId === 'string' ? parsed.publicId : '',
          lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : '',
        }
      }
    }
  } catch {
    // Broken JSON or blocked storage: fall through to a fresh identity.
  }
  return { enabled: false, secret: generateSecret(), publicId: '', lastSyncedAt: '' }
}

export function saveOnlineSettings(
  settings: OnlineSettings,
  storage: Pick<Storage, 'setItem'> = window.localStorage,
): void {
  try {
    storage.setItem(ONLINE_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Non-fatal: the session keeps working with in-memory settings.
  }
}

function pickModes(source: Record<string, number>): Partial<Record<MatchMode, number>> {
  const result: Partial<Record<MatchMode, number>> = {}
  for (const mode of MATCH_MODES) {
    const value = source[mode]
    if (typeof value === 'number' && value >= 1) result[mode] = value
  }
  return result
}

/** Builds the snapshot uploaded to the server from local progress. */
export function buildOnlineStats(progress: UserProgress, masteredCount: number): OnlineStats {
  return {
    masteredCount,
    streak: progress.flashCards.streak,
    gamesPlayed: progress.matchGame.gamesPlayed,
    bonusBest: progress.matchGame.bonusBest,
    quizzesTaken: progress.quiz.quizzesTaken,
    quizBestPercent: progress.quiz.bestPercent,
    quizAnswered: progress.quiz.totalAnswered,
    quizCorrect: progress.quiz.totalCorrect,
    bestTime: pickModes(progress.matchGame.bestTime),
    bestAttempts: pickModes(progress.matchGame.bestScore),
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { 'content-type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new OnlineApiError(
      trNow(
        'Could not reach the server. Check your internet connection and try again',
        'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองตรวจสอบอินเทอร์เน็ตแล้วลองใหม่',
      ),
    )
  }

  // Before /api/* is wired up, CloudFront answers with index.html instead of JSON.
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    throw new OnlineApiError(
      trNow(
        'The online system is not enabled yet (the server did not reply with JSON)',
        'ยังไม่ได้เปิดใช้ระบบออนไลน์ (เซิร์ฟเวอร์ไม่ได้ตอบกลับเป็น JSON)',
      ),
    )
  }

  const payload = (await response.json()) as T & { error?: string }
  if (!response.ok) {
    throw new OnlineApiError(
      `${trNow('Server error', 'เซิร์ฟเวอร์ตอบกลับผิดพลาด')} (${response.status}${payload.error ? `: ${payload.error}` : ''})`,
    )
  }
  return payload
}

export function fetchBoards(): Promise<OnlineBoards> {
  return request<OnlineBoards>('/api/leaderboard')
}

export function saveProfile(
  secret: string,
  name: string,
  stats: OnlineStats,
): Promise<{ publicId: string; name: string }> {
  return request('/api/profile', { method: 'PUT', body: JSON.stringify({ secret, name, stats }) })
}

export function deleteProfile(secret: string): Promise<{ ok: boolean }> {
  return request('/api/profile/delete', { method: 'POST', body: JSON.stringify({ secret }) })
}
