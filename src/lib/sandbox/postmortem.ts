import { nodeById, nodeName } from './graph'
import type { Lang } from './lang'
import { pick } from './lang'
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
  /** What happened, in plain words, with the numbers behind it. */
  reason: string
  /** The request rate at which it first died. */
  diedAt: number
}

/** Explains the failing node in words: how much arrived, how much it can take, and why. */
export function explainBottleneck(
  graph: Graph,
  result: Pick<SimResult, 'timeline' | 'bottleneckId' | 'deadAt' | 'peakRps'>,
  lang: Lang = 'th',
): BottleneckStory | null {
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
  const head = pick(lang, `${nodeName(graph, id)} went down at ${num(diedAt)} req/s`, `${nodeName(graph, id)} ล่มที่ ${num(diedAt)} req/s`)
  const flow = pick(
    lang,
    `At the peak, ${num(arriving)} req/s arrived but it can take about ${num(capacity)} req/s (${num(snapshot.util * 100)}%)`,
    `ที่ peak โหลดไหลมา ${num(arriving)} req/s แต่รับได้ราว ${num(capacity)} req/s (${num(snapshot.util * 100)}%)`,
  )

  let why: string
  if (spec.tier === 'compute' && node.asg === undefined) {
    why = pick(
      lang,
      'It is a single server with no Auto Scaling, so it cannot grow. Once the load is over its limit, the whole server goes down',
      'เซิร์ฟเวอร์ตัวเดียวและไม่มี Auto Scaling จึงขยายตัวเองไม่ได้ พอโหลดเกินก็ล่มทั้งตัว',
    )
  } else if (spec.tier === 'compute') {
    why = pick(
      lang,
      `Even with Auto Scaling at its maximum of ${max} instances, it is not enough for this load. Raise the max or use a larger instance`,
      `แม้ Auto Scaling ขยายถึงสูงสุด ${max} เครื่องแล้ว ก็ยังไม่พอกับโหลดนี้ ต้องเพิ่มค่า max หรือใช้เครื่องที่ใหญ่ขึ้น`,
    )
  } else if (spec.tier === 'data') {
    why = pick(
      lang,
      'The database is the bottleneck because every request ends up here. A cache (ElastiCache) or a switch to DynamoDB can lower the load',
      'database เป็นคอขวด เพราะทุก request ลงมาที่นี่ ลดโหลดได้ด้วย cache (ElastiCache) หรือเปลี่ยนไปใช้ DynamoDB',
    )
  } else {
    why = pick(lang, 'This service cannot take the load once traffic reaches this point', 'service นี้รับโหลดไม่ไหวเมื่อ traffic ขึ้นถึงจุดนี้')
  }
  return { name: nodeName(graph, id), reason: `${head} ${flow}. ${why}`, diedAt }
}
