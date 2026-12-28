import { baht, explainBottleneck, num } from '../../lib/sandbox/postmortem'
import type { SimResult } from '../../lib/sandbox/simulate'
import type { Graph, Scenario } from '../../lib/sandbox/types'
import { Disclaimer } from './Disclaimer'
import { CheckIcon, CrossIcon } from './SandboxIcons'

interface PostmortemProps {
  graph: Graph
  result: SimResult
  scenario: Scenario
  onRetry: () => void
  onScore: () => void
}

/** The failure explained in plain Thai: what broke, who was lost, what it cost, and what to change. */
export function Postmortem({ graph, result, scenario, onRetry, onScore }: PostmortemProps) {
  const story = explainBottleneck(graph, result)
  const survived = result.bottleneckId === null && result.uptime === 100
  const stat = (label: string, value: string, hint?: string) => (
    <div className="sb-panel-2">
      <dt className="sb-dim" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
        {label}
      </dt>
      <dd className="sb-num" style={{ fontSize: '1.6rem', fontWeight: 800 }}>
        {value}
      </dd>
      {hint !== undefined && (
        <dd className="sb-dim" style={{ fontSize: '0.75rem' }}>
          {hint}
        </dd>
      )}
    </div>
  )

  return (
    <section aria-labelledby="sb-pm-h" style={{ display: 'grid', gap: '1rem' }}>
      <div className="sb-panel">
        <h2 id="sb-pm-h" style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: survived ? 'var(--ok-text)' : 'var(--bad-text)' }}>
            {survived ? <CheckIcon className="h-6 w-6" /> : <CrossIcon className="h-6 w-6" />}
          </span>
          ชันสูตร: {survived ? 'ระบบรอดตลอดการจำลอง' : 'ระบบล่ม'}
        </h2>
        <p className="sb-dim" style={{ marginTop: '0.3rem' }}>
          {survived
            ? `รับ traffic ได้จนถึง peak ${num(result.peakRps)} req/s โดยไม่มี node ใดล่ม`
            : story === null
              ? 'ไม่มี node ที่ตอบ request ได้ ผู้ใช้ทุกคนหลุด (ลองเพิ่ม service และเชื่อมเส้นทางไปถึง database)'
              : story.reason}
        </p>
      </div>

      <dl style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))' }}>
        {stat('Uptime', `${result.uptime}%`, 'สัดส่วน request ที่ไม่ติดหน้า node ที่ล่ม')}
        {stat('ผู้ใช้ที่หลุด', `${num(result.usersLost)} คน`, `ที่ peak ${num(result.peakRps)} req/s นาน 1 นาที × ซื้อจริง ${Math.round(scenario.conversion * 100)}%`)}
        {stat('ยอดขายที่เสีย', baht(result.revenueLost), `ออเดอร์ละ ${baht(scenario.revenuePerOrder)} (ค่าเฉลี่ยสมมติ)`)}
        {stat('ค่าใช้จ่าย/เดือน', `$${result.monthlyCost.toFixed(2)}`, `งบ $${scenario.budget}`)}
      </dl>

      {!survived && (
        <div className="sb-panel" style={{ borderColor: 'var(--aws)' }}>
          <h3 style={{ fontSize: '1rem' }}>คำแนะนำ (คำนวณจาก engine ไม่ใช่ข้อความสำเร็จรูป)</h3>
          {result.suggestion === null ? (
            <p className="sb-dim" style={{ marginTop: '0.4rem' }}>
              ลองการเปลี่ยนแปลงที่ระบบรู้จักแล้ว ยังไม่พบแบบที่ทำให้ uptime ดีขึ้น ลองวางโครงสร้างใหม่ เช่น เพิ่มจำนวนเส้นทางหรือเปลี่ยนชนิด service
            </p>
          ) : (
            <p style={{ marginTop: '0.4rem', fontWeight: 700 }}>{result.suggestion.text}</p>
          )}
        </div>
      )}

      <Disclaimer />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button type="button" className="sb-btn sb-btn-primary" onClick={onRetry}>
          ลองแก้แล้วรันใหม่
        </button>
        <button type="button" className="sb-btn" onClick={onScore}>
          ดูคะแนน →
        </button>
      </div>
    </section>
  )
}
