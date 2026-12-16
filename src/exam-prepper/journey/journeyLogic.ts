/**
 * Cloud Journey: XP, levels, daily missions, badges, confidence tracking and boss
 * results. Pure functions only; the browser binding lives in journeyStore.ts.
 * Everything is kept in localStorage, there is no server.
 */

export type Confidence = 'guess' | 'unsure' | 'sure'
export type AnswerMode = 'exam' | 'study' | 'mock' | 'boss'

/** Latest result of one question (c = times right, w = times wrong). */
export interface QuestionRecord {
  c: number
  w: number
  last: 0 | 1
  conf?: Confidence
}

export const MISSION_IDS = ['answer10', 'correct8', 'combo5', 'fix3', 'study5', 'confidence5'] as const
export type MissionId = (typeof MISSION_IDS)[number]

export interface MissionState {
  date: string
  ids: MissionId[]
  progress: Partial<Record<MissionId, number>>
  rewarded: boolean
}

export interface JourneyStats {
  answered: number
  correct: number
  bestCombo: number
  fixedTotal: number
  sureCorrect: number
  mocks: number
  mocksPassed: number
  perfectMocks: number
  bossesPassed: number
  missionDays: number
}

export interface BossResult {
  best: number
  passed: boolean
}

/** What happened on one day, kept for the weekly summary. */
export interface DayStats {
  xp: number
  answered: number
  correct: number
}

/** Days of history kept in storage. */
export const HISTORY_DAYS = 28

export interface JourneyData {
  version: 1
  xp: number
  /** ISO date -> that day's XP and answers (last HISTORY_DAYS days). */
  days: Record<string, DayStats>
  questions: Record<string, QuestionRecord>
  /** Question ids that already gave first-correct XP. */
  awarded: string[]
  /** Question ids that already gave comeback XP (wrong before, right now). */
  fixed: string[]
  /** Answered wrong while marked "sure": the most important ones to review. */
  misconceptions: string[]
  /** Badge id -> ISO date earned. */
  badges: Record<string, string>
  stats: JourneyStats
  missions: MissionState | null
  /** "<course>:<stage>" -> best percent and whether the boss was beaten. */
  bosses: Record<string, BossResult>
}

export function emptyJourney(): JourneyData {
  return {
    version: 1,
    xp: 0,
    days: {},
    questions: {},
    awarded: [],
    fixed: [],
    misconceptions: [],
    badges: {},
    stats: {
      answered: 0,
      correct: 0,
      bestCombo: 0,
      fixedTotal: 0,
      sureCorrect: 0,
      mocks: 0,
      mocksPassed: 0,
      perfectMocks: 0,
      bossesPassed: 0,
      missionDays: 0,
    },
    missions: null,
    bosses: {},
  }
}

// --- XP and levels ---

export const XP = {
  firstCorrect: 10,
  firstCorrectTimed: 15,
  comeback: 20,
  comboBonus: 5,
  missionsBonus: 50,
  mockFinished: 30,
  mockPassed: 70,
  bossPassed: 60,
} as const

/** Total XP needed to reach a level: L1 0, L2 100, L3 300, L4 600, L5 1000 ... */
export function xpForLevel(level: number): number {
  return 50 * (level - 1) * level
}

export function levelForXp(xp: number): number {
  let level = 1
  while (xp >= xpForLevel(level + 1)) level += 1
  return level
}

/** Progress inside the current level, 0..1. */
export function levelProgress(xp: number): { level: number; into: number; span: number; fraction: number } {
  const level = levelForXp(xp)
  const start = xpForLevel(level)
  const span = xpForLevel(level + 1) - start
  return { level, into: xp - start, span, fraction: span === 0 ? 0 : (xp - start) / span }
}

export const RANKS = [
  { minLevel: 1, en: 'Cloud Rookie', th: 'มือใหม่บนคลาวด์' },
  { minLevel: 3, en: 'Cloud Explorer', th: 'นักสำรวจคลาวด์' },
  { minLevel: 5, en: 'Cloud Builder', th: 'นักสร้างคลาวด์' },
  { minLevel: 8, en: 'Cloud Engineer', th: 'วิศวกรคลาวด์' },
  { minLevel: 11, en: 'Cloud Architect', th: 'สถาปนิกคลาวด์' },
  { minLevel: 15, en: 'Cloud Master', th: 'ปรมาจารย์คลาวด์' },
] as const

export function rankForLevel(level: number): (typeof RANKS)[number] {
  let rank: (typeof RANKS)[number] = RANKS[0]
  for (const candidate of RANKS) if (level >= candidate.minLevel) rank = candidate
  return rank
}

// --- Daily missions ---

export const MISSIONS: Record<MissionId, { target: number; en: string; th: string }> = {
  answer10: { target: 10, en: 'Answer 10 questions', th: 'ตอบข้อสอบ 10 ข้อ' },
  correct8: { target: 8, en: 'Get 8 answers right', th: 'ตอบถูก 8 ข้อ' },
  combo5: { target: 5, en: 'Get 5 right in a row', th: 'ตอบถูกติดกัน 5 ข้อ' },
  fix3: { target: 3, en: 'Fix 3 questions you got wrong before', th: 'แก้ข้อที่เคยตอบผิดให้ถูก 3 ข้อ' },
  study5: { target: 5, en: 'Check 5 answers in study mode (Answer first)', th: 'ตรวจคำตอบในโหมดทบทวน (ลองตอบก่อน) 5 ข้อ' },
  confidence5: { target: 5, en: 'Rate your confidence on 5 answers', th: 'เลือกระดับความมั่นใจก่อนตอบ 5 ข้อ' },
}

/** Small deterministic generator, so everyone gets the same missions on the same day. */
function seededRandom(seed: string): () => number {
  let state = 2166136261
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

/** Three different missions for a date ("YYYY-MM-DD"). */
export function pickMissions(date: string): MissionId[] {
  const random = seededRandom(`missions-${date}`)
  const pool = [...MISSION_IDS]
  const picked: MissionId[] = []
  while (picked.length < 3 && pool.length > 0) picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0])
  return picked
}

/** Today's missions, starting a fresh set when the date changed. */
export function missionsFor(data: JourneyData, today: string): MissionState {
  if (data.missions !== null && data.missions.date === today) return data.missions
  return { date: today, ids: pickMissions(today), progress: {}, rewarded: false }
}

export function missionDone(state: MissionState, id: MissionId): boolean {
  return (state.progress[id] ?? 0) >= MISSIONS[id].target
}

// --- Badges ---

export interface BadgeContext {
  level: number
  hour: number
  streak: number
}

export const BADGES = [
  { id: 'first-step', en: 'First step', th: 'ก้าวแรก', how: { en: 'Answer your first question', th: 'ตอบข้อสอบข้อแรก' }, check: (d: JourneyData) => d.stats.answered >= 1 },
  { id: 'century', en: 'Century', th: 'ครบร้อย', how: { en: 'Answer 100 questions', th: 'ตอบข้อสอบครบ 100 ข้อ' }, check: (d: JourneyData) => d.stats.answered >= 100 },
  { id: 'marathon', en: 'Marathon', th: 'นักวิ่งมาราธอน', how: { en: 'Answer 500 questions', th: 'ตอบข้อสอบครบ 500 ข้อ' }, check: (d: JourneyData) => d.stats.answered >= 500 },
  { id: 'perfect-ten', en: 'Perfect ten', th: 'สิบติด', how: { en: 'Get 10 right in a row', th: 'ตอบถูกติดกัน 10 ข้อ' }, check: (d: JourneyData) => d.stats.bestCombo >= 10 },
  { id: 'comeback', en: 'Comeback', th: 'กลับมาแก้มือ', how: { en: 'Fix 20 questions you got wrong before', th: 'แก้ข้อที่เคยผิดให้ถูก 20 ข้อ' }, check: (d: JourneyData) => d.stats.fixedTotal >= 20 },
  { id: 'calibrated', en: 'Sharp shooter', th: 'แม่นเป้า', how: { en: 'Answer 25 right while marked "sure"', th: 'ตอบถูกตอนเลือก "มั่นใจ" 25 ข้อ' }, check: (d: JourneyData) => d.stats.sureCorrect >= 25 },
  { id: 'early-bird', en: 'Early bird', th: 'นกตื่นเช้า', how: { en: 'Practise before 8:00', th: 'ฝึกก่อน 8 โมงเช้า' }, check: (_d: JourneyData, c: BadgeContext) => c.hour < 8 },
  { id: 'night-owl', en: 'Night owl', th: 'นกฮูกกลางคืน', how: { en: 'Practise after 22:00', th: 'ฝึกหลัง 4 ทุ่ม' }, check: (_d: JourneyData, c: BadgeContext) => c.hour >= 22 },
  { id: 'week-flame', en: 'Seven-day flame', th: 'ไฟลุก 7 วัน', how: { en: 'Practise 7 days in a row', th: 'ฝึกต่อเนื่อง 7 วัน' }, check: (_d: JourneyData, c: BadgeContext) => c.streak >= 7 },
  { id: 'mission-day', en: 'Mission complete', th: 'ภารกิจสำเร็จ', how: { en: 'Finish all daily missions once', th: 'ทำภารกิจรายวันครบ 1 วัน' }, check: (d: JourneyData) => d.stats.missionDays >= 1 },
  { id: 'mission-week', en: 'Mission veteran', th: 'นักล่าภารกิจ', how: { en: 'Finish all daily missions on 7 days', th: 'ทำภารกิจรายวันครบ 7 วัน' }, check: (d: JourneyData) => d.stats.missionDays >= 7 },
  { id: 'mock-survivor', en: 'Mock survivor', th: 'ผ่านด่านสอบจำลอง', how: { en: 'Finish a mock exam', th: 'ทำสอบจำลองจนจบ 1 ครั้ง' }, check: (d: JourneyData) => d.stats.mocks >= 1 },
  { id: 'exam-ready', en: 'Exam ready', th: 'พร้อมสอบ', how: { en: 'Pass 3 mock exams', th: 'สอบจำลองผ่าน 3 ครั้ง' }, check: (d: JourneyData) => d.stats.mocksPassed >= 3 },
  { id: 'flawless', en: 'Flawless', th: 'ไร้ที่ติ', how: { en: 'Score 100% on a mock exam', th: 'สอบจำลองได้ 100%' }, check: (d: JourneyData) => d.stats.perfectMocks >= 1 },
  { id: 'boss-slayer', en: 'Boss slayer', th: 'ล้มบอส', how: { en: 'Beat a boss challenge', th: 'ชนะด่านบอส 1 ครั้ง' }, check: (d: JourneyData) => d.stats.bossesPassed >= 1 },
  { id: 'level-5', en: 'Level 5', th: 'เลเวล 5', how: { en: 'Reach level 5', th: 'ไปถึงเลเวล 5' }, check: (_d: JourneyData, c: BadgeContext) => c.level >= 5 },
] as const

export type BadgeId = (typeof BADGES)[number]['id']

// --- Events ---

export type JourneyEvent =
  | { type: 'xp'; amount: number }
  | { type: 'level'; level: number }
  | { type: 'badge'; id: BadgeId }
  | { type: 'mission'; id: MissionId }
  | { type: 'missions-complete'; bonus: number }

export interface AnswerInput {
  questionId: string
  correct: boolean
  mode: AnswerMode
  confidence?: Confidence
  /** Right answers in a row including this one (exam and study only). */
  combo?: number
}

export interface Clock {
  today: string
  hour: number
  streak: number
}

const without = (list: readonly string[], id: string) => list.filter((value) => value !== id)

/** Adds XP and mission/badge side effects shared by every kind of update. */
function finish(before: JourneyData, data: JourneyData, events: JourneyEvent[], clock: Clock, missionDelta: Partial<Record<MissionId, number | ((now: number) => number)>>) {
  // Missions.
  const state = missionsFor(data, clock.today)
  const progress = { ...state.progress }
  for (const id of state.ids) {
    const change = missionDelta[id]
    if (change === undefined) continue
    const was = progress[id] ?? 0
    const target = MISSIONS[id].target
    const next = Math.min(typeof change === 'function' ? change(was) : was + change, target)
    progress[id] = next
    if (was < target && next >= target) events.push({ type: 'mission', id })
  }
  let missions: MissionState = { ...state, progress }
  if (!missions.rewarded && missions.ids.every((id) => missionDone(missions, id))) {
    missions = { ...missions, rewarded: true }
    data.xp += XP.missionsBonus
    data.stats.missionDays += 1
    events.push({ type: 'missions-complete', bonus: XP.missionsBonus })
  }
  data.missions = missions

  const gained = data.xp - before.xp
  if (gained > 0) events.unshift({ type: 'xp', amount: gained })
  if (gained > 0) {
    const day = data.days[clock.today] ?? { xp: 0, answered: 0, correct: 0 }
    data.days = { ...data.days, [clock.today]: { ...day, xp: day.xp + gained } }
  }
  data.days = trimDays(data.days)
  const level = levelForXp(data.xp)
  if (level > levelForXp(before.xp)) events.push({ type: 'level', level })

  // Badges.
  const context: BadgeContext = { level, hour: clock.hour, streak: clock.streak }
  for (const badge of BADGES) {
    if (data.badges[badge.id] === undefined && badge.check(data, context)) {
      data.badges = { ...data.badges, [badge.id]: clock.today }
      events.push({ type: 'badge', id: badge.id })
    }
  }
}

function clone(data: JourneyData): JourneyData {
  return { ...data, stats: { ...data.stats }, questions: { ...data.questions }, bosses: { ...data.bosses }, badges: { ...data.badges }, days: { ...data.days } }
}

/** Keeps the newest HISTORY_DAYS days. */
function trimDays(days: Record<string, DayStats>): Record<string, DayStats> {
  const keys = Object.keys(days).sort()
  if (keys.length <= HISTORY_DAYS) return days
  return Object.fromEntries(keys.slice(-HISTORY_DAYS).map((key) => [key, days[key]]))
}

/** ISO date `back` days before `date` (UTC math on the calendar date, no time zones involved). */
export function shiftDate(date: string, back: number): string {
  const [year, month, day] = date.split('-').map(Number)
  const shifted = new Date(Date.UTC(year, month - 1, day - back))
  return shifted.toISOString().slice(0, 10)
}

export interface WeekSummary {
  /** Oldest first, ending today. */
  days: { date: string; xp: number; answered: number }[]
  xp: number
  answered: number
  correct: number
  /** Percent right this week, 0 when nothing was answered. */
  accuracy: number
  activeDays: number
}

/** The last 7 days, today included. */
export function weekSummary(data: JourneyData, today: string): WeekSummary {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = shiftDate(today, 6 - i)
    const day = data.days[date]
    return { date, xp: day?.xp ?? 0, answered: day?.answered ?? 0, correct: day?.correct ?? 0 }
  })
  const answered = days.reduce((sum, day) => sum + day.answered, 0)
  const correct = days.reduce((sum, day) => sum + day.correct, 0)
  return {
    days: days.map(({ date, xp, answered: n }) => ({ date, xp, answered: n })),
    xp: days.reduce((sum, day) => sum + day.xp, 0),
    answered,
    correct,
    accuracy: answered === 0 ? 0 : Math.round((correct / answered) * 100),
    activeDays: days.filter((day) => day.answered > 0).length,
  }
}

/** Records one answer: XP (first right answer, comeback, combo), confidence, missions and badges. */
export function applyAnswer(before: JourneyData, input: AnswerInput, clock: Clock): { data: JourneyData; events: JourneyEvent[] } {
  const data = clone(before)
  const events: JourneyEvent[] = []
  const { questionId: id, correct, mode, confidence } = input
  const previous = data.questions[id]
  const timed = mode === 'mock' || mode === 'boss'

  data.questions[id] = {
    c: (previous?.c ?? 0) + (correct ? 1 : 0),
    w: (previous?.w ?? 0) + (correct ? 0 : 1),
    last: correct ? 1 : 0,
    ...(confidence === undefined ? (previous?.conf === undefined ? {} : { conf: previous.conf }) : { conf: confidence }),
  }
  data.stats.answered += 1
  if (correct) data.stats.correct += 1
  const today = data.days[clock.today] ?? { xp: 0, answered: 0, correct: 0 }
  data.days[clock.today] = { ...today, answered: today.answered + 1, correct: today.correct + (correct ? 1 : 0) }

  let comeback = false
  if (correct && previous?.last === 0 && !data.fixed.includes(id)) {
    comeback = true
    data.fixed = [...data.fixed, id]
    data.stats.fixedTotal += 1
    data.xp += XP.comeback
    if (!data.awarded.includes(id)) data.awarded = [...data.awarded, id]
  } else if (correct && !data.awarded.includes(id)) {
    data.awarded = [...data.awarded, id]
    data.xp += timed ? XP.firstCorrectTimed : XP.firstCorrect
  }

  const combo = input.combo ?? 0
  if (correct && combo > 0) {
    data.stats.bestCombo = Math.max(data.stats.bestCombo, combo)
    if (combo % 5 === 0) data.xp += XP.comboBonus
  }

  if (correct) {
    data.misconceptions = without(data.misconceptions, id)
    if (confidence === 'sure') data.stats.sureCorrect += 1
  } else if (confidence === 'sure' && !data.misconceptions.includes(id)) {
    data.misconceptions = [...data.misconceptions, id]
  }

  finish(before, data, events, clock, {
    answer10: 1,
    ...(correct ? { correct8: 1 } : {}),
    combo5: (was) => (correct ? Math.max(was, combo) : was),
    ...(comeback ? { fix3: 1 } : {}),
    ...(mode === 'study' ? { study5: 1 } : {}),
    ...(confidence === undefined ? {} : { confidence5: 1 }),
  })
  return { data, events }
}

export interface ExamResultInput {
  kind: 'mock' | 'boss'
  percent: number
  passed: boolean
  /** "<course>:<stage>" for bosses. */
  bossKey?: string
}

/** Records a finished mock exam or boss challenge. */
export function applyExamResult(before: JourneyData, input: ExamResultInput, clock: Clock): { data: JourneyData; events: JourneyEvent[] } {
  const data = clone(before)
  const events: JourneyEvent[] = []
  if (input.kind === 'mock') {
    data.stats.mocks += 1
    data.xp += XP.mockFinished
    if (input.passed) {
      data.stats.mocksPassed += 1
      data.xp += XP.mockPassed
    }
    if (input.percent >= 100) data.stats.perfectMocks += 1
  } else if (input.bossKey !== undefined) {
    const was = data.bosses[input.bossKey]
    const firstWin = input.passed && was?.passed !== true
    data.bosses[input.bossKey] = { best: Math.max(was?.best ?? 0, input.percent), passed: was?.passed === true || input.passed }
    if (firstWin) {
      data.stats.bossesPassed += 1
      data.xp += XP.bossPassed
    }
  }
  finish(before, data, events, clock, {})
  return { data, events }
}

// --- Reading saved data ---

const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0
const stringList = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === 'string' && item.length <= 32))] : []

/** Reads saved data defensively; anything broken falls back to the empty value. */
export function parseJourney(raw: string | null): JourneyData {
  const empty = emptyJourney()
  if (raw === null) return empty
  try {
    const value = JSON.parse(raw) as Partial<JourneyData>
    if (value === null || typeof value !== 'object' || value.version !== 1) return empty
    const questions: Record<string, QuestionRecord> = {}
    if (value.questions !== null && typeof value.questions === 'object') {
      for (const [id, record] of Object.entries(value.questions)) {
        if (id.length > 32 || record === null || typeof record !== 'object') continue
        const r = record as Partial<QuestionRecord>
        if (!isCount(r.c) || !isCount(r.w) || (r.last !== 0 && r.last !== 1)) continue
        questions[id] = { c: r.c, w: r.w, last: r.last, ...(r.conf === 'guess' || r.conf === 'unsure' || r.conf === 'sure' ? { conf: r.conf } : {}) }
      }
    }
    const stats = { ...empty.stats }
    for (const key of Object.keys(stats) as (keyof JourneyStats)[]) {
      const number = (value.stats as Partial<JourneyStats> | undefined)?.[key]
      if (isCount(number)) stats[key] = Math.floor(number)
    }
    const badges: Record<string, string> = {}
    for (const [id, date] of Object.entries(value.badges ?? {})) if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) badges[id] = date
    const bosses: Record<string, BossResult> = {}
    for (const [key, result] of Object.entries(value.bosses ?? {})) {
      const r = result as Partial<BossResult> | null
      if (r !== null && typeof r === 'object' && isCount(r.best)) bosses[key] = { best: Math.min(r.best, 100), passed: r.passed === true }
    }
    const days: Record<string, DayStats> = {}
    for (const [date, day] of Object.entries(value.days ?? {})) {
      const d = day as Partial<DayStats> | null
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || d === null || typeof d !== 'object') continue
      if (isCount(d.xp) && isCount(d.answered) && isCount(d.correct)) days[date] = { xp: Math.floor(d.xp), answered: Math.floor(d.answered), correct: Math.floor(d.correct) }
    }
    let missions: MissionState | null = null
    const m = value.missions as Partial<MissionState> | null | undefined
    if (m !== null && m !== undefined && typeof m.date === 'string' && Array.isArray(m.ids)) {
      const ids = m.ids.filter((id): id is MissionId => (MISSION_IDS as readonly string[]).includes(id))
      const progress: Partial<Record<MissionId, number>> = {}
      for (const id of ids) {
        const n = m.progress?.[id]
        if (isCount(n)) progress[id] = Math.min(n, MISSIONS[id].target)
      }
      if (ids.length > 0) missions = { date: m.date, ids, progress, rewarded: m.rewarded === true }
    }
    return {
      version: 1,
      xp: isCount(value.xp) ? Math.floor(value.xp) : 0,
      days: trimDays(days),
      questions,
      awarded: stringList(value.awarded),
      fixed: stringList(value.fixed),
      misconceptions: stringList(value.misconceptions),
      badges,
      stats,
      missions,
      bosses,
    }
  } catch {
    return empty
  }
}
