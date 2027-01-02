import { useCallback, useMemo, useReducer, useRef } from 'react'
import { useLang } from '../../i18n/LanguageContext'
import { addNode, connect, disconnect, emptyGraph, monthlyCost, moveNode, removeNode, setAsg } from './graph'
import { nextPhase } from './machine'
import type { Phase, PhaseEvent } from './machine'
import { SCENARIOS, scenarioById } from './scenarios'
import { localizeScenario } from './scenarioText'
import { simulate } from './simulate'
import type { SimResult } from './simulate'
import type { ServiceType } from './spec'
import type { AsgConfig, Graph } from './types'
import { validate } from './validate'

interface State {
  phase: Phase
  graph: Graph
  result: SimResult | null
  scenarioId: string
}

type Action =
  | { type: 'EVENT'; event: PhaseEvent }
  | { type: 'EDIT'; edit: (graph: Graph) => Graph }
  /** Opens a scenario's brief with an empty design. */
  | { type: 'SCENARIO'; id: string }

function reducer(state: State, action: Action): State {
  if (action.type === 'EDIT') return { ...state, graph: action.edit(state.graph) }
  if (action.type === 'SCENARIO') return { phase: 'BRIEF', graph: emptyGraph(), result: null, scenarioId: scenarioById(action.id).id }
  const phase = nextPhase(state.phase, action.event)
  if (phase === state.phase) return state
  // The run is computed once, on the way into SIMULATE, from the graph as it is right now.
  if (action.event === 'RUN') return { ...state, phase, result: simulate(state.graph, scenarioById(state.scenarioId)) }
  if (action.event === 'RESTART') return { ...state, phase, graph: emptyGraph(), result: null }
  return { ...state, phase }
}

/**
 * All state of the sandbox in one place: the chosen scenario, the current step, the learner's
 * graph (kept across "try again"), and the last simulation. The engine lives in plain functions.
 */
export function useSandbox(initialScenario: string = SCENARIOS[0].id) {
  const [state, dispatch] = useReducer(reducer, {
    phase: 'BRIEF',
    graph: emptyGraph(),
    result: null,
    scenarioId: scenarioById(initialScenario).id,
  } satisfies State)
  const { lang } = useLang()
  const graphRef = useRef(state.graph)
  graphRef.current = state.graph

  const send = useCallback((event: PhaseEvent) => dispatch({ type: 'EVENT', event }), [])
  const edit = useCallback((change: (graph: Graph) => Graph) => dispatch({ type: 'EDIT', edit: change }), [])
  const chooseScenario = useCallback((id: string) => dispatch({ type: 'SCENARIO', id }), [])

  const actions = useMemo(
    () => ({
      addNode: (type: ServiceType, at?: { x: number; y: number }) => edit((g) => addNode(g, type, at).graph),
      removeNode: (id: string) => edit((g) => removeNode(g, id)),
      moveNode: (id: string, x: number, y: number) => edit((g) => moveNode(g, id, x, y)),
      setAsg: (id: string, asg: AsgConfig | null) => edit((g) => setAsg(g, id, asg)),
      /** Returns an error message in the visitor's language, or null when the connection was made. */
      connect: (from: string, to: string): string | null => {
        const attempt = connect(graphRef.current, from, to, lang)
        if (attempt.error !== undefined) return attempt.error
        edit((g) => connect(g, from, to).graph)
        return null
      },
      disconnect: (edgeId: string) => edit((g) => disconnect(g, edgeId)),
      clear: () => edit(() => emptyGraph()),
    }),
    [edit, lang],
  )

  const scenario = useMemo(() => localizeScenario(scenarioById(state.scenarioId), lang), [state.scenarioId, lang])
  const scenarios = useMemo(() => SCENARIOS.map((s) => localizeScenario(s, lang)), [lang])
  const warnings = useMemo(() => validate(state.graph, lang), [state.graph, lang])
  const cost = useMemo(() => monthlyCost(state.graph), [state.graph])

  return { phase: state.phase, graph: state.graph, result: state.result, scenario, scenarios, warnings, cost, send, chooseScenario, ...actions }
}

export type SandboxApi = ReturnType<typeof useSandbox>
