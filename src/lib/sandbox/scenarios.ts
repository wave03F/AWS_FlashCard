import type { Scenario } from './types'

/** The traffic ramp of the Flash Sale brief: 50 → 4,000 req/s, 1.2 s per step. */
export const DEFAULT_STEPS = [50, 400, 800, 1600, 2400, 4000]

const COMMON = { revenuePerOrder: 650, conversion: 0.46, stepMs: 1200 } as const
const BASICS = { ...COMMON, track: 'basics' } as const
const TOUR = { ...COMMON, track: 'tour' } as const
const REFERENCE = { ...COMMON, track: 'reference' } as const
const SECURITY = { ...COMMON, track: 'security' } as const

/**
 * The learning path: each scenario adds one idea on top of the ones before, and the last one
 * needs all of them. Every scenario has at least one design that passes within budget; the
 * tests in src/__tests__/scenarios.test.ts check that with the real engine.
 */
export const HELLO: Scenario = {
  ...BASICS,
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
  ...BASICS,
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
  ...BASICS,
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
  ...BASICS,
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
  ...BASICS,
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
  ...BASICS,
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
  ...BASICS,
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
  ...BASICS,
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

// --- Service tour: each level makes the learner use a group of services, and the traffic must reach them. ---

export const TOUR_EDGE: Scenario = {
  ...TOUR,
  id: 'tour-edge',
  level: 9,
  title: 'ทัวร์ 1: ทางเข้าของระบบ',
  story:
    'บริษัทเปิดเว็บและแอปแชต ต้องมีทั้งชื่อโดเมน CDN และ load balancer สองแบบ: ALB สำหรับเว็บ (HTTP) และ NLB สำหรับแอปแชต (TCP) ลองต่อให้ครบทั้งหมดและให้ traffic ไหลผ่านทุกตัว',
  normalRps: 800,
  steps: [200, 800, 2000, 4000, 6000, 8000],
  budget: 140,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['Route 53', 'CloudFront', 'ALB', 'NLB'],
  lesson:
    'ALB เข้าใจ HTTP และเลือกเส้นทางตามเนื้อหา NLB ทำงานระดับ TCP เร็วและรับโหลดสูงมาก เหมาะกับแอปที่ไม่ใช่เว็บ ส่วน CloudFront ลดโหลดที่ต้นทาง',
  hint: 'Route 53 แตกเป็น 2 สาย: CloudFront → ALB → EC2 และ NLB → EC2 อย่าลืมเปิด ASG ให้ EC2',
  requires: ['route53', 'cloudfront', 'alb', 'nlb'],
}

export const TOUR_COMPUTE: Scenario = {
  ...TOUR,
  id: 'tour-compute',
  level: 10,
  title: 'ทัวร์ 2: เลือกขนาดของ compute',
  story:
    'ทีมต้องรันงานหลายแบบ: เว็บหลัก งานภายในที่เบา งานหนักที่ต้องการเครื่องใหญ่ และฟังก์ชันสั้น ๆ ตามคำขอ ลองใช้ compute ทั้ง 4 แบบให้เหมาะกับงาน',
  normalRps: 800,
  steps: [100, 400, 800, 1200, 1500, 1800],
  budget: 150,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['t3.micro', 't3.small', 'm6i.large', 'Lambda'],
  lesson:
    'เครื่องใหญ่ขึ้นรับงานได้มากขึ้นแต่ราคาก็ขึ้น เครื่องเล็กหลายตัวหลัง ASG ยืดหยุ่นกว่า ส่วน Lambda ไม่ต้องดูแลเครื่อง แต่มี cold start ในคำขอแรก',
  hint: 'ใช้ Route 53 แยกไป ALB (ต่อ EC2 ทั้ง 3 ขนาด) และไป Lambda ตรง ๆ เปิด ASG ที่ t3.small',
  requires: ['ec2_micro', 'ec2_small', 'ec2_large', 'lambda'],
}

export const TOUR_DATABASE: Scenario = {
  ...TOUR,
  id: 'tour-database',
  level: 11,
  title: 'ทัวร์ 3: ฐานข้อมูล 4 แบบ',
  story:
    'ระบบเดียวเก็บข้อมูลหลายประเภท: ข้อมูลหลักที่ต้องไม่หาย ข้อมูลที่โตเร็ว ข้อมูลที่รับโหลดสูง และข้อมูลทดลอง ลองต่อฐานข้อมูลทั้ง 4 แบบและเปรียบเทียบความจุกับราคา',
  normalRps: 1000,
  steps: [100, 500, 1000, 2000, 3000, 4000],
  budget: 360,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['RDS Single-AZ', 'RDS Multi-AZ', 'Aurora', 'DynamoDB'],
  lesson:
    'RDS เหมาะกับงาน SQL ทั่วไป Multi-AZ แลกราคาเป็นความทนทาน Aurora รับโหลดได้มากกว่าแต่แพงกว่า DynamoDB เป็น NoSQL ที่รับโหลดสูงมากในราคาย่อมเยา',
  hint: 'ต่อ EC2 (ASG) ไปที่ฐานข้อมูลทั้ง 4 ตัว traffic จะถูกแบ่งเท่า ๆ กัน ดูว่าตัวไหนรับโหลดของตัวเองไหวหรือไม่',
  requires: ['rds_single', 'rds_multi', 'aurora', 'dynamodb'],
}

export const TOUR_STORAGE: Scenario = {
  ...TOUR,
  id: 'tour-storage',
  level: 12,
  title: 'ทัวร์ 4: ที่เก็บข้อมูลและ cache',
  story:
    'เว็บต้องเก็บรูปสินค้า แชร์ไฟล์ระหว่างเครื่อง และเร่งความเร็วด้วย cache ลองใช้ S3, EFS และ ElastiCache ให้ครบ',
  normalRps: 800,
  steps: [100, 400, 800, 1500, 2200, 3000],
  budget: 240,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['S3', 'EFS', 'ElastiCache', 'Object vs File storage'],
  lesson:
    'S3 เก็บไฟล์แบบ object ราคาถูกและรับโหลดสูง EFS เป็นไฟล์ระบบที่หลายเครื่องเมานต์ร่วมกัน ความจุต่อหน่วยน้อยกว่าและแพงกว่ามาก Cache ลดงานของ database',
  hint: 'EC2 ต่อไปที่ S3, EFS และ ElastiCache โดย ElastiCache ต่อไปที่ database อีกชั้น',
  requires: ['s3', 'efs', 'elasticache'],
}

export const TOUR_INTEGRATION: Scenario = {
  ...TOUR,
  id: 'tour-integration',
  level: 13,
  title: 'ทัวร์ 5: API และข้อความ',
  story:
    'แอปรับคำสั่งซื้อผ่าน API เมื่อมีออเดอร์ต้องแจ้งทั้งอีเมลและคิวประมวลผลเบื้องหลัง ลองต่อ API Gateway, SNS และ SQS',
  normalRps: 2500,
  steps: [200, 1000, 2500, 4500, 6500, 8000],
  budget: 90,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['API Gateway', 'SNS', 'SQS', 'Decoupling'],
  lesson:
    'API Gateway เป็นประตูหน้าของ API SNS ส่งข่าวเดียวถึงหลายปลายทางพร้อมกัน (fan-out) SQS พักงานไว้ให้ทำทีหลัง ทำให้ส่วนหน้าและส่วนหลังไม่ผูกกัน',
  hint: 'API Gateway → Lambda → SNS แล้วแตกไป SQS และ Lambda อีกตัว จาก SQS ต่อ Lambda ไปที่ DynamoDB',
  requires: ['api_gateway', 'sqs', 'sns'],
}

export const TOUR_ALL: Scenario = {
  ...TOUR,
  id: 'tour-all',
  level: 14,
  title: 'ทัวร์ 6: ครบทุก service (ด่านปิด)',
  story:
    'ด่านสุดท้ายของทัวร์: สร้างระบบที่ใช้ทั้ง 18 service ในแผนภาพเดียวและให้ traffic ไหลถึงทุกตัว นี่เป็นด่านฝึกให้รู้จักทุกชิ้น ไม่ใช่แบบที่แนะนำให้ใช้จริง',
  normalRps: 800,
  steps: [100, 300, 600, 1000, 1500, 2000],
  budget: 650,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['รวมทุก service', 'เลือกให้เหมาะกับงาน'],
  lesson:
    'ระบบจริงไม่ควรใส่ทุก service เพียงเพื่อให้ครบ ให้เลือกเท่าที่โจทย์ต้องการ ด่านนี้เป็นทัวร์เพื่อให้เห็นหน้าที่ของแต่ละชิ้นและเส้นทางของ request',
  hint: 'แบ่งเป็นหลายสายที่แตกจาก Route 53: CDN → S3/ALB, NLB, และ API Gateway → Lambda → SNS → SQS/Lambda',
  requires: [
    'route53', 'cloudfront', 'alb', 'nlb', 'ec2_micro', 'ec2_small', 'ec2_large', 'lambda', 'rds_single', 'rds_multi',
    'aurora', 'dynamodb', 'elasticache', 's3', 'efs', 'api_gateway', 'sqs', 'sns',
  ],
}

// --- Reference architectures: common patterns on AWS, each as a puzzle with the services it is built from. ---

export const REF_STATIC: Scenario = {
  ...REFERENCE,
  id: 'ref-static',
  level: 15,
  title: 'เว็บ static บน S3 + CloudFront',
  story:
    'เว็บแนะนำสินค้าเป็นไฟล์ HTML/รูปล้วน ไม่มีเซิร์ฟเวอร์ แต่ตอนออกข่าวใหญ่คนเข้าหลักแสนต่อวินาที เก็บไฟล์ไว้ใน S3 อย่างเดียวจะรับไม่ไหว',
  normalRps: 20000,
  steps: [5000, 20000, 50000, 90000, 120000, 150000],
  budget: 30,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['Static website', 'S3', 'CloudFront', 'Origin'],
  lesson:
    'รูปแบบเว็บ static ที่ถูกและทนที่สุดบน AWS คือ S3 เป็นต้นทาง ส่วน CloudFront อยู่หน้าเพื่อเก็บสำเนาไว้ใกล้ผู้ใช้ ไม่มีเซิร์ฟเวอร์ให้ดูแลและขยายได้เอง',
  hint: 'Route 53 → CloudFront → S3 ลองเอา CloudFront ออกแล้วดูว่า S3 รับ 150,000 req/s ไหวหรือไม่',
  requires: ['route53', 'cloudfront', 's3'],
}

export const REF_THREE_TIER: Scenario = {
  ...REFERENCE,
  id: 'ref-three-tier',
  level: 16,
  title: 'เว็บแอป 3 ชั้น (Three-tier)',
  story:
    'ระบบจองห้องพักมีส่วนหน้าเว็บ ส่วนตรรกะ และฐานข้อมูล แยกเป็นชั้นชัดเจน ต้องรับช่วงวันหยุดยาวและห้ามมีจุดที่พังแล้วล่มทั้งระบบ',
  normalRps: 800,
  steps: [200, 600, 1200, 1800, 2100, 2400],
  budget: 170,
  acceptableDowntime: 'ห้ามล่ม: ต้องไม่มี single point of failure',
  concepts: ['Three-tier', 'ALB + ASG', 'RDS Multi-AZ', 'No SPOF'],
  lesson:
    'รูปแบบพื้นฐานที่สุดของเว็บแอป: load balancer, เซิร์ฟเวอร์หลาย instance ใน Auto Scaling Group และฐานข้อมูล Multi-AZ แต่ละชั้นขยายและสำรองได้อิสระ',
  hint: 'Route 53 → ALB → t3.small (ASG 2–6) → RDS Multi-AZ',
  requires: ['route53', 'alb', 'ec2_small', 'rds_multi'],
  requireNoSpof: true,
}

export const REF_SERVERLESS_API: Scenario = {
  ...REFERENCE,
  id: 'ref-serverless-api',
  level: 17,
  title: 'REST API แบบ serverless',
  story:
    'แอปมือถือเรียก API เช็กสถานะออเดอร์ ปริมาณขึ้นลงมาก ทีมมีสามคนและไม่อยากดูแลเซิร์ฟเวอร์ ต้องจ่ายตามการใช้งานจริง',
  normalRps: 2500,
  steps: [200, 1000, 2500, 4500, 6500, 8000],
  budget: 70,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['API Gateway', 'Lambda', 'DynamoDB', 'Serverless API'],
  lesson:
    'API Gateway + Lambda + DynamoDB เป็นรูปแบบ serverless ที่ใช้บ่อยที่สุด ไม่มีเครื่องให้ดูแล แต่ทุกชิ้นยังมีขีดจำกัด และฐานข้อมูลต้องรับ rate ที่ Lambda ส่งต่อได้ จึงใช้ DynamoDB แทน RDS',
  hint: 'Route 53 → API Gateway → Lambda → DynamoDB ลองเปลี่ยนปลายทางเป็น RDS เพื่อดูว่าอะไรเกิดขึ้น',
  requires: ['route53', 'api_gateway', 'lambda', 'dynamodb'],
}

export const REF_QUEUE_BUFFER: Scenario = {
  ...REFERENCE,
  id: 'ref-queue-buffer',
  level: 18,
  title: 'คิวพักงานหน้าฐานข้อมูล (Queue-based load leveling)',
  story:
    'ระบบรับออเดอร์เขียนลงฐานข้อมูล RDS ตัวเดียว ช่วงแคมเปญคำสั่งซื้อเข้ามาเป็นระลอก ฐานข้อมูลรับไม่ทัน ทั้งที่งานบางส่วนรอได้',
  normalRps: 500,
  steps: [100, 400, 800, 1200, 1500, 1600],
  budget: 100,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['SQS', 'Load leveling', 'Decoupling', 'RDS'],
  lesson:
    'คิว (SQS) คั่นระหว่างส่วนรับคำสั่งกับส่วนเขียนข้อมูล ทำให้ฐานข้อมูลเห็นโหลดที่เรียบกว่าตอนมีระลอก (ในเกมนี้คิวเลื่อนงานครึ่งหนึ่งไปทำทีหลังและไม่ทำหาย) แลกกับผลลัพธ์ที่ไม่ทันที',
  hint: 'Route 53 → API Gateway → Lambda → SQS → Lambda (ตัวเขียน) → RDS ลองเอา SQS ออกแล้วดู RDS',
  requires: ['route53', 'api_gateway', 'lambda', 'sqs', 'rds_single'],
}

export const REF_FANOUT: Scenario = {
  ...REFERENCE,
  id: 'ref-fanout',
  level: 19,
  title: 'แจ้งเตือนแบบ fan-out',
  story:
    'เมื่อมีออเดอร์ใหม่ ระบบต้องส่งอีเมล เก็บประวัติลง S3 และส่งงานเข้าคิวประมวลผลพร้อมกัน โดยไม่ให้ส่วนรับออเดอร์ต้องรู้จักปลายทางเหล่านี้',
  normalRps: 2000,
  steps: [300, 1000, 2500, 4000, 5000, 6000],
  budget: 100,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['SNS', 'Fan-out', 'SQS', 'Event-driven'],
  lesson:
    'SNS ส่งสำเนาข่าวเดียวให้ทุกปลายทาง ปลายทางจึงต้องรับโหลดเต็มจำนวนได้ทุกตัว ปลายทางที่เล็กเกินไป (เช่นเซิร์ฟเวอร์เดี่ยว) จะล่มก่อน จึงมักใช้ Lambda หรือคิวรับแทน',
  hint: 'API Gateway → Lambda → SNS แล้วแยกเป็น SQS → Lambda → DynamoDB, Lambda (อีเมล) และ S3',
  requires: ['api_gateway', 'lambda', 'sns', 'sqs', 'dynamodb', 's3'],
}

export const REF_PHOTO: Scenario = {
  ...REFERENCE,
  id: 'ref-photo',
  level: 20,
  title: 'เว็บแชร์รูปภาพ',
  story:
    'แอปแชร์รูปมีผู้ใช้เปิดดูฟีดพร้อมกันหลายพัน รูปเก็บเป็นไฟล์ ส่วนข้อมูลผู้ใช้เก็บในฐานข้อมูลที่ถูกถามซ้ำบ่อย และห้ามล่ม',
  normalRps: 2000,
  steps: [500, 1500, 3000, 4500, 5500, 6000],
  budget: 230,
  acceptableDowntime: 'ห้ามล่ม: ต้องไม่มี single point of failure',
  concepts: ['CDN + S3', 'Cache-aside', 'ASG', 'Multi-AZ'],
  lesson:
    'รูปแบบเว็บที่ใช้จริง: CloudFront ดูดโหลดที่ขอบ, S3 เก็บรูป, เว็บหลาย instance หลัง ALB, ElastiCache ลดงานของฐานข้อมูล และ RDS Multi-AZ กันพัง',
  hint: 'Route 53 → CloudFront → ALB → EC2 (ASG) แล้วแตกไป S3 กับ ElastiCache → RDS Multi-AZ',
  requires: ['cloudfront', 'alb', 'ec2_small', 's3', 'elasticache', 'rds_multi'],
  requireNoSpof: true,
}

export const REF_SHARED_FILES: Scenario = {
  ...REFERENCE,
  id: 'ref-shared-files',
  level: 21,
  title: 'เว็บ CMS ที่หลายเครื่องใช้ไฟล์ร่วมกัน',
  story:
    'เว็บข่าวรันบนหลายเซิร์ฟเวอร์ ต้องเห็นไฟล์อัปโหลดชุดเดียวกันแบบโฟลเดอร์ปกติ (ไม่ใช่ object) และห้ามมีเครื่องไหนเป็นจุดที่พังแล้วล่มทั้งระบบ',
  normalRps: 2500,
  steps: [500, 1500, 3000, 4500, 5500, 6000],
  budget: 300,
  acceptableDowntime: 'ห้ามล่ม: ต้องไม่มี single point of failure',
  concepts: ['EFS', 'Shared file system', 'ASG', 'RDS Multi-AZ'],
  lesson:
    'เมื่อหลาย instance ต้องอ่านเขียนไฟล์ชุดเดียวกัน ใช้ EFS เมานต์ร่วมกัน (S3 เป็น object ไม่ใช่ไฟล์ระบบ) ต้นทุนต่อหน่วยสูงกว่า S3 มาก จึงใช้เมื่อจำเป็นเท่านั้น',
  hint: 'Route 53 → ALB → m6i.large (ASG 2–4) แล้วต่อไป EFS และ RDS Multi-AZ',
  requires: ['alb', 'ec2_large', 'efs', 'rds_multi'],
  requireNoSpof: true,
}

export const REF_INGEST: Scenario = {
  ...REFERENCE,
  id: 'ref-ingest',
  level: 22,
  title: 'รับข้อมูลจากอุปกรณ์จำนวนมาก (Ingestion)',
  story:
    'อุปกรณ์เซนเซอร์หลายหมื่นเครื่องส่งข้อมูลเข้ามาทาง TCP พร้อมกัน ต้องรับให้ทัน พักไว้ในคิว แล้วค่อยบันทึกลงฐานข้อมูลและเก็บไฟล์ดิบไว้ใน S3',
  normalRps: 10000,
  steps: [1000, 5000, 10000, 20000, 25000, 30000],
  budget: 220,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['NLB', 'Ingestion', 'SQS', 'DynamoDB + S3'],
  lesson:
    'การรับข้อมูลปริมาณมากมักเริ่มจาก NLB (TCP, รับโหลดสูง) ต่อกับ compute ที่ขยายได้ แล้วพักงานในคิวก่อนเขียนลงที่เก็บข้อมูล ทำให้ส่วนรับกับส่วนเก็บโตแยกกันได้',
  hint: 'Route 53 → NLB → m6i.large (ASG 2–20) → SQS → Lambda → DynamoDB และ S3',
  requires: ['nlb', 'ec2_large', 'sqs', 'lambda', 'dynamodb', 's3'],
}

// --- Security: some of the traffic is an attack. Security services stop the kind of attack they know. ---

export const SEC_DDOS: Scenario = {
  ...SECURITY,
  id: 'sec-ddos',
  level: 23,
  title: 'เว็บถูก DDoS',
  story:
    'เว็บของคุณกลายเป็นเป้าของกลุ่มที่ส่ง traffic ท่วมเข้ามา 95% ของทุก request เป็นการโจมตี ผู้ใช้จริงมีแค่หลักพัน ถ้าสู้ด้วยการเพิ่มเครื่องอย่างเดียวจะแพงเกินงบ',
  normalRps: 800,
  steps: [3000, 12000, 30000, 60000, 90000, 120000],
  budget: 150,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['DDoS', 'Shield', 'Volumetric attack', 'CloudFront'],
  lesson:
    'การโจมตีแบบท่วม (volumetric) ควรถูกกรองที่ด่านหน้าสุดด้วย Shield ก่อนถึงระบบ ไม่ใช่รับไว้แล้วขยายเครื่องตาม ซึ่งแพงกว่ามากและ ALB ก็มีขีดจำกัดของตัวเอง uptime วัดจากผู้ใช้จริงเท่านั้น',
  hint: 'Route 53 → Shield → CloudFront → ALB → t3.small (ASG 2–8) → RDS ลองเอา Shield ออกแล้วดูว่า ALB รับไหวไหม',
  attack: { share: 0.95, kind: 'volumetric' },
  requires: ['shield', 'alb', 'ec2_small'],
}

export const SEC_WAF: Scenario = {
  ...SECURITY,
  id: 'sec-waf',
  level: 24,
  title: 'บอทยิง request ขยะ',
  story:
    'เว็บถูกบอทและสคริปต์ยิง request ที่หน้าตาเหมือนผู้ใช้จริง 95% ของ traffic ไม่ใช่คนจริง Shield ไม่ช่วยมากเพราะไม่ใช่การท่วมแบบธรรมดา',
  normalRps: 2000,
  steps: [2000, 8000, 20000, 40000, 60000, 80000],
  budget: 170,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['WAF', 'Application attack', 'Bots', 'Layer 7'],
  lesson:
    'WAF กรอง request ระดับแอป (layer 7) ได้ดีกว่า Shield ต้องวางหน้า load balancer เพื่อให้ ALB และเซิร์ฟเวอร์เห็นแต่ request ที่ผ่านแล้ว ถูกกว่าการขยายเครื่องรับขยะ',
  hint: 'Route 53 → WAF → ALB → t3.small (ASG 2–20) → RDS Multi-AZ',
  attack: { share: 0.95, kind: 'application' },
  requires: ['waf', 'alb', 'rds_multi'],
}

export const SEC_AUTH: Scenario = {
  ...SECURITY,
  id: 'sec-auth',
  level: 25,
  title: 'API ที่ต้อง login',
  story:
    'API ของแอปธนาคารต้องให้เฉพาะผู้ใช้ที่ login แล้วเรียกได้ แต่มีสคริปต์ยิงเข้ามาโดยไม่มีตัวตนเลย 90% ของ traffic API Gateway รับได้แค่หลักหมื่น',
  normalRps: 4000,
  steps: [1000, 5000, 10000, 18000, 25000, 30000],
  budget: 80,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['Cognito', 'Authentication', 'API Gateway', 'Unauthenticated requests'],
  lesson:
    'ตรวจตัวตนก่อนถึง backend ด้วย Cognito ทำให้ request นิรนามถูกตัดทิ้งตั้งแต่ด่านหน้า ไม่ไปกิน API Gateway, Lambda และฐานข้อมูล (ในเกมนี้ Cognito ตัดได้ 80% ของ request ที่ไม่มีตัวตน)',
  hint: 'Route 53 → Cognito → API Gateway → Lambda → DynamoDB',
  attack: { share: 0.9, kind: 'application' },
  requires: ['cognito', 'api_gateway', 'lambda', 'dynamodb'],
}

export const SEC_ENCRYPT: Scenario = {
  ...SECURITY,
  id: 'sec-encrypt',
  level: 26,
  title: 'เข้ารหัสข้อมูลลูกค้าด้วย KMS',
  story:
    'ระบบเก็บข้อมูลลูกค้าและไฟล์เอกสารบัตรประชาชน ข้อกำหนดบังคับให้ข้อมูลที่เก็บต้องเข้ารหัสด้วยกุญแจที่คุมสิทธิ์ได้ และห้ามมีจุดที่พังแล้วล่มทั้งระบบ',
  normalRps: 1500,
  steps: [300, 1000, 2000, 3000, 3600, 4000],
  budget: 180,
  acceptableDowntime: 'ห้ามล่ม: ต้องไม่มี single point of failure',
  concepts: ['KMS', 'Encryption at rest', 'S3', 'RDS Multi-AZ'],
  lesson:
    'KMS เก็บและคุมกุญแจที่ S3 และ RDS ใช้เข้ารหัสข้อมูลที่เก็บ ทุกการเข้าหรือถอดรหัสคือการเรียก KMS ซึ่งมีโควตาต่อวินาที จึงต้องนับเป็นส่วนหนึ่งของ traffic (ในเกมนี้ KMS รับ request ที่แอปส่งไปหาเหมือน service อื่น)',
  hint: 'Route 53 → ALB → t3.small (ASG 2–6) แล้วต่อไป RDS Multi-AZ, S3 และ KMS',
  requires: ['kms', 's3', 'rds_multi', 'alb'],
  requireNoSpof: true,
}

export const SEC_SECRETS: Scenario = {
  ...SECURITY,
  id: 'sec-secrets',
  level: 27,
  title: 'เก็บรหัสผ่านฐานข้อมูลใน Secrets Manager',
  story:
    'ทีมเคยฝังรหัสผ่านฐานข้อมูลไว้ในโค้ด Lambda แล้วหลุดขึ้น GitHub ตอนนี้ต้องย้ายไปเก็บใน Secrets Manager และให้ Lambda ดึงตอนทำงาน',
  normalRps: 2500,
  steps: [300, 1000, 2500, 4000, 5000, 6000],
  budget: 170,
  acceptableDowntime: 'ไม่ควรล่ม',
  concepts: ['Secrets Manager', 'Credentials', 'Aurora', 'Least privilege'],
  lesson:
    'อย่าฝัง secret ในโค้ด ให้เก็บใน Secrets Manager แล้วดึงมาตอนทำงาน มีโควตาและค่าใช้จ่ายต่อการเรียก จึงควร cache secret ไว้ใน Lambda แทนการเรียกทุก request',
  hint: 'Route 53 → API Gateway → Lambda แล้วต่อไป Secrets Manager และ Aurora',
  requires: ['secrets_manager', 'api_gateway', 'lambda', 'aurora'],
}

export const SEC_LAYERED: Scenario = {
  ...SECURITY,
  id: 'sec-layered',
  level: 28,
  title: 'ป้องกันหลายชั้น (Defense in depth)',
  story:
    'ระบบขายตั๋วถูกโจมตี 90% ของ traffic เป็น request ขยะ ต้องกรองที่ขอบ ใช้ CDN ลดโหลด แยกชั้น เข้ารหัสข้อมูล และห้ามมีจุดที่พังแล้วล่มทั้งระบบ ใช้ทุกอย่างที่เรียนมา',
  normalRps: 4000,
  steps: [2000, 10000, 25000, 40000, 50000, 60000],
  budget: 230,
  acceptableDowntime: 'ห้ามล่ม: ต้องไม่มี single point of failure',
  concepts: ['Defense in depth', 'Shield + WAF', 'KMS', 'Multi-AZ'],
  lesson:
    'ความปลอดภัยไม่ได้มาจากชิ้นเดียว แต่มาจากหลายชั้นซ้อนกัน: Shield และ WAF กรองที่ขอบ, CloudFront ลดโหลด, ALB และ ASG กระจายงาน, Multi-AZ กันพัง และ KMS เข้ารหัสข้อมูลที่เก็บ',
  hint: 'Route 53 → Shield → WAF → CloudFront → ALB → t3.small (ASG 2–6) → RDS Multi-AZ และ KMS',
  attack: { share: 0.9, kind: 'application' },
  requires: ['shield', 'waf', 'cloudfront', 'alb', 'ec2_small', 'rds_multi', 'kms'],
  requireNoSpof: true,
}

/** In learning order. */
export const SCENARIOS: readonly Scenario[] = [
  HELLO, SCALE_OUT, HIGH_AVAILABILITY, FLASH_SALE, CACHE, SERVERLESS, CDN, FINAL_BOSS,
  TOUR_EDGE, TOUR_COMPUTE, TOUR_DATABASE, TOUR_STORAGE, TOUR_INTEGRATION, TOUR_ALL,
  REF_STATIC, REF_THREE_TIER, REF_SERVERLESS_API, REF_QUEUE_BUFFER, REF_FANOUT, REF_PHOTO, REF_SHARED_FILES, REF_INGEST,
  SEC_DDOS, SEC_WAF, SEC_AUTH, SEC_ENCRYPT, SEC_SECRETS, SEC_LAYERED,
]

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
