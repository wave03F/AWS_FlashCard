import { allMet } from '../../lib/sandbox/goals'
import type { Goal } from '../../lib/sandbox/goals'
import { nodeName } from '../../lib/sandbox/graph'
import { scoreOf } from '../../lib/sandbox/score'
import type { SimResult } from '../../lib/sandbox/simulate'
import type { Graph, Scenario } from '../../lib/sandbox/types'
import { Disclaimer } from './Disclaimer'
import { CheckIcon, CrossIcon } from './SandboxIcons'

interface ScoreCardProps {
  graph: Graph
  result: SimResult
  scenario: Scenario
  goals: readonly Goal[]
  /** The next scenario in the learning path, or null after the last. */
  next: Scenario | null
  onRetry: () => void
  onRestart: () => void
  onNext: () => void
}

/**
 * Three scores that pull against each other. They are deliberately not added up: there is
 * no single best design, only trade-offs the learner can see.
 */
export function ScoreCard({ graph, result, scenario, goals, next, onRetry, onRestart, onNext }: ScoreCardProps) {
  const score = scoreOf(graph, result, scenario)
  const passed = allMet(goals)
  const axes = [
    {
      id: 'resilience',
      label: 'Resilience',
      value: score.resilience,
      color: 'var(--ok)',
      how: `uptime ${result.uptime}% ลบ 10 คะแนนต่อ single point of failure 1 จุด (ตอนนี้มี ${score.spof.length} จุด${
        score.spof.length > 0 ? `: ${score.spof.map((id) => nodeName(graph, id)).join(', ')}` : ''
      })`,
    },
    {
      id: 'cost',
      label: 'Cost',
      value: score.cost,
      color: 'var(--aws)',
      how: `100 × งบ ÷ ค่าใช้จ่ายจริง = 100 × $${scenario.budget} ÷ $${result.monthlyCost.toFixed(2)} (ไม่เกิน 100)`,
    },
    {
      id: 'simplicity',
      label: 'Simplicity',
      value: score.simplicity,
      color: '#0ea5e9',
      how: `100 − (${graph.nodes.length} node × 6) − (${graph.edges.length} เส้นเชื่อม × 3)`,
    },
  ]

  return (
    <section aria-labelledby="sb-score-h" style={{ display: 'grid', gap: '1rem' }}>
      {/* Did this run meet the scenario's goals? The three scores below stay separate from this. */}
      <div className="sb-panel" style={{ borderColor: passed ? '#86efac' : '#fcd34d', background: passed ? '#f0fdf4' : '#fffbeb' }}>
        <h2 style={{ fontSize: '1.2rem' }} className={passed ? 'sb-budget-ok' : undefined}>
          {passed ? `ผ่านด่าน ${scenario.level}: ${scenario.title}` : `ยังไม่ผ่านด่าน ${scenario.level}`}
        </h2>
        <ul style={{ display: 'grid', gap: '0.35rem', marginTop: '0.6rem', listStyle: 'none', padding: 0 }}>
          {goals.map((goal) => (
            <li key={goal.id} className="sb-goal">
              <span style={{ color: goal.met ? 'var(--ok-text)' : 'var(--bad-text)', marginTop: '0.15rem' }}>
                {goal.met ? <CheckIcon /> : <CrossIcon />}
              </span>
              <span>
                <span className="sr-only">{goal.met ? 'ผ่าน: ' : 'ยังไม่ผ่าน: '}</span>
                {goal.label}
              </span>
            </li>
          ))}
        </ul>
        {passed && (
          <p style={{ marginTop: '0.6rem', fontSize: '0.9rem' }}>
            <strong>สิ่งที่ได้เรียน:</strong> {scenario.lesson}
          </p>
        )}
      </div>

      <div className="sb-panel">
        <h2 id="sb-score-h" style={{ fontSize: '1.3rem' }}>
          คะแนน 3 แกน
        </h2>
        <p style={{ marginTop: '0.3rem', fontWeight: 700 }}>ไม่มี architecture ที่ชนะทุกแกน</p>
        <p className="sb-dim" style={{ marginTop: '0.2rem', fontSize: '0.9rem' }}>
          ระบบที่ทนทานกว่ามักแพงและซับซ้อนกว่า ระบบที่ถูกและเรียบง่ายมักเปราะ จึงไม่มีคะแนนรวม ให้เลือกสมดุลที่เหมาะกับโจทย์ของคุณ
        </p>
        <ul style={{ display: 'grid', gap: '1.1rem', marginTop: '1rem', listStyle: 'none', padding: 0 }}>
          {axes.map((axis) => (
            <li key={axis.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem' }}>
                <span style={{ fontWeight: 800 }}>{axis.label}</span>
                <span className="sb-num" style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                  {axis.value}
                  <span className="sb-dim" style={{ fontSize: '0.8rem' }}>
                    /100
                  </span>
                </span>
              </div>
              <div
                className="sb-meter"
                style={{ marginTop: '0.3rem', height: '0.75rem' }}
                role="progressbar"
                aria-label={axis.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={axis.value}
              >
                <span style={{ width: `${axis.value}%`, background: axis.color }} />
              </div>
              <p className="sb-dim sb-num" style={{ marginTop: '0.3rem', fontSize: '0.8rem' }}>
                {axis.how}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <Disclaimer />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        {passed && next !== null && (
          <button type="button" className="sb-btn sb-btn-primary" onClick={onNext}>
            ไปด่าน {next.level}: {next.title} →
          </button>
        )}
        <button type="button" className={passed && next !== null ? 'sb-btn' : 'sb-btn sb-btn-primary'} onClick={onRetry}>
          ลองแก้แล้วรันใหม่
        </button>
        <button type="button" className="sb-btn" onClick={onRestart}>
          เลือกด่านอื่น
        </button>
      </div>
    </section>
  )
}
