import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { nodeName } from '../../lib/sandbox/graph'
import { describeStep } from '../../lib/sandbox/simulate'
import type { NodeSnapshot, SimResult } from '../../lib/sandbox/simulate'
import type { Graph, Scenario } from '../../lib/sandbox/types'
import { Disclaimer } from './Disclaimer'
import { STATE_LABEL } from './stateLabels'

const GraphCanvas = lazy(() => import('./GraphCanvas'))

const fmt = (n: number) => n.toLocaleString('en-US')

function cell(snapshot: NodeSnapshot | undefined): string {
  if (snapshot === undefined || !snapshot.reached) return 'ไม่มี traffic'
  return `${STATE_LABEL[snapshot.state]} · CPU ${Math.round(snapshot.util * 100)}% · ${snapshot.state === 'dead' ? 'timeout' : `${snapshot.latency} ms`}`
}

interface SimulateViewProps {
  graph: Graph
  result: SimResult
  scenario: Scenario
  /** The visitor prefers less motion: show the whole run as a table at once, with no animation. */
  reduced: boolean
  onDone: () => void
}

/** Walks the traffic up step by step (1.2 s each), or shows the whole run as a table. */
export function SimulateView({ graph, result, scenario, reduced, onDone }: SimulateViewProps) {
  const last = result.timeline.length - 1
  const [index, setIndex] = useState(reduced ? last : 0)
  const [playing, setPlaying] = useState(!reduced)

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (index < last) setIndex(index + 1)
      else setPlaying(false)
    }, scenario.stepMs)
    return () => window.clearTimeout(timer)
  }, [playing, index, last, scenario.stepMs])

  const finished = !playing
  const step = result.timeline[index]
  const log = useMemo(
    () =>
      result.timeline.slice(0, index + 1).flatMap((s, i) => describeStep(graph, result, i).map((text) => ({ key: `${i}:${text}`, rps: s.rps, text }))),
    [graph, result, index],
  )

  // What a screen reader hears: only the events of the step that just appeared.
  const announcement = useMemo(() => {
    const events = describeStep(graph, result, index)
    const head = events.length > 0 ? events.join(' · ') : `ที่ ${fmt(step?.rps ?? 0)} req/s ยังไม่มี node ที่เปลี่ยนสถานะ`
    if (!finished) return head
    // At the end, say how it turned out rather than repeating "nothing changed".
    const broke = result.bottleneckId === null ? 'ไม่มี node ใดล่ม' : `จุดพังคือ ${nodeName(graph, result.bottleneckId)}`
    return `${events.length > 0 ? `${head}. ` : ''}จบการจำลอง uptime ${result.uptime} เปอร์เซ็นต์ ${broke}`
  }, [graph, result, index, step, finished])

  if (step === undefined) return null
  const skip = () => {
    setIndex(last)
    setPlaying(false)
  }

  return (
    <section aria-labelledby="sb-sim-h" style={{ display: 'grid', gap: '1rem' }}>
      <div className="sb-panel" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem 2rem' }}>
        <div>
          <h2 id="sb-sim-h" style={{ fontSize: '1.1rem' }}>
            จำลอง traffic
          </h2>
          <p className="sb-dim" style={{ fontSize: '0.85rem' }}>
            {reduced ? 'ผลทั้งหมดเป็นตาราง (คุณตั้งค่าให้ลดการเคลื่อนไหว)' : finished ? 'จบการจำลอง' : 'traffic กำลังไต่ขึ้นทีละขั้น'}
          </p>
        </div>
        <p>
          <span className="sb-num" style={{ fontSize: '2rem', fontWeight: 800 }}>
            {fmt(step.rps)}
          </span>{' '}
          <span className="sb-dim">req/s</span>
        </p>
        <p className="sb-dim sb-num" style={{ fontSize: '0.85rem' }}>
          ขั้น {index + 1}/{result.timeline.length}
        </p>
        <div style={{ display: 'flex', gap: '0.6rem', marginLeft: 'auto', flexWrap: 'wrap' }}>
          <button type="button" className="sb-btn" onClick={skip} disabled={finished}>
            ข้าม animation
          </button>
          {finished && (
            <button type="button" className="sb-btn sb-btn-primary" onClick={onDone}>
              ดูชันสูตร →
            </button>
          )}
        </div>
      </div>

      {!reduced && (
        <Suspense fallback={<p className="sb-panel sb-dim">กำลังโหลดผัง…</p>}>
          <GraphCanvas graph={graph} mode="simulate" step={step} playing={playing} />
        </Suspense>
      )}

      {/* The numbers behind the colours, as text. In reduced-motion mode this is the whole run. */}
      {reduced ? (
        <div className="sb-panel sb-table-wrap">
          <table className="sb-table">
            <caption className="sr-only">ผลการจำลองทุกขั้น</caption>
            <thead>
              <tr>
                <th scope="col">req/s</th>
                {graph.nodes.map((n) => (
                  <th scope="col" key={n.id}>
                    {nodeName(graph, n.id)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.timeline.map((s) => (
                <tr key={s.rps}>
                  <th scope="row" className="sb-num">
                    {fmt(s.rps)}
                  </th>
                  {graph.nodes.map((n) => (
                    <td key={n.id} className="sb-num">
                      {cell(s.nodes.find((x) => x.id === n.id))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="sb-panel sb-table-wrap">
          <table className="sb-table">
            <caption className="sr-only">สถานะ node ที่ {fmt(step.rps)} req/s</caption>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">สถานะ</th>
                <th scope="col">CPU</th>
                <th scope="col">Latency</th>
              </tr>
            </thead>
            <tbody>
              {graph.nodes.map((n) => {
                const s = step.nodes.find((x) => x.id === n.id)
                return (
                  <tr key={n.id}>
                    <th scope="row">{nodeName(graph, n.id)}</th>
                    <td>{s === undefined || !s.reached ? 'ไม่มี traffic' : STATE_LABEL[s.state]}</td>
                    <td className="sb-num">{s === undefined || !s.reached ? '–' : `${Math.round(s.util * 100)}%`}</td>
                    <td className="sb-num">{s === undefined || !s.reached ? '–' : s.state === 'dead' ? 'timeout' : `${s.latency} ms`}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="sb-panel">
        <h3 style={{ fontSize: '0.95rem' }}>เหตุการณ์</h3>
        {log.length === 0 ? (
          <p className="sb-dim" style={{ fontSize: '0.85rem', marginTop: '0.3rem' }}>
            ยังไม่มี node ที่เปลี่ยนสถานะ
          </p>
        ) : (
          <ol style={{ marginTop: '0.4rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.25rem' }}>
            {log.map((item) => (
              <li key={item.key} style={{ fontSize: '0.88rem' }}>
                <span className="sb-num sb-dim">{fmt(item.rps)} req/s</span> · {item.text}
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <Disclaimer />
    </section>
  )
}
