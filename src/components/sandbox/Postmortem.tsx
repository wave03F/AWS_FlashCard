import { useLang } from '../../i18n/LanguageContext'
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

/** The failure explained in plain words: what broke, who was lost, what it cost, and what to change. */
export function Postmortem({ graph, result, scenario, onRetry, onScore }: PostmortemProps) {
  const { lang, tr } = useLang()
  const story = explainBottleneck(graph, result, lang)
  const survived = result.bottleneckId === null && result.uptime === 100
  const attacked = scenario.attack !== undefined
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
          {tr('Post-mortem', 'ชันสูตร')}: {survived ? tr('the system survived the whole run', 'ระบบรอดตลอดการจำลอง') : tr('the system went down', 'ระบบล่ม')}
        </h2>
        <p className="sb-dim" style={{ marginTop: '0.3rem' }}>
          {survived
            ? tr(
                `It handled traffic up to the peak of ${num(result.peakRps)} req/s with no node going down`,
                `รับ traffic ได้จนถึง peak ${num(result.peakRps)} req/s โดยไม่มี node ใดล่ม`,
              )
            : story === null
              ? tr(
                  'No node can answer requests, so every user is lost (try adding services and connecting a path to a database)',
                  'ไม่มี node ที่ตอบ request ได้ ผู้ใช้ทุกคนหลุด (ลองเพิ่ม service และเชื่อมเส้นทางไปถึง database)',
                )
              : story.reason}
        </p>
      </div>

      <dl style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))' }}>
        {stat(
          'Uptime',
          `${result.uptime}%`,
          attacked
            ? tr('Share of real users\u2019 requests not stuck in front of a down node', 'สัดส่วน request ของผู้ใช้จริงที่ไม่ติดหน้า node ที่ล่ม')
            : tr('Share of requests not stuck in front of a down node', 'สัดส่วน request ที่ไม่ติดหน้า node ที่ล่ม'),
        )}
        {stat(
          tr('Users lost', 'ผู้ใช้ที่หลุด'),
          `${num(result.usersLost)} ${tr('users', 'คน')}`,
          tr(
            `At the ${num(result.peakRps)} req/s peak for 1 minute × ${Math.round(scenario.conversion * 100)}% who would really buy`,
            `ที่ peak ${num(result.peakRps)} req/s นาน 1 นาที × ซื้อจริง ${Math.round(scenario.conversion * 100)}%`,
          ),
        )}
        {stat(
          tr('Revenue lost', 'ยอดขายที่เสีย'),
          baht(result.revenueLost),
          tr(`${baht(scenario.revenuePerOrder)} per order (an assumed average)`, `ออเดอร์ละ ${baht(scenario.revenuePerOrder)} (ค่าเฉลี่ยสมมติ)`),
        )}
        {stat(tr('Cost/month', 'ค่าใช้จ่าย/เดือน'), `$${result.monthlyCost.toFixed(2)}`, `${tr('Budget', 'งบ')} $${scenario.budget}`)}
      </dl>

      {!survived && (
        <div className="sb-panel" style={{ borderColor: 'var(--aws)' }}>
          <h3 style={{ fontSize: '1rem' }}>{tr('Suggestion (computed by the engine, not a canned message)', 'คำแนะนำ (คำนวณจาก engine ไม่ใช่ข้อความสำเร็จรูป)')}</h3>
          {result.suggestion === null ? (
            <p className="sb-dim" style={{ marginTop: '0.4rem' }}>
              {tr(
                'The changes the engine knows were tried and none improved uptime. Try laying the structure out again, for example add more paths or change the kind of service',
                'ลองการเปลี่ยนแปลงที่ระบบรู้จักแล้ว ยังไม่พบแบบที่ทำให้ uptime ดีขึ้น ลองวางโครงสร้างใหม่ เช่น เพิ่มจำนวนเส้นทางหรือเปลี่ยนชนิด service',
              )}
            </p>
          ) : (
            <p style={{ marginTop: '0.4rem', fontWeight: 700 }}>{lang === 'th' ? result.suggestion.text : result.suggestion.textEn}</p>
          )}
        </div>
      )}

      <Disclaimer />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button type="button" className="sb-btn sb-btn-primary" onClick={onRetry}>
          {tr('Fix it and run again', 'ลองแก้แล้วรันใหม่')}
        </button>
        <button type="button" className="sb-btn" onClick={onScore}>
          {tr('See the score →', 'ดูคะแนน →')}
        </button>
      </div>
    </section>
  )
}
