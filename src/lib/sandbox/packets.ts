// Packet animation model for the simulation canvas. Pure and time-driven (no DOM), so the
// rules (a hard cap, piling up in front of a dead node) can be tested.

/** The most packets drawn at once (keeps the canvas cheap and readable). */
export const MAX_PACKETS = 120
/** Seconds a packet needs to cross a connection. */
export const TRAVEL_SECONDS = 0.9
/** A packet stops here (0..1 along the connection) when the node ahead is dead. */
export const PILE_AT = 0.88
const PILE_SECONDS = 0.7
const FADE_SECONDS = 0.3

export interface Packet {
  edgeId: string
  /** Position along the connection, 0 (source) to 1 (target). */
  t: number
  mode: 'move' | 'pile' | 'fade'
  /** Seconds spent in the current mode. */
  age: number
  /** Which slot in the pile in front of a dead node this packet took. */
  slot: number
}

export interface EdgeTraffic {
  id: string
  rps: number
  blocked: boolean
}

/** Packets per second on one connection: more traffic, more dots, but never a flood. */
export function spawnRate(rps: number): number {
  if (rps <= 0) return 0
  return Math.min(1.2 + rps / 300, 16)
}

/**
 * Moves every packet forward by `dt` seconds and drops the ones that are done.
 * A packet that meets a dead node does not pass through: it stops in front of it, waits,
 * fades out and disappears.
 */
export function advance(packets: Packet[], dt: number, blocked: ReadonlySet<string>): Packet[] {
  const next: Packet[] = []
  const piled = new Map<string, number>()
  for (const p of packets) {
    const q = { ...p, age: p.age + dt }
    if (q.mode === 'move') {
      q.t += dt / TRAVEL_SECONDS
      if (blocked.has(q.edgeId) && q.t >= PILE_AT) {
        q.mode = 'pile'
        q.t = PILE_AT
        q.age = 0
        q.slot = piled.get(q.edgeId) ?? 0
      } else if (q.t >= 1) continue
    } else if (q.mode === 'pile' && q.age >= PILE_SECONDS) {
      q.mode = 'fade'
      q.age = 0
    } else if (q.mode === 'fade' && q.age >= FADE_SECONDS) continue
    if (q.mode === 'pile') piled.set(q.edgeId, (piled.get(q.edgeId) ?? 0) + 1)
    next.push(q)
  }
  return next
}

/**
 * Adds new packets for this frame. `carry` holds the fractional packets owed per connection
 * between frames. Never grows the list beyond MAX_PACKETS.
 */
export function spawn(packets: Packet[], edges: readonly EdgeTraffic[], dt: number, carry: Map<string, number>): Packet[] {
  const added: Packet[] = []
  for (const edge of edges) {
    const owed = (carry.get(edge.id) ?? 0) + spawnRate(edge.rps) * dt
    const whole = Math.floor(owed)
    carry.set(edge.id, owed - whole)
    for (let i = 0; i < whole && packets.length + added.length < MAX_PACKETS; i += 1) {
      // Spread the packets spawned in one frame so they do not sit on top of each other.
      added.push({ edgeId: edge.id, t: (i / Math.max(whole, 1)) * 0.05, mode: 'move', age: 0, slot: 0 })
    }
  }
  return added.length === 0 ? packets : [...packets, ...added]
}

/** Opacity of a packet: full while moving or piled, fading out at the end. */
export function alphaOf(p: Packet): number {
  return p.mode === 'fade' ? Math.max(1 - p.age / FADE_SECONDS, 0) : 1
}
