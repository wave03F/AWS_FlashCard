// Service table of the Architecture Sandbox. The numbers are made-up, scaled-down values for
// teaching; see the disclaimer shown in the UI. Do not use them for real sizing or for exam answers.

export type Tier = 'edge' | 'lb' | 'compute' | 'data' | 'cache'

export interface ServiceSpec {
  /** Requests per second one unit can take. */
  cap: number
  /** USD per month. */
  cost: number
  label: string
  /** Kept as data from the spec; the UI draws SVG icons so every device shows the same picture. */
  icon: string
  tier: Tier
  /** Share of traffic this service absorbs and does not pass on (CDN, cache). */
  offload?: number
  /** Extra milliseconds on the first request of every step. */
  coldStart?: number
}

export const SPEC = {
  route53: { cap: 1e9, cost: 0.5, label: 'Route 53', icon: '🌐', tier: 'edge' },
  cloudfront: { cap: 1e6, cost: 12, label: 'CloudFront', icon: '⚡', tier: 'edge', offload: 0.7 },
  alb: { cap: 50000, cost: 22, label: 'ALB', icon: '⚖️', tier: 'lb' },
  ec2_micro: { cap: 400, cost: 7.5, label: 't3.micro', icon: '🖥️', tier: 'compute' },
  ec2_small: { cap: 850, cost: 15, label: 't3.small', icon: '🖥️', tier: 'compute' },
  ec2_large: { cap: 2500, cost: 61, label: 'm6i.large', icon: '🖥️', tier: 'compute' },
  lambda: { cap: 10000, cost: 9, label: 'Lambda', icon: 'λ', tier: 'compute', coldStart: 800 },
  rds_single: { cap: 900, cost: 48, label: 'RDS Single', icon: '🗄️', tier: 'data' },
  rds_multi: { cap: 900, cost: 96, label: 'RDS Multi-AZ', icon: '🗄️', tier: 'data' },
  dynamodb: { cap: 40000, cost: 28, label: 'DynamoDB', icon: '📊', tier: 'data' },
  elasticache: { cap: 90000, cost: 34, label: 'ElastiCache', icon: '💾', tier: 'cache', offload: 0.55 },
} as const satisfies Record<string, ServiceSpec>

export type ServiceType = keyof typeof SPEC

export const SERVICE_TYPES = Object.keys(SPEC) as ServiceType[]

/** The spec of a service as the wide interface, so optional fields can be read from any type. */
export function specOf(type: ServiceType): ServiceSpec {
  return SPEC[type]
}

export const TIER_LABEL: Record<Tier, string> = {
  edge: 'Edge / DNS',
  lb: 'Load balancer',
  compute: 'Compute',
  cache: 'Cache',
  data: 'Database',
}

/** One short Thai line per service, shown in the palette. */
export const SERVICE_BLURB: Record<ServiceType, string> = {
  route53: 'DNS ชี้ชื่อเว็บมาที่ระบบ',
  cloudfront: 'CDN เก็บสำเนาไว้ใกล้ผู้ใช้ ลดโหลดที่ต้นทาง',
  alb: 'กระจาย request ไปหลายเครื่อง',
  ec2_micro: 'เซิร์ฟเวอร์เล็ก',
  ec2_small: 'เซิร์ฟเวอร์กลาง',
  ec2_large: 'เซิร์ฟเวอร์ใหญ่',
  lambda: 'รันโค้ดตามคำขอ (มี cold start)',
  rds_single: 'ฐานข้อมูล AZ เดียว',
  rds_multi: 'ฐานข้อมูล 2 AZ สำรองอัตโนมัติ',
  dynamodb: 'ฐานข้อมูล NoSQL รับโหลดสูง',
  elasticache: 'Cache ในหน่วยความจำ ดูดโหลดจาก database',
}

export function isServiceType(value: unknown): value is ServiceType {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(SPEC, value)
}

/** ASG is available on compute services. */
export function canAutoScale(type: ServiceType): boolean {
  return SPEC[type].tier === 'compute'
}

export function isEc2(type: ServiceType): boolean {
  return type === 'ec2_micro' || type === 'ec2_small' || type === 'ec2_large'
}
