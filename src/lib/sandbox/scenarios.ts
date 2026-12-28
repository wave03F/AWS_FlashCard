import type { Scenario } from './types'

/** The traffic ramp of the Flash Sale brief: 50 → 4,000 req/s, 1.2 s per step. */
export const DEFAULT_STEPS = [50, 400, 800, 1600, 2400, 4000]

const COMMON = { revenuePerOrder: 650, conversion: 0.46, stepMs: 1200 } as const

/**
 * The learning path: each scenario adds one idea on top of the ones before, and the last one
 * needs all of them. Every scenario has at least one design that passes within budget; the
 * tests in src/__tests__/scenarios.test.ts check that with the real engine.
 */
export const HELLO: Scenario = {
  ...COMMON,
  id: 'hello',
  level: 1,
  title: 'เว็บแรกของฉัน',
  story:
    'คุณเปิดเว็บขายเสื้อมือสองเล็ก ๆ ลูกค้าเข้ามาวันละไม่กี่สิบคน ต้องการแค่ให้เว็บเปิดได้และเก็บข้อมูลสินค้าได้ ด้วยงบที่น้อยที่สุด',
  normalRps: 30,
  steps: [10, 30, 60, 100, 150, 200],
  budget: 70,
  acceptableDowntime: 'ล่มบ้างไม่เป็นไร (เว็บส่วนตัว)',
  concepts: ['DNS', 'Server', 'Database', 'เส้นทางของ request'],
  lesson:
    'ทุก request เดินทางจาก DNS ไปที่ server แล้วไปที่ database ระบบเล็กไม่ต้องซับซ้อน คำเตือนบางข้อเป็นเรื่องที่ยอมรับได้ ถ้าโจทย์ไม่ต้องการ',
  hint: 'ต่อ Route 53 → EC2 เครื่องเล็ก → RDS ก็พอ ลองดูว่าแบบหรูทั้งหมดเกินงบแค่ไหน',
}

export const SCALE_OUT: Scenario = {
  ...COMMON,
  id: 'scale-out',
  level: 2,
  title: 'โปรโมชันวันเงินเดือนออก',
  story:
    'ร้านของคุณเริ่มดัง ทุกสิ้นเดือนมีโปรลดราคา คนเข้าพร้อมกันเป็นพันคน เซิร์ฟเวอร์เครื่องเดียวเริ่มรับไม่ไหว',
  normalRps: 300,
  steps: [100, 400, 800, 1200, 1600, 2000],
  budget: 120,
  acceptableDowntime: 'ไม่ควรล่มช่วงโปร',
  concepts: ['Load balancer', 'Auto Scaling', 'Scale out vs scale up'],
  lesson:
    'เมื่อเครื่องเดียวไม่พอ มี 2 ทาง: เปลี่ยนเป็นเครื่องใหญ่ขึ้น (scale up) หรือเพิ่มจำนวนเครื่องหลัง ALB ด้วย Auto Scaling (scale out) ซึ่งทนทานกว่าเพราะเครื่องหนึ่งพังยังมีเครื่องอื่น',
  hint: 'ลองใส่ ALB ไว้หน้า EC2 แล้วเปิด ASG (min 2, max 6) เทียบกับการใช้ m6i.large เครื่องเดียว ดูคะแนน Resilience',
}

export const HIGH_AVAILABILITY: Scenario = {
  ...COMMON,
  id: 'high-availability',
  level: 3,
  title: 'ระบบจองคิวโรงพยาบาล',
  story:
    'โรงพยาบาลให้คนไข้จองคิวออนไลน์ traffic ไม่สูงมาก แต่ถ้าระบบล่มคนไข้จะจองไม่ได้ จึงห้ามมีชิ้นส่วนไหนที่พังแล้วทั้งระบบล่ม',
  normalRps: 200,
  steps: [50, 150, 300, 450, 600, 700],
  budget: 200,
  acceptableDowntime: 'ห้ามล่ม: ต้องไม่มี single point of failure',
  concepts: ['High availability', 'Single point of failure', 'RDS Multi-AZ'],
  lesson:
    'ระบบที่รับโหลดได้ อาจยังเปราะ ถ้ามีชิ้นส่วนเดียวที่พังแล้วล่มทั้งระบบ ต้องมีสำรองทั้งชั้น server (หลายเครื่องหลัง ALB) และ database (Multi-AZ)',
  hint: 'เครื่องเดียวรับ 700 req/s ไหว แต่ยังไม่ผ่าน ลองดูว่าชิ้นไหนเป็น single point of failure ในหน้าคะแนน',
  requireNoSpof: true,
}

export const FLASH_SALE: Scenario = {
  ...COMMON,
  id: 'flash-sale',
  level: 4,
  title: 'ร้านค้าออนไลน์ช่วง Flash Sale',
  story:
    'ร้านขายของออนไลน์ของคุณกำลังจะจัดแคมเปญ 11.11 วันปกติมีผู้ใช้ไม่มาก แต่ตอนแคมเปญเปิด คนจะเข้ามาพร้อมกันเป็นพันคน ออกแบบระบบให้รอดโดยไม่จ่ายแพงเกินจำเป็น',
  normalRps: 400,
  steps: DEFAULT_STEPS,
  budget: 180,
  acceptableDowntime: 'ไม่เกิน 0.1% ของเวลา (ประมาณ 43 นาที/เดือน)',
  concepts: ['Peak traffic', 'Capacity planning', 'งบประมาณ'],
  lesson: 'ออกแบบให้รับช่วงพีคได้ โดยจ่ายตามขั้นต่ำที่ใช้จริง Auto Scaling คิดเงินจากจำนวนเครื่องขั้นต่ำ แต่ขยายได้ถึงค่าสูงสุดเมื่อคนเยอะ',
  hint: 'peak สูงกว่าโจทย์ก่อน 2 เท่า ลองดูว่า t3.small กี่เครื่องถึงพอ และอย่าลืมดูว่าเกินงบไหม',
}

export const CACHE: Scenario = {
  ...COMMON,
  id: 'cache',
  level: 5,
  title: 'แอปดูราคาทองคำ',
  story:
    'แอปแสดงราคาทองแบบเรียลไทม์ ผู้ใช้หลายพันคนกดดูราคาเดิมซ้ำ ๆ ทุกไม่กี่วินาที เซิร์ฟเวอร์ไหว แต่ database ถูกถามคำถามเดิมจนรับไม่ไหว',
  normalRps: 2000,
  steps: [500, 1500, 3000, 5000, 7000, 9000],
  budget: 240,
  acceptableDowntime: 'ไม่ควรล่มช่วงตลาดเปิด',
  concepts: ['Cache', 'ElastiCache', 'Database bottleneck'],
  lesson:
    'เมื่อข้อมูลถูกอ่านซ้ำบ่อย ให้เก็บคำตอบไว้ใน cache (ElastiCache) ซึ่งตอบแทน database ได้ส่วนใหญ่ database จึงรับโหลดน้อยลงมาก',
  hint: 'วาง ElastiCache คั่นระหว่าง EC2 กับ RDS แล้วดูโหลดของ RDS ที่ลดลง',
}

export const SERVERLESS: Scenario = {
  ...COMMON,
  id: 'serverless',
  level: 6,
  title: 'API แจ้งเตือนพัสดุ',
  story:
    'สตาร์ทอัพของคุณทำ API แจ้งเตือนสถานะพัสดุ งบน้อยมาก traffic ขึ้นลงตามรอบส่งของ ไม่อยากดูแลเซิร์ฟเวอร์เอง',
  normalRps: 1000,
  steps: [100, 1000, 3000, 5000, 7000, 8000],
  budget: 60,
  acceptableDowntime: 'ควรรับได้ทุกรอบส่งของ',
  concepts: ['Serverless', 'Lambda', 'DynamoDB', 'Cold start'],
  lesson:
    'Lambda รันโค้ดเฉพาะตอนมี request ไม่ต้องดูแลเซิร์ฟเวอร์ ส่วน DynamoDB รับโหลดสูงได้มาก แต่ต้องแลกกับ cold start ใน request แรก และรูปแบบข้อมูลที่ต่างจาก SQL',
  hint: 'ทาง EC2 + ALB เกินงบนี้ ลองใช้ Lambda แล้วดูว่า database แบบไหนรับ 8,000 req/s ได้',
}

export const CDN: Scenario = {
  ...COMMON,
  id: 'cdn',
  level: 7,
  title: 'เว็บรีวิวที่ดังข้ามคืน',
  story:
    'รีวิวร้านอาหารในเว็บของคุณถูกแชร์ไปทั่วประเทศ คนเปิดดูหน้าเดียวกันหลายหมื่นคนต่อวินาที มากจนแม้แต่ load balancer ก็รับไม่ไหว',
  normalRps: 5000,
  steps: [1000, 5000, 15000, 30000, 45000, 55000],
  budget: 200,
  acceptableDowntime: 'ไม่ควรล่มตอนกำลังดัง',
  concepts: ['CDN', 'CloudFront', 'Edge', 'ขีดจำกัดของ load balancer'],
  lesson:
    'CDN (CloudFront) เก็บสำเนาหน้าเว็บไว้ใกล้ผู้ใช้ และตอบแทนต้นทางได้ส่วนใหญ่ ทุก service มีขีดจำกัด แม้แต่ ALB ก็ต้องมี CloudFront ช่วยเมื่อ traffic สูงมาก',
  hint: 'วาง CloudFront ไว้หลัง Route 53 ก่อนถึง ALB แล้วดูว่าโหลดที่ ALB ลดลงเหลือเท่าไหร่',
}

export const FINAL_BOSS: Scenario = {
  ...COMMON,
  id: 'concert',
  level: 8,
  title: 'ระบบขายตั๋วคอนเสิร์ต (ด่านบอส)',
  story:
    'ศิลปินระดับโลกเปิดขายตั๋ว คนหลายหมื่นคนกดพร้อมกันในวินาทีเดียว ทุกคนรีเฟรชหน้าเดิมรัว ๆ และห้ามระบบล่มกลางการขาย ใช้ทุกอย่างที่เรียนมา',
  normalRps: 2000,
  steps: [2000, 8000, 20000, 35000, 50000, 60000],
  budget: 300,
  acceptableDowntime: 'ห้ามล่ม: ต้องไม่มี single point of failure',
  concepts: ['รวมทุกอย่าง', 'CDN', 'Auto Scaling', 'Cache', 'Multi-AZ'],
  lesson:
    'ระบบจริงใช้หลายชั้นช่วยกัน: CDN ดูดโหลดที่ขอบ, ALB + Auto Scaling กระจายงาน, cache ลดงานของ database และ Multi-AZ กันพัง แต่ละชั้นมีค่าใช้จ่าย จึงต้องเลือกให้พอดีกับโจทย์',
  hint: 'เริ่มจากด่าน 7 แล้วคิดว่า database จะรอดได้อย่างไร และชิ้นไหนยังเป็น single point of failure',
  requireNoSpof: true,
}

/** In learning order. */
export const SCENARIOS: readonly Scenario[] = [HELLO, SCALE_OUT, HIGH_AVAILABILITY, FLASH_SALE, CACHE, SERVERLESS, CDN, FINAL_BOSS]

export function scenarioById(id: string): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0]
}

/** The scenario after `id` in the learning path, or null after the last one. */
export function nextScenario(id: string): Scenario | null {
  const index = SCENARIOS.findIndex((s) => s.id === id)
  return index >= 0 && index + 1 < SCENARIOS.length ? SCENARIOS[index + 1] : null
}

export function peakOf(scenario: Scenario): number {
  return scenario.steps[scenario.steps.length - 1] ?? 0
}
