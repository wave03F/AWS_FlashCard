import { b } from '../../../i18n/bilingual'
import type { Topic } from '../../topics/topicTypes'

/** AIF-C01 domain 5: securing AI systems, compliance and governance. */
export const AI_SECURITY_TOPIC: Topic = {
  id: 'ai-security',
  title: 'AI Security & Governance',
  domain: b('Domain 5 · Security, Compliance & Governance for AI (14%)', 'Domain 5 · Security, Compliance & Governance for AI (14%)'),
  intro: b(
    'Domain 5 reuses familiar AWS security services and applies them to AI: who is responsible for what, how to protect data and models, and how to prove compliance.',
    'Domain 5 นำบริการความปลอดภัยของ AWS ที่คุ้นเคยมาใช้กับงาน AI ว่าใครรับผิดชอบอะไร ปกป้องข้อมูลและโมเดลอย่างไร และพิสูจน์ compliance อย่างไร',
  ),
  sections: [
    {
      kind: 'table',
      title: b('Shared responsibility for AI', 'Shared responsibility สำหรับ AI'),
      blurb: b(
        'The more managed the service, the more AWS takes on. Your data, access and how you use the output are always yours.',
        'ยิ่งบริการ managed มาก AWS ยิ่งรับไปมาก แต่ข้อมูล สิทธิ์การเข้าถึง และการใช้ผลลัพธ์เป็นของคุณเสมอ',
      ),
      headers: [b('Area', 'เรื่อง'), b('AWS', 'AWS'), b('Customer', 'ลูกค้า')],
      rows: [
        {
          head: 'Infrastructure',
          cells: [b('Data centres, hardware, networks and the managed service itself (Bedrock, SageMaker).', 'Data center ฮาร์ดแวร์ เครือข่าย และตัวบริการ managed (Bedrock, SageMaker)'), b('Nothing below the service boundary.', 'ไม่ต้องดูแลอะไรที่อยู่ใต้ขอบเขตของบริการ')],
        },
        {
          head: 'Data',
          cells: [b('Encrypts data in transit and at rest by default; Bedrock does not use your prompts to train base models.', 'เข้ารหัสข้อมูลทั้งระหว่างส่งและตอนเก็บเป็นค่าเริ่มต้น และ Bedrock ไม่ใช้ prompt ของคุณไปเทรน base model'), b('Classify data, choose KMS keys, remove PII before training, control retention.', 'จัดชั้นข้อมูล เลือก KMS key เอา PII ออกก่อนเทรน และกำหนดระยะเก็บข้อมูล')],
        },
        {
          head: 'Access',
          cells: [b('Provides IAM and logging tools.', 'ให้เครื่องมือ IAM และการเก็บ log'), b('Least-privilege IAM policies, roles for apps, MFA for people.', 'IAM policy แบบสิทธิ์น้อยที่สุด role สำหรับแอป และ MFA สำหรับคน')],
        },
        {
          head: 'Model use',
          cells: [b('Offers Guardrails and safety features.', 'มี Guardrails และฟีเจอร์ความปลอดภัยให้ใช้'), b('Configure guardrails, validate prompts and check outputs before acting on them.', 'ตั้งค่า guardrail ตรวจ prompt และตรวจผลลัพธ์ก่อนนำไปใช้')],
        },
      ],
    },
    {
      kind: 'cards',
      title: b('Security services for AI workloads', 'บริการความปลอดภัยสำหรับงาน AI'),
      columns: 3,
      items: [
        { term: 'AWS IAM', detail: b('Least-privilege access to models, data and endpoints.', 'ให้สิทธิ์น้อยที่สุดในการเข้าถึงโมเดล ข้อมูล และ endpoint') },
        { term: 'AWS KMS', detail: b('Encryption keys for training data, model artifacts and logs.', 'Key สำหรับเข้ารหัสข้อมูลเทรน artifact ของโมเดล และ log') },
        { term: 'AWS PrivateLink', detail: b('VPC endpoints so traffic to Bedrock or SageMaker stays off the internet.', 'VPC endpoint ทำให้ทราฟฟิกไป Bedrock หรือ SageMaker ไม่ผ่านอินเทอร์เน็ต') },
        { term: 'Amazon Macie', detail: b('Finds PII and sensitive data in S3 before it is used for training.', 'หา PII และข้อมูลอ่อนไหวใน S3 ก่อนนำไปเทรน') },
        { term: 'AWS CloudTrail', detail: b('Audit trail of API calls: who did what and when.', 'บันทึกการเรียก API ว่าใครทำอะไรเมื่อไร') },
        { term: 'Model invocation logging', detail: b('Bedrock can log prompts and responses to CloudWatch Logs or S3.', 'Bedrock เก็บ log ของ prompt และคำตอบไปที่ CloudWatch Logs หรือ S3 ได้') },
        { term: 'Amazon Inspector', detail: b('Scans compute and containers for software vulnerabilities.', 'สแกนช่องโหว่ซอฟต์แวร์ของเครื่องประมวลผลและ container') },
        { term: 'AWS Secrets Manager', detail: b('Stores API keys and credentials instead of putting them in prompts or code.', 'เก็บ API key และ credential แทนการใส่ไว้ใน prompt หรือโค้ด') },
        { term: 'Amazon GuardDuty', detail: b('Detects threats from account, network and data activity.', 'ตรวจจับภัยคุกคามจากกิจกรรมของบัญชี เครือข่าย และข้อมูล') },
      ],
    },
    {
      kind: 'cards',
      title: b('Compliance and governance services', 'บริการด้าน compliance และการกำกับดูแล'),
      columns: 3,
      items: [
        { term: 'AWS Artifact', detail: b('Download AWS compliance reports (ISO, SOC) and agreements.', 'ดาวน์โหลดรายงาน compliance ของ AWS (ISO, SOC) และข้อตกลง') },
        { term: 'AWS Audit Manager', detail: b('Continuously collects evidence about your resources for audits.', 'เก็บหลักฐานเกี่ยวกับทรัพยากรของคุณอย่างต่อเนื่องเพื่อใช้ตรวจสอบ') },
        { term: 'AWS Config', detail: b('Records resource settings and checks them against rules.', 'บันทึกการตั้งค่าทรัพยากรและตรวจตามกฎ') },
        { term: 'AWS Trusted Advisor', detail: b('Best-practice checks for security, cost and limits.', 'ตรวจตาม best practice ด้านความปลอดภัย ต้นทุน และขีดจำกัด') },
        { term: 'Data lineage & cataloguing', detail: b('Track where training data came from, e.g. with AWS Glue Data Catalog and SageMaker lineage tracking.', 'ติดตามที่มาของข้อมูลเทรน เช่น ด้วย AWS Glue Data Catalog และ lineage tracking ของ SageMaker') },
        { term: 'Data governance policies', detail: b('Rules for data quality, retention, residency and logging, often enforced with Lake Formation.', 'กฎเรื่องคุณภาพ ระยะเก็บ ที่ตั้ง และ log ของข้อมูล มักบังคับใช้ด้วย Lake Formation') },
      ],
    },
    {
      kind: 'table',
      title: b('Threats to AI systems', 'ภัยคุกคามต่อระบบ AI'),
      headers: [b('Threat', 'ภัย'), b('What happens', 'เกิดอะไรขึ้น'), b('Defence', 'วิธีป้องกัน')],
      rows: [
        { head: 'Prompt injection', cells: [b('Input overrides the instructions.', 'Input ล้มคำสั่งที่ตั้งไว้'), b('Guardrails prompt attack filter, input validation.', 'ตัวกรอง prompt attack ของ Guardrails และตรวจ input')] },
        { head: 'Data poisoning', cells: [b('Bad data is slipped into training data.', 'ข้อมูลไม่ดีถูกแอบใส่ในข้อมูลเทรน'), b('Control who can write training data; validate and track its source.', 'คุมว่าใครเขียนข้อมูลเทรนได้ ตรวจและติดตามที่มา')] },
        { head: 'Training data extraction', cells: [b('Attackers get the model to reveal private training data.', 'ผู้โจมตีทำให้โมเดลเปิดเผยข้อมูลเทรนที่เป็นความลับ'), b('Remove PII before training; filter output.', 'เอา PII ออกก่อนเทรน และกรองผลลัพธ์')] },
        { head: 'Model inversion', cells: [b('Attackers rebuild sensitive inputs from model outputs.', 'ผู้โจมตีย้อนสร้างข้อมูลอ่อนไหวจากผลลัพธ์ของโมเดล'), b('Limit access and the detail of outputs.', 'จำกัดสิทธิ์และความละเอียดของผลลัพธ์')] },
      ],
    },
    {
      kind: 'table',
      title: b('Generative AI Security Scoping Matrix', 'Generative AI Security Scoping Matrix'),
      blurb: b('AWS classifies generative AI use by how much of the model you own. Your security responsibility grows with each scope.', 'AWS จัดประเภทการใช้ generative AI ตามว่าคุณเป็นเจ้าของโมเดลมากแค่ไหน ความรับผิดชอบด้านความปลอดภัยของคุณเพิ่มขึ้นตามแต่ละ scope'),
      headers: [b('Scope', 'Scope'), b('Example', 'ตัวอย่าง')],
      rows: [
        { head: '1 · Consumer app', cells: [b('Employees use a public GenAI chat app.', 'พนักงานใช้แอปแชต GenAI สาธารณะ')] },
        { head: '2 · Enterprise app', cells: [b('A SaaS product with GenAI features, such as Amazon Q Business.', 'ผลิตภัณฑ์ SaaS ที่มีฟีเจอร์ GenAI เช่น Amazon Q Business')] },
        { head: '3 · Pre-trained models', cells: [b('You build an app on a foundation model through Amazon Bedrock.', 'คุณสร้างแอปบน foundation model ผ่าน Amazon Bedrock')] },
        { head: '4 · Fine-tuned models', cells: [b('You fine-tune a foundation model with your own data.', 'คุณ fine-tune foundation model ด้วยข้อมูลของตัวเอง')] },
        { head: '5 · Self-trained models', cells: [b('You train a model from scratch on your data.', 'คุณเทรนโมเดลเองตั้งแต่ศูนย์ด้วยข้อมูลของตัวเอง')] },
      ],
    },
    {
      kind: 'traps',
      title: b('Exam traps', 'กับดักในข้อสอบ'),
      items: [
        b('"Who called the API and when" is CloudTrail; "what the prompts and responses were" is Bedrock model invocation logging.', '"ใครเรียก API และเมื่อไร" คือ CloudTrail ส่วน "prompt และคำตอบคืออะไร" คือ model invocation logging ของ Bedrock'),
        b('AWS\u2019s own ISO and SOC reports come from Artifact; evidence about your own resources comes from Audit Manager.', 'รายงาน ISO และ SOC ของ AWS เองมาจาก Artifact ส่วนหลักฐานเกี่ยวกับทรัพยากรของคุณมาจาก Audit Manager'),
        b('"No traffic over the internet" means a VPC endpoint with PrivateLink.', '"ไม่มีทราฟฟิกผ่านอินเทอร์เน็ต" หมายถึง VPC endpoint กับ PrivateLink'),
        b('"Find PII in S3" is Macie, not Inspector or GuardDuty.', '"หา PII ใน S3" คือ Macie ไม่ใช่ Inspector หรือ GuardDuty'),
        b('Your prompts sent to Bedrock are not used to train the base models.', 'Prompt ที่คุณส่งไป Bedrock ไม่ถูกใช้เทรน base model'),
      ],
    },
  ],
  drill: {
    title: b('Which service is it?', 'เป็นบริการใด'),
    blurb: b('Read the requirement and pick the AWS service that meets it.', 'อ่านข้อกำหนดแล้วเลือกบริการ AWS ที่ตอบโจทย์'),
    options: [
      { id: 'iam', label: 'AWS IAM' },
      { id: 'kms', label: 'AWS KMS' },
      { id: 'privatelink', label: 'AWS PrivateLink' },
      { id: 'macie', label: 'Amazon Macie' },
      { id: 'cloudtrail', label: 'AWS CloudTrail' },
      { id: 'artifact', label: 'AWS Artifact' },
      { id: 'audit-manager', label: 'AWS Audit Manager' },
    ],
    items: [
      { id: 's-pii', answer: 'macie', cue: b('Find credit card numbers in a training data bucket.', 'หาเลขบัตรเครดิตใน bucket ข้อมูลเทรน'), why: b('Macie discovers sensitive data in S3.', 'Macie ค้นหาข้อมูลอ่อนไหวใน S3') },
      { id: 's-who', answer: 'cloudtrail', cue: b('Find out which user deleted a SageMaker endpoint yesterday.', 'หาว่าผู้ใช้คนไหนลบ SageMaker endpoint เมื่อวาน'), why: b('CloudTrail records every API call with the caller and time.', 'CloudTrail บันทึกการเรียก API ทุกครั้งพร้อมผู้เรียกและเวลา') },
      { id: 's-keys', answer: 'kms', cue: b('Encrypt model artifacts with keys the company controls and can rotate.', 'เข้ารหัส artifact ของโมเดลด้วย key ที่บริษัทควบคุมและหมุนเวียนได้'), why: b('KMS manages customer-controlled encryption keys.', 'KMS จัดการ key สำหรับเข้ารหัสที่ลูกค้าควบคุมเอง') },
      { id: 's-private', answer: 'privatelink', cue: b('Call Bedrock from a VPC with no internet gateway.', 'เรียก Bedrock จาก VPC ที่ไม่มี internet gateway'), why: b('An interface VPC endpoint (PrivateLink) keeps traffic on the AWS network.', 'Interface VPC endpoint (PrivateLink) ทำให้ทราฟฟิกอยู่ในเครือข่ายของ AWS') },
      { id: 's-least', answer: 'iam', cue: b('Allow the app to invoke only one specific Bedrock model.', 'อนุญาตให้แอปเรียกได้แค่โมเดล Bedrock ตัวเดียวที่กำหนด'), why: b('An IAM policy scoped to that model ARN gives least privilege.', 'IAM policy ที่จำกัดเฉพาะ ARN ของโมเดลนั้นคือ least privilege') },
      { id: 's-soc', answer: 'artifact', cue: b('Download AWS\u2019s SOC 2 report for an auditor.', 'ดาวน์โหลดรายงาน SOC 2 ของ AWS ให้ผู้ตรวจสอบ'), why: b('Artifact hosts AWS compliance reports.', 'Artifact เป็นที่เก็บรายงาน compliance ของ AWS') },
      { id: 's-evidence', answer: 'audit-manager', cue: b('Automatically gather evidence that your AI workloads follow an internal framework.', 'เก็บหลักฐานอัตโนมัติว่างาน AI ของคุณทำตาม framework ภายในองค์กร'), why: b('Audit Manager collects evidence about your own resources continuously.', 'Audit Manager เก็บหลักฐานเกี่ยวกับทรัพยากรของคุณเองอย่างต่อเนื่อง') },
      { id: 's-role', answer: 'iam', cue: b('Give a SageMaker training job permission to read one S3 bucket.', 'ให้งานเทรนของ SageMaker มีสิทธิ์อ่าน S3 bucket เดียว'), why: b('An IAM execution role grants the job exactly that access.', 'IAM execution role ให้สิทธิ์งานนั้นตามที่ต้องการพอดี') },
    ],
  },
  matchGroups: [
    {
      id: 'security',
      label: b('Security services', 'บริการความปลอดภัย'),
      hint: b('Service ↔ purpose', 'บริการ ↔ หน้าที่'),
      pairs: [
        { id: 'iam', term: 'AWS IAM', meaning: b('Least-privilege access control', 'ควบคุมสิทธิ์แบบน้อยที่สุด') },
        { id: 'kms', term: 'AWS KMS', meaning: b('Encryption keys for data and models', 'Key เข้ารหัสข้อมูลและโมเดล') },
        { id: 'pl', term: 'AWS PrivateLink', meaning: b('Private VPC endpoint, no internet', 'VPC endpoint ส่วนตัว ไม่ผ่านอินเทอร์เน็ต') },
        { id: 'macie', term: 'Amazon Macie', meaning: b('Finds PII in S3', 'หา PII ใน S3') },
        { id: 'ct', term: 'AWS CloudTrail', meaning: b('Audit log of API calls', 'บันทึกการเรียก API เพื่อการตรวจสอบ') },
        { id: 'insp', term: 'Amazon Inspector', meaning: b('Scans for software vulnerabilities', 'สแกนช่องโหว่ซอฟต์แวร์') },
        { id: 'sm', term: 'AWS Secrets Manager', meaning: b('Stores API keys and credentials', 'เก็บ API key และ credential') },
      ],
    },
    {
      id: 'governance',
      label: b('Governance & threats', 'การกำกับดูแลและภัยคุกคาม'),
      hint: b('Name ↔ what it is', 'ชื่อ ↔ คืออะไร'),
      pairs: [
        { id: 'art', term: 'AWS Artifact', meaning: b('AWS compliance reports (ISO, SOC)', 'รายงาน compliance ของ AWS (ISO, SOC)') },
        { id: 'am', term: 'AWS Audit Manager', meaning: b('Evidence about your own resources', 'หลักฐานเกี่ยวกับทรัพยากรของคุณเอง') },
        { id: 'cfg', term: 'AWS Config', meaning: b('Records resource settings against rules', 'บันทึกการตั้งค่าทรัพยากรเทียบกับกฎ') },
        { id: 'inv', term: 'Model invocation logging', meaning: b('Logs Bedrock prompts and responses', 'เก็บ log ของ prompt และคำตอบใน Bedrock') },
        { id: 'pois', term: 'Data poisoning', meaning: b('Bad data slipped into training', 'ข้อมูลไม่ดีถูกแอบใส่ในการเทรน') },
        { id: 'inj', term: 'Prompt injection', meaning: b('Input that overrides instructions', 'Input ที่ล้มคำสั่ง') },
        { id: 'scope', term: 'Security Scoping Matrix', meaning: b('Five scopes from consumer app to self-trained model', 'ห้า scope ตั้งแต่แอปทั่วไปถึงโมเดลที่เทรนเอง') },
      ],
    },
  ],
  sources: [
    { label: 'Amazon Bedrock data protection', url: 'https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html' },
    { label: 'Generative AI Security Scoping Matrix', url: 'https://aws.amazon.com/ai/security/generative-ai-scoping-matrix/' },
  ],
}
