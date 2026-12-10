import { applyEnglish, applyEnglishById } from '../../i18n/localize'
import type { AWSService, ServiceScope } from '../../types'
import { AIF_SERVICES_EN, SCOPE_META_EN } from '../en/aif-3'

/** Badge copy for each exam-guide provenance level. */
export const SERVICE_SCOPE_META: Record<
  ServiceScope,
  { label: string; description: string; className: string }
> = {
  'in-scope': {
    label: 'In-scope',
    description: 'อยู่ในรายการ In-Scope AWS Services ของ exam guide AIF-C01',
    className: 'bg-emerald-100 text-emerald-800',
  },
  'guide-feature': {
    label: 'ระบุใน exam guide',
    description: 'ฟีเจอร์ที่ task statement ของ exam guide ระบุชื่อไว้',
    className: 'bg-sky-100 text-sky-800',
  },
  related: {
    label: 'เจอในข้อสอบฝึก',
    description: 'ไม่อยู่ในรายการทางการ แต่เป็นส่วนหนึ่งของบริการ in-scope และพบบ่อยในข้อสอบฝึก',
    className: 'bg-slate-200 text-slate-700',
  },
}

/**
 * AWS service dataset for the AWS Certified AI Practitioner (AIF-C01) exam.
 *
 * Source: the official exam guide, version 1.2 (October 29, 2026):
 * https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/aif-01-in-scope-services.html
 * plus the task statements of Content Domains 1-5. See docs/aif-c01-services.md.
 *
 * - 51 entries with `scope: 'in-scope'` are every service on the official list.
 * - 8 entries with `scope: 'guide-feature'` are features the task statements name.
 * - 10 entries with `scope: 'related'` are SageMaker AI / Bedrock features and
 *   Amazon Q Developer, which the guide does not name but practice exams use.
 *
 * Ids reuse the CLF-C02 ids where the service is the same, so icons are shared.
 */
export const aifServices: AWSService[] = [
  // ───────────────────────────── Generative AI ─────────────────────────────
  {
    id: 'bedrock',
    name: 'Bedrock',
    fullName: 'Amazon Bedrock',
    category: 'Generative AI',
    scope: 'in-scope',
    description: 'เรียกใช้ foundation model หลายค่ายผ่าน API เดียว แบบ serverless',
    answer:
      'บริการ fully managed สำหรับสร้างแอป GenAI เรียก foundation model (FM) ของ Amazon Nova, Anthropic, Meta, Mistral และค่ายอื่นผ่าน API เดียว ไม่ต้องดูแลเซิร์ฟเวอร์ ปรับแต่งโมเดลได้ด้วย fine-tuning, continued pre-training และ model distillation มี Knowledge Bases, Agents, Guardrails, Model Evaluation และ Prompt Management ในตัว',
    hint: 'โจทย์บอก "ใช้ FM ผ่าน API", "ไม่อยากดูแล infrastructure" หรือ "เลือกโมเดลได้หลายค่าย" ให้ตอบ Bedrock',
    examTips:
      'prompt และ response ของลูกค้าไม่ถูกนำไป train base model และไม่ถูกส่งให้ผู้ให้บริการโมเดล · คิดเงินแบบ on-demand ตามจำนวน token (input + output) · Provisioned Throughput จองความจุสำหรับปริมาณคงที่ และจำเป็นสำหรับโมเดลที่ปรับแต่งเอง · batch inference ถูกกว่าสำหรับงานที่ไม่เร่ง',
  },
  {
    id: 'bedrock-knowledge-bases',
    name: 'Knowledge Bases',
    fullName: 'Amazon Bedrock Knowledge Bases',
    category: 'Generative AI',
    scope: 'guide-feature',
    description: 'RAG แบบสำเร็จรูป ให้โมเดลตอบจากเอกสารของบริษัทพร้อมอ้างอิงแหล่งที่มา',
    answer:
      'ฟีเจอร์ของ Bedrock ที่ทำ Retrieval Augmented Generation (RAG) ให้ครบวงจร ดึงเอกสารจาก S3 หรือแหล่งอื่น ตัดเป็น chunk แปลงเป็น embedding เก็บใน vector store แล้วตอนถามจะค้นชิ้นที่เกี่ยวข้องมาใส่ใน prompt ให้โมเดลตอบพร้อม citation',
    hint: 'ข้อมูลภายในบริษัท ข้อมูลที่เปลี่ยนบ่อย หรือ "ไม่อยาก retrain โมเดล" ให้นึกถึง RAG กับ Knowledge Bases',
    examTips:
      'RAG ไม่เปลี่ยน weight ของโมเดล จึงถูกและเร็วกว่า fine-tuning · ช่วยลด hallucination ด้วยการ grounding กับเอกสารจริง · vector store ที่ข้อสอบพูดถึง: OpenSearch Service, Aurora / RDS for PostgreSQL (pgvector), Neptune',
  },
  {
    id: 'bedrock-agents',
    name: 'Bedrock Agents',
    fullName: 'Amazon Bedrock Agents',
    category: 'Generative AI',
    scope: 'related',
    description: 'agent สำเร็จรูปใน Bedrock ที่วางแผนงานหลายขั้นและเรียก API แทนผู้ใช้',
    answer:
      'ตั้งค่า agent ใน Bedrock ให้แตกงานเป็นหลายขั้น เรียก API ของระบบเราผ่าน action group (Lambda หรือ OpenAPI schema) และค้นข้อมูลจาก Knowledge Bases ได้ โดย AWS จัดการ orchestration ให้',
    hint: 'โจทย์บอก "ทำงานหลายขั้นตอน", "จองให้", "อัปเดตข้อมูลในระบบ" หรือ "เรียก API ภายนอก" คือ agent',
    examTips:
      'แยกให้ออก: Bedrock Agents = agent ที่ตั้งค่าเสร็จใน Bedrock · AgentCore = แพลตฟอร์มรัน agent ของ framework ใดก็ได้ใน production · Strands Agents = SDK สำหรับเขียน agent',
  },
  {
    id: 'bedrock-guardrails',
    name: 'Guardrails',
    fullName: 'Amazon Bedrock Guardrails',
    category: 'Generative AI',
    scope: 'guide-feature',
    description: 'ตัวกรองความปลอดภัยของ input และ output: หัวข้อต้องห้าม คำหยาบ ปิด PII',
    answer:
      'กำหนดนโยบายความปลอดภัยให้แอป GenAI ใช้ได้ทั้งกับ prompt และคำตอบ มี content filters (hate, violence, prompt attack), denied topics, word filters, sensitive information filters สำหรับปิดบังหรือบล็อก PII, contextual grounding check และ automated reasoning checks',
    hint: 'โจทย์บอก "ห้ามคุยเรื่อง X", "ปิดบังข้อมูลส่วนบุคคล" หรือ "กันคำตอบที่เป็นอันตราย" ให้ตอบ Guardrails',
    examTips:
      'contextual grounding check บล็อกคำตอบที่ไม่มีหลักฐานในเอกสารต้นทาง ใช้ลด hallucination · Guardrails กรองเนื้อหาตอนใช้งานจริง ส่วน SageMaker Clarify วัด bias และอธิบายผลของโมเดล ML อย่าสลับกัน',
  },
  {
    id: 'bedrock-model-evaluation',
    name: 'Model Evaluation',
    fullName: 'Amazon Bedrock Model Evaluation',
    category: 'Generative AI',
    scope: 'guide-feature',
    description: 'เปรียบเทียบและให้คะแนนโมเดลหรือระบบ RAG ด้วย metric อัตโนมัติ คน หรือ LLM-as-a-judge',
    answer:
      'ประเมิน FM ก่อนเลือกใช้งาน มีแบบ automatic (เช่น accuracy, robustness, toxicity), แบบ human evaluation ให้คนให้คะแนนเรื่องที่วัดเป็นตัวเลขยาก และแบบ LLM-as-a-judge ให้โมเดลที่เก่งกว่าตรวจงาน ใช้ประเมิน Knowledge Bases (RAG) ได้ด้วย',
    hint: 'โจทย์ถาม "จะเลือกโมเดลไหนดี" หรือ "วัดคุณภาพคำตอบ" ให้นึกถึง Model Evaluation',
    examTips:
      'จำ metric: ROUGE = งานสรุปความ (summarization) · BLEU = งานแปล (translation) · BERTScore = ความหมายใกล้กันแม้ใช้คำต่างกัน · เรื่องโทนเสียงหรือความเป็นแบรนด์ใช้ human evaluation',
  },
  {
    id: 'bedrock-prompt-management',
    name: 'Prompt Management',
    fullName: 'Amazon Bedrock Prompt Management',
    category: 'Generative AI',
    scope: 'guide-feature',
    description: 'เก็บ prompt template ทำเวอร์ชัน และทดสอบเทียบกันได้',
    answer:
      'ฟีเจอร์ของ Bedrock สำหรับสร้าง prompt template ที่มีตัวแปร บันทึกเป็นเวอร์ชัน ทดลองเทียบหลายเวอร์ชันหรือหลายโมเดล แล้วเรียกใช้จากแอปด้วย id ของ prompt',
    hint: 'โจทย์บอก "จัดการเวอร์ชันของ prompt" หรือ "ใช้ prompt เดิมซ้ำในหลายแอป" คือ Prompt Management',
    examTips:
      'เป็นหัวข้อใหม่ใน task 3.2 ของ exam guide · prompt template ช่วยให้ผลลัพธ์สม่ำเสมอและแก้ไขได้จากที่เดียว',
  },
  {
    id: 'nova',
    name: 'Nova',
    fullName: 'Amazon Nova',
    category: 'Generative AI',
    scope: 'in-scope',
    description: 'ตระกูล foundation model ของ Amazon เอง ใช้ผ่าน Bedrock',
    answer:
      'FM ที่ Amazon พัฒนาเอง มีรุ่นเข้าใจข้อความและภาพหลายขนาด (เช่น Micro, Lite, Pro, Premier) รุ่นสร้างภาพ Nova Canvas รุ่นสร้างวิดีโอ Nova Reel และรุ่นเสียงพูดโต้ตอบ Nova Sonic เน้นราคาต่อประสิทธิภาพที่คุ้ม',
    hint: 'โจทย์ถามหาโมเดลของ Amazon เอง หรือ "สร้างภาพ / วิดีโอ" ใน Bedrock ให้นึกถึง Nova',
    examTips:
      'Nova เป็นโมเดล ส่วน Bedrock เป็นบริการที่ให้เรียกโมเดล · Canvas = ภาพ, Reel = วิดีโอ, Sonic = เสียง · รุ่นเล็กถูกและเร็วกว่า เหมาะเมื่อโจทย์เน้น latency หรือค่าใช้จ่าย',
  },
  {
    id: 'bedrock-agentcore',
    name: 'AgentCore',
    fullName: 'Amazon Bedrock AgentCore',
    category: 'Generative AI',
    scope: 'in-scope',
    description: 'แพลตฟอร์มรันและกำกับดูแล AI agent ใน production ใช้ framework และโมเดลใดก็ได้',
    answer:
      'ชุดบริการสำหรับนำ agent ขึ้น production อย่างปลอดภัย รองรับ framework ใดก็ได้ (Strands Agents, LangGraph, CrewAI) และโมเดลใดก็ได้ ประกอบด้วย Runtime (รัน agent แบบ serverless แยก session), Memory (ความจำระยะสั้นและยาว), Gateway (แปลง API และ Lambda เป็น tool ที่ agent เรียกได้ผ่าน MCP), Identity, Policy, Observability รวมถึง Code Interpreter และ Browser',
    hint: 'โจทย์บอก "deploy agent ขนาดใหญ่", "ใช้ framework อะไรก็ได้" หรือ "agent ต้องมี memory / identity" ให้ตอบ AgentCore',
    examTips:
      'Gateway เป็นจุดที่เชื่อม agent กับ tool ผ่าน Model Context Protocol (MCP) · Memory: short-term อยู่ในบทสนทนาเดียว, long-term จำข้ามบทสนทนา',
  },
  {
    id: 'agentcore-identity',
    name: 'AgentCore Identity',
    fullName: 'Amazon Bedrock AgentCore Identity',
    category: 'Generative AI',
    scope: 'guide-feature',
    description: 'จัดการตัวตนของ agent และสิทธิ์ที่ agent ใช้เข้าถึงระบบภายนอกแทนผู้ใช้',
    answer:
      'ให้ agent มีตัวตนของตัวเอง ยืนยันผู้ใช้ผ่าน identity provider เดิม (เช่น Amazon Cognito, Okta, Microsoft Entra ID) และเก็บ token หรือ API key ที่ agent ต้องใช้เรียก tool ภายนอกอย่างปลอดภัย ไม่ต้องฝัง credential ไว้ในโค้ด',
    hint: 'โจทย์บอก "agent ต้อง sign-in เข้า tool แทนผู้ใช้" หรือ "จัดการ OAuth ของ agent" คือ AgentCore Identity',
    examTips:
      'อยู่ใน task 5.1 (ความปลอดภัยของระบบ AI) · คู่กับ Policy in AgentCore: Identity ตอบว่า "agent นี้คือใคร", Policy ตอบว่า "agent นี้ทำอะไรได้"',
  },
  {
    id: 'agentcore-policy',
    name: 'Policy in AgentCore',
    fullName: 'Policy in Amazon Bedrock AgentCore',
    category: 'Generative AI',
    scope: 'guide-feature',
    description: 'กฎที่กำหนดว่า agent เรียก tool ไหนได้ และภายใต้เงื่อนไขอะไร',
    answer:
      'กำหนดขอบเขตการกระทำของ agent แบบ deterministic ตรวจทุกคำขอที่ Gateway ก่อน agent จะเรียก tool เช่น อนุญาตให้คืนเงินได้ไม่เกินวงเงินที่กำหนด เขียนกฎด้วยภาษาธรรมชาติแล้วระบบแปลงเป็นภาษา Cedar ได้',
    hint: 'โจทย์บอก "จำกัดว่า agent ทำอะไรได้" หรือ "กัน agent เรียก tool เกินสิทธิ์" ให้ตอบ Policy in AgentCore',
    examTips:
      'กฎทำงานนอกตัวโมเดล จึงไม่ถูก prompt injection หลอกให้ข้ามได้ ต่างจากการเขียนข้อห้ามไว้ใน prompt',
  },
  {
    id: 'aws-transform',
    name: 'Transform',
    fullName: 'AWS Transform',
    category: 'Generative AI',
    scope: 'in-scope',
    description: 'AI agent ที่ช่วยย้ายและปรับปรุงระบบเก่า เช่น mainframe, .NET และ VMware',
    answer:
      'บริการ agentic AI สำหรับ modernize workload: แปลงโค้ด mainframe (COBOL) เป็นภาษาสมัยใหม่, port แอป .NET Framework ไปเป็น .NET ที่รันบน Linux และย้าย VM จาก VMware มาเป็น Amazon EC2 โดย agent วิเคราะห์ วางแผน และทำงานส่วนใหญ่ให้',
    hint: 'โจทย์พูดถึง "modernize ระบบเก่า" หรือ "mainframe / .NET / VMware" ด้วย AI ให้ตอบ AWS Transform',
    examTips: 'เป็นตัวอย่างการใช้ agentic AI กับงานธุรกิจจริง ไม่ได้ใช้สร้างแชตบอตหรือ train โมเดล',
  },

  // ───────────────────────────── AI Services ─────────────────────────────
  {
    id: 'comprehend',
    name: 'Comprehend',
    fullName: 'Amazon Comprehend',
    category: 'AI Services',
    scope: 'in-scope',
    description: 'วิเคราะห์ข้อความ (NLP): sentiment, entity, key phrase, ภาษา และ PII',
    answer:
      'บริการ NLP สำเร็จรูป อ่านข้อความแล้วบอก sentiment, entity (คน สถานที่ องค์กร), key phrase, ภาษาที่ใช้, หัวข้อ (topic modeling) และตรวจหา PII ในข้อความได้ สร้าง custom classifier หรือ custom entity ของตัวเองได้ และมี Comprehend Medical สำหรับข้อความทางการแพทย์',
    hint: 'รีวิวลูกค้า "ชอบหรือไม่ชอบ" หรือ "ดึงชื่อบริษัทออกจากอีเมล" ให้นึกถึง Comprehend',
    examTips:
      'Comprehend เข้าใจข้อความ แต่ไม่อ่านภาพเอกสาร ถ้าต้องดึงข้อความจากไฟล์สแกนก่อนให้ใช้ Textract · Comprehend หา PII ในข้อความที่ส่งให้ ส่วน Macie สแกนหา PII ใน S3',
  },
  {
    id: 'lex',
    name: 'Lex',
    fullName: 'Amazon Lex',
    category: 'AI Services',
    scope: 'in-scope',
    description: 'สร้าง chatbot ทั้งเสียงและข้อความที่เข้าใจ intent ของผู้ใช้',
    answer:
      'บริการสร้าง conversational interface ด้วยเทคโนโลยีเดียวกับ Alexa รู้จำเสียง (ASR) และเข้าใจภาษา (NLU) กำหนด intent และ slot ที่ต้องถามผู้ใช้ เชื่อมกับ Lambda เพื่อทำงานจริง และใช้กับ Amazon Connect เป็นระบบ IVR ของ call center ได้',
    hint: 'โจทย์บอก "chatbot", "voice bot", "จองโต๊ะผ่านแชต" หรือ "IVR" ให้ตอบ Lex',
    examTips:
      'Lex = คุยโต้ตอบ (intent / slot) · Polly = แปลงข้อความเป็นเสียงอย่างเดียว · Transcribe = แปลงเสียงเป็นข้อความอย่างเดียว',
  },
  {
    id: 'personalize',
    name: 'Personalize',
    fullName: 'Amazon Personalize',
    category: 'AI Services',
    scope: 'in-scope',
    description: 'ระบบแนะนำสินค้าหรือเนื้อหาเฉพาะบุคคลแบบเรียลไทม์',
    answer:
      'บริการ recommendation ที่ใช้เทคโนโลยีเดียวกับ Amazon.com ส่งข้อมูลพฤติกรรมผู้ใช้ สินค้า และผู้ใช้เข้าไป แล้วได้ API สำหรับแนะนำสินค้า จัดอันดับใหม่ตามความสนใจ หรือหาสินค้าที่คล้ายกัน โดยไม่ต้องมีความรู้ ML',
    hint: '"ลูกค้าที่ซื้อสินค้านี้ยังซื้อ…" หรือ "แนะนำหนังให้แต่ละคน" ให้ตอบ Personalize',
    examTips: 'ถ้าโจทย์เป็นการแนะนำหรือจัดอันดับเฉพาะบุคคล Personalize เป็นคำตอบที่ภาระงานน้อยกว่าการสร้างโมเดลเองใน SageMaker',
  },
  {
    id: 'polly',
    name: 'Polly',
    fullName: 'Amazon Polly',
    category: 'AI Services',
    scope: 'in-scope',
    description: 'แปลงข้อความเป็นเสียงพูดที่เป็นธรรมชาติ (text-to-speech)',
    answer:
      'บริการ text-to-speech มีเสียงหลายภาษา รวมถึงเสียง neural และ generative ที่ฟังเป็นธรรมชาติ ใช้ SSML ปรับจังหวะ การเน้นเสียง และการออกเสียงได้ และใช้ lexicon กำหนดการอ่านคำเฉพาะได้',
    hint: 'นกแก้ว (Polly) พูดได้: ข้อความ → เสียง',
    examTips: 'อย่าสลับกับ Transcribe ซึ่งทำตรงข้าม (เสียง → ข้อความ)',
  },
  {
    id: 'rekognition',
    name: 'Rekognition',
    fullName: 'Amazon Rekognition',
    category: 'AI Services',
    scope: 'in-scope',
    description: 'วิเคราะห์ภาพและวิดีโอ: วัตถุ ใบหน้า คนดัง เนื้อหาไม่เหมาะสม',
    answer:
      'บริการ computer vision สำเร็จรูป ตรวจจับวัตถุและฉาก วิเคราะห์และเปรียบเทียบใบหน้า จดจำคนดัง ตรวจเนื้อหาไม่เหมาะสม (content moderation) ตรวจอุปกรณ์ป้องกัน (PPE) และอ่านข้อความในภาพ ใช้ได้ทั้งภาพนิ่งและวิดีโอ สอนวัตถุเฉพาะของธุรกิจได้ด้วย Custom Labels',
    hint: 'โจทย์มีคำว่า "ภาพ", "วิดีโอ", "ใบหน้า" หรือ "กรองรูปไม่เหมาะสม" ให้ตอบ Rekognition',
    examTips:
      'Rekognition ดูภาพทั่วไป ส่วน Textract อ่านเอกสาร (ฟอร์ม ตาราง ใบแจ้งหนี้) · ใช้คู่กับ Augmented AI (A2I) เมื่อต้องให้คนตรวจภาพที่โมเดลไม่มั่นใจ',
  },
  {
    id: 'textract',
    name: 'Textract',
    fullName: 'Amazon Textract',
    category: 'AI Services',
    scope: 'in-scope',
    description: 'ดึงข้อความ ฟอร์ม และตารางออกจากเอกสารสแกน (OCR ที่เข้าใจโครงสร้าง)',
    answer:
      'บริการดึงข้อมูลจากเอกสาร ทำได้มากกว่า OCR เพราะเข้าใจโครงสร้างเป็นคู่ key-value ในฟอร์มและเซลล์ในตาราง มีความสามารถเฉพาะสำหรับใบแจ้งหนี้และใบเสร็จ (AnalyzeExpense) บัตรประจำตัว (AnalyzeID) และให้ถามคำถามกับเอกสารได้ (Queries)',
    hint: 'โจทย์บอก "ไฟล์ PDF สแกน", "ใบแจ้งหนี้", "แบบฟอร์ม" หรือ "OCR" ให้ตอบ Textract',
    examTips: 'pipeline ยอดฮิต: Textract ดึงข้อความ → Comprehend วิเคราะห์ความหมาย → A2I ให้คนตรวจส่วนที่ไม่มั่นใจ',
  },
  {
    id: 'transcribe',
    name: 'Transcribe',
    fullName: 'Amazon Transcribe',
    category: 'AI Services',
    scope: 'in-scope',
    description: 'แปลงเสียงพูดเป็นข้อความ (speech-to-text) ทั้งไฟล์และเรียลไทม์',
    answer:
      'บริการ automatic speech recognition (ASR) แปลงเสียงเป็นข้อความ แยกผู้พูด (speaker diarization) เพิ่ม custom vocabulary ปิดบัง PII ในบทถอดเสียง มี Call Analytics สำหรับวิเคราะห์สายโทรศัพท์ call center และ Transcribe Medical',
    hint: 'โจทย์บอก "ถอดเสียงการประชุม", "ทำซับไตเติล" หรือ "วิเคราะห์สายลูกค้า" ให้ตอบ Transcribe',
    examTips: 'Transcribe = เสียง → ข้อความ · ถ้าต้องแปลภาษาด้วยให้ต่อด้วย Translate · ถ้าต้องดู sentiment ให้ต่อด้วย Comprehend',
  },
  {
    id: 'translate',
    name: 'Translate',
    fullName: 'Amazon Translate',
    category: 'AI Services',
    scope: 'in-scope',
    description: 'แปลภาษาด้วย neural machine translation ทั้งเรียลไทม์และแบบ batch',
    answer:
      'บริการแปลภาษาอัตโนมัติด้วย neural machine translation รองรับหลายภาษา แปลได้ทั้งแบบเรียลไทม์และเป็นชุดเอกสาร กำหนด custom terminology เพื่อให้ชื่อแบรนด์หรือศัพท์เฉพาะแปลถูกทุกครั้ง',
    hint: 'โจทย์บอก "localize เว็บไซต์", "แปลรีวิวหลายภาษา" ให้ตอบ Translate',
    examTips: 'วัดคุณภาพงานแปลด้วย BLEU · Translate ไม่แปลงเสียง ถ้าเริ่มจากเสียงต้องใช้ Transcribe ก่อน',
  },

  // ───────────────────────────── SageMaker AI ─────────────────────────────
  {
    id: 'sagemaker',
    name: 'SageMaker AI',
    fullName: 'Amazon SageMaker AI',
    category: 'SageMaker AI',
    scope: 'in-scope',
    description: 'แพลตฟอร์มครบวงจรสำหรับเตรียมข้อมูล train ปรับจูน และ deploy โมเดล ML เอง',
    answer:
      'บริการ fully managed สำหรับทุกขั้นของ ML: เตรียมข้อมูล train โมเดล ปรับ hyperparameter (Automatic Model Tuning) deploy และ monitor มี SageMaker Studio เป็น IDE และมีตัวเลือก inference 4 แบบ: real-time, serverless, asynchronous และ batch transform',
    hint: 'โจทย์บอก "สร้างหรือ train โมเดลเอง", "ควบคุมโมเดลเต็มที่" หรือ "data scientist" ให้ตอบ SageMaker AI',
    examTips:
      'เลือก inference: real-time = latency ต่ำ ตอบทันที · serverless = traffic ไม่สม่ำเสมอ ยอมรับ cold start ได้ · asynchronous = payload ใหญ่ถึง 1 GB หรือประมวลผลนานถึง 1 ชั่วโมง · batch transform = ประมวลผลทั้ง dataset ไม่ต้องการคำตอบทันที · Bedrock = ใช้ FM สำเร็จรูป, SageMaker AI = สร้างและดูแลโมเดลเอง',
  },
  {
    id: 'sagemaker-jumpstart',
    name: 'JumpStart',
    fullName: 'Amazon SageMaker JumpStart',
    category: 'SageMaker AI',
    scope: 'in-scope',
    description: 'คลังโมเดล pre-trained และ open source ที่ deploy หรือ fine-tune ได้ในคลิกเดียว',
    answer:
      'ML hub ใน SageMaker AI มี foundation model และโมเดล open source หลายร้อยตัว พร้อม solution template ให้ deploy เป็น SageMaker endpoint หรือ fine-tune ด้วยข้อมูลของเราได้ทันที',
    hint: 'โจทย์บอก "ใช้โมเดล open source", "deploy ในคลิกเดียว" แต่ "ต้องควบคุม instance เอง" ให้ตอบ JumpStart',
    examTips:
      'Bedrock กับ JumpStart มีโมเดล pre-trained ทั้งคู่ แต่ Bedrock เป็น serverless API ส่วน JumpStart deploy ลง endpoint ที่เราเลือก instance และดูแลเอง',
  },
  {
    id: 'sagemaker-canvas',
    name: 'Canvas',
    fullName: 'Amazon SageMaker Canvas',
    category: 'SageMaker AI',
    scope: 'related',
    description: 'สร้างโมเดล ML แบบ no-code สำหรับนักวิเคราะห์ธุรกิจ',
    answer:
      'เครื่องมือแบบ visual ที่ให้ business analyst นำเข้าข้อมูล เตรียมข้อมูล สร้างโมเดลพยากรณ์ (classification, regression, time-series forecasting) และใช้ FM ได้ โดยไม่ต้องเขียนโค้ด',
    hint: 'โจทย์บอก "นักวิเคราะห์ที่ไม่มีทักษะ ML / ไม่เขียนโค้ด" ให้ตอบ Canvas',
    examTips: 'Amazon Forecast ปิดรับลูกค้าใหม่แล้ว งานพยากรณ์แบบ no-code ในข้อสอบปัจจุบันให้นึกถึง SageMaker Canvas',
  },
  {
    id: 'sagemaker-ground-truth',
    name: 'Ground Truth',
    fullName: 'Amazon SageMaker Ground Truth',
    category: 'SageMaker AI',
    scope: 'related',
    description: 'ติด label ข้อมูลสำหรับ train โมเดลด้วยแรงงานคน ร่วมกับ ML',
    answer:
      'บริการสร้าง training data คุณภาพสูง ให้คนติด label ภาพ ข้อความ วิดีโอ หรือให้คะแนนคำตอบของโมเดล เลือกแรงงานได้ทั้ง Amazon Mechanical Turk, ทีมภายในบริษัท หรือ vendor และมี Ground Truth Plus ที่ AWS จัดทีมให้',
    hint: 'โจทย์บอก "ต้องการข้อมูลที่มี label", "ให้คนติดป้ายกำกับ" ให้ตอบ Ground Truth',
    examTips:
      'ใช้เก็บ human feedback สำหรับ RLHF ได้ · Ground Truth ติด label ก่อน train ส่วน A2I ให้คนตรวจผลทำนายหลัง deploy',
  },
  {
    id: 'sagemaker-data-wrangler',
    name: 'Data Wrangler',
    fullName: 'Amazon SageMaker Data Wrangler',
    category: 'SageMaker AI',
    scope: 'related',
    description: 'เตรียมและแปลงข้อมูลสำหรับ ML แบบ visual',
    answer:
      'เครื่องมือเตรียมข้อมูลใน SageMaker AI นำเข้าข้อมูลจาก S3, Athena, Redshift ฯลฯ ทำความสะอาด แปลงข้อมูลด้วย transform สำเร็จรูปหลายร้อยแบบ ดูสถิติและคุณภาพข้อมูล แล้วส่งต่อไปขั้น train',
    hint: 'โจทย์บอก "เตรียมข้อมูล / feature engineering ก่อน train" ใน SageMaker ให้ตอบ Data Wrangler',
    examTips: 'Data Wrangler อยู่ใน SageMaker สำหรับงาน ML ส่วน Glue DataBrew เป็นเครื่องมือเตรียมข้อมูลแบบ no-code สำหรับงาน analytics ทั่วไป',
  },
  {
    id: 'sagemaker-feature-store',
    name: 'Feature Store',
    fullName: 'Amazon SageMaker Feature Store',
    category: 'SageMaker AI',
    scope: 'related',
    description: 'คลังกลางสำหรับเก็บและแชร์ feature ของโมเดล ML',
    answer:
      'ที่เก็บ feature แบบรวมศูนย์ มี online store สำหรับ inference ที่ต้องการ latency ต่ำ และ offline store สำหรับ train ช่วยให้ทีมใช้ feature ชุดเดียวกันซ้ำได้ และให้ค่า feature ตอน train ตรงกับตอนใช้งานจริง',
    hint: 'โจทย์บอก "หลายทีมใช้ feature ซ้ำกัน" หรือ "feature ตอน train กับตอนใช้งานไม่ตรงกัน" ให้ตอบ Feature Store',
    examTips: 'เป็นส่วนหนึ่งของ MLOps ช่วยให้กระบวนการทำซ้ำได้',
  },
  {
    id: 'sagemaker-clarify',
    name: 'Clarify',
    fullName: 'Amazon SageMaker Clarify',
    category: 'SageMaker AI',
    scope: 'related',
    description: 'ตรวจ bias ในข้อมูลและโมเดล และอธิบายว่าทำไมโมเดลจึงทำนายแบบนั้น',
    answer:
      'ตรวจหา bias ทั้งในข้อมูลก่อน train และในผลทำนายหลัง train อธิบายผลด้วย feature importance (SHAP) ว่า feature ใดมีผลต่อการตัดสินใจ และใช้ประเมิน FM ด้าน accuracy, toxicity และ robustness ได้',
    hint: 'โจทย์บอก "โมเดลไม่ยุติธรรมกับบางกลุ่ม" หรือ "ต้องอธิบายได้ว่าทำไมปฏิเสธสินเชื่อ" ให้ตอบ Clarify',
    examTips:
      'Clarify = bias และ explainability · Model Monitor = เฝ้าดู drift ของโมเดลที่ใช้งานอยู่ · Guardrails = กรองเนื้อหา GenAI ตอนใช้งาน',
  },
  {
    id: 'sagemaker-model-monitor',
    name: 'Model Monitor',
    fullName: 'Amazon SageMaker Model Monitor',
    category: 'SageMaker AI',
    scope: 'related',
    description: 'เฝ้าดูโมเดลที่ใช้งานจริง แจ้งเตือนเมื่อคุณภาพตกหรือข้อมูลเปลี่ยน (drift)',
    answer:
      'ตรวจ endpoint ที่ใช้งานอยู่อย่างต่อเนื่อง เทียบกับ baseline ตอน train จับ data quality drift, model quality drift, bias drift และ feature attribution drift แล้วแจ้งเตือนผ่าน CloudWatch เพื่อให้ retrain ทันเวลา',
    hint: 'โจทย์บอก "โมเดลแม่นน้อยลงเรื่อย ๆ หลังใช้งานไปสักพัก" ให้ตอบ Model Monitor',
    examTips: 'drift เป็นเหตุผลหลักของการ retrain ในวงจร MLOps',
  },
  {
    id: 'sagemaker-pipelines',
    name: 'Pipelines',
    fullName: 'Amazon SageMaker Pipelines',
    category: 'SageMaker AI',
    scope: 'related',
    description: 'ทำ workflow ML ให้อัตโนมัติและทำซ้ำได้ (MLOps / CI/CD สำหรับ ML)',
    answer:
      'บริการ orchestration สำหรับ ML นิยามขั้นตอนเตรียมข้อมูล train ประเมิน และลงทะเบียนโมเดลเป็น pipeline ที่รันซ้ำได้ ใช้คู่กับ Model Registry ที่เก็บเวอร์ชันของโมเดลและสถานะอนุมัติก่อน deploy',
    hint: 'โจทย์บอก "MLOps", "ทำซ้ำได้", "อัตโนมัติตั้งแต่ train ถึง deploy" ให้ตอบ Pipelines',
    examTips: 'หลัก MLOps ใน exam guide: experimentation, repeatable processes, scalable systems, model monitoring และ model re-training',
  },
  {
    id: 'sagemaker-model-cards',
    name: 'Model Cards',
    fullName: 'Amazon SageMaker Model Cards',
    category: 'SageMaker AI',
    scope: 'guide-feature',
    description: 'เอกสารประจำโมเดล: ใช้ทำอะไร ความเสี่ยง ข้อมูลที่ใช้ train และผลประเมิน',
    answer:
      'บันทึกข้อมูลสำคัญของโมเดลไว้ที่เดียว เช่น วัตถุประสงค์ ผู้ใช้ที่ตั้งใจ ระดับความเสี่ยง รายละเอียดการ train ข้อมูลที่ใช้ และผลการประเมิน เพื่อความโปร่งใส การ audit และ governance',
    hint: 'โจทย์บอก "จัดทำเอกสารของโมเดล", "transparency" หรือ "บันทึกที่มาของข้อมูล" ให้ตอบ Model Cards',
    examTips:
      'SageMaker Model Cards = เอกสารของโมเดลที่เราสร้าง · AWS AI Service Cards = เอกสารที่ AWS เขียนอธิบายบริการ AI ของตัวเอง',
  },
  {
    id: 'augmented-ai',
    name: 'Augmented AI (A2I)',
    fullName: 'Amazon Augmented AI',
    category: 'SageMaker AI',
    scope: 'related',
    description: 'ส่งผลทำนายที่โมเดลไม่มั่นใจไปให้คนตรวจ (human-in-the-loop)',
    answer:
      'สร้าง workflow ให้คนตรวจผลของ ML เมื่อค่าความมั่นใจต่ำกว่าเกณฑ์ หรือสุ่มตรวจเพื่อคุมคุณภาพ ใช้กับ Textract และ Rekognition ได้ทันที หรือใช้กับโมเดลของเราเอง',
    hint: 'โจทย์บอก "ให้คนตรวจผลที่ confidence ต่ำ" ให้ตอบ A2I',
    examTips: 'human-in-the-loop หลัง deploy = A2I · ติด label ก่อน train = Ground Truth',
  },

  // ───────────────────────────── Developer Tools ─────────────────────────────
  {
    id: 'kiro',
    name: 'Kiro',
    fullName: 'Kiro',
    category: 'Developer Tools',
    scope: 'in-scope',
    description: 'IDE และ CLI แบบ agentic ที่เขียน spec ก่อนเขียนโค้ด',
    answer:
      'เครื่องมือพัฒนาซอฟต์แวร์ที่มี AI agent ในตัว ใช้แนวทาง spec-driven development: แปลงความต้องการเป็น requirements, design และรายการ task ก่อนลงมือเขียนโค้ด มี hooks สำหรับงานอัตโนมัติ, steering สำหรับกำหนดมาตรฐานโปรเจกต์ และเชื่อม tool ภายนอกผ่าน MCP',
    hint: 'โจทย์บอก "spec-driven development" หรือ "agentic IDE" ให้ตอบ Kiro',
    examTips: 'exam guide ยกตัวอย่าง Kiro เป็นเครื่องมือในขั้นพัฒนาของ AI/ML pipeline และการสร้างแอป GenAI',
  },
  {
    id: 'strands-agents',
    name: 'Strands Agents',
    fullName: 'Strands Agents SDK',
    category: 'Developer Tools',
    scope: 'in-scope',
    description: 'SDK แบบ open source ของ AWS สำหรับเขียน AI agent ด้วยโค้ดไม่กี่บรรทัด',
    answer:
      'SDK แบบ open source (Python และ TypeScript) ที่ใช้แนวทาง model-driven: กำหนดแค่โมเดล tool และ prompt แล้วให้โมเดลวางแผนและเรียก tool เอง รองรับ MCP, multi-agent และโมเดลหลายค่าย นำไป deploy บน AgentCore, Lambda หรือ container ได้',
    hint: 'โจทย์บอก "SDK open source สำหรับสร้าง agent" ให้ตอบ Strands Agents',
    examTips: 'Strands = เครื่องมือเขียน agent · AgentCore = ที่รัน agent ใน production · ใช้ร่วมกันได้',
  },
  {
    id: 'q-developer',
    name: 'Q Developer',
    fullName: 'Amazon Q Developer',
    category: 'Developer Tools',
    scope: 'related',
    description: 'ผู้ช่วยเขียนโค้ดด้วย AI ใน IDE, console และ command line',
    answer:
      'ผู้ช่วย GenAI สำหรับนักพัฒนา เสนอโค้ดแบบเรียลไทม์ อธิบายและแก้โค้ด สแกนช่องโหว่ความปลอดภัย และตอบคำถามเกี่ยวกับทรัพยากร AWS ในบัญชีผ่าน console',
    hint: 'โจทย์บอก "AI ช่วยเขียนโค้ดใน IDE" ให้นึกถึง Q Developer (หรือ Kiro ถ้าเน้น spec-driven)',
    examTips: 'ไม่อยู่ใน in-scope list ของ exam guide v1.2 แต่ยังเจอในข้อสอบฝึกหลายชุด ให้รู้ว่าเป็นผู้ช่วยเขียนโค้ด',
  },

  // ───────────────────────────── Analytics ─────────────────────────────
  {
    id: 'data-exchange',
    name: 'Data Exchange',
    fullName: 'AWS Data Exchange',
    category: 'Analytics',
    scope: 'in-scope',
    description: 'ค้นหาและสมัครใช้ชุดข้อมูลจากผู้ให้บริการภายนอก (third-party data)',
    answer:
      'แคตตาล็อกชุดข้อมูลจากผู้ให้บริการภายนอก เช่น ข้อมูลการเงิน สภาพอากาศ หรือข้อมูลประชากร สมัครใช้แล้วส่งเข้า S3 หรือเรียกผ่าน API ได้โดยตรง',
    hint: 'โจทย์บอก "ต้องการข้อมูลจากภายนอกมาเสริมการ train" ให้ตอบ Data Exchange',
    examTips: 'ใช้เมื่อข้อมูลภายในมีไม่พอ ต้องตรวจ license ของข้อมูลก่อนนำไป train',
  },
  {
    id: 'emr',
    name: 'EMR',
    fullName: 'Amazon EMR',
    category: 'Analytics',
    scope: 'in-scope',
    description: 'ประมวลผล big data ด้วย Apache Spark, Hadoop และ framework open source อื่น',
    answer:
      'บริการ managed cluster สำหรับ Spark, Hadoop, Hive, Presto ใช้ประมวลผลข้อมูลปริมาณมากก่อนนำไป train โมเดล รันได้บน EC2, EKS หรือแบบ EMR Serverless',
    hint: 'โจทย์บอก "ข้อมูลระดับ petabyte" หรือ "Spark" ให้ตอบ EMR',
    examTips: 'เป็นบริการเบื้องหลังในขั้นเตรียมข้อมูล ไม่ค่อยเป็นคำตอบหลักของข้อสอบ AIF',
  },
  {
    id: 'glue',
    name: 'Glue',
    fullName: 'AWS Glue',
    category: 'Analytics',
    scope: 'in-scope',
    description: 'ETL แบบ serverless และ Data Catalog ที่เก็บ metadata ของข้อมูล',
    answer:
      'บริการ serverless ETL สำหรับดึง แปลง และโหลดข้อมูล มี Glue Data Catalog เก็บ schema และ metadata ของข้อมูลทั้งองค์กร มี crawler สำรวจข้อมูลอัตโนมัติ และมี Glue Data Quality สำหรับตรวจคุณภาพข้อมูล',
    hint: 'โจทย์บอก "ETL", "data catalog" หรือ "เตรียมข้อมูลจากหลายแหล่ง" ให้ตอบ Glue',
    examTips: 'data cataloging และ data lineage อยู่ใน task 5.1 ของ exam guide Glue Data Catalog เป็นตัวอย่างหลัก',
  },
  {
    id: 'glue-databrew',
    name: 'Glue DataBrew',
    fullName: 'AWS Glue DataBrew',
    category: 'Analytics',
    scope: 'in-scope',
    description: 'เตรียมและทำความสะอาดข้อมูลแบบ visual ไม่ต้องเขียนโค้ด',
    answer:
      'เครื่องมือเตรียมข้อมูลแบบ no-code มี transform สำเร็จรูปหลายร้อยแบบ เช่น ลบค่าซ้ำ เติมค่าที่หาย normalize ข้อมูล และดู data profile เพื่อประเมินคุณภาพข้อมูล',
    hint: 'โจทย์บอก "นักวิเคราะห์ทำความสะอาดข้อมูลโดยไม่เขียนโค้ด" ให้ตอบ DataBrew',
    examTips: 'DataBrew = no-code data prep ทั่วไป · Data Wrangler = data prep ใน SageMaker สำหรับงาน ML',
  },
  {
    id: 'lake-formation',
    name: 'Lake Formation',
    fullName: 'AWS Lake Formation',
    category: 'Analytics',
    scope: 'in-scope',
    description: 'สร้าง data lake บน S3 และกำหนดสิทธิ์เข้าถึงข้อมูลได้ละเอียดถึงระดับคอลัมน์และแถว',
    answer:
      'บริการสร้างและกำกับดูแล data lake บน S3 จัดการสิทธิ์แบบ fine-grained ได้ถึงระดับ database, table, column, row และ cell จากที่เดียว ใช้ร่วมกับ Glue Data Catalog, Athena, Redshift และ EMR',
    hint: 'โจทย์บอก "ทีมนี้ห้ามเห็นคอลัมน์เงินเดือน" ใน data lake ให้ตอบ Lake Formation',
    examTips: 'เป็นคำตอบเรื่อง data access control ของข้อมูลที่ใช้ train ใน domain 5',
  },
  {
    id: 'opensearch',
    name: 'OpenSearch Service',
    fullName: 'Amazon OpenSearch Service',
    category: 'Analytics',
    scope: 'in-scope',
    description: 'ระบบค้นหาและ vector database สำหรับ semantic search และ RAG',
    answer:
      'บริการ managed OpenSearch สำหรับ full-text search, log analytics และ vector search (k-NN) เก็บ embedding แล้วค้นหาข้อความที่ความหมายใกล้กัน OpenSearch Serverless เป็น vector store ที่ Bedrock Knowledge Bases สร้างให้อัตโนมัติได้',
    hint: 'โจทย์บอก "vector database", "similarity search" หรือ "เก็บ embedding" ให้นึกถึง OpenSearch ก่อน',
    examTips: 'vector store อื่นที่ exam guide ระบุ: Aurora, RDS for PostgreSQL (pgvector) และ Neptune',
  },
  {
    id: 'quick',
    name: 'Quick',
    fullName: 'Amazon Quick',
    category: 'Analytics',
    scope: 'in-scope',
    description: 'workspace แบบ agentic สำหรับคนทำงานธุรกิจ: BI, research, automation และแชตกับข้อมูลบริษัท',
    answer:
      'บริการ AI สำหรับผู้ใช้ฝั่งธุรกิจ รวม dashboard และ BI (Quick Sight ซึ่งต่อยอดจาก Amazon QuickSight) งานค้นคว้าเชิงลึก การทำ workflow อัตโนมัติ และ AI agent ที่ตอบคำถามจากข้อมูลและเอกสารของบริษัทไว้ในที่เดียว',
    hint: 'โจทย์บอก "พนักงานฝ่ายธุรกิจถามข้อมูลบริษัทด้วยภาษาธรรมชาติ" หรือ "dashboard" ให้ตอบ Quick',
    examTips: 'Quick = ผู้ใช้ธุรกิจและข้อมูลบริษัท · Kiro / Q Developer = นักพัฒนาเขียนโค้ด · อย่าสลับกัน',
  },
  {
    id: 'redshift',
    name: 'Redshift',
    fullName: 'Amazon Redshift',
    category: 'Analytics',
    scope: 'in-scope',
    description: 'data warehouse สำหรับวิเคราะห์ข้อมูลจำนวนมากด้วย SQL',
    answer:
      'data warehouse แบบ columnar ขนาด petabyte สำหรับ SQL analytics มีแบบ Redshift Serverless และมี Redshift ML ที่ให้สร้างโมเดลด้วยคำสั่ง SQL โดยใช้ SageMaker AI อยู่เบื้องหลัง',
    hint: 'โจทย์บอก "data warehouse" หรือ "วิเคราะห์ข้อมูลย้อนหลังด้วย SQL" ให้ตอบ Redshift',
    examTips: 'เป็นแหล่งข้อมูลสำหรับ train มากกว่าเป็นคำตอบหลักในข้อสอบ AIF',
  },

  // ───────────────────────────── Database ─────────────────────────────
  {
    id: 'aurora',
    name: 'Aurora',
    fullName: 'Amazon Aurora',
    category: 'Database',
    scope: 'in-scope',
    description: 'ฐานข้อมูลเชิงสัมพันธ์ที่เข้ากันกับ MySQL/PostgreSQL และเก็บ vector ได้ด้วย pgvector',
    answer:
      'relational database แบบ cloud-native ที่เข้ากันกับ MySQL และ PostgreSQL ประสิทธิภาพสูงและทนทาน Aurora PostgreSQL รองรับ extension pgvector สำหรับเก็บและค้นหา embedding จึงใช้เป็น vector store ของ Bedrock Knowledge Bases ได้',
    hint: 'โจทย์บอก "มี PostgreSQL อยู่แล้ว อยากเก็บ embedding ไว้ที่เดียวกับข้อมูลธุรกิจ" ให้นึกถึง Aurora หรือ RDS for PostgreSQL',
    examTips: 'exam guide ระบุ Aurora เป็นหนึ่งในบริการที่ช่วยเก็บ embedding ใน vector database',
  },
  {
    id: 'documentdb',
    name: 'DocumentDB',
    fullName: 'Amazon DocumentDB (with MongoDB compatibility)',
    category: 'Database',
    scope: 'in-scope',
    description: 'ฐานข้อมูลเอกสาร JSON ที่เข้ากันกับ MongoDB และรองรับ vector search',
    answer:
      'document database แบบ managed ใช้ API แบบ MongoDB เก็บข้อมูล JSON ที่โครงสร้างยืดหยุ่น และรองรับ vector search สำหรับงาน semantic search',
    hint: 'โจทย์บอก "แอปเดิมใช้ MongoDB" ให้ตอบ DocumentDB',
    examTips: 'ถ้าโจทย์เน้น vector store ของ RAG ตัวเลือกที่ guide ยกตัวอย่างคือ OpenSearch, Aurora, RDS for PostgreSQL และ Neptune',
  },
  {
    id: 'dynamodb',
    name: 'DynamoDB',
    fullName: 'Amazon DynamoDB',
    category: 'Database',
    scope: 'in-scope',
    description: 'ฐานข้อมูล NoSQL แบบ key-value ที่ตอบสนองในระดับมิลลิวินาที',
    answer:
      'NoSQL database แบบ serverless สเกลอัตโนมัติ latency ระดับมิลลิวินาที นิยมใช้เก็บประวัติแชต session ของผู้ใช้ และ state ของแอป GenAI',
    hint: 'โจทย์บอก "เก็บประวัติการสนทนา" หรือ "key-value ที่เร็วมาก" ให้นึกถึง DynamoDB',
    examTips: 'เป็นบริการเบื้องหลังในโจทย์สถาปัตยกรรม ไม่ใช่ vector store หลักที่ guide ยกตัวอย่าง',
  },
  {
    id: 'elasticache',
    name: 'ElastiCache',
    fullName: 'Amazon ElastiCache',
    category: 'Database',
    scope: 'in-scope',
    description: 'cache ในหน่วยความจำ (Valkey, Redis OSS, Memcached) ช่วยลด latency',
    answer:
      'in-memory cache แบบ managed ลดเวลาตอบสนองและภาระของฐานข้อมูล ในแอป GenAI ใช้ทำ semantic cache เก็บคำตอบของคำถามที่คล้ายกัน เพื่อลดจำนวนครั้งที่เรียกโมเดลและลดค่า token',
    hint: 'โจทย์บอก "คำถามซ้ำบ่อย อยากลดค่าเรียกโมเดล" หรือ "microsecond latency" ให้นึกถึง ElastiCache',
    examTips: 'การ cache คำตอบเป็นวิธีลดค่าใช้จ่ายแบบ token-based pricing',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    fullName: 'Amazon Neptune',
    category: 'Database',
    scope: 'in-scope',
    description: 'graph database สำหรับข้อมูลที่เชื่อมโยงกัน และ GraphRAG',
    answer:
      'graph database แบบ managed สำหรับข้อมูลความสัมพันธ์ เช่น social network, knowledge graph, fraud detection Neptune Analytics รองรับ vector search และใช้ทำ GraphRAG กับ Bedrock Knowledge Bases ได้',
    hint: 'โจทย์บอก "ความสัมพันธ์ระหว่างข้อมูล", "knowledge graph" หรือ "GraphRAG" ให้ตอบ Neptune',
    examTips: 'exam guide ระบุ Neptune เป็นหนึ่งในบริการที่ช่วยเก็บ embedding',
  },
  {
    id: 'rds',
    name: 'RDS',
    fullName: 'Amazon Relational Database Service',
    category: 'Database',
    scope: 'in-scope',
    description: 'ฐานข้อมูลเชิงสัมพันธ์แบบ managed; RDS for PostgreSQL เก็บ vector ด้วย pgvector',
    answer:
      'relational database แบบ managed รองรับ MySQL, PostgreSQL, MariaDB, Oracle, SQL Server และ Db2 AWS ดูแล patch, backup และ high availability ให้ RDS for PostgreSQL ใช้ pgvector เก็บและค้นหา embedding ได้',
    hint: '"RDS for PostgreSQL" ในโจทย์ GenAI แปลว่ากำลังพูดถึง vector store ด้วย pgvector',
    examTips: 'exam guide ระบุ "Amazon RDS for PostgreSQL" เป็นตัวอย่าง vector database ใน task 3.1',
  },

  // ───────────────────────────── Compute ─────────────────────────────
  {
    id: 'ec2',
    name: 'EC2',
    fullName: 'Amazon Elastic Compute Cloud',
    category: 'Compute',
    scope: 'in-scope',
    description: 'เซิร์ฟเวอร์เสมือน รวมถึงเครื่อง GPU และชิป AWS สำหรับ train และ inference',
    answer:
      'virtual server ที่เลือกขนาดและ OS เองได้ สำหรับงาน AI มี instance GPU (เช่น ตระกูล P และ G) และชิปของ AWS เอง: AWS Trainium สำหรับ train และ AWS Inferentia สำหรับ inference ที่คุ้มค่ากว่า',
    hint: 'โจทย์บอก "ควบคุมเครื่องเอง" หรือ "ลดต้นทุน train / inference ด้วยชิปของ AWS" ให้นึกถึง EC2 กับ Trainium / Inferentia',
    examTips: 'Trainium = train, Inferentia = inference · ชิปเหล่านี้ยังใช้พลังงานน้อยกว่า จึงตอบโจทย์เรื่อง sustainability ด้วย',
  },
  {
    id: 'lambda',
    name: 'Lambda',
    fullName: 'AWS Lambda',
    category: 'Compute',
    scope: 'in-scope',
    description: 'รันโค้ดตาม event โดยไม่ต้องดูแลเซิร์ฟเวอร์',
    answer:
      'serverless compute ที่รันฟังก์ชันเมื่อมี event สเกลอัตโนมัติ จ่ายตามการใช้งาน ในแอป GenAI ใช้เป็น action group ของ Bedrock Agents ใช้เป็น tool ผ่าน AgentCore Gateway หรือเชื่อมขั้นตอนต่าง ๆ ใน pipeline',
    hint: 'โจทย์บอก "เรียกโมเดลเมื่อมีไฟล์ใหม่เข้ามาใน S3" หรือ "โค้ดที่ agent เรียกใช้" ให้นึกถึง Lambda',
    examTips: 'รันได้นานสุด 15 นาทีต่อครั้ง งาน train โมเดลนาน ๆ ไม่ใช่งานของ Lambda',
  },

  // ───────────────────────────── Containers ─────────────────────────────
  {
    id: 'ecs',
    name: 'ECS',
    fullName: 'Amazon Elastic Container Service',
    category: 'Containers',
    scope: 'in-scope',
    description: 'รันและจัดการ container แบบ managed ของ AWS',
    answer:
      'container orchestration ของ AWS รันบน EC2 หรือ AWS Fargate (serverless) ใช้ host แอป GenAI, API ที่เรียกโมเดล หรือ inference server ของเราเองได้',
    hint: 'โจทย์บอก "แอปเป็น Docker container" แต่ไม่ต้องการ Kubernetes ให้นึกถึง ECS',
    examTips: 'เป็นตัวเลือก self-hosted เมื่อเทียบกับ managed API อย่าง Bedrock',
  },
  {
    id: 'eks',
    name: 'EKS',
    fullName: 'Amazon Elastic Kubernetes Service',
    category: 'Containers',
    scope: 'in-scope',
    description: 'Kubernetes แบบ managed สำหรับรัน container และงาน ML ขนาดใหญ่',
    answer:
      'บริการ Kubernetes ที่ AWS ดูแล control plane ให้ เหมาะกับทีมที่ใช้ Kubernetes อยู่แล้ว ใช้รันงาน train และ inference แบบกระจายบนเครื่อง GPU ได้',
    hint: 'โจทย์มีคำว่า "Kubernetes" ให้ตอบ EKS',
    examTips: 'ECS = container แบบ AWS-native · EKS = Kubernetes',
  },

  // ───────────────────────────── Storage ─────────────────────────────
  {
    id: 's3',
    name: 'S3',
    fullName: 'Amazon Simple Storage Service',
    category: 'Storage',
    scope: 'in-scope',
    description: 'object storage สำหรับ data lake, ข้อมูล train และเอกสารต้นทางของ RAG',
    answer:
      'object storage ทนทานสูง (11 nines) เก็บข้อมูลได้ไม่จำกัด เป็นที่เก็บ training data, model artifact, ผลของ batch inference และเอกสารต้นทางของ Bedrock Knowledge Bases เข้ารหัสด้วย KMS และควบคุมสิทธิ์ด้วย IAM และ bucket policy',
    hint: 'โจทย์บอกว่า "เอกสาร / ข้อมูล train เก็บไว้ที่ไหน" คำตอบมักเป็น S3',
    examTips: 'ใช้ Macie สแกนหา PII ใน S3 ก่อนนำข้อมูลไป train',
  },
  {
    id: 's3-glacier',
    name: 'S3 Glacier',
    fullName: 'Amazon S3 Glacier',
    category: 'Storage',
    scope: 'in-scope',
    description: 'storage class ราคาถูกสำหรับเก็บข้อมูลเก่าระยะยาว (archive)',
    answer:
      'กลุ่ม storage class สำหรับข้อมูลที่ไม่ค่อยเรียกใช้ ได้แก่ Glacier Instant Retrieval, Flexible Retrieval และ Deep Archive ราคาต่ำมากแต่ดึงข้อมูลกลับช้ากว่า ใช้เก็บ dataset เก่า log และบันทึกที่ต้องเก็บตามกฎหมาย',
    hint: 'โจทย์บอก "ต้องเก็บข้อมูล train หรือ log ไว้หลายปีเพื่อ compliance" ให้นึกถึง Glacier',
    examTips: 'เกี่ยวกับ data retention และ data lifecycle ใน task 5.2',
  },

  // ───────────────────────────── Networking ─────────────────────────────
  {
    id: 'cloudfront',
    name: 'CloudFront',
    fullName: 'Amazon CloudFront',
    category: 'Networking',
    scope: 'in-scope',
    description: 'CDN ส่งเนื้อหาจาก edge location ใกล้ผู้ใช้ทั่วโลก',
    answer:
      'content delivery network ที่ cache เนื้อหาไว้ที่ edge location ลด latency ให้ผู้ใช้ทั่วโลก ใช้ส่งหน้าเว็บของแอป AI และป้องกันด้วย AWS WAF และ Shield',
    hint: 'โจทย์บอก "ผู้ใช้ทั่วโลกโหลดหน้าเว็บช้า" ให้ตอบ CloudFront',
    examTips: 'เป็นบริการเบื้องหลังในโจทย์สถาปัตยกรรม',
  },
  {
    id: 'vpc',
    name: 'VPC',
    fullName: 'Amazon Virtual Private Cloud',
    category: 'Networking',
    scope: 'in-scope',
    description: 'เครือข่ายส่วนตัวที่แยกขาดใน AWS สำหรับวางทรัพยากรอย่างปลอดภัย',
    answer:
      'เครือข่ายเสมือนที่เรากำหนด IP, subnet, route table, security group และ network ACL เอง ใช้แยกงาน train และ endpoint ของ SageMaker AI ออกจากอินเทอร์เน็ต และเชื่อมบริการ AWS แบบส่วนตัวผ่าน VPC endpoint',
    hint: 'โจทย์บอก "ข้อมูลห้ามวิ่งผ่านอินเทอร์เน็ตสาธารณะ" ให้นึกถึง VPC คู่กับ PrivateLink',
    examTips: 'infrastructure protection เป็นหนึ่งในหัวข้อความปลอดภัยของระบบ AI ใน task 5.1',
  },
  {
    id: 'privatelink',
    name: 'PrivateLink',
    fullName: 'AWS PrivateLink',
    category: 'Networking',
    scope: 'guide-feature',
    description: 'เชื่อมต่อ Bedrock และ SageMaker AI จาก VPC แบบส่วนตัว ไม่ผ่านอินเทอร์เน็ต',
    answer:
      'สร้าง interface VPC endpoint ให้ทรัพยากรใน VPC เรียก Bedrock, SageMaker AI และบริการ AWS อื่นผ่านเครือข่ายภายในของ AWS ไม่ต้องใช้ internet gateway หรือ public IP',
    hint: 'โจทย์บอก "เรียก Bedrock โดยไม่ผ่านอินเทอร์เน็ต" ให้ตอบ PrivateLink (VPC endpoint)',
    examTips: 'exam guide ระบุ PrivateLink ชัดเจนใน task 5.1 เป็นวิธีรักษาความปลอดภัยของระบบ AI',
  },

  // ───────────────────────────── Security ─────────────────────────────
  {
    id: 'artifact',
    name: 'Artifact',
    fullName: 'AWS Artifact',
    category: 'Security',
    scope: 'in-scope',
    description: 'ดาวน์โหลดรายงาน compliance ของ AWS (SOC, ISO, PCI) และข้อตกลงต่าง ๆ',
    answer:
      'portal แบบ self-service สำหรับดาวน์โหลดรายงานการตรวจสอบและใบรับรองของ AWS เช่น SOC, ISO, PCI DSS และจัดการข้อตกลงอย่าง BAA ใช้เป็นหลักฐานให้ผู้ตรวจสอบ',
    hint: 'โจทย์บอก "ผู้ตรวจสอบขอเอกสาร compliance ของ AWS" ให้ตอบ Artifact',
    examTips: 'Artifact ให้เอกสารของ AWS ส่วน Config ตรวจการตั้งค่าทรัพยากรในบัญชีเรา',
  },
  {
    id: 'iam',
    name: 'IAM',
    fullName: 'AWS Identity and Access Management',
    category: 'Security',
    scope: 'in-scope',
    description: 'ควบคุมว่าใครหรือบริการใดเข้าถึงโมเดลและข้อมูลอะไรได้',
    answer:
      'จัดการ user, group, role และ policy ตามหลัก least privilege ใช้จำกัดว่าใครเรียกโมเดลใดใน Bedrock ได้ และให้ SageMaker AI หรือ Bedrock เข้าถึงข้อมูลใน S3 ผ่าน IAM role แทนการใช้ access key',
    hint: 'โจทย์บอก "ให้สิทธิ์น้อยที่สุดเท่าที่จำเป็น" หรือ "บริการต้องอ่าน S3" ให้ตอบ IAM role / policy',
    examTips: 'ตาม shared responsibility model ลูกค้าต้องดูแล IAM ข้อมูล และการตั้งค่า guardrail เอง',
  },
  {
    id: 'inspector',
    name: 'Inspector',
    fullName: 'Amazon Inspector',
    category: 'Security',
    scope: 'in-scope',
    description: 'สแกนช่องโหว่ของ EC2, container image และ Lambda อัตโนมัติ',
    answer:
      'บริการ vulnerability management สแกน EC2, image ใน ECR และฟังก์ชัน Lambda หาช่องโหว่ซอฟต์แวร์ (CVE) และการเปิดเครือข่ายที่ไม่ตั้งใจ อย่างต่อเนื่อง',
    hint: 'โจทย์บอก "หาช่องโหว่ของ workload" ให้ตอบ Inspector',
    examTips: 'Inspector หาช่องโหว่ · Macie หาข้อมูลอ่อนไหว · อย่าสลับกัน',
  },
  {
    id: 'kms',
    name: 'KMS',
    fullName: 'AWS Key Management Service',
    category: 'Security',
    scope: 'in-scope',
    description: 'สร้างและจัดการ key สำหรับเข้ารหัสข้อมูลและโมเดล',
    answer:
      'บริการจัดการ encryption key ใช้ customer managed key เข้ารหัสข้อมูล train, model artifact, custom model ใน Bedrock และ vector store แบบ at rest และกำหนดได้ว่าใครใช้ key ได้',
    hint: 'โจทย์บอก "เข้ารหัสข้อมูล" หรือ "ควบคุม key เอง" ให้ตอบ KMS',
    examTips: 'at rest ใช้ KMS · in transit ใช้ TLS',
  },
  {
    id: 'macie',
    name: 'Macie',
    fullName: 'Amazon Macie',
    category: 'Security',
    scope: 'in-scope',
    description: 'ใช้ ML ค้นหาข้อมูลอ่อนไหว (PII) ใน S3',
    answer:
      'บริการ data security ที่ใช้ ML และ pattern matching สแกน bucket ใน S3 หาข้อมูลส่วนบุคคล เช่น ชื่อ เลขบัตร ข้อมูลบัตรเครดิต และแจ้งเตือนเมื่อ bucket เปิดสาธารณะหรือไม่ได้เข้ารหัส',
    hint: 'โจทย์บอก "ตรวจว่าข้อมูล train ใน S3 มี PII หรือไม่" ให้ตอบ Macie',
    examTips: 'Macie สแกน S3 · Comprehend หา PII ในข้อความที่ส่งให้ · Guardrails ปิด PII ในคำตอบของโมเดล',
  },
  {
    id: 'secrets-manager',
    name: 'Secrets Manager',
    fullName: 'AWS Secrets Manager',
    category: 'Security',
    scope: 'in-scope',
    description: 'เก็บและหมุนเวียน API key, รหัสผ่าน และ credential อย่างปลอดภัย',
    answer:
      'เก็บ secret เช่น รหัสผ่านฐานข้อมูลหรือ API key ของบริการภายนอก เข้ารหัสด้วย KMS หมุนเวียน (rotate) อัตโนมัติ และให้แอปดึงไปใช้ตอนรัน แทนการฝังไว้ในโค้ด',
    hint: 'โจทย์บอก "อย่าเก็บ API key ไว้ในโค้ด" ให้ตอบ Secrets Manager',
    examTips: 'ความต่างกับ KMS: KMS จัดการ key สำหรับเข้ารหัส ส่วน Secrets Manager เก็บตัว secret',
  },

  // ───────────────────────────── Management ─────────────────────────────
  {
    id: 'cloudtrail',
    name: 'CloudTrail',
    fullName: 'AWS CloudTrail',
    category: 'Management',
    scope: 'in-scope',
    description: 'บันทึกว่าใครเรียก API อะไร เมื่อไร (audit trail)',
    answer:
      'บันทึกทุกการเรียก API ในบัญชี AWS เช่น ใครเรียก Bedrock ใครแก้ guardrail หรือใครลบโมเดล ใช้ในการ audit, สืบสวนเหตุการณ์ และพิสูจน์ compliance',
    hint: '"ใครทำอะไร เมื่อไร" = CloudTrail',
    examTips: 'CloudTrail = audit การเรียก API · CloudWatch = metric และ log · Config = การตั้งค่าเป็นไปตามกฎหรือไม่',
  },
  {
    id: 'cloudwatch',
    name: 'CloudWatch',
    fullName: 'Amazon CloudWatch',
    category: 'Management',
    scope: 'in-scope',
    description: 'ดู metric, log และตั้ง alarm; เก็บ log ของ prompt และ response ได้',
    answer:
      'บริการ monitoring เก็บ metric และ log ตั้ง alarm และ dashboard ใช้ดู latency และจำนวน token ของ Bedrock และเปิด model invocation logging เพื่อเก็บ prompt และ response ลง CloudWatch Logs หรือ S3',
    hint: 'โจทย์บอก "ต้องเก็บ log ของ prompt และคำตอบทุกครั้ง" หรือ "ดู metric" ให้นึกถึง CloudWatch',
    examTips: 'audit trail และ logging ของการใช้งาน AI อยู่ใน task 5.1',
  },
  {
    id: 'config',
    name: 'Config',
    fullName: 'AWS Config',
    category: 'Management',
    scope: 'in-scope',
    description: 'บันทึกการตั้งค่าทรัพยากรและตรวจว่าเป็นไปตามกฎหรือไม่',
    answer:
      'เก็บประวัติการตั้งค่าของทรัพยากร AWS และตรวจกับ Config rules อย่างต่อเนื่อง เช่น ทุก SageMaker endpoint ต้องเข้ารหัส หรือ bucket ห้ามเปิดสาธารณะ แจ้งเตือนเมื่อมีทรัพยากรที่ไม่เป็นไปตามกฎ',
    hint: 'โจทย์บอก "ตรวจว่าการตั้งค่าเป็นไปตามนโยบายตลอดเวลา" ให้ตอบ Config',
    examTips: 'exam guide ระบุ Config เป็นบริการช่วย governance และ compliance ใน task 5.2',
  },
  {
    id: 'trusted-advisor',
    name: 'Trusted Advisor',
    fullName: 'AWS Trusted Advisor',
    category: 'Management',
    scope: 'in-scope',
    description: 'ตรวจบัญชีตาม best practice ด้านค่าใช้จ่าย ความปลอดภัย และประสิทธิภาพ',
    answer:
      'ตรวจบัญชี AWS แล้วให้คำแนะนำใน 5 หมวด: cost optimization, performance, security, fault tolerance และ service limits เช่น ทรัพยากรที่ไม่ได้ใช้ หรือ security group ที่เปิดกว้างเกินไป',
    hint: 'โจทย์บอก "อยากได้คำแนะนำ best practice ของทั้งบัญชี" ให้ตอบ Trusted Advisor',
    examTips: 'Trusted Advisor ตรวจทั้งบัญชีอัตโนมัติ · Well-Architected Tool รีวิวทีละ workload ด้วยการตอบคำถาม',
  },
  {
    id: 'well-architected-tool',
    name: 'Well-Architected Tool',
    fullName: 'AWS Well-Architected Tool',
    category: 'Management',
    scope: 'in-scope',
    description: 'รีวิว workload ตาม Well-Architected Framework รวมถึง ML Lens และ GenAI Lens',
    answer:
      'เครื่องมือใน console สำหรับรีวิว workload ด้วยชุดคำถามตาม 6 pillar ของ Well-Architected Framework ใช้ lens เฉพาะทางได้ เช่น Machine Learning Lens และ Generative AI Lens แล้วได้รายการความเสี่ยงพร้อมแผนปรับปรุง',
    hint: 'โจทย์บอก "รีวิวสถาปัตยกรรม GenAI ตาม best practice ของ AWS" ให้ตอบ Well-Architected Tool',
    examTips: 'การเลือกโมเดลที่เล็กพอและใช้ชิปประหยัดพลังงานตรงกับ pillar sustainability',
  },

  // ───────────────────────────── Billing ─────────────────────────────
  {
    id: 'budgets',
    name: 'Budgets',
    fullName: 'AWS Budgets',
    category: 'Billing',
    scope: 'in-scope',
    description: 'ตั้งงบประมาณและแจ้งเตือนเมื่อค่าใช้จ่ายหรือการใช้งานใกล้เกิน',
    answer:
      'กำหนดงบค่าใช้จ่าย การใช้งาน หรือ Savings Plans แล้วแจ้งเตือนทางอีเมลหรือ SNS เมื่อใช้จริงหรือคาดการณ์ว่าจะเกินเกณฑ์ ตั้ง budget action ให้หยุดทรัพยากรอัตโนมัติได้',
    hint: 'โจทย์บอก "แจ้งเตือนเมื่อค่า Bedrock เกินเดือนละ X ดอลลาร์" ให้ตอบ Budgets',
    examTips: 'Budgets แจ้งเตือนล่วงหน้า · Cost Explorer ดูย้อนหลังและพยากรณ์',
  },
  {
    id: 'cost-explorer',
    name: 'Cost Explorer',
    fullName: 'AWS Cost Explorer',
    category: 'Billing',
    scope: 'in-scope',
    description: 'ดูกราฟค่าใช้จ่ายย้อนหลังและพยากรณ์ค่าใช้จ่ายล่วงหน้า',
    answer:
      'เครื่องมือวิเคราะห์ค่าใช้จ่าย ดูย้อนหลังได้ถึง 13 เดือน และพยากรณ์ล่วงหน้า กรองตามบริการ บัญชี หรือ tag ได้ เช่น ดูว่าค่า Bedrock หรือ SageMaker AI เพิ่มขึ้นเพราะอะไร',
    hint: 'โจทย์บอก "วิเคราะห์ว่าค่าใช้จ่ายมาจากไหน" ให้ตอบ Cost Explorer',
    examTips: 'ค่า GenAI ส่วนใหญ่มาจากจำนวน token, Provisioned Throughput และ instance ที่ใช้ host โมเดล',
  },
]

// English text is layered on top through getters; Thai stays as the fallback and for Thai mode.
applyEnglishById(aifServices, AIF_SERVICES_EN)
for (const scope of Object.keys(SCOPE_META_EN) as ServiceScope[]) {
  applyEnglish(SERVICE_SCOPE_META[scope], SCOPE_META_EN[scope])
}

/** Fast lookup of every AIF-C01 service id; used to sanitise stored progress. */
export const AIF_SERVICE_IDS: ReadonlySet<string> = new Set(aifServices.map((service) => service.id))

/** Lookup one AIF-C01 entry by id. */
export const aifServiceById: ReadonlyMap<string, AWSService> = new Map(
  aifServices.map((service) => [service.id, service]),
)
