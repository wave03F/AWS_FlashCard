import { describe, expect, it } from 'vitest'
import { eventAfterAnswer, eventForScore, mascotLine, moodFor } from '../mascot/mascotLines'
import { DEFAULT_MUSIC_VOLUME, parseVolume } from '../music'
import { parseRush, rushDeck, withScore } from '../rushLogic'
import type { ExamQuestion } from '../types'
import { emptyAlbum, grantCard, parseAlbum, pickCard } from './cardsLogic'
import { DEFAULT_COSMETICS, SKINS, activeCosmetics, frameUnlocked, parseCosmetics, skinUnlocked, themeUnlocked } from './cosmetics'
import { BADGES, HISTORY_DAYS, applyAnswer, emptyJourney, parseJourney, shiftDate, weekSummary } from './journeyLogic'
import type { Clock } from './journeyLogic'

const clock = (today: string): Clock => ({ today, hour: 12, streak: 1 })

describe('weekly summary', () => {
  it('shifts calendar dates across month and year ends', () => {
    expect(shiftDate('2026-03-02', 2)).toBe('2026-02-28')
    expect(shiftDate('2026-01-01', 1)).toBe('2025-12-31')
    expect(shiftDate('2026-07-10', 0)).toBe('2026-07-10')
  })

  it('records XP and answers per day and sums the last seven days', () => {
    let data = emptyJourney()
    data = applyAnswer(data, { questionId: 'a', correct: true, mode: 'exam' }, clock('2026-07-01')).data
    data = applyAnswer(data, { questionId: 'b', correct: false, mode: 'exam' }, clock('2026-07-01')).data
    data = applyAnswer(data, { questionId: 'c', correct: true, mode: 'exam' }, clock('2026-07-05')).data
    expect(data.days['2026-07-01']).toMatchObject({ answered: 2, correct: 1 })
    expect(data.days['2026-07-01'].xp).toBeGreaterThan(0)

    const week = weekSummary(data, '2026-07-05')
    expect(week.days).toHaveLength(7)
    expect(week.days[0].date).toBe('2026-06-29')
    expect(week.days[6].date).toBe('2026-07-05')
    expect(week.answered).toBe(3)
    expect(week.accuracy).toBe(67)
    expect(week.activeDays).toBe(2)
    // A week later the first days have dropped out.
    expect(weekSummary(data, '2026-07-11').answered).toBe(1)
    expect(weekSummary(data, '2026-07-12').answered).toBe(0)
    expect(weekSummary(emptyJourney(), '2026-07-05')).toMatchObject({ answered: 0, accuracy: 0, xp: 0 })
  })

  it('keeps only the newest days and ignores bad saved days', () => {
    const days: Record<string, { xp: number; answered: number; correct: number }> = {}
    for (let i = 0; i < HISTORY_DAYS + 5; i += 1) days[shiftDate('2026-07-30', i)] = { xp: 1, answered: 1, correct: 1 }
    days['bad'] = { xp: 1, answered: 1, correct: 1 }
    const raw = JSON.stringify({ ...emptyJourney(), days: { ...days, '2026-01-01': { xp: -1, answered: 1, correct: 1 } } })
    const parsed = parseJourney(raw)
    expect(Object.keys(parsed.days)).toHaveLength(HISTORY_DAYS)
    expect(parsed.days['bad']).toBeUndefined()
    expect(parseJourney(JSON.stringify({ version: 1, xp: 5 })).days).toEqual({})
  })
})

describe('mascot', () => {
  it('picks the same line for the same counter, in both languages', () => {
    expect(mascotLine('correct', 3)).toEqual(mascotLine('correct', 3))
    expect(mascotLine('correct', -2).th.length).toBeGreaterThan(0)
    expect(mascotLine('welcome', 1.9).en.length).toBeGreaterThan(0)
  })

  it('reacts to answers: combo on every fifth, encouragement after two misses', () => {
    expect(eventAfterAnswer(true, 1, 0)).toBe('correct')
    expect(eventAfterAnswer(true, 5, 0)).toBe('combo')
    expect(eventAfterAnswer(true, 6, 0)).toBe('correct')
    expect(eventAfterAnswer(false, 0, 1)).toBe('wrong')
    expect(eventAfterAnswer(false, 0, 2)).toBe('wrongStreak')
    expect(moodFor('wrongStreak')).toBe('sad')
    expect(moodFor('bossWin')).toBe('cheer')
  })

  it('reacts to scores', () => {
    expect([eventForScore(90), eventForScore(70), eventForScore(55), eventForScore(10)]).toEqual(['pass', 'pass', 'almost', 'fail'])
  })
})

describe('music settings', () => {
  it('reads a saved volume and falls back to the default for bad values', () => {
    expect(parseVolume('70')).toBe(70)
    expect(parseVolume('0')).toBe(0)
    for (const bad of [null, '', 'loud', '-5', '101', 'NaN']) expect(parseVolume(bad)).toBe(DEFAULT_MUSIC_VOLUME)
  })
})

describe('cosmetics', () => {
  it('unlocks themes by level and frames by badge', () => {
    expect(themeUnlocked('default', 1)).toBe(true)
    expect(themeUnlocked('ocean', 2)).toBe(false)
    expect(themeUnlocked('ocean', 3)).toBe(true)
    expect(frameUnlocked('plain', {})).toBe(true)
    expect(frameUnlocked('gold', {})).toBe(false)
    expect(frameUnlocked('gold', { flawless: '2026-07-01' })).toBe(true)
  })

  it('falls back to the defaults for unknown or locked choices', () => {
    expect(parseCosmetics(null)).toEqual(DEFAULT_COSMETICS)
    expect(parseCosmetics('{broken')).toEqual(DEFAULT_COSMETICS)
    expect(parseCosmetics('{"theme":"nope","frame":7}')).toEqual(DEFAULT_COSMETICS)
    const choice = parseCosmetics('{"theme":"galaxy","frame":"gold","skin":"crown"}')
    expect(choice).toEqual({ theme: 'galaxy', frame: 'gold', skin: 'crown' })
    expect(activeCosmetics(choice, 4, {})).toEqual(DEFAULT_COSMETICS)
    expect(activeCosmetics(choice, 11, { flawless: '2026-07-01' })).toEqual(choice)
  })

  it('unlocks mascot skins by level or badge, and ignores unknown skins', () => {
    expect(skinUnlocked('classic', 1, {})).toBe(true)
    expect(skinUnlocked('sunny', 1, {})).toBe(false)
    expect(skinUnlocked('sunny', 2, {})).toBe(true)
    expect(skinUnlocked('wizard', 9, {})).toBe(false)
    expect(skinUnlocked('wizard', 10, {})).toBe(true)
    // Badge skins ignore the level.
    expect(skinUnlocked('ninja', 99, {})).toBe(false)
    expect(skinUnlocked('ninja', 1, { 'boss-slayer': '2026-07-01' })).toBe(true)
    expect(skinUnlocked('nope' as never, 99, {})).toBe(false)
    expect(parseCosmetics('{"skin":"nope"}').skin).toBe('classic')
    expect(activeCosmetics({ ...DEFAULT_COSMETICS, skin: 'night' }, 20, {}).skin).toBe('classic')
  })

  it('every skin has one unlock rule, and every badge it names exists', () => {
    const badgeIds = BADGES.map((b) => b.id) as string[]
    for (const skin of SKINS) {
      expect(skin.minLevel !== null && skin.badge !== null, skin.id).toBe(false)
      if (skin.badge !== null) expect(badgeIds, skin.id).toContain(skin.badge)
    }
    expect(new Set(SKINS.map((s) => s.id)).size).toBe(SKINS.length)
  })
})

describe('card album', () => {
  const pool = ['ec2', 's3', 'rds', 'iam']

  it('gives one new card a day, the same one for the same date', () => {
    const first = grantCard(emptyAlbum(), '2026-07-01', pool)
    expect(first.id).not.toBeNull()
    expect(pickCard(emptyAlbum(), '2026-07-01', pool)).toBe(first.id)
    const sameDay = grantCard(first.album, '2026-07-01', pool)
    expect(sameDay.id).toBeNull()
    const next = grantCard(first.album, '2026-07-02', pool)
    expect(next.id).not.toBeNull()
    expect(next.id).not.toBe(first.id)
  })

  it('stops when every card is owned', () => {
    let album = emptyAlbum()
    for (let day = 1; day <= pool.length; day += 1) album = grantCard(album, `2026-07-0${day}`, pool).album
    expect(Object.keys(album.owned).sort()).toEqual([...pool].sort())
    expect(grantCard(album, '2026-07-09', pool).id).toBeNull()
  })

  it('reads a saved album and drops unknown services and bad dates', () => {
    const album = parseAlbum('{"owned":{"ec2":"2026-07-01","gone":"2026-07-01","s3":"yesterday"}}', new Set(pool))
    expect(album.owned).toEqual({ ec2: '2026-07-01' })
    expect(parseAlbum('nope', new Set(pool))).toEqual(emptyAlbum())
    expect(parseAlbum(null, new Set(pool))).toEqual(emptyAlbum())
  })
})

describe('rush', () => {
  const q = (id: string, correct: number[]): ExamQuestion => ({ id, question: id, choices: ['a', 'b', 'c', 'd'], correct })

  it('deals only single-answer questions', () => {
    const deck = rushDeck([q('a', [0]), q('b', [1, 2]), q('c', [3])])
    expect(deck.map((x) => x.id).sort()).toEqual(['a', 'c'])
  })

  it('keeps the best score per course and flags records', () => {
    expect(parseRush('{"clf":12,"aif":"x","bad":-1}')).toEqual({ clf: 12 })
    expect(parseRush('oops')).toEqual({})
    const first = withScore({}, 'clf', 7)
    expect(first).toEqual({ best: { clf: 7 }, record: true })
    expect(withScore(first.best, 'clf', 7).record).toBe(false)
    expect(withScore(first.best, 'clf', 3).best).toEqual({ clf: 7 })
    expect(withScore({}, 'clf', 0).record).toBe(false)
  })
})
