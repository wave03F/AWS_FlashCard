import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { PHASES, PHASE_LABEL } from '../../lib/sandbox/machine'
import type { Phase } from '../../lib/sandbox/machine'
import { allMet, goalsFor } from '../../lib/sandbox/goals'
import { markPassed, useSandboxProgress } from '../../lib/sandbox/progressStore'
import { nextScenario } from '../../lib/sandbox/scenarios'
import { useSandbox } from '../../lib/sandbox/useSandbox'
import { Brief } from './Brief'
import { CostBar } from './CostBar'
import { Disclaimer } from './Disclaimer'
import { ListEditor } from './ListEditor'
import { useReducedMotion } from './motion'
import { Palette } from './Palette'
import { Postmortem } from './Postmortem'
import { ScoreCard } from './ScoreCard'
import { SimulateView } from './SimulateView'
import { ValidatePanel } from './ValidatePanel'
import './sandbox.css'

// React Flow is only needed once the learner starts building, so it loads on demand.
const GraphCanvas = lazy(() => import('./GraphCanvas'))

type EditorView = 'canvas' | 'list'

/** Drag and drop does not work well on a phone, so narrow screens start in the list editor. */
function initialView(): EditorView {
  return window.matchMedia('(max-width: 767px)').matches ? 'list' : 'canvas'
}

/** The six steps of the sandbox, driven by one state machine (see lib/sandbox/machine.ts). */
export function SandboxShell() {
  const sandbox = useSandbox()
  const { phase, graph, result, scenario, scenarios, warnings, cost, send, chooseScenario } = sandbox
  const progress = useSandboxProgress()
  const goals = useMemo(() => (result === null ? [] : goalsFor(graph, result, scenario)), [graph, result, scenario])
  const next = nextScenario(scenario.id)

  // A run that meets every goal of its scenario counts as passed, once the results are shown.
  const passedNow = result !== null && goals.length > 0 && allMet(goals)
  useEffect(() => {
    if ((phase === 'POSTMORTEM' || phase === 'SCORE') && passedNow) markPassed(scenario.id)
  }, [phase, passedNow, scenario.id])
  const reduced = useReducedMotion()
  const [view, setView] = useState<EditorView>(initialView)
  const stage = useRef<HTMLDivElement>(null)
  const shownPhase = useRef(phase)

  // After each step change, move keyboard focus to the new content and start at the top.
  // Compared with the last phase (not a "first run" flag), so StrictMode's double effect on
  // mount does not grab focus when the page opens.
  useEffect(() => {
    if (shownPhase.current === phase) return
    shownPhase.current = phase
    window.scrollTo({ top: 0 })
    stage.current?.focus({ preventScroll: true })
  }, [phase])

  const index = PHASES.indexOf(phase)

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <nav aria-label="ขั้นตอน">
        <ol className="sb-steps">
          {PHASES.map((p: Phase, i) => (
            <li key={p} className="sb-step" aria-current={p === phase ? 'step' : undefined} data-done={i < index ? 'true' : undefined}>
              <span className="sb-num">{i + 1}</span> {PHASE_LABEL[p]}
            </li>
          ))}
        </ol>
      </nav>

      <div ref={stage} tabIndex={-1} className="sb-stage" style={{ display: 'grid', gap: '1.25rem' }} aria-label={`ขั้นที่ ${index + 1}: ${PHASE_LABEL[phase]}`}>
        {phase === 'BRIEF' && (
          <Brief scenarios={scenarios} scenario={scenario} progress={progress} onPick={chooseScenario} onStart={() => send('START')} />
        )}

        {phase === 'BUILD' && (
          <>
            <CostBar cost={cost} budget={scenario.budget} />
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
              <div role="group" aria-label="โหมดแก้ไข" style={{ display: 'inline-flex', gap: '0.4rem' }}>
                <button type="button" className="sb-btn" aria-pressed={view === 'canvas'} onClick={() => setView('canvas')}>
                  ผัง (Canvas)
                </button>
                <button type="button" className="sb-btn" aria-pressed={view === 'list'} onClick={() => setView('list')}>
                  รายการ (List)
                </button>
              </div>
              <p className="sb-dim" style={{ fontSize: '0.82rem', flex: '1 1 14rem' }}>
                {view === 'list' ? 'แก้ได้ครบด้วยแป้นพิมพ์: เพิ่ม ตั้ง Auto Scaling เชื่อม และลบ' : 'ลาก service มาวาง ลากจุดขอบ node เพื่อเชื่อม กด Delete เพื่อลบ'}
              </p>
              <button type="button" className="sb-btn sb-btn-small" onClick={sandbox.clear} disabled={graph.nodes.length === 0}>
                ล้างทั้งหมด
              </button>
            </div>

            {view === 'canvas' ? (
              <div style={{ display: 'grid', gap: '1rem' }} className="lg:grid-cols-[16rem_minmax(0,1fr)]">
                <Palette onAdd={(type) => sandbox.addNode(type)} />
                <Suspense fallback={<p className="sb-panel sb-dim">กำลังโหลดผัง…</p>}>
                  <GraphCanvas
                    graph={graph}
                    mode="build"
                    onAdd={sandbox.addNode}
                    onRemove={sandbox.removeNode}
                    onMove={sandbox.moveNode}
                    onAsg={sandbox.setAsg}
                    onConnect={sandbox.connect}
                    onDisconnect={sandbox.disconnect}
                  />
                </Suspense>
              </div>
            ) : (
              <ListEditor
                graph={graph}
                onAdd={(type) => sandbox.addNode(type)}
                onRemove={sandbox.removeNode}
                onAsg={sandbox.setAsg}
                onConnect={sandbox.connect}
                onDisconnect={sandbox.disconnect}
              />
            )}
            <Disclaimer />
            <div>
              <button type="button" className="sb-btn sb-btn-primary" onClick={() => send('CHECK')}>
                ตรวจ architecture →
              </button>
            </div>
          </>
        )}

        {phase === 'VALIDATE' && (
          <>
            <ValidatePanel warnings={warnings} onFix={() => send('FIX')} onRun={() => send('RUN')} />
            <Disclaimer />
          </>
        )}

        {phase === 'SIMULATE' && result !== null && (
          <SimulateView graph={graph} result={result} scenario={scenario} reduced={reduced} onDone={() => send('FINISH')} />
        )}

        {phase === 'POSTMORTEM' && result !== null && (
          <Postmortem graph={graph} result={result} scenario={scenario} onRetry={() => send('RETRY')} onScore={() => send('SCORE')} />
        )}

        {phase === 'SCORE' && result !== null && (
          <ScoreCard
            graph={graph}
            result={result}
            scenario={scenario}
            goals={goals}
            next={next}
            onRetry={() => send('RETRY')}
            onRestart={() => send('RESTART')}
            onNext={() => next !== null && chooseScenario(next.id)}
          />
        )}
      </div>
    </div>
  )
}
