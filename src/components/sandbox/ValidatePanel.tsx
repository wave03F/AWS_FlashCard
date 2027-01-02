import { useLang } from '../../i18n/LanguageContext'
import type { Warning } from '../../lib/sandbox/validate'
import { CheckIcon, WarningIcon } from './SandboxIcons'

interface ValidatePanelProps {
  warnings: readonly Warning[]
  onFix: () => void
  onRun: () => void
}

/**
 * Anti-pattern check. It never blocks: "run anyway" is always available, because watching a
 * weak design fail is the main lesson of the sandbox.
 */
export function ValidatePanel({ warnings, onFix, onRun }: ValidatePanelProps) {
  const { tr } = useLang()
  return (
    <section className="sb-panel" aria-labelledby="sb-validate-h" style={{ display: 'grid', gap: '1rem' }}>
      <div>
        <h2 id="sb-validate-h" style={{ fontSize: '1.25rem' }}>
          {tr('Check the architecture before running', 'ตรวจ architecture ก่อนรัน')}
        </h2>
        <p className="sb-dim" style={{ marginTop: '0.25rem' }}>
          {tr(
            'These are only warnings and never stop you from running. Fix first, or run to see where it breaks: both are fine.',
            'เป็นแค่คำเตือน ไม่ได้ห้ามรัน จะแก้ก่อนหรือรันให้เห็นว่าพังตรงไหนก็ได้ทั้งสองทาง',
          )}
        </p>
      </div>

      {warnings.length === 0 ? (
        <p
          role="status"
          className="sb-panel-2 sb-budget-ok"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, background: '#f0fdf4', borderColor: '#86efac' }}
        >
          <CheckIcon />{' '}
          {tr('No known anti-pattern found (you still need to see whether it takes the peak)', 'ไม่พบ anti-pattern ที่รู้จัก (แต่ยังต้องดูว่ารับ peak ไหวไหม)')}
        </p>
      ) : (
        <div>
          <p role="status" style={{ fontWeight: 800 }}>
            {tr('Found', 'พบ')} <span className="sb-num">{warnings.length}</span> {tr(warnings.length === 1 ? 'thing to watch' : 'things to watch', 'ข้อที่ควรระวัง')}
          </p>
          <ul style={{ display: 'grid', gap: '0.5rem', marginTop: '0.6rem', listStyle: 'none', padding: 0 }}>
            {warnings.map((warning) => (
              <li
                key={warning.id}
                className="sb-panel-2"
                style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start', borderColor: '#fcd34d', background: '#fffbeb' }}
              >
                <span style={{ color: 'var(--warm)', marginTop: '0.15rem' }}>
                  <WarningIcon className="h-5 w-5" />
                </span>
                <span>
                  <strong style={{ display: 'block' }}>{warning.title}</strong>
                  <span className="sb-dim">{warning.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button type="button" className="sb-btn" onClick={onFix}>
          {tr('Fix first', 'แก้ก่อน')}
        </button>
        <button type="button" className="sb-btn sb-btn-primary" onClick={onRun}>
          {tr('Run now', 'รันเลย')}
        </button>
      </div>
    </section>
  )
}
