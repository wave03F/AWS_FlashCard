import { ancestors, entryIds, nodeById, nodeName, reaches } from './graph'
import type { Lang } from './lang'
import { pick } from './lang'
import { isDestination, isEc2, isLoadBalancer } from './spec'
import type { Graph } from './types'

function isLoadBalancerNode(graph: Graph, id: string): boolean {
  const node = nodeById(graph, id)
  return node !== undefined && isLoadBalancer(node.type)
}

export type WarningCode = 'empty' | 'no-db-path' | 'no-lb' | 'no-asg' | 'single-az'

export interface Warning {
  id: string
  code: WarningCode
  nodeId?: string
  title: string
  detail: string
}

/**
 * Anti-pattern check before the run. It only informs: the learner may always run anyway,
 * because seeing a weak design fail is the lesson.
 */
export function validate(graph: Graph, lang: Lang = 'th'): Warning[] {
  const warnings: Warning[] = []
  if (graph.nodes.length === 0) {
    warnings.push({
      id: 'empty',
      code: 'empty',
      title: pick(lang, 'There is no service in the architecture yet', 'ยังไม่มี service ใน architecture'),
      detail: pick(lang, 'Nothing receives requests. If you run now, every user is lost', 'ไม่มีอะไรรับ request ถ้ารันตอนนี้ผู้ใช้ทุกคนหลุด'),
    })
    return warnings
  }

  const data = graph.nodes.filter((n) => isDestination(n.type))
  const entries = entryIds(graph)
  const reachable = data.some((d) => entries.some((e) => reaches(graph, e, d.id)))
  if (!reachable) {
    warnings.push({
      id: 'no-db-path',
      code: 'no-db-path',
      title:
        data.length === 0
          ? pick(lang, 'There is no database or data store in the architecture', 'ไม่มี database หรือที่เก็บข้อมูลใน architecture')
          : pick(lang, 'No path reaches a database or data store', 'ไม่มีเส้นทางไปถึง database หรือที่เก็บข้อมูล'),
      detail: pick(lang, 'Requests never reach their destination', 'request ไปไม่ถึงปลายทาง'),
    })
  }

  for (const node of graph.nodes) {
    if (!isEc2(node.type)) continue
    const name = nodeName(graph, node.id)
    const behindLb = [...ancestors(graph, node.id)].some((a) => isLoadBalancerNode(graph, a))
    if (!behindLb) {
      warnings.push({
        id: `no-lb:${node.id}`,
        code: 'no-lb',
        nodeId: node.id,
        title: pick(lang, `${name} is not behind an ALB`, `${name} ไม่ได้อยู่หลัง ALB`),
        detail: pick(lang, 'No load balancer means a single point of failure', 'ไม่มี load balancer = single point of failure'),
      })
    }
    if (node.asg === undefined) {
      warnings.push({
        id: `no-asg:${node.id}`,
        code: 'no-asg',
        nodeId: node.id,
        title: pick(lang, `${name} has no Auto Scaling Group`, `${name} ไม่มี Auto Scaling Group`),
        detail: pick(lang, 'It cannot scale itself', 'scale เองไม่ได้'),
      })
    }
  }

  for (const node of graph.nodes) {
    if (node.type !== 'rds_single') continue
    warnings.push({
      id: `single-az:${node.id}`,
      code: 'single-az',
      nodeId: node.id,
      title: pick(lang, `${nodeName(graph, node.id)} runs in a single AZ`, `${nodeName(graph, node.id)} อยู่ AZ เดียว`),
      detail: pick(lang, 'If the AZ goes down, it is over', 'AZ ล่มคือจบ'),
    })
  }
  return warnings
}
