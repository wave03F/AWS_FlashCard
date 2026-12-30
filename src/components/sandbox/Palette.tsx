import { SERVICE_BLURB, SERVICE_TYPES, SPEC, TIER_LABEL } from '../../lib/sandbox/spec'
import type { ServiceType, Tier } from '../../lib/sandbox/spec'
import { ServiceIcon } from './SandboxIcons'

/** Data type used while dragging a service from the palette onto the canvas. */
export const DRAG_MIME = 'application/x-sandbox-service'

const TIER_ORDER: Tier[] = ['edge', 'guard', 'api', 'lb', 'compute', 'integration', 'cache', 'data', 'storage', 'vault']

/** Services you can drag onto the canvas, or add with a click or the keyboard. */
export function Palette({ onAdd }: { onAdd: (type: ServiceType) => void }) {
  return (
    <aside className="sb-panel" aria-label="รายการ service" style={{ padding: '0.9rem' }}>
      <h2 style={{ fontSize: '1rem' }}>Service</h2>
      <p className="sb-dim" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
        ลากไปวางบนผัง หรือกดเพื่อเพิ่ม
      </p>
      {TIER_ORDER.map((tier) => (
        <section key={tier} style={{ marginTop: '0.8rem' }}>
          <h3 className="sb-dim" style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {TIER_LABEL[tier]}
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
                    {/* The visible text is the accessible name; "เพิ่ม" is read first but not shown. */}
                    <span style={{ display: 'block', fontWeight: 800, fontSize: '0.85rem' }}>
                      <span className="sr-only">เพิ่ม </span>
                      {SPEC[type].label}
                    </span>
                    <span className="sb-dim" style={{ display: 'block', fontSize: '0.72rem', lineHeight: 1.3 }}>
                      {SERVICE_BLURB[type]}
                    </span>
                    <span className="sb-num sb-dim" style={{ fontSize: '0.72rem' }}>
                      ${SPEC[type].cost}/เดือน
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </aside>
  )
}
