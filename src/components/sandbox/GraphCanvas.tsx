import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { Background, Controls, Handle, MarkerType, Position, ReactFlow, ReactFlowProvider, applyNodeChanges, useReactFlow, useViewport } from '@xyflow/react'
import type { Connection, Edge, EdgeChange, Node, NodeChange, NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useLang } from '../../i18n/LanguageContext'
import { DEFAULT_ASG, NODE_W, nodeName } from '../../lib/sandbox/graph'
import { advance, alphaOf, spawn } from '../../lib/sandbox/packets'
import type { Packet } from '../../lib/sandbox/packets'
import type { NodeSnapshot, TimelineStep } from '../../lib/sandbox/simulate'
import { SPEC, canAutoScale, isServiceType } from '../../lib/sandbox/spec'
import type { ServiceType } from '../../lib/sandbox/spec'
import type { AsgConfig, Graph } from '../../lib/sandbox/types'
import { DRAG_MIME } from './Palette'
import { CloseIcon, ServiceIcon } from './SandboxIcons'
import { stateLabel } from './stateLabels'
import './sandbox.css'

type ServiceNodeData = {
  type: ServiceType
  name: string
  asg?: AsgConfig
  editable: boolean
  snapshot?: NodeSnapshot
  onAsg: (id: string, asg: AsgConfig | null) => void
  onRemove: (id: string) => void
}
type ServiceNode = Node<ServiceNodeData, 'service'>

function ServiceNodeView({ id, data, selected }: NodeProps<ServiceNode>) {
  const { lang, tr } = useLang()
  const spec = SPEC[data.type]
  const snap = data.snapshot
  return (
    <div className="sb-node" data-state={snap?.state ?? 'ok'} data-selected={selected ? 'true' : undefined}>
      <Handle type="target" position={Position.Left} className="sb-handle" />
      <div className="sb-node-head">
        <span className="sb-node-icon">
          <ServiceIcon type={data.type} />
        </span>
        <div style={{ minWidth: 0 }}>
          <div className="sb-node-name">{data.name}</div>
          <div className="sb-num sb-dim">
            ${spec.cost}/{tr('month', 'เดือน')}
          </div>
        </div>
      </div>
      {data.editable && (
        <button type="button" className="sb-node-remove nodrag nopan" aria-label={`${tr('Remove', 'ลบ')} ${data.name}`} onClick={() => data.onRemove(id)}>
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      )}
      {snap !== undefined && (
        <div className="sb-node-status">
          {snap.reached ? (
            <>
              <span className="sb-state" data-state={snap.state}>
                {stateLabel(snap.state, lang)}
              </span>
              <span className="sb-num">CPU {Math.round(snap.util * 100)}%</span>
              <span className="sb-num">{snap.state === 'dead' ? 'timeout' : `${snap.latency} ms`}</span>
              {snap.coldStartMs !== undefined && <span className="sb-num sb-dim">+{snap.coldStartMs} ms cold start</span>}
            </>
          ) : (
            <span className="sb-dim">{tr('No traffic', 'ไม่มี traffic')}</span>
          )}
        </div>
      )}
      {data.editable && canAutoScale(data.type) && (
        <div className="sb-asg nodrag nopan">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700 }}>
            <input type="checkbox" checked={data.asg !== undefined} onChange={(event) => data.onAsg(id, event.target.checked ? DEFAULT_ASG : null)} />
            ASG
          </label>
          {data.asg !== undefined && (
            <>
              <label className="sb-dim">
                min{' '}
                <input
                  type="number"
                  className="sb-input sb-num"
                  min={1}
                  max={20}
                  value={data.asg.min}
                  onChange={(event) => data.onAsg(id, { min: Number(event.target.value), max: (data.asg as AsgConfig).max })}
                />
              </label>
              <label className="sb-dim">
                max{' '}
                <input
                  type="number"
                  className="sb-input sb-num"
                  min={1}
                  max={20}
                  value={data.asg.max}
                  onChange={(event) => data.onAsg(id, { min: (data.asg as AsgConfig).min, max: Number(event.target.value) })}
                />
              </label>
            </>
          )}
        </div>
      )}
      <Handle type="source" position={Position.Right} className="sb-handle" />
    </div>
  )
}

const nodeTypes = { service: ServiceNodeView }

// --- Packet layer: one canvas, one animation loop, no DOM element per packet ---

function PacketLayer({ step, active }: { step: TimelineStep; active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { getInternalNode, getEdges } = useReactFlow()
  const viewport = useViewport()
  const viewRef = useRef(viewport)
  viewRef.current = viewport
  const stepRef = useRef(step)
  stepRef.current = step

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (canvas === null || context === null || context === undefined) return
    if (!active) {
      context.clearRect(0, 0, canvas.width, canvas.height)
      return
    }
    let packets: Packet[] = []
    const carry = new Map<string, number>()
    let last = 0
    let frame = 0

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const tick = (now: number) => {
      const dt = last === 0 ? 0 : Math.min((now - last) / 1000, 0.1)
      last = now
      const current = stepRef.current
      const blocked = new Set(current.edges.filter((e) => e.blocked).map((e) => e.id))
      packets = advance(packets, dt, blocked)
      packets = spawn(packets, current.edges, dt, carry)

      const ratio = canvas.width / Math.max(canvas.clientWidth, 1)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
      const { x: panX, y: panY, zoom } = viewRef.current
      const anchors = new Map<string, { sx: number; sy: number; tx: number; ty: number }>()
      for (const edge of getEdges()) {
        const from = getInternalNode(edge.source)
        const to = getInternalNode(edge.target)
        if (from === undefined || to === undefined) continue
        const fw = from.measured.width ?? NODE_W
        const fh = from.measured.height ?? 60
        const th = to.measured.height ?? 60
        anchors.set(edge.id, {
          sx: (from.internals.positionAbsolute.x + fw) * zoom + panX,
          sy: (from.internals.positionAbsolute.y + fh / 2) * zoom + panY,
          tx: to.internals.positionAbsolute.x * zoom + panX,
          ty: (to.internals.positionAbsolute.y + th / 2) * zoom + panY,
        })
      }
      for (const p of packets) {
        const a = anchors.get(p.edgeId)
        if (a === undefined) continue
        let x = a.sx + (a.tx - a.sx) * p.t
        let y = a.sy + (a.ty - a.sy) * p.t
        if (p.mode !== 'move') {
          // Packets stack up in front of the dead node instead of passing through it.
          x -= (p.slot % 8) * 5 * zoom
          y += ((p.slot % 5) - 2) * 5 * zoom
        }
        context.globalAlpha = alphaOf(p)
        context.fillStyle = p.mode === 'move' ? '#f97316' : '#ef4444'
        context.beginPath()
        context.arc(x, y, Math.max(3 * zoom, 2), 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    // The loop stops when the layer unmounts (leaving the SIMULATE step) or is no longer active.
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [active, getInternalNode, getEdges])

  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 }} />
}

// --- The canvas ---

export interface GraphCanvasProps {
  graph: Graph
  /** 'build' lets the learner edit; 'simulate' is read-only and shows the live state. */
  mode: 'build' | 'simulate'
  step?: TimelineStep
  /** Packets are drawn only while true. */
  playing?: boolean
  onAdd?: (type: ServiceType, at: { x: number; y: number }) => void
  onRemove?: (id: string) => void
  onMove?: (id: string, x: number, y: number) => void
  onAsg?: (id: string, asg: AsgConfig | null) => void
  onConnect?: (from: string, to: string) => string | null
  onDisconnect?: (edgeId: string) => void
}

const noop = () => undefined

function Inner({ graph, mode, step, playing = false, onAdd, onRemove = noop, onMove = noop, onAsg = noop, onConnect, onDisconnect = noop }: GraphCanvasProps) {
  const editable = mode === 'build'
  const { tr } = useLang()
  const { screenToFlowPosition, fitView } = useReactFlow()
  const [rfNodes, setRfNodes] = useState<ServiceNode[]>([])
  const [selectedEdges, setSelectedEdges] = useState<ReadonlySet<string>>(new Set())
  const [message, setMessage] = useState('')

  // Mirror the graph into React Flow's own node list, keeping what it measured and selected.
  useEffect(() => {
    setRfNodes((previous) =>
      graph.nodes.map((n) => {
        const old = previous.find((p) => p.id === n.id)
        return {
          ...(old ?? {}),
          id: n.id,
          type: 'service',
          position: { x: n.x, y: n.y },
          draggable: editable,
          selectable: editable,
          deletable: editable,
          data: {
            type: n.type,
            name: nodeName(graph, n.id),
            asg: n.asg,
            editable,
            snapshot: step?.nodes.find((s) => s.id === n.id),
            onAsg,
            onRemove,
          },
        } as ServiceNode
      }),
    )
  }, [graph, editable, step, onAsg, onRemove])

  // Show the whole design again when the learner arrives or the simulation starts.
  const nodeCount = graph.nodes.length
  const first = useRef(true)
  useEffect(() => {
    if (first.current || mode === 'simulate') {
      first.current = false
      const timer = window.setTimeout(() => void fitView({ padding: 0.2, maxZoom: 1 }), 50)
      return () => window.clearTimeout(timer)
    }
  }, [mode, nodeCount, fitView])

  const edges = useMemo<Edge[]>(
    () =>
      graph.edges.map((e) => {
        const flow = step?.edges.find((f) => f.id === e.id)
        const color = flow?.blocked === true ? '#ef4444' : '#6b9bc9'
        return {
          id: e.id,
          source: e.from,
          target: e.to,
          type: 'straight',
          selected: selectedEdges.has(e.id),
          deletable: editable,
          selectable: editable,
          style: { stroke: color, strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color },
        }
      }),
    [graph.edges, step, selectedEdges, editable],
  )

  const handleNodesChange = useCallback(
    (changes: NodeChange<ServiceNode>[]) => {
      setRfNodes((current) => applyNodeChanges(changes, current))
      if (!editable) return
      for (const change of changes) {
        if (change.type === 'position' && change.position !== undefined) onMove(change.id, change.position.x, change.position.y)
        else if (change.type === 'remove') onRemove(change.id)
      }
    },
    [editable, onMove, onRemove],
  )

  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      for (const change of changes) {
        if (change.type === 'select') {
          setSelectedEdges((current) => {
            const next = new Set(current)
            if (change.selected) next.add(change.id)
            else next.delete(change.id)
            return next
          })
        } else if (change.type === 'remove' && editable) onDisconnect(change.id)
      }
    },
    [editable, onDisconnect],
  )

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (onConnect === undefined || connection.source === null || connection.target === null) return
      const error = onConnect(connection.source, connection.target)
      setMessage(error ?? tr('Connected', 'เชื่อมแล้ว'))
    },
    [onConnect, tr],
  )

  const handleDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault()
      const type = event.dataTransfer.getData(DRAG_MIME)
      if (!editable || onAdd === undefined || !isServiceType(type)) return
      const at = screenToFlowPosition({ x: event.clientX, y: event.clientY })
      onAdd(type, { x: at.x - NODE_W / 2, y: at.y - 30 })
    },
    [editable, onAdd, screenToFlowPosition],
  )

  return (
    <div>
      <div className="sb-canvas" data-mode={mode} role="region" aria-label={tr('Architecture diagram (use the list mode instead if a mouse is not convenient)', 'ผัง architecture (ใช้โหมดรายการแทนได้ ถ้าไม่สะดวกใช้เมาส์)')}>
        <ReactFlow
          nodes={rfNodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={handleConnect}
          onDrop={handleDrop}
          onDragOver={(event) => {
            event.preventDefault()
            event.dataTransfer.dropEffect = 'copy'
          }}
          colorMode="light"
          minZoom={0.3}
          maxZoom={1.5}
          deleteKeyCode={editable ? ['Backspace', 'Delete'] : null}
          nodesDraggable={editable}
          nodesConnectable={editable}
          elementsSelectable={editable}
          proOptions={{ hideAttribution: false }}
        >
          <Background gap={22} size={2} color="#c6e2f8" />
          <Controls showInteractive={false} />
          {mode === 'simulate' && step !== undefined && <PacketLayer step={step} active={playing} />}
        </ReactFlow>
      </div>
      <p role="status" aria-live="polite" className="sb-dim" style={{ minHeight: '1.4rem', fontSize: '0.82rem', marginTop: '0.35rem' }}>
        {message}
      </p>
    </div>
  )
}

/** The graph editor and simulation view, built on React Flow (loaded lazily by the shell). */
export default function GraphCanvas(props: GraphCanvasProps) {
  return (
    <ReactFlowProvider>
      <Inner {...props} />
    </ReactFlowProvider>
  )
}
