import { useLang } from '../../i18n/LanguageContext'
import { blurbOf, tierLabel } from '../../lib/sandbox/serviceText'
import { SERVICE_TYPES, SPEC } from '../../lib/sandbox/spec'
import type { ServiceType, Tier } from '../../lib/sandbox/spec'
import { ServiceIcon } from './SandboxIcons'

/** Data type used while dragging a service from the palette onto the canvas. */
export const DRAG_MIME = 'application/x-sandbox-service'

const TIER_ORDER: Tier[] = ['edge', 'guard', 'api', 'lb', 'compute', 'integration', 'cache', 'data', 'storage', 'vault']

/** Services you can drag onto the canvas, or add with a click or the keyboard. */
export function Palette({ onAdd }: { onAdd: (type: ServiceType) => void }) {
  const { lang, tr } = useLang()
  return (
    <aside className="sb-panel" aria-label={tr('Services', 'รายการ service')} style={{ padding: '0.9rem' }}>
      <h2 style={{ fontSize: '1rem' }}>Service</h2>
      <p className="sb-dim" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
        {tr('Drag onto the canvas, or click to add', 'ลากไปวางบนผัง หรือกดเพื่อเพิ่ม')}
      </p>
      {/* 23 services are taller than the canvas, so the list scrolls inside its own panel. */}
      <div className="sb-palette-scroll" role="region" aria-label={tr('Service list (scrollable)', 'รายการ service (เลื่อนดูได้)')} tabIndex={0}>
        {TIER_ORDER.map((tier) => (
          <section key={tier} style={{ marginTop: '0.8rem' }}>
            <h3 className="sb-dim" style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {tierLabel(tier, lang)}
            </h3>
            <ul style={{ display: 'grid', gap: '0.4rem', marginTop: '0.35rem', listStyle: 'none', padding: 0 }}>
              {SERVICE_TYPES.filter((type) => SPEC[type].tier === tier).map((type) => (
                <li key={type}>
                  <button
                    type="button"
                    className="sb-palette-item"
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData(DRAG_MIME, type)
                      event.dataTransfer.effectAllowed = 'copy'
                    }}
                    onClick={() => onAdd(type)}
                  >
                    <span className="sb-node-icon">
                      <ServiceIcon type={type} />
                    </span>
                    <span style={{ minWidth: 0 }}>
                      {/* The visible text is the accessible name; "Add" is read first but not shown. */}
                      <span style={{ display: 'block', fontWeight: 800, fontSize: '0.85rem' }}>
                        <span className="sr-only">{tr('Add ', 'เพิ่ม ')}</span>
                        {SPEC[type].label}
                      </span>
                      <span className="sb-dim" style={{ display: 'block', fontSize: '0.72rem', lineHeight: 1.3 }}>
                        {blurbOf(type, lang)}
                      </span>
                      <span className="sb-num sb-dim" style={{ fontSize: '0.72rem' }}>
                        ${SPEC[type].cost}/{tr('month', 'เดือน')}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </aside>
  )
}
