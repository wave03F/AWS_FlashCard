// Service table of the Architecture Sandbox. The numbers are made-up, scaled-down values for
// teaching; see the disclaimer shown in the UI. Do not use them for real sizing or for exam answers.

export type Tier = 'edge' | 'guard' | 'api' | 'lb' | 'compute' | 'integration' | 'cache' | 'data' | 'storage' | 'vault'

/** volumetric = a flood of traffic (DDoS); application = bad requests that look like real ones (bots, scripts). */
export type AttackKind = 'volumetric' | 'application'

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
  /** Sends a full copy of the traffic to every connection instead of splitting it (SNS). */
  fanout?: boolean
  /** Share of attack traffic of each kind that this service stops (WAF, Shield, Cognito). */
  filters?: Partial<Record<AttackKind, number>>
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
  nlb: { cap: 200000, cost: 24, label: 'NLB', icon: '⚖️', tier: 'lb' },
  api_gateway: { cap: 10000, cost: 14, label: 'API Gateway', icon: '🚪', tier: 'api' },
  s3: { cap: 100000, cost: 3, label: 'S3', icon: '🪣', tier: 'storage' },
  efs: { cap: 6000, cost: 30, label: 'EFS', icon: '📁', tier: 'storage' },
  aurora: { cap: 4500, cost: 120, label: 'Aurora', icon: '🗄️', tier: 'data' },
  sqs: { cap: 1e6, cost: 4, label: 'SQS', icon: '📨', tier: 'integration', offload: 0.5 },
  sns: { cap: 1e6, cost: 2, label: 'SNS', icon: '📣', tier: 'integration', fanout: true },
  waf: { cap: 200000, cost: 8, label: 'WAF', icon: '🛡️', tier: 'guard', filters: { application: 0.9, volumetric: 0.3 } },
  shield: { cap: 1e6, cost: 30, label: 'Shield', icon: '🛡️', tier: 'guard', filters: { volumetric: 0.9, application: 0.1 } },
  cognito: { cap: 60000, cost: 12, label: 'Cognito', icon: '🪪', tier: 'guard', filters: { application: 0.8 } },
  kms: { cap: 10000, cost: 1, label: 'KMS', icon: '🔑', tier: 'vault' },
  secrets_manager: { cap: 10000, cost: 2, label: 'Secrets Manager', icon: '🔐', tier: 'vault' },
} as const satisfies Record<string, ServiceSpec>

export type ServiceType = keyof typeof SPEC

export const SERVICE_TYPES = Object.keys(SPEC) as ServiceType[]

/** The spec of a service as the wide interface, so optional fields can be read from any type. */
export function specOf(type: ServiceType): ServiceSpec {
  return SPEC[type]
}

export const TIER_LABEL: Record<Tier, string> = {
  edge: 'Edge / DNS',
  guard: 'Security (กรอง traffic)',
  vault: 'Keys & secrets',
  api: 'API',
  lb: 'Load balancer',
  compute: 'Compute',
  integration: 'Messaging',
  cache: 'Cache',
  data: 'Database',
  storage: 'Storage',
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
  nlb: 'Load balancer ระดับ TCP รับโหลดสูงมาก',
  api_gateway: 'ประตูหน้าของ API จัดการ request ก่อนถึง backend',
  s3: 'เก็บไฟล์และรูปภาพ รับโหลดสูง ราคาถูก',
  efs: 'ไฟล์ระบบที่หลายเครื่องใช้ร่วมกัน',
  aurora: 'ฐานข้อมูล SQL แบบ cloud รับโหลดได้มากกว่า RDS',
  sqs: 'คิวพักงาน เลื่อนงานส่วนหนึ่งไปทำทีหลัง ไม่ทำหาย',
  sns: 'ประกาศข่าวเดียว ส่งสำเนาถึงทุกปลายทาง',
  waf: 'Firewall ของเว็บ กรอง request ขยะและบอท',
  shield: 'กัน DDoS ที่ส่ง traffic ท่วมมาก ๆ',
  cognito: 'ตรวจตัวตนผู้ใช้ ตัด request ที่ไม่ได้ login',
  kms: 'จัดการกุญแจเข้ารหัสข้อมูล',
  secrets_manager: 'เก็บรหัสผ่านและ secret แทนการฝังในโค้ด',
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

/** Load balancers: ALB and NLB. */
export function isLoadBalancer(type: ServiceType): boolean {
  return type === 'alb' || type === 'nlb'
}

/** Where a request ends up: a database or a place to keep files. */
export function isDestination(type: ServiceType): boolean {
  const tier = SPEC[type].tier
  return tier === 'data' || tier === 'storage'
}
