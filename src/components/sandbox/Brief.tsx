import { peakOf } from '../../lib/sandbox/scenarios'
import type { Progress } from '../../lib/sandbox/goals'
import type { Scenario } from '../../lib/sandbox/types'
import { SERVICE_GUIDE } from '../../lib/sandbox/serviceGuide'
import { SPEC } from '../../lib/sandbox/spec'
import { CheckIcon, ServiceIcon } from './SandboxIcons'

const TRACKS: { id: Scenario['track']; label: string }[] = [
  { id: 'basics', label: 'พื้นฐาน' },
  { id: 'tour', label: 'ทัวร์ service' },
  { id: 'reference', label: 'สถาปัตยกรรมอ้างอิง' },
  { id: 'security', label: 'ความปลอดภัย' },
]

const fmt = (n: number) => n.toLocaleString('en-US')

interface BriefProps {
  scenarios: readonly Scenario[]
  scenario: Scenario
  progress: Progress
  onPick: (id: string) => void
  onStart: () => void
}

/** Step 1: pick a scenario from the learning path and read its brief. */
export function Brief({ scenarios, scenario, progress, onPick, onStart }: BriefProps) {
  const passed = scenarios.filter((s) => progress[s.id] !== undefined).length
  const required = scenario.requires ?? []
  const goals = [
    'รับ traffic ได้ถึง peak โดยไม่มี node ล่ม',
    `ค่าใช้จ่ายไม่เกินงบ $${scenario.budget}/เดือน`,
    ...(scenario.requireNoSpof === true ? ['ไม่มี single point of failure'] : []),
    ...(required.length > 0 ? [`ใช้ ${required.map((t) => SPEC[t].label).join(', ')} และให้ traffic ไหลถึงทุกตัว`] : []),
  ]

  return (
    <div className="sb-brief">
      <nav className="sb-panel" aria-labelledby="sb-path-h" style={{ padding: '1rem' }}>
        <h2 id="sb-path-h" style={{ fontSize: '1rem' }}>
          เส้นทางการเรียน
        </h2>
        <p className="sb-dim sb-num" style={{ fontSize: '0.8rem', marginTop: '0.15rem' }}>
          ผ่านแล้ว {passed}/{scenarios.length} ด่าน · เล่นด่านไหนก่อนก็ได้
        </p>
        {TRACKS.map((track) => (
        <div key={track.id}>
        <h3 className="sb-dim" style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '0.9rem' }}>
          {track.label}
        </h3>
        <ol style={{ display: 'grid', gap: '0.45rem', marginTop: '0.45rem', listStyle: 'none', padding: 0 }}>
          {scenarios.filter((s) => s.track === track.id).map((s) => {
            const done = progress[s.id] !== undefined
            return (
              <li key={s.id}>
                <button type="button" className="sb-scn" aria-pressed={s.id === scenario.id} onClick={() => onPick(s.id)}>
                  <span className="sb-scn-level sb-num" data-done={done ? 'true' : undefined} aria-hidden="true">
                    {done ? <CheckIcon className="h-4 w-4" /> : s.level}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: 'block', fontWeight: 800, lineHeight: 1.3 }}>
                      <span className="sr-only">ด่าน {s.level}: </span>
                      {s.title}
                    </span>
                    <span className="sb-dim" style={{ display: 'block', fontSize: '0.75rem', lineHeight: 1.35 }}>
                      {s.concepts.slice(0, 3).join(' · ')}
                      {done && <span className="sr-only"> · ผ่านแล้ว</span>}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        </div>
        ))}
      </nav>

      <section className="sb-panel" aria-labelledby="sb-brief-h" style={{ display: 'grid', gap: '1.1rem', alignContent: 'start' }}>
        <div>
          <p className="sb-dim sb-num" style={{ fontSize: '0.8rem', fontWeight: 800 }}>
            ด่าน {scenario.level}/{scenarios.length}
            {progress[scenario.id] !== undefined && <span className="sb-budget-ok"> · ผ่านแล้ว</span>}
          </p>
          <h2 id="sb-brief-h" style={{ fontSize: '1.5rem' }}>
            {scenario.title}
          </h2>
          <p style={{ marginTop: '0.5rem', maxWidth: '46rem' }}>{scenario.story}</p>
        </div>

        <dl style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(10.5rem, 1fr))' }}>
          {[
            { label: 'traffic ปกติ', value: `${fmt(scenario.normalRps)} req/s` },
            { label: 'traffic peak', value: `${fmt(peakOf(scenario))} req/s` },
            ...(scenario.attack === undefined
              ? []
              : [
                  {
                    label: 'traffic โจมตี',
                    value: `${Math.round(scenario.attack.share * 100)}% (${scenario.attack.kind === 'volumetric' ? 'ท่วม / DDoS' : 'request ขยะ / บอท'})`,
                  },
                ]),
            { label: 'งบต่อเดือน', value: `$${scenario.budget}` },
            { label: 'downtime ที่ยอมรับได้', value: scenario.acceptableDowntime },
          ].map((item) => (
            <div key={item.label} className="sb-panel-2">
              <dt className="sb-dim" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                {item.label}
              </dt>
              <dd className="sb-num" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="sb-learn">
          <h3 style={{ fontSize: '0.95rem' }}>สิ่งที่จะได้เรียน</h3>
          <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.45rem', listStyle: 'none', padding: 0 }}>
            {scenario.concepts.map((concept) => (
              <li key={concept} className="sb-tag">
                {concept}
              </li>
            ))}
          </ul>
          <p style={{ marginTop: '0.55rem', fontSize: '0.9rem' }}>{scenario.lesson}</p>
        </div>

        <div>
          <h3 style={{ fontSize: '0.95rem' }}>เป้าหมายของด่าน</h3>
          <ul style={{ marginTop: '0.35rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.2rem', fontSize: '0.9rem' }}>
            {goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </div>

        {required.length > 0 && (
          <details className="sb-learn" open={required.length <= 5}>
            <summary style={{ fontWeight: 800, cursor: 'pointer' }}>รู้จัก service ในด่านนี้ ({required.length})</summary>
            <ul style={{ display: 'grid', gap: '0.6rem', marginTop: '0.6rem', listStyle: 'none', padding: 0 }}>
              {required.map((type) => (
                <li key={type} className="sb-panel-2" style={{ display: 'grid', gap: '0.15rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800 }}>
                    <ServiceIcon type={type} className="h-5 w-5" />
                    {SPEC[type].label}
                  </span>
                  <span style={{ fontSize: '0.88rem' }}>{SERVICE_GUIDE[type].summary}</span>
                  <span style={{ fontSize: '0.85rem' }}>
                    <strong>ใช้เมื่อ:</strong> {SERVICE_GUIDE[type].use}
                  </span>
                  <span className="sb-dim" style={{ fontSize: '0.85rem' }}>
                    <strong>ข้อแลกเปลี่ยน:</strong> {SERVICE_GUIDE[type].trade}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}

        <details className="sb-hint">
          <summary>ขอคำใบ้</summary>
          <p style={{ marginTop: '0.4rem' }}>{scenario.hint}</p>
        </details>

        <div>
          <button type="button" className="sb-btn sb-btn-primary" onClick={onStart}>
            เริ่มออกแบบ
          </button>
        </div>
      </section>
    </div>
  )
}
