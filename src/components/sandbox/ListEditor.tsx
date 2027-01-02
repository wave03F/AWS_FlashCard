import { useId, useState } from 'react'
import { useLang } from '../../i18n/LanguageContext'
import { DEFAULT_ASG, nodeName } from '../../lib/sandbox/graph'
import { SERVICE_TYPES, SPEC, canAutoScale } from '../../lib/sandbox/spec'
import type { ServiceType } from '../../lib/sandbox/spec'
import type { AsgConfig, Graph } from '../../lib/sandbox/types'
import { ServiceIcon } from './SandboxIcons'

interface ListEditorProps {
  graph: Graph
  onAdd: (type: ServiceType) => void
  onRemove: (id: string) => void
  onAsg: (id: string, asg: AsgConfig | null) => void
  /** Returns an error message, or null when the connection was made. */
  onConnect: (from: string, to: string) => string | null
  onDisconnect: (edgeId: string) => void
}

/**
 * The same editor as the canvas, as plain forms and lists: add services, set auto scaling,
 * connect and remove, all with the keyboard. It is the default on narrow screens.
 */
export function ListEditor({ graph, onAdd, onRemove, onAsg, onConnect, onDisconnect }: ListEditorProps) {
  const { tr } = useLang()
  const ids = { add: useId(), from: useId(), to: useId() }
  const [type, setType] = useState<ServiceType>('ec2_small')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [message, setMessage] = useState('')

  // Keep the choices valid after nodes are removed.
  const fromId = graph.nodes.some((n) => n.id === from) ? from : ''
  const toId = graph.nodes.some((n) => n.id === to) ? to : ''

  const confirmConnect = () => {
    if (fromId === '' || toId === '') {
      setMessage(tr('Choose a source and a destination node first', 'เลือก node ต้นทางและปลายทางก่อน'))
      return
    }
    const error = onConnect(fromId, toId)
    setMessage(
      error ??
        tr(`Connected ${nodeName(graph, fromId)} → ${nodeName(graph, toId)}`, `เชื่อม ${nodeName(graph, fromId)} → ${nodeName(graph, toId)} แล้ว`),
    )
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <section className="sb-panel" aria-labelledby={`${ids.add}-h`}>
        <h2 id={`${ids.add}-h`} style={{ fontSize: '1rem' }}>
          {tr('Add a service', 'เพิ่ม service')}
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'end', marginTop: '0.6rem' }}>
          <div>
            <label htmlFor={ids.add} className="sb-dim" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700 }}>
              Service
            </label>
            <select id={ids.add} className="sb-input" value={type} onChange={(event) => setType(event.target.value as ServiceType)}>
              {SERVICE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {SPEC[t].label} · ${SPEC[t].cost}/{tr('month', 'เดือน')}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="sb-btn sb-btn-primary"
            onClick={() => {
              onAdd(type)
              setMessage(tr(`Added ${SPEC[type].label}`, `เพิ่ม ${SPEC[type].label} แล้ว`))
            }}
          >
            {tr('Add', 'เพิ่ม')}
          </button>
        </div>
      </section>

      <section className="sb-panel" aria-label={tr('Node list', 'รายการ node')}>
        <h2 style={{ fontSize: '1rem' }}>
          {tr('Nodes in the architecture', 'Node ใน architecture')} <span className="sb-num sb-dim">({graph.nodes.length})</span>
        </h2>
        {graph.nodes.length === 0 ? (
          <p className="sb-dim" style={{ marginTop: '0.5rem' }}>
            {tr('No nodes yet. Start by adding a service above', 'ยังไม่มี node เริ่มจากเพิ่ม service ด้านบน')}
          </p>
        ) : (
          <ul style={{ display: 'grid', gap: '0.5rem', marginTop: '0.6rem', listStyle: 'none', padding: 0 }}>
            {graph.nodes.map((node) => (
              <li key={node.id} className="sb-panel-2" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem 1rem' }}>
                <span className="sb-node-icon">
                  <ServiceIcon type={node.type} />
                </span>
                <span style={{ flex: '1 1 8rem' }}>
                  <strong>{nodeName(graph, node.id)}</strong>
                  <span className="sb-num sb-dim" style={{ display: 'block', fontSize: '0.78rem' }}>
                    ${SPEC[node.type].cost}/{tr('month', 'เดือน')}
                    {node.asg !== undefined && ` × ${node.asg.min} ${tr('(minimum)', '(ขั้นต่ำ)')}`}
                  </span>
                </span>
                {canAutoScale(node.type) && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.85rem' }}>
                      <input
                        type="checkbox"
                        checked={node.asg !== undefined}
                        onChange={(event) => onAsg(node.id, event.target.checked ? DEFAULT_ASG : null)}
                      />
                      Auto Scaling
                    </label>
                    {node.asg !== undefined && (
                      <>
                        <label className="sb-dim" style={{ fontSize: '0.8rem' }}>
                          min{' '}
                          <input
                            type="number"
                            className="sb-input sb-input-num sb-num"
                            min={1}
                            max={20}
                            value={node.asg.min}
                            onChange={(event) => onAsg(node.id, { min: Number(event.target.value), max: (node.asg as AsgConfig).max })}
                          />
                        </label>
                        <label className="sb-dim" style={{ fontSize: '0.8rem' }}>
                          max{' '}
                          <input
                            type="number"
                            className="sb-input sb-input-num sb-num"
                            min={1}
                            max={20}
                            value={node.asg.max}
                            onChange={(event) => onAsg(node.id, { min: (node.asg as AsgConfig).min, max: Number(event.target.value) })}
                          />
                        </label>
                      </>
                    )}
                  </span>
                )}
                <button
                  type="button"
                  className="sb-btn sb-btn-small"
                  onClick={() => {
                    const name = nodeName(graph, node.id)
                    onRemove(node.id)
                    setMessage(tr(`Removed ${name}`, `ลบ ${name} แล้ว`))
                  }}
                >
                  {tr('Remove', 'ลบ')}
                  <span className="sr-only"> {nodeName(graph, node.id)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="sb-panel" aria-labelledby={`${ids.from}-h`}>
        <h2 id={`${ids.from}-h`} style={{ fontSize: '1rem' }}>
          {tr('Connect nodes', 'เชื่อม node')}
        </h2>
        <p className="sb-dim" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
          {tr('Traffic flows from the source to the destination, for example Route 53 → ALB → EC2 → RDS', 'traffic ไหลจากต้นทางไปปลายทาง เช่น Route 53 → ALB → EC2 → RDS')}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'end', marginTop: '0.6rem' }}>
          <div>
            <label htmlFor={ids.from} className="sb-dim" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700 }}>
              {tr('From', 'จาก')}
            </label>
            <select id={ids.from} className="sb-input" value={fromId} onChange={(event) => setFrom(event.target.value)}>
              <option value="">{tr('Choose a node', 'เลือก node')}</option>
              {graph.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {nodeName(graph, n.id)}
                </option>
              ))}
            </select>
          </div>
          <span aria-hidden="true" style={{ paddingBottom: '0.5rem', fontWeight: 800 }}>
            →
          </span>
          <div>
            <label htmlFor={ids.to} className="sb-dim" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700 }}>
              {tr('To', 'ไป')}
            </label>
            <select id={ids.to} className="sb-input" value={toId} onChange={(event) => setTo(event.target.value)}>
              <option value="">{tr('Choose a node', 'เลือก node')}</option>
              {graph.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {nodeName(graph, n.id)}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="sb-btn sb-btn-primary" onClick={confirmConnect}>
            {tr('Confirm connection', 'ยืนยันการเชื่อม')}
          </button>
        </div>

        <h3 style={{ fontSize: '0.9rem', marginTop: '1rem' }}>
          {tr('Connections', 'เส้นเชื่อม')} <span className="sb-num sb-dim">({graph.edges.length})</span>
        </h3>
        {graph.edges.length === 0 ? (
          <p className="sb-dim" style={{ marginTop: '0.3rem', fontSize: '0.85rem' }}>
            {tr('No connections yet', 'ยังไม่มีเส้นเชื่อม')}
          </p>
        ) : (
          <ul style={{ display: 'grid', gap: '0.4rem', marginTop: '0.4rem', listStyle: 'none', padding: 0 }}>
            {graph.edges.map((edge) => {
              const label = `${nodeName(graph, edge.from)} → ${nodeName(graph, edge.to)}`
              return (
                <li key={edge.id} className="sb-panel-2" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
                  <span>{label}</span>
                  <button
                    type="button"
                    className="sb-btn sb-btn-small"
                    onClick={() => {
                      onDisconnect(edge.id)
                      setMessage(tr(`Removed connection ${label}`, `ลบเส้นเชื่อม ${label} แล้ว`))
                    }}
                  >
                    {tr('Remove', 'ลบ')}
                    <span className="sr-only"> {tr('connection', 'เส้นเชื่อม')} {label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Every action is confirmed in words for screen readers. */}
      <p role="status" aria-live="polite" className="sb-dim" style={{ minHeight: '1.5rem', fontSize: '0.85rem' }}>
        {message}
      </p>
    </div>
  )
}
