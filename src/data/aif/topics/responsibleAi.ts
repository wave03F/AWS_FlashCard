import { b } from '../../../i18n/bilingual'
import type { Topic } from '../../topics/topicTypes'

/** AIF-C01 domain 4: responsible AI dimensions and the AWS tools behind them. */
export const RESPONSIBLE_AI_TOPIC: Topic = {
  id: 'responsible-ai',
  title: 'Responsible AI',
  domain: b('Domain 4 · Guidelines for Responsible AI (14%)', 'Domain 4 · Guidelines for Responsible AI (14%)'),
  intro: b(
    'Responsible AI questions usually describe a risk (bias, harmful output, no explanation, no human check) and ask which practice or AWS tool deals with it.',
    'โจทย์ Responsible AI มักบรรยายความเสี่ยง (bias, ผลลัพธ์อันตราย, อธิบายไม่ได้, ไม่มีคนตรวจ) แล้วถามว่าแนวปฏิบัติหรือเครื่องมือ AWS ใดรับมือได้',
  ),
  sections: [
    {
      kind: 'cards',
      title: b('Dimensions of responsible AI', 'มิติของ responsible AI'),
      blurb: b('AWS groups responsible AI into these core dimensions.', 'AWS แบ่ง responsible AI เป็นมิติหลักเหล่านี้'),
      columns: 2,
      items: [
        { term: 'Fairness', detail: b('Outcomes do not unfairly favour or harm any group of people.', 'ผลลัพธ์ไม่เอื้อหรือเป็นโทษต่อกลุ่มคนใดอย่างไม่เป็นธรรม') },
        { term: 'Explainability', detail: b('People can understand why the model gave an output.', 'คนเข้าใจได้ว่าทำไมโมเดลจึงให้ผลลัพธ์นั้น') },
        { term: 'Privacy & security', detail: b('Data and models are protected and used appropriately.', 'ข้อมูลและโมเดลได้รับการปกป้องและใช้อย่างเหมาะสม') },
        { term: 'Safety', detail: b('The system avoids harmful output and misuse.', 'ระบบหลีกเลี่ยงผลลัพธ์อันตรายและการใช้ในทางผิด') },
        { term: 'Controllability', detail: b('People can monitor and steer how the system behaves.', 'คนเฝ้าดูและกำกับพฤติกรรมของระบบได้') },
        { term: 'Veracity & robustness', detail: b('Output is correct and reliable, even with unexpected input.', 'ผลลัพธ์ถูกต้องและเชื่อถือได้ แม้เจอ input ที่ไม่คาดคิด') },
        { term: 'Governance', detail: b('Processes define, enforce and audit responsible practices.', 'มีกระบวนการกำหนด บังคับใช้ และตรวจสอบแนวปฏิบัติที่รับผิดชอบ') },
        { term: 'Transparency', detail: b('People know when and how AI is used and its limits.', 'คนรู้ว่าใช้ AI เมื่อไรและอย่างไร รวมถึงข้อจำกัดของมัน') },
      ],
    },
    {
      kind: 'table',
      title: b('AWS tools for responsible AI', 'เครื่องมือ AWS สำหรับ responsible AI'),
      headers: [b('Tool', 'เครื่องมือ'), b('What it does', 'ทำอะไร'), b('Dimension', 'มิติ')],
      rows: [
        { head: 'SageMaker Clarify', cells: [b('Detects bias in data and models; explains predictions with feature attributions (SHAP).', 'ตรวจ bias ในข้อมูลและโมเดล อธิบายผลทำนายด้วย feature attribution (SHAP)'), b('Fairness, explainability', 'Fairness, explainability')] },
        { head: 'Bedrock Guardrails', cells: [b('Content filters, denied topics, word filters, PII masking, contextual grounding checks.', 'กรองเนื้อหา หัวข้อต้องห้าม กรองคำ ปิดบัง PII และตรวจ contextual grounding'), b('Safety, privacy, veracity', 'Safety, privacy, veracity')] },
        { head: 'SageMaker Model Cards', cells: [b('Documents intended use, risk rating, training and evaluation details.', 'บันทึกการใช้งานที่ตั้งใจ ระดับความเสี่ยง รายละเอียดการเทรนและการประเมิน'), b('Transparency, governance', 'Transparency, governance')] },
        { head: 'SageMaker Model Monitor', cells: [b('Watches deployed models for data, quality and bias drift.', 'เฝ้าดู drift ของข้อมูล คุณภาพ และ bias ในโมเดลที่ deploy แล้ว'), b('Robustness, controllability', 'Robustness, controllability')] },
        { head: 'Amazon A2I', cells: [b('Sends low-confidence predictions to human reviewers.', 'ส่งผลทำนายที่ความมั่นใจต่ำไปให้คนตรวจ'), b('Controllability, veracity', 'Controllability, veracity')] },
        { head: 'AWS AI Service Cards', cells: [b('AWS documents intended uses and limits of its own AI services.', 'AWS บันทึกการใช้งานที่ตั้งใจและข้อจำกัดของบริการ AI ของตัวเอง'), b('Transparency', 'Transparency')] },
        { head: 'SageMaker Ground Truth', cells: [b('Human labelling, including RLHF-style feedback data.', 'ติด label โดยคน รวมถึงข้อมูล feedback แบบ RLHF'), b('Veracity, fairness of data', 'Veracity, ความเป็นธรรมของข้อมูล')] },
      ],
    },
    {
      kind: 'cards',
      title: b('Where bias comes from', 'Bias มาจากไหน'),
      columns: 3,
      items: [
        { term: 'Class imbalance', detail: b('One group or class has far fewer examples than the others.', 'กลุ่มหรือคลาสหนึ่งมีตัวอย่างน้อยกว่ากลุ่มอื่นมาก') },
        { term: 'Sampling bias', detail: b('The data was collected from a group that does not represent real users.', 'เก็บข้อมูลจากกลุ่มที่ไม่ได้เป็นตัวแทนของผู้ใช้จริง') },
        { term: 'Historical / label bias', detail: b('Past human decisions in the labels already contain unfairness.', 'การตัดสินใจของคนในอดีตที่อยู่ใน label มีความไม่เป็นธรรมอยู่แล้ว') },
      ],
    },
    {
      kind: 'table',
      title: b('Interpretability versus performance', 'ตีความได้ กับ ประสิทธิภาพ'),
      headers: [b('Model style', 'แบบโมเดล'), b('Interpretability', 'ตีความได้'), b('Typical performance', 'ประสิทธิภาพโดยทั่วไป')],
      rows: [
        { head: 'Linear / logistic regression, decision tree', cells: [b('High: you can read how inputs drive the output', 'สูง อ่านได้ว่า input ส่งผลต่อ output อย่างไร'), b('Good on simple, structured problems', 'ดีกับปัญหาง่ายและข้อมูลมีโครงสร้าง')] },
        { head: 'Deep neural network, foundation model', cells: [b('Low: a black box; needs tools like Clarify to explain', 'ต่ำ เป็นกล่องดำ ต้องใช้เครื่องมืออย่าง Clarify ช่วยอธิบาย'), b('Often higher on complex, unstructured data', 'มักสูงกว่ากับข้อมูลซับซ้อนและไม่มีโครงสร้าง')] },
      ],
    },
    {
      kind: 'cards',
      title: b('Legal and business risks of generative AI', 'ความเสี่ยงทางกฎหมายและธุรกิจของ generative AI'),
      columns: 2,
      items: [
        { term: 'Intellectual property', detail: b('Output may copy protected content; check licences of models and data.', 'ผลลัพธ์อาจลอกเนื้อหาที่มีลิขสิทธิ์ ต้องตรวจสิทธิ์ของโมเดลและข้อมูล') },
        { term: 'Biased output', detail: b('Unfair results can cause legal and reputational damage.', 'ผลลัพธ์ที่ไม่เป็นธรรมอาจสร้างความเสียหายทางกฎหมายและชื่อเสียง') },
        { term: 'Hallucinations', detail: b('Wrong answers given to customers can create liability.', 'คำตอบผิดที่ให้ลูกค้าอาจสร้างภาระความรับผิด') },
        { term: 'Loss of customer trust', detail: b('Hidden or careless AI use damages trust; be transparent.', 'การใช้ AI แบบซ่อนหรือไม่ระวังทำลายความเชื่อใจ ต้องโปร่งใส') },
      ],
    },
    {
      kind: 'traps',
      title: b('Exam traps', 'กับดักในข้อสอบ'),
      items: [
        b('"Detect bias" or "explain predictions" means SageMaker Clarify, not Model Monitor.', '"ตรวจ bias" หรือ "อธิบายผลทำนาย" คือ SageMaker Clarify ไม่ใช่ Model Monitor'),
        b('"Bias drift after deployment" is Model Monitor working with Clarify.', '"Bias drift หลัง deploy" คือ Model Monitor ที่ทำงานร่วมกับ Clarify'),
        b('Blocking topics or harmful content in a Bedrock app means Guardrails.', 'การบล็อกหัวข้อหรือเนื้อหาอันตรายในแอป Bedrock คือ Guardrails'),
        b('"Human review of low-confidence results" means Amazon A2I.', '"ให้คนตรวจผลที่ความมั่นใจต่ำ" คือ Amazon A2I'),
        b('Model Cards document your models; AI Service Cards are AWS documenting its own services.', 'Model Cards ใช้บันทึกโมเดลของคุณ ส่วน AI Service Cards คือ AWS บันทึกบริการของตัวเอง'),
      ],
    },
  ],
  drill: {
    title: b('Which tool handles it?', 'เครื่องมือใดรับมือได้'),
    blurb: b('Read the risk and pick the AWS tool that addresses it.', 'อ่านความเสี่ยงแล้วเลือกเครื่องมือ AWS ที่รับมือได้'),
    options: [
      { id: 'clarify', label: 'SageMaker Clarify' },
      { id: 'guardrails', label: 'Bedrock Guardrails' },
      { id: 'model-cards', label: 'SageMaker Model Cards' },
      { id: 'monitor', label: 'SageMaker Model Monitor' },
      { id: 'a2i', label: 'Amazon A2I' },
    ],
    items: [
      { id: 'r-bias-data', answer: 'clarify', cue: b('Check training data for imbalance across gender before training.', 'ตรวจความไม่สมดุลตามเพศในข้อมูลเทรนก่อนเทรน'), why: b('Clarify runs pre-training bias metrics on datasets.', 'Clarify คำนวณ bias metric ของข้อมูลก่อนเทรน') },
      { id: 'r-shap', answer: 'clarify', cue: b('Show which features most influenced a loan prediction.', 'แสดงว่า feature ใดมีผลต่อผลทำนายสินเชื่อมากที่สุด'), why: b('Clarify explains predictions with SHAP feature attributions.', 'Clarify อธิบายผลทำนายด้วย feature attribution แบบ SHAP') },
      { id: 'r-topic', answer: 'guardrails', cue: b('A Bedrock chatbot must refuse to discuss competitors\u2019 products.', 'แชตบอต Bedrock ต้องปฏิเสธการพูดถึงสินค้าของคู่แข่ง'), why: b('A denied topic in Guardrails blocks this subject.', 'Denied topic ใน Guardrails บล็อกหัวข้อนี้') },
      { id: 'r-pii', answer: 'guardrails', cue: b('Mask phone numbers in generated responses.', 'ปิดบังเบอร์โทรในคำตอบที่โมเดลสร้าง'), why: b('Sensitive information filters in Guardrails mask PII.', 'Sensitive information filter ใน Guardrails ปิดบัง PII') },
      { id: 'r-doc', answer: 'model-cards', cue: b('Record a model\u2019s intended use and risk rating for auditors.', 'บันทึกการใช้งานที่ตั้งใจและระดับความเสี่ยงของโมเดลให้ผู้ตรวจสอบ'), why: b('Model Cards are the documentation record for a model.', 'Model Cards คือเอกสารบันทึกของโมเดล') },
      { id: 'r-drift', answer: 'monitor', cue: b('Alert when production input data starts to look different from training data.', 'แจ้งเตือนเมื่อข้อมูล input จริงเริ่มต่างจากข้อมูลเทรน'), why: b('Model Monitor detects data drift on endpoints.', 'Model Monitor ตรวจจับ data drift บน endpoint') },
      { id: 'r-human', answer: 'a2i', cue: b('Send extracted invoice totals with low confidence to a person for review.', 'ส่งยอดรวมใบแจ้งหนี้ที่ดึงมาแบบความมั่นใจต่ำไปให้คนตรวจ'), why: b('A2I adds human review workflows to ML predictions.', 'A2I เพิ่มขั้นตอนให้คนตรวจผลทำนายของ ML') },
      { id: 'r-hate', answer: 'guardrails', cue: b('Block hateful or violent content in both prompts and answers.', 'บล็อกเนื้อหาที่สร้างความเกลียดชังหรือรุนแรงทั้งใน prompt และคำตอบ'), why: b('Guardrails content filters cover hate, violence and other harmful categories.', 'Content filter ของ Guardrails ครอบคลุม hate, violence และหมวดอันตรายอื่น') },
    ],
  },
  matchGroups: [
    {
      id: 'dimensions',
      label: b('Responsible AI dimensions', 'มิติของ responsible AI'),
      hint: b('Dimension ↔ meaning', 'มิติ ↔ ความหมาย'),
      pairs: [
        { id: 'fair', term: 'Fairness', meaning: b('No group is unfairly favoured or harmed', 'ไม่มีกลุ่มใดได้เปรียบหรือเสียเปรียบอย่างไม่เป็นธรรม') },
        { id: 'expl', term: 'Explainability', meaning: b('People understand why an output was given', 'คนเข้าใจว่าทำไมได้ผลลัพธ์นั้น') },
        { id: 'safe', term: 'Safety', meaning: b('Avoids harmful output and misuse', 'หลีกเลี่ยงผลลัพธ์อันตรายและการใช้ผิดทาง') },
        { id: 'ctrl', term: 'Controllability', meaning: b('People can monitor and steer behaviour', 'คนเฝ้าดูและกำกับพฤติกรรมได้') },
        { id: 'ver', term: 'Veracity & robustness', meaning: b('Correct and reliable, even on odd input', 'ถูกต้องและเชื่อถือได้ แม้ input แปลก') },
        { id: 'gov', term: 'Governance', meaning: b('Processes to define and audit practices', 'กระบวนการกำหนดและตรวจสอบแนวปฏิบัติ') },
        { id: 'trans', term: 'Transparency', meaning: b('Clear about when and how AI is used', 'ชัดเจนว่าใช้ AI เมื่อไรและอย่างไร') },
      ],
    },
    {
      id: 'tools',
      label: b('AWS tools', 'เครื่องมือ AWS'),
      hint: b('Tool ↔ purpose', 'เครื่องมือ ↔ หน้าที่'),
      pairs: [
        { id: 'clarify', term: 'SageMaker Clarify', meaning: b('Bias detection and explanations', 'ตรวจ bias และอธิบายผลทำนาย') },
        { id: 'guard', term: 'Bedrock Guardrails', meaning: b('Filters harmful content and PII in GenAI apps', 'กรองเนื้อหาอันตรายและ PII ในแอป GenAI') },
        { id: 'cards', term: 'SageMaker Model Cards', meaning: b('Documents a model for governance', 'บันทึกข้อมูลโมเดลเพื่อการกำกับดูแล') },
        { id: 'monitor', term: 'SageMaker Model Monitor', meaning: b('Detects drift after deployment', 'ตรวจ drift หลัง deploy') },
        { id: 'a2i', term: 'Amazon A2I', meaning: b('Human review of ML predictions', 'ให้คนตรวจผลทำนายของ ML') },
        { id: 'svc', term: 'AWS AI Service Cards', meaning: b('AWS documents its own AI services', 'AWS บันทึกข้อมูลบริการ AI ของตัวเอง') },
        { id: 'gt', term: 'SageMaker Ground Truth', meaning: b('Human data labelling and feedback', 'คนติด label และให้ feedback กับข้อมูล') },
      ],
    },
  ],
  sources: [
    { label: 'AWS Responsible AI', url: 'https://aws.amazon.com/ai/responsible-ai/' },
    { label: 'Amazon SageMaker Clarify', url: 'https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-configure-processing-jobs.html' },
    { label: 'Amazon Bedrock Guardrails', url: 'https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html' },
  ],
}
