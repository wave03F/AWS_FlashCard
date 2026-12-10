import { afterEach, describe, expect, it } from 'vitest'
import { setCurrentLang } from '../../i18n/translateNow'
import type { Lang } from '../../i18n/LanguageContext'
import { AIF_QUIZ_DOMAINS } from '../../types'
import { pairsFromGroups } from '../matchDecks'
import { topicDrillItems, topicMatchGroups } from '../topics/topicTypes'
import { AIF_MATCH_PRESETS, aifMatchDecks, aifMatchGroupById } from './aifMatchDecks'
import { aifQuizQuestions } from './aifQuiz'
import { AIF_TOPICS } from './topics'

const THAI = /[\u0E00-\u0E7F]/
const LANGS: Lang[] = ['en', 'th']

afterEach(() => setCurrentLang('en'))

describe('AIF-C01 quiz bank', () => {
  it('has unique ids and only AIF domains, each with questions', () => {
    expect(new Set(aifQuizQuestions.map((q) => q.id)).size).toBe(aifQuizQuestions.length)
    for (const q of aifQuizQuestions) expect(AIF_QUIZ_DOMAINS).toContain(q.domain)
    for (const domain of AIF_QUIZ_DOMAINS) {
      expect(aifQuizQuestions.filter((q) => q.domain === domain).length).toBeGreaterThanOrEqual(5)
    }
  })

  it.each(LANGS)('every question is complete in %s', (lang) => {
    setCurrentLang(lang)
    for (const q of aifQuizQuestions) {
      expect(q.choices).toHaveLength(4)
      expect(new Set(q.choices).size).toBe(4)
      expect(q.choices[q.correctIndex]).toBeTruthy()
      for (const text of [q.scenario, q.question, q.explanation]) {
        expect(text.length).toBeGreaterThan(10)
        // English text must not contain Thai; Thai text must contain some.
        expect(THAI.test(text)).toBe(lang === 'th')
      }
    }
  })
})

describe('AIF-C01 topic pages', () => {
  it('have unique ids', () => {
    expect(new Set(AIF_TOPICS.map((t) => t.id)).size).toBe(AIF_TOPICS.length)
  })

  it.each(AIF_TOPICS.map((t) => [t.id, t] as const))('%s drill answers point at real options', (_id, topic) => {
    const optionIds = new Set(topic.drill.options.map((o) => o.id))
    expect(new Set(topic.drill.items.map((i) => i.id)).size).toBe(topic.drill.items.length)
    for (const item of topic.drill.items) expect(optionIds.has(item.answer)).toBe(true)
    for (const id of optionIds) expect(topic.drill.items.some((i) => i.answer === id)).toBe(true)
    expect(topicDrillItems(topic).length).toBe(topic.drill.items.length)
  })

  it.each(LANGS)('match groups have unique terms and meanings in %s', (lang) => {
    setCurrentLang(lang)
    for (const topic of AIF_TOPICS) {
      for (const group of topicMatchGroups(topic)) {
        expect(group.pairs.length).toBeGreaterThanOrEqual(5)
        expect(new Set(group.pairs.map((p) => p.term)).size).toBe(group.pairs.length)
        expect(new Set(group.pairs.map((p) => p.meaning)).size).toBe(group.pairs.length)
        if (lang === 'en') expect(THAI.test(group.label + group.hint)).toBe(false)
      }
    }
  })

  it('topic text follows the language toggle', () => {
    const [group] = topicMatchGroups(AIF_TOPICS[0])
    setCurrentLang('en')
    const en = group.pairs[0].meaning
    setCurrentLang('th')
    const th = group.pairs[0].meaning
    expect(THAI.test(en)).toBe(false)
    expect(THAI.test(th)).toBe(true)
  })
})

describe('AIF-C01 custom match decks', () => {
  it('have unique group and pair ids across decks', () => {
    const groups = aifMatchDecks.flatMap((deck) => deck.groups)
    expect(new Set(groups.map((g) => g.id)).size).toBe(groups.length)
    const pairIds = groups.flatMap((g) => g.pairs.map((p) => p.pairId))
    expect(new Set(pairIds).size).toBe(pairIds.length)
  })

  it('presets only use known groups and deal at least 3 pairs', () => {
    for (const preset of AIF_MATCH_PRESETS) {
      expect(preset.groupIds.length).toBeGreaterThan(0)
      const groups = preset.groupIds.map((id) => aifMatchGroupById.get(id))
      expect(groups.every((g) => g !== undefined)).toBe(true)
      expect(pairsFromGroups(groups.filter((g) => g !== undefined)).length).toBeGreaterThanOrEqual(3)
    }
  })
})
