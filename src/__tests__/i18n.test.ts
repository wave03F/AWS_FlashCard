import { describe, expect, it } from 'vitest'
import { goalsFor } from '../lib/sandbox/goals'
import { connect } from '../lib/sandbox/graph'
import { PHASES, PHASE_LABEL, PHASE_LABEL_EN } from '../lib/sandbox/machine'
import { explainBottleneck } from '../lib/sandbox/postmortem'
import { SCENARIOS, scenarioById } from '../lib/sandbox/scenarios'
import { SCENARIO_EN, localizeScenario } from '../lib/sandbox/scenarioText'
import { SERVICE_GUIDE } from '../lib/sandbox/serviceGuide'
import { SERVICE_BLURB_EN, SERVICE_GUIDE_EN, blurbOf, guideOf, tierLabel } from '../lib/sandbox/serviceText'
import { describeStep, simulate } from '../lib/sandbox/simulate'
import { SERVICE_TYPES, TIER_LABEL } from '../lib/sandbox/spec'
import type { Tier } from '../lib/sandbox/spec'
import { validate } from '../lib/sandbox/validate'
import { STATE_LABEL, STATE_LABEL_EN } from '../components/sandbox/stateLabels'
import { make, singleServer } from './helpers'

const THAI = /[\u0E00-\u0E7F]/
const noThai = (text: string) => expect(THAI.test(text), text).toBe(false)
const hasThai = (text: string) => expect(THAI.test(text), text).toBe(true)

describe('English text of the sandbox', () => {
  it('has English words for every scenario, with nothing left in Thai', () => {
    expect(Object.keys(SCENARIO_EN).sort()).toEqual(SCENARIOS.map((s) => s.id).sort())
    for (const scenario of SCENARIOS) {
      const text = SCENARIO_EN[scenario.id]
      expect(text.concepts.length, scenario.id).toBe(scenario.concepts.length)
      for (const value of [text.title, text.story, text.acceptableDowntime, text.lesson, text.hint, ...text.concepts]) {
        expect(value.length, scenario.id).toBeGreaterThan(1)
        noThai(value)
      }
    }
  })

  it('localizing a scenario changes only the words, never the numbers or the rules', () => {
    for (const scenario of SCENARIOS) {
      const english = localizeScenario(scenario, 'en')
      expect(english.title).toBe(SCENARIO_EN[scenario.id].title)
      expect({ ...english, ...{ title: '', story: '', acceptableDowntime: '', concepts: [], lesson: '', hint: '' } }).toEqual({
        ...scenario,
        ...{ title: '', story: '', acceptableDowntime: '', concepts: [], lesson: '', hint: '' },
      })
      expect(localizeScenario(scenario, 'th')).toBe(scenario)
    }
  })

  it('has an English guide card and palette line for every service, and they differ from the Thai ones', () => {
    for (const type of SERVICE_TYPES) {
      for (const value of Object.values(SERVICE_GUIDE_EN[type])) {
        expect(value.length, type).toBeGreaterThan(10)
        noThai(value)
      }
      noThai(SERVICE_BLURB_EN[type])
      expect(guideOf(type, 'en')).toBe(SERVICE_GUIDE_EN[type])
      expect(guideOf(type, 'th')).toBe(SERVICE_GUIDE[type])
      expect(blurbOf(type, 'en')).toBe(SERVICE_BLURB_EN[type])
      hasThai(blurbOf(type, 'th'))
    }
  })

  it('has English names for the steps, the node states and every tier', () => {
    for (const phase of PHASES) {
      noThai(PHASE_LABEL_EN[phase])
      hasThai(PHASE_LABEL[phase])
    }
    for (const state of ['ok', 'warm', 'hot', 'dead'] as const) {
      noThai(STATE_LABEL_EN[state])
      hasThai(STATE_LABEL[state])
    }
    for (const tier of Object.keys(TIER_LABEL) as Tier[]) noThai(tierLabel(tier, 'en'))
  })
})

describe('engine text follows the language', () => {
  const weak = singleServer().graph
  const scenario = scenarioById('flash-sale')

  it('validation warnings', () => {
    const graphs = [make([], []).graph, weak, make([['web', 'ec2_small']], []).graph]
    for (const graph of graphs) {
      const english = validate(graph, 'en')
      const thai = validate(graph)
      expect(english.length).toBe(thai.length)
      for (const warning of english) {
        noThai(warning.title)
        noThai(warning.detail)
      }
      for (const warning of thai) hasThai(warning.title)
    }
  })

  it('goals, including the required-service goal', () => {
    const tour = scenarioById('tour-edge')
    const goals = goalsFor(weak, simulate(weak, tour), { ...tour, requireNoSpof: true }, 'en')
    expect(goals.length).toBeGreaterThan(3)
    for (const goal of goals) noThai(goal.label)
    for (const goal of goalsFor(weak, simulate(weak, tour), tour)) hasThai(goal.label)
  })

  it('the event log, the bottleneck story and the suggestion', () => {
    const result = simulate(weak, scenario)
    expect(result.bottleneckId).not.toBeNull()
    const events = result.timeline.flatMap((_, i) => describeStep(weak, result, i, 'en'))
    expect(events.length).toBeGreaterThan(0)
    for (const event of events) noThai(event)
    noThai(explainBottleneck(weak, result, 'en')?.reason ?? '')
    hasThai(explainBottleneck(weak, result)?.reason ?? '')
    expect(result.suggestion).not.toBeNull()
    noThai(result.suggestion?.textEn ?? '')
    hasThai(result.suggestion?.text ?? '')
    // Both versions describe the same change and the same numbers.
    expect(result.suggestion?.textEn).toMatch(/uptime \d+%/)
  })

  it('connection errors', () => {
    const { graph, id } = make([['a', 'route53'], ['b', 'alb']], [['a', 'b']])
    for (const attempt of [connect(graph, id('a'), id('a'), 'en'), connect(graph, id('a'), id('b'), 'en'), connect(graph, id('b'), id('a'), 'en'), connect(graph, 'x', id('a'), 'en')]) {
      expect(attempt.error).toBeDefined()
      noThai(attempt.error ?? '')
    }
    hasThai(connect(graph, id('a'), id('a')).error ?? '')
  })
})
