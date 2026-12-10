import type { DrillOption } from '../../components/learn/ConceptDrill'
import type { Bi } from '../../i18n/bilingual'
import { bilingualObject, pick } from '../../i18n/bilingual'
import type { ConceptDrillItem, MatchGroup, MatchPair } from '../../types'

/**
 * A study topic page (Learn / Drill / Match tabs) described as data, so new
 * topics need no page code. Text is bilingual; names of AWS services and
 * technical terms stay in English in both languages.
 */

/** A grid of term cards: name, optional tag line, explanation. */
export interface CardsSection {
  kind: 'cards'
  title: Bi
  blurb?: Bi
  columns?: 2 | 3
  items: { term: string; tag?: Bi; detail: Bi }[]
}

/** A comparison table; the first column is the row heading. */
export interface TableSection {
  kind: 'table'
  title: Bi
  blurb?: Bi
  headers: Bi[]
  rows: { head: string; cells: Bi[] }[]
}

/** An ordered flow, shown as numbered steps. */
export interface StepsSection {
  kind: 'steps'
  title: Bi
  blurb?: Bi
  items: { term: string; detail: Bi }[]
}

/** Exam traps, shown as an amber callout. */
export interface TrapsSection {
  kind: 'traps'
  title: Bi
  items: Bi[]
}

export type TopicSection = CardsSection | TableSection | StepsSection | TrapsSection

export interface TopicDrill {
  title: Bi
  blurb: Bi
  options: { id: string; label: string }[]
  items: { id: string; answer: string; cue: Bi; why: Bi }[]
}

export interface TopicMatchGroup {
  id: string
  label: Bi
  hint: Bi
  pairs: { id: string; term: string; meaning: Bi }[]
}

export interface Topic {
  /** Route segment under the course, e.g. "ml-lifecycle". */
  id: string
  title: string
  /** Exam-guide domain(s) this topic covers, shown as a tag. */
  domain: Bi
  intro: Bi
  sections: TopicSection[]
  drill: TopicDrill
  matchGroups: TopicMatchGroup[]
  sources: { label: string; url: string }[]
}

/** Drill options in the shape ConceptDrill expects. */
export function topicDrillOptions(topic: Topic): DrillOption[] {
  return topic.drill.options.map((option) => ({ id: option.id, label: option.label }))
}

/** Drill items whose cue and explanation follow the language toggle. */
export function topicDrillItems(topic: Topic): ConceptDrillItem[] {
  return topic.drill.items.map((item) =>
    bilingualObject({ id: item.id, answer: item.answer }, { cue: item.cue.en, why: item.why.en }, { cue: item.cue.th, why: item.why.th }),
  )
}

/** Match groups for the match engine; labels and meanings follow the language toggle. */
export function topicMatchGroups(topic: Topic): MatchGroup[] {
  return topic.matchGroups.map((group) => {
    const pairs: MatchPair[] = group.pairs.map((pair) =>
      bilingualObject(
        { pairId: `${topic.id}-${group.id}-${pair.id}`, term: pair.term },
        { meaning: pair.meaning.en },
        { meaning: pair.meaning.th },
      ),
    )
    const out = { id: `${topic.id}-${group.id}`, pairs } as MatchGroup
    Object.defineProperty(out, 'label', { enumerable: true, get: () => pick(group.label) })
    Object.defineProperty(out, 'hint', { enumerable: true, get: () => pick(group.hint) })
    return out
  })
}
