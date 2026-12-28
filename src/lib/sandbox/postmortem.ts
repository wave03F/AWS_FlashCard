import { nodeById, nodeName } from './graph'
import type { SimResult } from './simulate'
import { specOf } from './spec'
import type { Graph } from './types'

const num = (value: number) => Math.round(value).toLocaleString('en-US')
const baht = (value: number) => `฿${num(value)}`
const usd = (value: number) => `$${Number.isInteger(value) ? value : value.toFixed(2)}`

export { baht, num, usd }

export interface BottleneckStory {
  /** Name of the node that failed. */
  name: string
  /** What happened, in plain Thai, with the numbers behind it. */
  reason: string
  /** The request rate at which it first died. */
  diedAt: number
}

/** Explains the failing node in words: how much arrived, how much it can take, and why. */
export function explainBottleneck(graph: Graph, result: Pick<SimResult, 'timeline' | 'bottleneckId' | 'deadAt' | 'peakRps'>): BottleneckStory | null {
  const id = result.bottleneckId
  const node = id === null ? undefined : nodeById(graph, id)
  const last = result.timeline[result.timeline.length - 1]
  const snapshot = last?.nodes.find((n) => n.id === id)
  if (id === null || node === undefined || snapshot === undefined) return null

  const spec = specOf(node.type)
  const max = node.asg?.max ?? 1
  const capacity = spec.cap * max
  const arriving = snapshot.util * capacity
  const diedAt = result.deadAt[id] ?? result.peakRps
  const head = `${nodeName(graph, id)} ล่มที่ ${num(diedAt)} req/s`
  const flow = `ที่ peak โหลดไหลมา ${num(arriving)} req/s แต่รับได้ราว ${num(capacity)} req/s (${num(snapshot.util * 100)}%)`

  let why: string
  if (spec.tier === 'compute' && node.asg === undefined) {
    why = 'เซิร์ฟเวอร์ตัวเดียวและไม่มี Auto Scaling จึงขยายตัวเองไม่ได้ พอโหลดเกินก็ล่มทั้งตัว'
  } else if (spec.tier === 'compute') {
    why = `แม้ Auto Scaling ขยายถึงสูงสุด ${max} เครื่องแล้ว ก็ยังไม่พอกับโหลดนี้ ต้องเพิ่มค่า max หรือใช้เครื่องที่ใหญ่ขึ้น`
  } else if (spec.tier === 'data') {
    why = 'database เป็นคอขวด เพราะทุก request ลงมาที่นี่ ลดโหลดได้ด้วย cache (ElastiCache) หรือเปลี่ยนไปใช้ DynamoDB'
  } else {
    why = 'service นี้รับโหลดไม่ไหวเมื่อ traffic ขึ้นถึงจุดนี้'
  }
  return { name: nodeName(graph, id), reason: `${head} ${flow}. ${why}`, diedAt }
}
