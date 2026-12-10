import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useCourse } from '../courses/CourseContext'
import { examKeywordsFor } from '../data/examKeywords'
import { FRAMEWORK_MATCH_ITEMS, isFrameworkMode } from '../data/frameworkMatch'
import { trNow } from '../i18n/translateNow'
import type {
  MatchItem,
  CategoryFilterValue,
  MatchCard,
  MatchGameState,
  MatchMode,
  RandomFn,
  StarRating,
} from '../types'
import { MATCH_PAIR_COUNT } from '../types'
import { pickMatchServices } from '../utils/matchPicker'
import { shuffle } from '../utils/shuffle'
import { useProgress } from './useProgress'

/** How long a wrong pick stays highlighted in red. */
export const WRONG_FEEDBACK_MS = 700

/**
 * Creates one `service` tile and one `description` tile per service, shuffled.
 * In `keyword` mode the description tile shows exam keywords instead of the
 * Thai meaning (falling back to the meaning if a service has no keywords).
 */
export function buildMatchCards(
  services: readonly MatchItem[],
  mode: MatchMode = 'meaning',
  rng: RandomFn = Math.random,
  keywordsFor: (serviceId: string) => readonly string[] = examKeywordsFor,
): MatchCard[] {
  const cards: MatchCard[] = []

  for (const service of services) {
    cards.push({
      id: `${service.id}-service`,
      pairId: service.id,
      content: service.name,
      // Spell out the abbreviation, unless the full name adds nothing.
      ...(service.fullName !== service.name ? { subtitle: service.fullName } : {}),
      type: 'service',
      isMatched: false,
    })

    const keywords = mode === 'keyword' ? keywordsFor(service.id) : []
    cards.push({
      id: `${service.id}-description`,
      pairId: service.id,
      content: keywords.length > 0 ? keywords.join(' · ') : service.description,
      ...(keywords.length > 0 ? { keywords } : {}),
      type: 'description',
      isMatched: false,
    })
  }

  return shuffle(cards, rng)
}

/** The words a mode deals from: framework concepts for `caf` / `waf`, services otherwise. */
export function poolForMode(mode: MatchMode, services: readonly MatchItem[]): readonly MatchItem[] {
  return isFrameworkMode(mode) ? FRAMEWORK_MATCH_ITEMS[mode] : services
}

/** Two tiles match when they share a pairId but differ in type. */
export function isMatch(a: MatchCard, b: MatchCard): boolean {
  return a.id !== b.id && a.pairId === b.pairId && a.type !== b.type
}

/** Star rating: 3 for <= pairs+2 attempts, 2 for <= pairs*2, otherwise 1. */
export function calculateStars(attempts: number, pairCount: number): StarRating {
  if (pairCount <= 0) return 1
  if (attempts <= pairCount + 2) return 3
  if (attempts <= pairCount * 2) return 2
  return 1
}

/** Formats seconds as mm:ss. */
export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function emptyState(mode: MatchMode): MatchGameState {
  return {
    cards: [],
    selectedIds: [],
    wrongIds: [],
    matchedPairs: [],
    attempts: 0,
    mistakes: {},
    startTime: null,
    isComplete: false,
    mode,
  }
}

export interface UseMatchGameOptions {
  services: readonly MatchItem[]
}

/** How far through the deck the player is. */
export interface CycleInfo {
  /** Words not dealt yet in this cycle. */
  remaining: number
  poolSize: number
}

export interface UseMatchGameResult {
  state: MatchGameState
  pairCount: number
  /** True once a board has been dealt (even if already finished). */
  hasStarted: boolean
  /** Seconds used by the finished game; null while still playing. */
  finalSeconds: number | null
  stars: StarRating | null
  /** Leaderboard rank earned by the finished run; null when it missed the cut. */
  rank: number | null
  /** Thai warning shown when the chosen category had too few services. */
  notice: string | null
  /** Services on the current board, in the order they were picked. */
  roundServices: MatchItem[]
  /** Deck progress after the current board; null before the first board. */
  cycle: CycleInfo | null
  startGame: (mode: MatchMode, category?: CategoryFilterValue) => void
  /** Selects a tile, or deselects it when it is already selected. */
  selectCard: (cardId: string) => void
  resetGame: () => void
}

export function useMatchGame({ services }: UseMatchGameOptions): UseMatchGameResult {
  const { examKeywordsFor: keywordsFor } = useCourse()
  const {
    progress,
    starredSet,
    masteryMap,
    recordDealt,
    recordMatchResult,
    submitScore,
    playerName,
  } = useProgress()

  const [state, setState] = useState<MatchGameState>(() => emptyState('meaning'))
  const [hasStarted, setHasStarted] = useState(false)
  const [finalSeconds, setFinalSeconds] = useState<number | null>(null)
  const [rank, setRank] = useState<number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [roundServices, setRoundServices] = useState<MatchItem[]>([])
  const [cycle, setCycle] = useState<CycleInfo | null>(null)

  // Read inside callbacks/effects without re-creating them on every progress change.
  const playerNameRef = useRef(playerName)
  playerNameRef.current = playerName
  const pickContextRef = useRef({ recentIds: progress.matchGame.recentIds, starredSet, masteryMap })
  pickContextRef.current = { recentIds: progress.matchGame.recentIds, starredSet, masteryMap }

  const wrongTimeoutRef = useRef<number | null>(null)
  // Guards against double-counting a finished game in React strict mode.
  const recordedRef = useRef(false)

  const clearWrongTimeout = useCallback(() => {
    if (wrongTimeoutRef.current !== null) {
      window.clearTimeout(wrongTimeoutRef.current)
      wrongTimeoutRef.current = null
    }
  }, [])

  // Release the pending timer when the page unmounts.
  useEffect(() => clearWrongTimeout, [clearWrongTimeout])

  const pairCount = MATCH_PAIR_COUNT

  const startGame = useCallback(
    (mode: MatchMode, category: CategoryFilterValue = 'all') => {
      clearWrongTimeout()
      recordedRef.current = false

      const context = pickContextRef.current
      // Framework modes have their own word pool and no service categories.
      const pick = pickMatchServices(poolForMode(mode, services), MATCH_PAIR_COUNT, isFrameworkMode(mode) ? 'all' : category, {
        recentIds: context.recentIds,
        starred: context.starredSet,
        mastery: context.masteryMap,
      })
      const { picked, usedFallback } = pick
      recordDealt(pick.nextDealtIds)

      const notices: string[] = []
      if (usedFallback) {
        notices.push(
          trNow(
            'This category has fewer than 8 pairs of cards, so words are drawn from every category instead',
            'หมวดนี้มีการ์ดไม่พอสำหรับ 8 คู่ ระบบสุ่มจากทุกหมวดให้แทน',
          ),
        )
      }
      if (pick.cycleRestarted) {
        notices.push(
          trNow(
            `You have played all ${pick.poolSize} words! The deck is reshuffled, so words will start coming back`,
            `เล่นครบทั้ง ${pick.poolSize} คำแล้ว! เริ่มสับกองใหม่ คำจะเริ่มวนกลับมาอีกครั้ง`,
          ),
        )
      }
      setNotice(notices.length > 0 ? notices.join(' · ') : null)
      setCycle({ remaining: pick.remaining, poolSize: pick.poolSize })
      setFinalSeconds(null)
      setRank(null)
      setHasStarted(true)
      setRoundServices(picked)
      setState({
        ...emptyState(mode),
        cards: buildMatchCards(picked, mode, Math.random, keywordsFor),
        startTime: Date.now(),
      })
    },
    [clearWrongTimeout, recordDealt, services, keywordsFor],
  )

  const resetGame = useCallback(() => {
    clearWrongTimeout()
    recordedRef.current = false
    setHasStarted(false)
    setFinalSeconds(null)
    setRank(null)
    setNotice(null)
    setRoundServices([])
    setState((current) => emptyState(current.mode))
  }, [clearWrongTimeout])

  /** Drops the red highlight once the feedback window has passed. */
  const clearWrongHighlight = useCallback(() => {
    wrongTimeoutRef.current = null
    setState((current) => (current.wrongIds.length === 0 ? current : { ...current, wrongIds: [] }))
  }, [])

  const selectCard = useCallback(
    (cardId: string) => {
      setState((current) => {
        if (current.isComplete) return current

        const card = current.cards.find((item) => item.id === cardId)
        if (card === undefined || card.isMatched) return current

        // Clicking the highlighted tile again clears the selection.
        if (current.selectedIds.includes(cardId)) {
          return { ...current, selectedIds: current.selectedIds.filter((id) => id !== cardId) }
        }

        const selectedIds = [...current.selectedIds, cardId]

        // First tile of the turn: just highlight it.
        if (selectedIds.length < 2) {
          return { ...current, selectedIds, wrongIds: [] }
        }

        const attempts = current.attempts + 1
        const first = current.cards.find((item) => item.id === selectedIds[0])
        const second = card

        if (first !== undefined && isMatch(first, second)) {
          const cards = current.cards.map((item) =>
            item.pairId === first.pairId ? { ...item, isMatched: true } : item,
          )
          const matchedPairs = current.matchedPairs.includes(first.pairId)
            ? current.matchedPairs
            : [...current.matchedPairs, first.pairId]

          return {
            ...current,
            cards,
            selectedIds: [],
            wrongIds: [],
            matchedPairs,
            attempts,
            isComplete: matchedPairs.length === cards.length / 2,
          }
        }

        // Wrong pick: both words involved count as a mistake for the round.
        const mistakes = { ...current.mistakes }
        const involved = new Set([first?.pairId, second.pairId])
        for (const pairId of involved) {
          if (pairId !== undefined) mistakes[pairId] = (mistakes[pairId] ?? 0) + 1
        }

        // Clear the selection right away so the next click counts,
        // and flash both tiles red for a moment.
        clearWrongTimeout()
        wrongTimeoutRef.current = window.setTimeout(clearWrongHighlight, WRONG_FEEDBACK_MS)

        return { ...current, selectedIds: [], wrongIds: selectedIds, attempts, mistakes }
      })
    },
    [clearWrongHighlight, clearWrongTimeout],
  )

  // Persist the result exactly once when the board is solved.
  useEffect(() => {
    if (!state.isComplete || recordedRef.current) return
    recordedRef.current = true

    const seconds =
      state.startTime === null ? 1 : Math.max(1, Math.round((Date.now() - state.startTime) / 1000))

    setFinalSeconds(seconds)
    recordMatchResult(state.mode, seconds, state.attempts)
    setRank(
      submitScore({
        name: playerNameRef.current,
        mode: state.mode,
        seconds,
        attempts: state.attempts,
        stars: calculateStars(state.attempts, MATCH_PAIR_COUNT),
      }),
    )
  }, [state.isComplete, state.startTime, state.mode, state.attempts, recordMatchResult, submitScore])

  const stars = useMemo<StarRating | null>(
    () => (state.isComplete ? calculateStars(state.attempts, pairCount) : null),
    [state.isComplete, state.attempts, pairCount],
  )

  return {
    state,
    pairCount,
    hasStarted,
    finalSeconds,
    stars,
    rank,
    notice,
    roundServices,
    cycle,
    startGame,
    selectCard,
    resetGame,
  }
}
