import { ancestors, entryIds, nodeById, nodeName, reaches } from './graph'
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
export function validate(graph: Graph): Warning[] {
  const warnings: Warning[] = []
  if (graph.nodes.length === 0) {
    warnings.push({
      id: 'empty',
      code: 'empty',
      title: 'ยังไม่มี service ใน architecture',
      detail: 'ไม่มีอะไรรับ request ถ้ารันตอนนี้ผู้ใช้ทุกคนจะหลุด',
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
      title: data.length === 0 ? 'ไม่มี database หรือที่เก็บข้อมูลใน architecture' : 'ไม่มีเส้นทางไปถึง database หรือที่เก็บข้อมูล',
      detail: 'request ไปไม่ถึงปลายทาง',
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
        title: `${name} ไม่ได้อยู่หลัง ALB`,
        detail: 'ไม่มี load balancer = single point of failure',
      })
    }
    if (node.asg === undefined) {
      warnings.push({
        id: `no-asg:${node.id}`,
        code: 'no-asg',
        nodeId: node.id,
        title: `${name} ไม่มี Auto Scaling Group`,
        detail: 'scale เองไม่ได้',
      })
    }
  }

  for (const node of graph.nodes) {
    if (node.type !== 'rds_single') continue
    warnings.push({
      id: `single-az:${node.id}`,
      code: 'single-az',
      nodeId: node.id,
      title: `${nodeName(graph, node.id)} อยู่ AZ เดียว`,
      detail: 'AZ ล่มคือจบ',
    })
  }
  return warnings
}
