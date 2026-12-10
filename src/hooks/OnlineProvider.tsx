import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { trNow } from '../i18n/translateNow'
import {
  OnlineApiError,
  buildOnlineStats,
  deleteProfile,
  generateSecret,
  loadOnlineSettings,
  saveOnlineSettings,
  saveProfile,
} from '../utils/onlineApi'
import type { OnlineSettings } from '../utils/onlineApi'
import { useProgress } from './useProgress'

/** Wait this long after the last progress change before uploading. */
const SYNC_DEBOUNCE_MS = 3000

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error'

export interface UseOnlineResult {
  settings: OnlineSettings
  status: SyncStatus
  /** Error message from the last failed call; empty when fine. */
  error: string
  /** Turns sharing on with the given name and uploads right away. */
  join: (name: string) => Promise<boolean>
  /** Uploads the current stats now. */
  syncNow: () => Promise<boolean>
  /** Removes this player's row from the server and stops sharing. */
  leave: () => Promise<boolean>
}

const OnlineContext = createContext<UseOnlineResult | null>(null)

function errorText(error: unknown): string {
  return error instanceof OnlineApiError ? error.message : trNow('An unexpected error occurred', 'เกิดข้อผิดพลาดที่ไม่คาดคิด')
}

/**
 * Keeps the shared leaderboard in sync with local progress. Sharing is opt-in:
 * nothing is sent until the player presses "join" on the leaderboard page.
 */
export function OnlineProvider({ children }: { children: ReactNode }) {
  const { progress, summary, setPlayerName } = useProgress()
  const [settings, setSettings] = useState<OnlineSettings>(() => loadOnlineSettings())
  const [status, setStatus] = useState<SyncStatus>('idle')
  const [error, setError] = useState('')

  const stats = useMemo(
    () => buildOnlineStats(progress, summary.masteredCount),
    [progress, summary.masteredCount],
  )
  const name = progress.playerName.trim()
  const payloadKey = JSON.stringify({ name, stats })
  /** Last payload the server accepted, so unchanged stats are not re-sent. */
  const lastSentRef = useRef('')

  const update = useCallback((next: OnlineSettings) => {
    saveOnlineSettings(next)
    setSettings(next)
  }, [])

  const upload = useCallback(
    async (current: OnlineSettings, playerName: string): Promise<boolean> => {
      setStatus('syncing')
      try {
        const result = await saveProfile(current.secret, playerName, stats)
        lastSentRef.current = JSON.stringify({ name: playerName, stats })
        update({ ...current, enabled: true, publicId: result.publicId, lastSyncedAt: new Date().toISOString() })
        setError('')
        setStatus('synced')
        return true
      } catch (caught) {
        setError(errorText(caught))
        setStatus('error')
        return false
      }
    },
    [stats, update],
  )

  // Background sync: debounced, and only when something actually changed.
  useEffect(() => {
    if (!settings.enabled || name.length === 0 || payloadKey === lastSentRef.current) return
    const timer = window.setTimeout(() => void upload(settings, name), SYNC_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [settings, name, payloadKey, upload])

  const join = useCallback(
    async (rawName: string) => {
      const cleaned = rawName.replace(/\s+/g, ' ').trim().slice(0, 20)
      if (cleaned.length === 0) {
        setError(trNow('Please enter a nickname first', 'กรุณาใส่ชื่อเล่นก่อน'))
        setStatus('error')
        return false
      }
      setPlayerName(cleaned)
      return upload(settings, cleaned)
    },
    [setPlayerName, settings, upload],
  )

  const syncNow = useCallback(() => upload(settings, name), [upload, settings, name])

  const leave = useCallback(async () => {
    setStatus('syncing')
    try {
      await deleteProfile(settings.secret)
      // A new secret means re-joining later creates a fresh row.
      update({ enabled: false, secret: generateSecret(), publicId: '', lastSyncedAt: '' })
      lastSentRef.current = ''
      setError('')
      setStatus('idle')
      return true
    } catch (caught) {
      setError(errorText(caught))
      setStatus('error')
      return false
    }
  }, [settings.secret, update])

  const value = useMemo<UseOnlineResult>(
    () => ({ settings, status, error, join, syncNow, leave }),
    [settings, status, error, join, syncNow, leave],
  )

  return <OnlineContext.Provider value={value}>{children}</OnlineContext.Provider>
}

/** Reads the online leaderboard state. Must be used under an OnlineProvider. */
export function useOnline(): UseOnlineResult {
  const value = useContext(OnlineContext)
  if (value === null) throw new Error('useOnline must be used within an OnlineProvider')
  return value
}
