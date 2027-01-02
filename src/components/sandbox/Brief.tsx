import { useLang } from '../../i18n/LanguageContext'
import { peakOf } from '../../lib/sandbox/scenarios'
import type { Progress } from '../../lib/sandbox/goals'
import type { Scenario } from '../../lib/sandbox/types'
import { guideOf } from '../../lib/sandbox/serviceText'
import { SPEC } from '../../lib/sandbox/spec'
import { CheckIcon, ServiceIcon } from './SandboxIcons'

const TRACKS: { id: Scenario['track']; en: string; th: string; noteEn: string; noteTh: string }[] = [
  { id: 'basics', en: 'Basics', th: 'พื้นฐาน', noteEn: 'One idea at a time', noteTh: 'เรียนทีละแนวคิด' },
  { id: 'tour', en: 'Service tour', th: 'ทัวร์ service', noteEn: 'Meet the core services', noteTh: 'รู้จัก service หลัก' },
  { id: 'reference', en: 'Reference architectures', th: 'สถาปัตยกรรมอ้างอิง', noteEn: 'Patterns used in practice', noteTh: 'รูปแบบที่ใช้จริง' },
  { id: 'security', en: 'Security', th: 'ความปลอดภัย', noteEn: 'Handling attacks', noteTh: 'รับมือการโจมตี' },
]

const fmt = (n: number) => n.toLocaleString('en-US')

interface BriefProps {
  scenarios: readonly Scenario[]
  scenario: Scenario
  progress: Progress
  onPick: (id: string) => void
  onStart: () => void
  onHelp: () => void
}

/** Step 1: pick a scenario from the learning path and read its brief. */
export function Brief({ scenarios, scenario, progress, onPick, onStart, onHelp }: BriefProps) {
  const { lang, tr } = useLang()
  const passed = scenarios.filter((s) => progress[s.id] !== undefined).length
  const currentTrack = TRACKS.find((t) => t.id === scenario.track)
  const trackLabel = (t: (typeof TRACKS)[number]) => tr(t.en, t.th)
  // The first level in path order that is not passed yet.
  const nextOpen = scenarios.find((s) => progress[s.id] === undefined)
  const required = scenario.requires ?? []
  const goals = [
    tr('Handle traffic up to the peak with no node down', 'รับ traffic ได้ถึง peak โดยไม่มี node ล่ม'),
    tr(`Cost within the $${scenario.budget}/month budget`, `ค่าใช้จ่ายไม่เกินงบ $${scenario.budget}/เดือน`),
    ...(scenario.requireNoSpof === true ? [tr('No single point of failure', 'ไม่มี single point of failure')] : []),
    ...(required.length > 0
      ? [
          tr(
            `Use ${required.map((t) => SPEC[t].label).join(', ')} and let traffic reach every one`,
            `ใช้ ${required.map((t) => SPEC[t].label).join(', ')} และให้ traffic ไหลถึงทุกตัว`,
          ),
        ]
      : []),
  ]

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <section className="sb-panel sb-path" aria-labelledby="sb-path-h">
        <div className="sb-path-head">
          <div style={{ minWidth: 0 }}>
            <h2 id="sb-path-h" style={{ fontSize: '1.1rem' }}>
              {tr('Learning path', 'เส้นทางการเรียน')}
            </h2>
            <p className="sb-dim sb-num" style={{ fontSize: '0.82rem', marginTop: '0.1rem' }}>
              {tr(`${passed}/${scenarios.length} levels passed · play them in any order`, `ผ่านแล้ว ${passed}/${scenarios.length} ด่าน · เล่นด่านไหนก่อนก็ได้`)}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="sb-btn" onClick={onHelp}>
              {tr('How to play', 'วิธีเล่น')}
            </button>
            {nextOpen !== undefined && (
              <button type="button" className="sb-btn sb-btn-primary" onClick={() => onPick(nextOpen.id)}>
                {passed === 0 ? tr('Start with the first level', 'เริ่มจากด่านแรก') : tr('Continue', 'เล่นต่อ')}: {tr('level', 'ด่าน')} {nextOpen.level}
              </button>
            )}
          </div>
        </div>
        <div className="sb-tracks" role="group" aria-label={tr('Level groups', 'หมวดของด่าน')}>
          {TRACKS.map((track) => {
            const inTrack = scenarios.filter((s) => s.track === track.id)
            const done = inTrack.filter((s) => progress[s.id] !== undefined).length
            const first = inTrack.find((s) => progress[s.id] === undefined) ?? inTrack[0]
            return (
              <button
                key={track.id}
                type="button"
                className="sb-track"
                aria-pressed={track.id === scenario.track}
                onClick={() => first !== undefined && onPick(first.id)}
              >
                <span className="sb-track-label">{trackLabel(track)}</span>
                <span className="sb-track-note">{tr(track.noteEn, track.noteTh)}</span>
                <span className="sb-track-count sb-num">
                  {done}/{inTrack.length}
                  <span className="sr-only"> {tr('levels passed', 'ด่านที่ผ่านแล้ว')}</span>
                </span>
                <span className="sb-track-bar" aria-hidden="true">
                  <span style={{ width: `${inTrack.length === 0 ? 0 : (done / inTrack.length) * 100}%` }} />
                </span>
              </button>
            )
          })}
        </div>
      </section>

    <div className="sb-brief">
      <nav
        className="sb-panel"
        aria-label={tr(`Levels in ${currentTrack === undefined ? '' : trackLabel(currentTrack)}`, `ด่านในหมวด ${currentTrack === undefined ? '' : trackLabel(currentTrack)}`)}
        style={{ padding: '1rem', alignSelf: 'start' }}
      >
        <h3 className="sb-dim" style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          {currentTrack === undefined ? '' : trackLabel(currentTrack)}
        </h3>
        <ol style={{ display: 'grid', gap: '0.45rem', marginTop: '0.55rem', listStyle: 'none', padding: 0 }}>
          {scenarios.filter((s) => s.track === scenario.track).map((s) => {
            const done = progress[s.id] !== undefined
            return (
              <li key={s.id}>
                <button type="button" className="sb-scn" aria-pressed={s.id === scenario.id} onClick={() => onPick(s.id)}>
                  <span className="sb-scn-level sb-num" data-done={done ? 'true' : undefined} aria-hidden="true">
                    {done ? <CheckIcon className="h-4 w-4" /> : s.level}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: 'block', fontWeight: 800, lineHeight: 1.3 }}>
                      <span className="sr-only">
                        {tr('Level', 'ด่าน')} {s.level}:{' '}
                      </span>
                      {s.title}
                    </span>
                    <span className="sb-dim" style={{ display: 'block', fontSize: '0.75rem', lineHeight: 1.35 }}>
                      {s.concepts.slice(0, 3).join(' · ')}
                      {done && <span className="sr-only"> · {tr('passed', 'ผ่านแล้ว')}</span>}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <section className="sb-panel" aria-labelledby="sb-brief-h" style={{ display: 'grid', gap: '1.1rem', alignContent: 'start' }}>
        <div>
          <p className="sb-dim sb-num" style={{ fontSize: '0.8rem', fontWeight: 800 }}>
            {tr('Level', 'ด่าน')} {scenario.level}/{scenarios.length}
            {progress[scenario.id] !== undefined && <span className="sb-budget-ok"> · {tr('passed', 'ผ่านแล้ว')}</span>}
          </p>
          <h2 id="sb-brief-h" style={{ fontSize: '1.5rem' }}>
            {scenario.title}
          </h2>
          <p style={{ marginTop: '0.5rem', maxWidth: '46rem' }}>{scenario.story}</p>
        </div>

        <dl style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(10.5rem, 1fr))' }}>
          {[
            { label: tr('Normal traffic', 'traffic ปกติ'), value: `${fmt(scenario.normalRps)} req/s` },
            { label: tr('Peak traffic', 'traffic peak'), value: `${fmt(peakOf(scenario))} req/s` },
            ...(scenario.attack === undefined
              ? []
              : [
                  {
                    label: tr('Attack traffic', 'traffic โจมตี'),
                    value: `${Math.round(scenario.attack.share * 100)}% (${
                      scenario.attack.kind === 'volumetric' ? tr('flood / DDoS', 'ท่วม / DDoS') : tr('junk requests / bots', 'request ขยะ / บอท')
                    })`,
                  },
                ]),
            { label: tr('Budget per month', 'งบต่อเดือน'), value: `$${scenario.budget}` },
            { label: tr('Acceptable downtime', 'downtime ที่ยอมรับได้'), value: scenario.acceptableDowntime },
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
          <h3 style={{ fontSize: '0.95rem' }}>{tr('What you will learn', 'สิ่งที่จะได้เรียน')}</h3>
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
          <h3 style={{ fontSize: '0.95rem' }}>{tr('Goals of the level', 'เป้าหมายของด่าน')}</h3>
          <ul style={{ marginTop: '0.35rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.2rem', fontSize: '0.9rem' }}>
            {goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </div>

        <div>
          <button type="button" className="sb-btn sb-btn-primary" onClick={onStart}>
            {tr('Start designing', 'เริ่มออกแบบ')}
          </button>
        </div>

        {required.length > 0 && (
          <details className="sb-learn" open={required.length <= 5}>
            <summary style={{ fontWeight: 800, cursor: 'pointer' }}>
              {tr('Meet the services in this level', 'รู้จัก service ในด่านนี้')} ({required.length})
            </summary>
            <ul style={{ display: 'grid', gap: '0.6rem', marginTop: '0.6rem', listStyle: 'none', padding: 0 }}>
              {required.map((type) => (
                <li key={type} className="sb-panel-2" style={{ display: 'grid', gap: '0.15rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 800 }}>
                    <ServiceIcon type={type} className="h-5 w-5" />
                    {SPEC[type].label}
                  </span>
                  <span style={{ fontSize: '0.88rem' }}>{guideOf(type, lang).summary}</span>
                  <span style={{ fontSize: '0.85rem' }}>
                    <strong>{tr('Use it when:', 'ใช้เมื่อ:')}</strong> {guideOf(type, lang).use}
                  </span>
                  <span className="sb-dim" style={{ fontSize: '0.85rem' }}>
                    <strong>{tr('Trade-off:', 'ข้อแลกเปลี่ยน:')}</strong> {guideOf(type, lang).trade}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}

        <details className="sb-hint">
          <summary>{tr('Show a hint', 'ขอคำใบ้')}</summary>
          <p style={{ marginTop: '0.4rem' }}>{scenario.hint}</p>
        </details>

      </section>
    </div>
    </div>
  )
}
