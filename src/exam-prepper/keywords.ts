/**
 * Keyword highlighting for Exam Prepper study mode.
 *
 * Two sources are combined:
 * - CLUES: a fixed list of phrases that show up across AWS exams ("LEAST operational
 *   overhead", "real time" ...), each with a bilingual hint about what it usually points to.
 * - The question's own `keywords` from the .txt file (the phrases that decide that answer).
 */

export interface Clue {
  id: string
  /** Case-insensitive pattern; matched on word boundaries. */
  pattern: RegExp
  en: string
  th: string
}

const clue = (id: string, source: string, en: string, th: string): Clue => ({
  id,
  pattern: new RegExp(`\\b(?:${source})\\b`, 'gi'),
  en,
  th,
})

export const CLUES: readonly Clue[] = [
  clue(
    'least-ops',
    'LEAST (?:operational|management|administrative) (?:overhead|effort)|MOST operationally efficient|operationally[- ]efficient',
    'Prefer fully managed or serverless services. Avoid options where you run servers, patch or write glue code.',
    'เลือกบริการแบบ managed หรือ serverless ตัดตัวเลือกที่ต้องดูแลเซิร์ฟเวอร์ แพตช์เอง หรือเขียนโค้ดเชื่อมเอง',
  ),
  clue(
    'least-dev',
    'LEAST (?:amount of )?(?:development|implementation|coding) effort|LEAST effort|minimal (?:development|coding) effort',
    'Pick ready-made features (managed AI services, built-in tools, prompt engineering) over custom code or training a model.',
    'เลือกของสำเร็จรูป (บริการ AI แบบ managed, ฟีเจอร์ในตัว, prompt engineering) แทนการเขียนโค้ดเองหรือเทรนโมเดล',
  ),
  clue(
    'cost',
    'MOST cost[- ]effective(?:ly)?|cost[- ]effective(?:ly)?|lowest (?:possible )?cost|LEAST expensive|minimi[sz]e (?:the )?(?:application )?costs?|lower (?:the )?(?:monthly )?cost|reduce (?:the )?costs?',
    'The cheapest option that still meets every requirement wins: right pricing model, storage class or smaller model.',
    'เลือกตัวที่ถูกที่สุดแต่ยังตรงทุกเงื่อนไข เช่น รูปแบบราคา storage class หรือโมเดลที่เล็กลง',
  ),
  clue(
    'choose',
    'Choose (?:two|three)',
    'Multiple response: select exactly that many options. Each one must be correct on its own.',
    'ข้อแบบเลือกหลายคำตอบ ต้องเลือกให้ครบตามจำนวน และแต่ละตัวต้องถูกในตัวเอง',
  ),
  clue(
    'negative',
    'NOT|EXCEPT',
    'Negative question: look for the option that is false or does not apply.',
    'โจทย์ปฏิเสธ ให้หาตัวเลือกที่ผิดหรือไม่เกี่ยวข้อง',
  ),
  clue(
    'realtime',
    'near real[- ]time|real[- ]time|immediately|instant(?:ly)?|lowest latency(?: possible)?|low latency|within \\d+ (?:seconds|milliseconds)',
    'Needs fast answers: real-time endpoints, streaming or low-latency inference, not batch jobs.',
    'ต้องการผลเร็ว เลือก real-time endpoint, streaming หรือ inference ที่ latency ต่ำ ไม่ใช่งาน batch',
  ),
  clue(
    'batch',
    'not need(?:s)? (?:to (?:access|generate) )?(?:the )?(?:model predictions |responses )?immediately|once (?:each|a|per) (?:day|week|month)|each day|daily|weekly|nightly|periodically|every month|each month',
    'Not urgent or on a schedule: batch processing is usually the cheaper choice.',
    'ไม่เร่งด่วนหรือทำตามรอบเวลา งาน batch มักถูกกว่า',
  ),
  clue(
    'serverless',
    'without (?:managing|provisioning)(?: or managing)? (?:any )?(?:servers|infrastructure|the underlying infrastructure)|serverless|no infrastructure',
    'Serverless or fully managed: Lambda, Fargate, SageMaker Serverless Inference, Amazon Bedrock.',
    'ใช้ serverless หรือ managed เต็มรูปแบบ เช่น Lambda, Fargate, SageMaker Serverless Inference, Amazon Bedrock',
  ),
  clue(
    'ha',
    'highly available|high availability|fault[- ]toleran(?:t|ce)|resilien(?:t|ce)|single point of failure',
    'Spread the workload across multiple Availability Zones (Multi-AZ, Elastic Load Balancing, Auto Scaling).',
    'กระจายงานหลาย Availability Zone เช่น Multi-AZ, Elastic Load Balancing, Auto Scaling',
  ),
  clue(
    'dr',
    'disaster recovery|another (?:AWS )?Region|multiple (?:AWS )?Regions|across Regions',
    'Multi-Region design: backups, replication or a standby copy in a second Region.',
    'ออกแบบหลาย Region เช่น backup, replication หรือระบบสำรองในอีก Region',
  ),
  clue(
    'steady',
    'steady|predictable|1 year|3 years|12 months|36 months|at all times|24 hours a day|long[- ]term',
    'Steady, long-running usage: Reserved Instances or Savings Plans give the biggest discount.',
    'ใช้งานต่อเนื่องยาว ๆ Reserved Instances หรือ Savings Plans ลดราคาได้มากที่สุด',
  ),
  clue(
    'spot',
    'interrupt(?:ed|ion|ions)?|can be stopped|flexible start',
    'Work that can be interrupted fits Spot Instances (up to 90% cheaper).',
    'งานที่หยุดกลางคันได้ เหมาะกับ Spot Instances (ถูกลงได้ถึง 90%)',
  ),
  clue(
    'variable',
    'unpredictable|spiky|cannot predict|variable|fluctuat(?:e|es|ing)',
    'Unpredictable load: On-Demand pricing and Auto Scaling, no long commitment.',
    'โหลดคาดเดาไม่ได้ ใช้ On-Demand และ Auto Scaling ไม่ผูกสัญญายาว',
  ),
  clue(
    'compliance',
    'complian(?:ce|t)|regulat(?:ory|ions|ion)|audit(?:s|ing|or|ors)?',
    'Compliance clues: AWS Artifact (AWS reports), Audit Manager (collect evidence), Config (rules), CloudTrail (API history).',
    'เรื่อง compliance: AWS Artifact (รายงานของ AWS), Audit Manager (เก็บหลักฐาน), Config (ตรวจกฎ), CloudTrail (ประวัติ API)',
  ),
  clue(
    'api-log',
    'API calls?|who (?:made|deleted|changed)|records? of (?:the )?actions|user activity|unauthorized (?:access|users)',
    'Who did what and when: AWS CloudTrail records API calls.',
    'ใครทำอะไรเมื่อไร ดูจาก AWS CloudTrail ที่บันทึก API call',
  ),
  clue(
    'sensitive',
    'sensitive (?:data|information|customer data)|personally identifiable information|PII|personal (?:data|information)',
    'Sensitive data: Macie finds it in S3, Bedrock Guardrails and Comprehend can detect or mask PII.',
    'ข้อมูลอ่อนไหว: Macie หาใน S3 ส่วน Bedrock Guardrails และ Comprehend ตรวจหรือปิดบัง PII ได้',
  ),
  clue(
    'private',
    'not (?:travel|traverse) (?:across|over) the (?:public )?internet|private (?:connection|access|network)|without internet access|no internet|internet exposure',
    'Keep traffic private: AWS PrivateLink or VPC endpoints.',
    'ไม่ให้ทราฟฟิกออกอินเทอร์เน็ต ใช้ AWS PrivateLink หรือ VPC endpoint',
  ),
  clue(
    'encrypt',
    'encrypt(?:ed|ion|s)?|encryption keys?|customer managed keys?',
    'Encryption keys are created and managed in AWS KMS (CloudHSM for dedicated hardware).',
    'คีย์เข้ารหัสสร้างและจัดการใน AWS KMS (ถ้าต้องการฮาร์ดแวร์เฉพาะใช้ CloudHSM)',
  ),
  clue(
    'access',
    'least privilege|restrict (?:employee )?access|only authorized|permissions?',
    'Access control: IAM users, roles and policies with least privilege.',
    'ควบคุมสิทธิ์ด้วย IAM user, role และ policy ตามหลัก least privilege',
  ),
  clue(
    'hallucination',
    'hallucinat(?:e|es|ion|ions|ing)|factual(?:ly)?|incorrect (?:information|numbers)',
    'Ground the model in real data (RAG, Knowledge Bases) and lower the temperature.',
    'ให้โมเดลอิงข้อมูลจริง (RAG, Knowledge Bases) และลด temperature',
  ),
  clue(
    'bias',
    'bias(?:ed)?|fair(?:ness|ly)?|demographics?|discriminat(?:e|ion|ory)',
    'Fairness: diverse, balanced data and SageMaker Clarify to measure bias.',
    'ความเป็นธรรม: ใช้ข้อมูลหลากหลายและสมดุล วัด bias ด้วย SageMaker Clarify',
  ),
  clue(
    'explain',
    'explain(?:able|ability)?|transparen(?:t|cy)|interpretab(?:le|ility)',
    'Explainability: SageMaker Clarify (feature attributions), Model Cards, or a simpler model.',
    'อธิบายได้: SageMaker Clarify (ค่า feature attribution), Model Cards หรือใช้โมเดลที่ง่ายกว่า',
  ),
  clue(
    'drift',
    'drift(?:s|ed)?|degrad(?:e|ed|es)|less accurate over time|over time',
    'Watch production models with SageMaker Model Monitor and retrain on fresh data.',
    'เฝ้าดูโมเดลที่ใช้งานจริงด้วย SageMaker Model Monitor แล้วเทรนใหม่ด้วยข้อมูลล่าสุด',
  ),
  clue(
    'unlabeled',
    'unlabeled|not have labeled|without (?:any )?(?:prior )?labeled|no labeled',
    'No labels: unsupervised learning (clustering) or continued pre-training.',
    'ไม่มี label: ใช้ unsupervised learning (clustering) หรือ continued pre-training',
  ),
  clue(
    'labeled',
    'labeled',
    'Labeled data means supervised learning or fine-tuning; SageMaker Ground Truth helps create labels.',
    'มี label แปลว่าใช้ supervised learning หรือ fine-tuning ส่วน SageMaker Ground Truth ช่วยติด label',
  ),
  clue(
    'deterministic',
    'deterministic|consistent responses|same input|more consistent',
    'Same answer every time: lower the temperature (toward 0).',
    'อยากได้คำตอบเหมือนเดิมทุกครั้ง ให้ลด temperature (เข้าใกล้ 0)',
  ),
  clue(
    'creative',
    'creative|diverse (?:and more creative )?outputs|more diverse',
    'More variety: raise temperature or top p.',
    'อยากได้คำตอบหลากหลาย ให้เพิ่ม temperature หรือ top p',
  ),
  clue(
    'fresh-data',
    'updated (?:frequently|daily|weekly)|frequently updated|most recent data|rapidly changing|near real time experience|company(?:’|\')s? (?:private )?data|internal documents|private data sources',
    'Use company or changing data at query time: RAG with Amazon Bedrock Knowledge Bases, no retraining needed.',
    'ใช้ข้อมูลบริษัทหรือข้อมูลที่เปลี่ยนบ่อยตอนถาม: RAG กับ Amazon Bedrock Knowledge Bases ไม่ต้องเทรนใหม่',
  ),
  clue(
    'harmful',
    'harmful|toxic(?:ity)?|inappropriate|undesirable|offensive',
    'Filter unsafe content with Amazon Bedrock Guardrails (or Comprehend toxicity detection).',
    'กรองเนื้อหาไม่เหมาะสมด้วย Amazon Bedrock Guardrails (หรือ Comprehend toxicity detection)',
  ),
  clue(
    'human-review',
    'human review|human-in-the-loop|human analysts|reviewed by humans',
    'Human review of predictions: Amazon Augmented AI (A2I).',
    'ให้คนตรวจผลทำนาย ใช้ Amazon Augmented AI (A2I)',
  ),
  clue(
    'no-code',
    'without writing (?:any )?code|no[- ]code|minimal ML knowledge|coding experience|minimal programming',
    'No-code ML: SageMaker Canvas. Help with code: Amazon Q Developer.',
    'ML แบบไม่เขียนโค้ด: SageMaker Canvas ถ้าต้องการผู้ช่วยเขียนโค้ด: Amazon Q Developer',
  ),
  clue(
    'global',
    'around the world|global(?:ly)? (?:users|customers)|worldwide|different countries',
    'Users far away: CloudFront and edge locations cut latency; check data residency rules per country.',
    'ผู้ใช้อยู่ไกล: CloudFront และ edge location ลด latency และต้องดูกฎ data residency ของแต่ละประเทศ',
  ),
  clue(
    'hybrid',
    'on[- ]premises|hybrid|data center',
    'On-premises links: Direct Connect, Site-to-Site VPN, Storage Gateway, Outposts.',
    'เชื่อมกับ on-premises: Direct Connect, Site-to-Site VPN, Storage Gateway, Outposts',
  ),
  clue(
    'migrate',
    'migrat(?:e|es|ing|ion)',
    'Migration tools: Migration Hub, Application Migration Service, DMS, Snow Family for large offline transfers.',
    'เครื่องมือย้ายระบบ: Migration Hub, Application Migration Service, DMS และ Snow Family สำหรับข้อมูลก้อนใหญ่',
  ),
  clue(
    'big-data',
    'petabytes?|terabytes?|exabytes?|limited (?:network )?bandwidth',
    'Very large data or slow links: AWS Snow Family moves data offline.',
    'ข้อมูลใหญ่มากหรือเน็ตช้า ใช้ AWS Snow Family ขนข้อมูลแบบออฟไลน์',
  ),
  clue(
    'shared',
    'shared responsibility|responsib(?:le|ility) (?:for|of)',
    'Shared responsibility: AWS secures the cloud itself; the customer secures what they put in it (data, IAM, OS on EC2).',
    'Shared responsibility: AWS ดูแลความปลอดภัยของคลาวด์ ลูกค้าดูแลสิ่งที่วางบนคลาวด์ (ข้อมูล, IAM, OS บน EC2)',
  ),
  clue(
    'vector',
    'vectors?|embeddings?|similarity search(?:es)?|nearest neighbor',
    'Vector search: OpenSearch Service, Aurora PostgreSQL (pgvector) or Bedrock Knowledge Bases.',
    'ค้นหาแบบ vector: OpenSearch Service, Aurora PostgreSQL (pgvector) หรือ Bedrock Knowledge Bases',
  ),
  clue(
    'summarize',
    'summar(?:y|ies|ize|izes|izing|ization)|key points',
    'Summaries are a generative AI (LLM) task; ROUGE scores them against references.',
    'การสรุปความเป็นงานของ generative AI (LLM) ประเมินด้วย ROUGE',
  ),
  clue(
    'translate',
    'translat(?:e|es|ion|ions)|other languages|multiple languages',
    'Translation: Amazon Translate; BLEU scores translation quality.',
    'แปลภาษา: Amazon Translate และใช้ BLEU วัดคุณภาพการแปล',
  ),
  clue(
    'speech',
    'speech|audio|voice(?:s|-overs?)?|phone calls?|call recordings|subtitles',
    'Speech to text: Amazon Transcribe. Text to speech: Amazon Polly.',
    'เสียงเป็นข้อความ: Amazon Transcribe ส่วนข้อความเป็นเสียง: Amazon Polly',
  ),
  clue(
    'documents',
    'scanned|PDFs?|forms|extract (?:text|data)',
    'Extract text, forms and tables from documents: Amazon Textract.',
    'ดึงข้อความ ฟอร์ม และตารางจากเอกสาร: Amazon Textract',
  ),
  clue(
    'sentiment',
    'sentiment',
    'Sentiment of text: Amazon Comprehend or an LLM on Amazon Bedrock.',
    'วิเคราะห์ความรู้สึกของข้อความ: Amazon Comprehend หรือ LLM บน Amazon Bedrock',
  ),
  clue(
    'recommend',
    'recommendations?|personali[sz]ed|personali[sz]e',
    'Personalized recommendations: Amazon Personalize.',
    'แนะนำสินค้าแบบเฉพาะบุคคล: Amazon Personalize',
  ),
  clue(
    'forecast',
    'forecast(?:s|ing)?|predict (?:the )?(?:future )?demand|time series',
    'Forecasting uses time series data (SageMaker DeepAR, SageMaker Canvas).',
    'การพยากรณ์ใช้ข้อมูล time series (SageMaker DeepAR, SageMaker Canvas)',
  ),
  clue(
    'accounts',
    'multiple (?:AWS )?accounts|consolidated billing|organization(?:al)? units?',
    'Many accounts: AWS Organizations (consolidated billing, SCPs) and Control Tower.',
    'หลายบัญชี: AWS Organizations (consolidated billing, SCP) และ Control Tower',
  ),
  clue(
    'billing',
    'budgets?|alert(?:s)? when|cost (?:and usage|visibility|reports?)|spending',
    'Cost tools: Budgets sends alerts, Cost Explorer analyzes and forecasts, Cost and Usage Report has the full detail.',
    'เครื่องมือค่าใช้จ่าย: Budgets แจ้งเตือน, Cost Explorer วิเคราะห์และพยากรณ์, Cost and Usage Report ละเอียดที่สุด',
  ),
  clue(
    'attacks',
    'DDoS|SQL injection|cross-site scripting|malicious|threats?|vulnerabilit(?:y|ies)',
    'Attack types: Shield for DDoS, WAF for SQL injection and XSS, GuardDuty for threat detection, Inspector for vulnerabilities.',
    'ประเภทการโจมตี: Shield กัน DDoS, WAF กัน SQL injection/XSS, GuardDuty ตรวจภัยคุกคาม, Inspector หาช่องโหว่',
  ),
  clue(
    'agents',
    'call (?:external )?APIs|invoke (?:the )?appropriate API|take actions|multi-step|orchestrat(?:e|ion)',
    'Taking actions and calling APIs in steps is the job of Amazon Bedrock Agents.',
    'การลงมือทำและเรียก API หลายขั้นตอน เป็นงานของ Amazon Bedrock Agents',
  ),
  clue(
    'prompt-attack',
    'prompt injection|jailbreak|bypass|ignore all previous instructions|manipulated',
    'Prompt attacks: Bedrock Guardrails prompt attack filter and careful prompt templates.',
    'การโจมตีผ่าน prompt: ใช้ prompt attack filter ของ Bedrock Guardrails และ prompt template ที่รัดกุม',
  ),
]

export interface Segment {
  text: string
  /** Set when the segment is one of the question's own keywords. */
  keyword?: boolean
  /** Set when the segment matches (or contains) a general clue. */
  clue?: Clue
}

interface Match {
  start: number
  end: number
  keyword: boolean
  clue?: Clue
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function clueMatches(text: string): Match[] {
  const found: Match[] = []
  for (const c of CLUES) {
    c.pattern.lastIndex = 0
    for (const m of text.matchAll(c.pattern)) {
      // NOT / EXCEPT only count when written in capitals, as the exam does.
      if (c.id === 'negative' && m[0] !== m[0].toUpperCase()) continue
      found.push({ start: m.index, end: m.index + m[0].length, keyword: false, clue: c })
    }
  }
  return found
}

/** The first clue that appears inside `text`, if any. */
export function clueIn(text: string): Clue | undefined {
  return clueMatches(text).sort((a, b) => a.start - b.start)[0]?.clue
}

/**
 * Splits `text` into plain and highlighted segments. Question keywords win over
 * general clues; among overlapping matches the earlier, then longer, one wins.
 */
export function highlightSegments(text: string, keywords: readonly string[] = []): Segment[] {
  const byPosition = (a: Match, b: Match) => a.start - b.start || b.end - b.start - (a.end - a.start)
  const overlaps = (a: Match, b: Match) => a.start < b.end && b.start < a.end

  const keywordMatches: Match[] = []
  for (const phrase of keywords) {
    if (phrase.trim() === '') continue
    for (const m of text.matchAll(new RegExp(escapeRegExp(phrase), 'gi'))) {
      keywordMatches.push({ start: m.index, end: m.index + m[0].length, keyword: true, clue: clueIn(m[0]) })
    }
  }

  const kept: Match[] = []
  const keep = (candidates: Match[]) => {
    for (const match of candidates.sort(byPosition)) {
      if (!kept.some((other) => overlaps(other, match))) kept.push(match)
    }
  }
  keep(keywordMatches)
  keep(clueMatches(text))
  kept.sort(byPosition)

  const segments: Segment[] = []
  let cursor = 0
  for (const match of kept) {
    if (match.start > cursor) segments.push({ text: text.slice(cursor, match.start) })
    segments.push({
      text: text.slice(match.start, match.end),
      ...(match.keyword ? { keyword: true } : {}),
      ...(match.clue === undefined ? {} : { clue: match.clue }),
    })
    cursor = match.end
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor) })
  return segments
}

/** Distinct clues found in the text, in order of first appearance. */
export function cluesInText(text: string): Clue[] {
  const seen = new Set<string>()
  const result: Clue[] = []
  for (const match of clueMatches(text).sort((a, b) => a.start - b.start)) {
    if (match.clue === undefined || seen.has(match.clue.id)) continue
    seen.add(match.clue.id)
    result.push(match.clue)
  }
  return result
}
