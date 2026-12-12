import { describe, expect, it } from 'vitest'
import type { ExamQuestion } from '../types'
import {
  XP,
  applyAnswer,
  applyExamResult,
  emptyJourney,
  levelForXp,
  levelProgress,
  missionsFor,
  parseJourney,
  pickMissions,
  rankForLevel,
  xpForLevel,
} from './journeyLogic'
import type { AnswerInput, Clock, JourneyData } from './journeyLogic'
import { STAGE_SIZE, bossKey, buildStages, stageProgress } from './stages'

const CLOCK: Clock = { today: '2026-07-01', hour: 12, streak: 1 }

/** Applies answers one after another. */
function answer(data: JourneyData, ...inputs: AnswerInput[]) {
  let current = data
  for (const input of inputs) current = applyAnswer(current, input, CLOCK).data
  return current
}

const right = (questionId: string, extra: Partial<AnswerInput> = {}): AnswerInput => ({ questionId, correct: true, mode: 'exam', ...extra })
const wrong = (questionId: string, extra: Partial<AnswerInput> = {}): AnswerInput => ({ questionId, correct: false, mode: 'exam', ...extra })

const question = (n: number, domain?: string): ExamQuestion => ({
  id: `x-${String(n).padStart(3, '0')}`,
  question: `Q${n}`,
  choices: ['a', 'b', 'c', 'd'],
  correct: [0],
  ...(domain === undefined ? {} : { domain }),
})

describe('levels', () => {
  it('needs 100, 300, 600 ... XP and names a rank', () => {
    expect([1, 2, 3, 4, 5].map(xpForLevel)).toEqual([0, 100, 300, 600, 1000])
    expect(levelForXp(0)).toBe(1)
    expect(levelForXp(99)).toBe(1)
    expect(levelForXp(100)).toBe(2)
    expect(levelForXp(1000)).toBe(5)
    expect(levelProgress(200)).toEqual({ level: 2, into: 100, span: 200, fraction: 0.5 })
    expect(rankForLevel(1).en).toBe('Cloud Rookie')
    expect(rankForLevel(9).en).toBe('Cloud Engineer')
  })
})

describe('daily missions', () => {
  it('picks the same three different missions for the same date', () => {
    const a = pickMissions('2026-07-01')
    expect(a).toEqual(pickMissions('2026-07-01'))
    expect(new Set(a).size).toBe(3)
    const days = Array.from({ length: 10 }, (_, i) => pickMissions(`2026-07-${String(i + 1).padStart(2, '0')}`).join())
    expect(new Set(days).size).toBeGreaterThan(1)
  })

  it('starts a fresh set when the day changes', () => {
    const data = answer(emptyJourney(), right('q1'))
    expect(missionsFor(data, CLOCK.today)).toBe(data.missions)
    expect(missionsFor(data, '2026-07-02')).toMatchObject({ date: '2026-07-02', progress: {}, rewarded: false })
  })
})

describe('answers', () => {
  it('gives first-correct XP once per question, so repeating does not farm XP', () => {
    const once = answer(emptyJourney(), right('q1'))
    const twice = answer(once, right('q1'), right('q1'))
    expect(once.xp).toBeGreaterThanOrEqual(XP.firstCorrect)
    expect(twice.xp - once.xp).toBe(0)
    expect(twice.awarded).toEqual(['q1'])
    expect(twice.questions.q1).toEqual({ c: 3, w: 0, last: 1 })
  })

  it('gives more for timed modes and never takes XP away', () => {
    const mock = applyAnswer(emptyJourney(), right('q1', { mode: 'mock' }), CLOCK).data
    expect(mock.awarded).toEqual(['q1'])
    const before = answer(emptyJourney(), right('q2'))
    const after = answer(before, wrong('q2'))
    expect(after.xp).toBeGreaterThanOrEqual(before.xp)
    expect(mock.xp - XP.firstCorrectTimed).toBe(before.xp - XP.firstCorrect)
  })

  it('pays comeback XP once when a wrong question is fixed', () => {
    const missed = answer(emptyJourney(), wrong('q1'))
    const fixed = answer(missed, right('q1'))
    expect(fixed.fixed).toEqual(['q1'])
    expect(fixed.stats.fixedTotal).toBe(1)
    const again = answer(fixed, wrong('q1'), right('q1'))
    expect(again.stats.fixedTotal).toBe(1)
    expect(again.xp).toBe(fixed.xp)
  })

  it('tracks "wrong but sure" as a misconception until answered right', () => {
    const unsure = answer(emptyJourney(), wrong('q1', { confidence: 'unsure' }))
    expect(unsure.misconceptions).toEqual([])
    const sure = answer(unsure, wrong('q1', { confidence: 'sure' }))
    expect(sure.misconceptions).toEqual(['q1'])
    expect(sure.questions.q1.conf).toBe('sure')
    const cleared = answer(sure, right('q1'))
    expect(cleared.misconceptions).toEqual([])
  })

  it('awards badges once with the date and reports events', () => {
    const { data, events } = applyAnswer(emptyJourney(), right('q1'), CLOCK)
    expect(data.badges['first-step']).toBe('2026-07-01')
    expect(events).toContainEqual({ type: 'badge', id: 'first-step' })
    expect(events[0]).toMatchObject({ type: 'xp' })
    const next = applyAnswer(data, right('q2'), CLOCK)
    expect(next.events.some((e) => e.type === 'badge' && e.id === 'first-step')).toBe(false)
    const night = applyAnswer(data, right('q3'), { ...CLOCK, hour: 23 })
    expect(night.data.badges['night-owl']).toBe('2026-07-01')
  })

  it('counts combo bonuses and the best combo', () => {
    let data = emptyJourney()
    for (let i = 1; i <= 5; i += 1) data = answer(data, right(`q${i}`, { combo: i }))
    expect(data.stats.bestCombo).toBe(5)
    expect(data.xp).toBeGreaterThanOrEqual(5 * XP.firstCorrect + XP.comboBonus)
  })
})

describe('exam results', () => {
  it('records mocks and the first boss win only', () => {
    const mock = applyExamResult(emptyJourney(), { kind: 'mock', percent: 80, passed: true }, CLOCK).data
    expect(mock.stats).toMatchObject({ mocks: 1, mocksPassed: 1 })
    expect(mock.xp).toBe(XP.mockFinished + XP.mockPassed)
    expect(mock.badges['mock-survivor']).toBeDefined()

    const key = bossKey('clf', 's1')
    const lost = applyExamResult(emptyJourney(), { kind: 'boss', percent: 60, passed: false, bossKey: key }, CLOCK).data
    expect(lost.bosses[key]).toEqual({ best: 60, passed: false })
    const won = applyExamResult(lost, { kind: 'boss', percent: 90, passed: true, bossKey: key }, CLOCK).data
    const wonAgain = applyExamResult(won, { kind: 'boss', percent: 70, passed: false, bossKey: key }, CLOCK).data
    expect(wonAgain.bosses[key]).toEqual({ best: 90, passed: true })
    expect(wonAgain.stats.bossesPassed).toBe(1)
    expect(wonAgain.xp).toBe(won.xp)
  })
})

describe('parseJourney', () => {
  it('falls back to empty data for missing or broken input', () => {
    expect(parseJourney(null)).toEqual(emptyJourney())
    expect(parseJourney('{not json')).toEqual(emptyJourney())
    expect(parseJourney('{"version":2,"xp":500}')).toEqual(emptyJourney())
  })

  it('keeps valid parts and drops bad values', () => {
    const raw = JSON.stringify({
      version: 1,
      xp: -5,
      questions: { ok: { c: 1, w: 0, last: 1, conf: 'sure' }, bad: { c: 'x', w: 0, last: 1 } },
      awarded: ['ok', 'ok', 3],
      badges: { 'first-step': '2026-07-01', evil: '<script>' },
      bosses: { 'clf:s1': { best: 400, passed: true } },
      missions: { date: '2026-07-01', ids: ['answer10', 'nope'], progress: { answer10: 99 } },
      stats: { answered: 4.7, correct: 'x' },
    })
    const data = parseJourney(raw)
    expect(data.xp).toBe(0)
    expect(data.questions).toEqual({ ok: { c: 1, w: 0, last: 1, conf: 'sure' } })
    expect(data.awarded).toEqual(['ok'])
    expect(data.badges).toEqual({ 'first-step': '2026-07-01' })
    expect(data.bosses['clf:s1']).toEqual({ best: 100, passed: true })
    expect(data.missions).toEqual({ date: '2026-07-01', ids: ['answer10'], progress: { answer10: 10 }, rewarded: false })
    expect(data.stats.answered).toBe(4)
    expect(data.stats.correct).toBe(0)
  })
})

describe('stages', () => {
  it('splits an untagged bank into blocks of 40', () => {
    const bank = Array.from({ length: 95 }, (_, i) => question(i + 1))
    const stages = buildStages(bank, {})
    expect(stages.map((s) => s.questions.length)).toEqual([STAGE_SIZE, STAGE_SIZE, 15])
    expect(stages[0]).toMatchObject({ id: 's1', detail: 'Q 1–40' })
    expect(stages[2].detail).toBe('Q 81–95')
  })

  it('uses exam domains when questions are tagged', () => {
    const bank = [question(1, 'secure'), question(2, 'cost'), question(3, 'secure'), question(4)]
    const domains = [
      { id: 'secure', en: 'Secure', th: 'ปลอดภัย', weight: 30 },
      { id: 'resilient', en: 'Resilient', th: 'ทนทาน', weight: 26 },
      { id: 'cost', en: 'Cost', th: 'ต้นทุน', weight: 20 },
    ]
    const stages = buildStages(bank, { examDomains: domains })
    expect(stages.map((s) => [s.id, s.questions.length])).toEqual([
      ['secure', 2],
      ['cost', 1],
      ['mixed', 1],
    ])
  })

  it('gives stars for progress, accuracy and the boss', () => {
    const bank = Array.from({ length: 20 }, (_, i) => question(i + 1))
    const [stage] = buildStages(bank, {})
    const key = bossKey('clf', stage.id)
    expect(stageProgress(stage, emptyJourney(), key)).toMatchObject({ stars: 0, bossUnlocked: false })

    const half = answer(emptyJourney(), ...bank.map((q, i) => (i < 12 ? right(q.id) : wrong(q.id))))
    expect(stageProgress(stage, half, key)).toMatchObject({ attempted: 20, accuracy: 60, stars: 1, bossUnlocked: true })

    const good = answer(emptyJourney(), ...bank.map((q, i) => (i < 15 ? right(q.id) : wrong(q.id))))
    expect(stageProgress(stage, good, key).stars).toBe(2)

    const all = answer(emptyJourney(), ...bank.map((q) => right(q.id)))
    expect(stageProgress(stage, all, key).stars).toBe(2)
    const beaten = applyExamResult(all, { kind: 'boss', percent: 90, passed: true, bossKey: key }, CLOCK).data
    expect(stageProgress(stage, beaten, key)).toMatchObject({ stars: 3, bossPassed: true, bossBest: 90 })
  })
})
