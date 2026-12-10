import { b } from '../../../i18n/bilingual'
import type { Topic } from '../../topics/topicTypes'

/** AIF-C01 domain 3: choosing, customising, evaluating and paying for foundation models. */
export const MODEL_CUSTOMIZATION_TOPIC: Topic = {
  id: 'model-customization',
  title: 'Model Customization',
  domain: b('Domain 3 · Applications of Foundation Models (28%)', 'Domain 3 · Applications of Foundation Models (28%)'),
  intro: b(
    'Domain 3 is the biggest domain. Most questions ask which way to adapt a foundation model (prompting, RAG, fine-tuning or continued pre-training), which Bedrock feature fits, how to evaluate the result and how you pay.',
    'Domain 3 เป็นหมวดที่ใหญ่ที่สุด โจทย์ส่วนใหญ่ถามว่าจะปรับ foundation model ด้วยวิธีไหน (prompt, RAG, fine-tuning หรือ continued pre-training) ใช้ฟีเจอร์ใดของ Bedrock ประเมินผลอย่างไร และจ่ายเงินแบบไหน',
  ),
  sections: [
    {
      kind: 'table',
      title: b('Ways to adapt a foundation model', 'วิธีปรับ foundation model'),
      blurb: b(
        'Listed from cheapest and fastest to most expensive. Start at the top and move down only when needed.',
        'เรียงจากถูกและเร็วที่สุดไปแพงที่สุด เริ่มจากบนสุดแล้วค่อยขยับลงเมื่อจำเป็น',
      ),
      headers: [b('Approach', 'วิธี'), b('Changes the model?', 'เปลี่ยนตัวโมเดลไหม'), b('Data needed', 'ข้อมูลที่ต้องใช้'), b('Use when', 'ใช้เมื่อ')],
      rows: [
        {
          head: 'Prompt engineering',
          cells: [
            b('No', 'ไม่'),
            b('None, maybe a few examples', 'ไม่ต้องมี อาจมีตัวอย่างไม่กี่ตัว'),
            b('You want quick results and the base model is close to good enough.', 'ต้องการผลเร็ว และ base model ทำได้เกือบดีพออยู่แล้ว'),
          ],
        },
        {
          head: 'RAG',
          cells: [
            b('No; adds retrieved context to the prompt', 'ไม่ เพิ่มบริบทที่ดึงมาลงใน prompt'),
            b('Your documents, stored as embeddings', 'เอกสารของคุณที่เก็บเป็น embedding'),
            b('Answers must use your own or frequently changing data, with sources.', 'คำตอบต้องอิงข้อมูลของคุณหรือข้อมูลที่เปลี่ยนบ่อย พร้อมแหล่งอ้างอิง'),
          ],
        },
        {
          head: 'Fine-tuning',
          cells: [
            b('Yes, updates weights', 'ใช่ ปรับ weight'),
            b('Labelled prompt-response pairs', 'คู่ prompt กับคำตอบที่มี label'),
            b('You need a specific task, tone or format that prompting cannot get reliably.', 'ต้องการงาน น้ำเสียง หรือรูปแบบเฉพาะที่ prompt ทำให้ได้ไม่สม่ำเสมอ'),
          ],
        },
        {
          head: 'Continued pre-training',
          cells: [
            b('Yes, updates weights', 'ใช่ ปรับ weight'),
            b('Large amounts of unlabelled domain text', 'ข้อความในสายงานจำนวนมากที่ไม่มี label'),
            b('The model must learn the language of a specialised field.', 'โมเดลต้องเรียนรู้ภาษาของสาขาเฉพาะทาง'),
          ],
        },
        {
          head: 'Train from scratch',
          cells: [
            b('Builds a new model', 'สร้างโมเดลใหม่'),
            b('Huge datasets and compute', 'ข้อมูลและกำลังประมวลผลมหาศาล'),
            b('Rarely the right exam answer: highest cost and effort.', 'แทบไม่ใช่คำตอบที่ถูกในข้อสอบ เพราะต้นทุนและแรงสูงที่สุด'),
          ],
        },
      ],
    },
    {
      kind: 'steps',
      title: b('How RAG works', 'RAG ทำงานอย่างไร'),
      items: [
        { term: 'Ingest', detail: b('Split documents into chunks and turn each chunk into an embedding.', 'ตัดเอกสารเป็นชิ้นแล้วแปลงแต่ละชิ้นเป็น embedding') },
        { term: 'Store', detail: b('Save the embeddings in a vector store such as OpenSearch Service or Aurora PostgreSQL with pgvector.', 'เก็บ embedding ใน vector store เช่น OpenSearch Service หรือ Aurora PostgreSQL กับ pgvector') },
        { term: 'Retrieve', detail: b('Embed the user question and find the most similar chunks.', 'แปลงคำถามของผู้ใช้เป็น embedding แล้วหาชิ้นที่คล้ายที่สุด') },
        { term: 'Augment & generate', detail: b('Add those chunks to the prompt; the model answers from them. Bedrock Knowledge Bases manages all of this.', 'ใส่ชิ้นเหล่านั้นลงใน prompt ให้โมเดลตอบจากข้อมูลนั้น โดย Bedrock Knowledge Bases จัดการให้ทั้งหมด') },
      ],
    },
    {
      kind: 'cards',
      title: b('Amazon Bedrock features', 'ฟีเจอร์ของ Amazon Bedrock'),
      columns: 3,
      items: [
        { term: 'Knowledge Bases', detail: b('Managed RAG: ingest, embed, store and retrieve your documents.', 'RAG แบบ managed ทั้งนำเข้า แปลงเป็น embedding เก็บ และดึงเอกสาร') },
        { term: 'Agents', detail: b('Plan multi-step tasks and call APIs or knowledge bases to finish them.', 'วางแผนงานหลายขั้นตอนแล้วเรียก API หรือ knowledge base ให้งานเสร็จ') },
        { term: 'Guardrails', detail: b('Filter harmful content, block denied topics, mask PII and check grounding.', 'กรองเนื้อหาอันตราย บล็อกหัวข้อต้องห้าม ปิดบัง PII และตรวจ grounding') },
        { term: 'Model evaluation', detail: b('Compare models with automatic metrics or human reviewers.', 'เทียบโมเดลด้วย metric อัตโนมัติหรือผู้ตรวจที่เป็นคน') },
        { term: 'Custom models', detail: b('Fine-tune or continue pre-training supported models with your data in S3.', 'Fine-tune หรือทำ continued pre-training กับโมเดลที่รองรับด้วยข้อมูลของคุณใน S3') },
        { term: 'Playgrounds', detail: b('Try prompts and settings on different models in the console.', 'ลอง prompt และค่าตั้งต่าง ๆ กับหลายโมเดลใน console') },
      ],
    },
    {
      kind: 'table',
      title: b('How you pay for Bedrock', 'จ่ายเงินค่า Bedrock อย่างไร'),
      headers: [b('Option', 'ตัวเลือก'), b('How it is charged', 'คิดเงินอย่างไร'), b('Fits', 'เหมาะกับ')],
      rows: [
        {
          head: 'On-demand',
          cells: [b('Per input and output token (per image for image models).', 'ต่อ token ของ input และ output (ต่อภาพสำหรับโมเดลสร้างภาพ)'), b('Variable or unpredictable traffic on base models.', 'ทราฟฟิกที่ผันผวนหรือคาดเดาไม่ได้กับ base model')],
        },
        {
          head: 'Batch',
          cells: [b('Lower price per token for large jobs that run asynchronously.', 'ราคาต่อ token ต่ำกว่าสำหรับงานใหญ่ที่รันแบบไม่รอผล'), b('Big offline jobs that do not need instant answers.', 'งานออฟไลน์ขนาดใหญ่ที่ไม่ต้องได้คำตอบทันที')],
        },
        {
          head: 'Provisioned Throughput',
          cells: [b('Reserved model units for a term (hourly, with 1- or 6-month commitment options).', 'จอง model unit เป็นระยะเวลา (รายชั่วโมง มีแบบผูกมัด 1 หรือ 6 เดือน)'), b('Steady high traffic and serving custom (fine-tuned) models.', 'ทราฟฟิกสูงสม่ำเสมอ และใช้กับโมเดลที่ fine-tune แล้ว')],
        },
        {
          head: 'Model customization',
          cells: [b('Training tokens processed, plus monthly model storage.', 'จำนวน token ที่ใช้เทรน บวกค่าเก็บโมเดลรายเดือน'), b('Fine-tuning and continued pre-training jobs.', 'งาน fine-tuning และ continued pre-training')],
        },
      ],
    },
    {
      kind: 'table',
      title: b('Evaluating generated output', 'การประเมินผลลัพธ์ที่โมเดลสร้าง'),
      headers: [b('Method', 'วิธี'), b('Measures', 'วัดอะไร'), b('Typical task', 'งานที่ใช้บ่อย')],
      rows: [
        { head: 'ROUGE', cells: [b('Overlap with reference summaries', 'การซ้อนทับกับบทสรุปอ้างอิง'), b('Summarisation', 'สรุปความ')] },
        { head: 'BLEU', cells: [b('Matching word sequences with reference translations', 'ลำดับคำที่ตรงกับคำแปลอ้างอิง'), b('Machine translation', 'แปลภาษา')] },
        { head: 'BERTScore', cells: [b('Semantic similarity using embeddings', 'ความคล้ายเชิงความหมายด้วย embedding'), b('Any text where meaning matters more than exact words', 'ข้อความที่ความหมายสำคัญกว่าคำที่ตรงกันเป๊ะ')] },
        { head: 'Human evaluation', cells: [b('Quality, tone, helpfulness as judged by people', 'คุณภาพ น้ำเสียง ความเป็นประโยชน์ ตามที่คนตัดสิน'), b('Subjective quality and brand voice', 'คุณภาพเชิงความรู้สึกและน้ำเสียงของแบรนด์')] },
        { head: 'Benchmark datasets', cells: [b('Scores on standard question sets', 'คะแนนกับชุดคำถามมาตรฐาน'), b('Comparing models before choosing one', 'เทียบโมเดลก่อนเลือก')] },
      ],
    },
    {
      kind: 'cards',
      title: b('Choosing a model', 'การเลือกโมเดล'),
      blurb: b('Trade these off against the use case; the biggest model is rarely the answer.', 'ชั่งปัจจัยเหล่านี้กับงาน โมเดลที่ใหญ่ที่สุดแทบไม่เคยเป็นคำตอบ'),
      columns: 3,
      items: [
        { term: 'Cost', detail: b('Price per token and expected volume.', 'ราคาต่อ token และปริมาณที่คาดว่าจะใช้') },
        { term: 'Latency', detail: b('Smaller models answer faster.', 'โมเดลเล็กตอบเร็วกว่า') },
        { term: 'Modality', detail: b('Text, image, embedding or multimodal.', 'ข้อความ ภาพ embedding หรือหลายรูปแบบ') },
        { term: 'Context size', detail: b('How much input it must read at once.', 'ต้องอ่าน input ได้มากแค่ไหนในครั้งเดียว') },
        { term: 'Accuracy & quality', detail: b('Results on your own evaluation set.', 'ผลกับชุดประเมินของคุณเอง') },
        { term: 'Customization & language', detail: b('Whether it can be fine-tuned and supports your languages.', 'Fine-tune ได้หรือไม่ และรองรับภาษาที่ต้องใช้หรือไม่') },
      ],
    },
    {
      kind: 'traps',
      title: b('Exam traps', 'กับดักในข้อสอบ'),
      items: [
        b('"Latest data" or "data changes often" points to RAG, not fine-tuning.', '"ข้อมูลล่าสุด" หรือ "ข้อมูลเปลี่ยนบ่อย" ชี้ไปที่ RAG ไม่ใช่ fine-tuning'),
        b('Fine-tuning needs labelled pairs; continued pre-training uses unlabelled domain text.', 'Fine-tuning ต้องใช้คู่ข้อมูลที่มี label ส่วน continued pre-training ใช้ข้อความในสายงานที่ไม่มี label'),
        b('RAG does not change the model weights.', 'RAG ไม่ได้เปลี่ยน weight ของโมเดล'),
        b('Serving a fine-tuned Bedrock model needs Provisioned Throughput.', 'การใช้งานโมเดล Bedrock ที่ fine-tune แล้วต้องใช้ Provisioned Throughput'),
        b('ROUGE is for summaries, BLEU is for translation.', 'ROUGE ใช้กับบทสรุป BLEU ใช้กับการแปล'),
      ],
    },
  ],
  drill: {
    title: b('Which approach fits?', 'วิธีใดเหมาะ'),
    blurb: b('Pick the cheapest approach that solves the scenario.', 'เลือกวิธีที่ถูกที่สุดที่แก้โจทย์ได้'),
    options: [
      { id: 'prompt', label: 'Prompt engineering' },
      { id: 'rag', label: 'RAG (Knowledge Bases)' },
      { id: 'fine-tune', label: 'Fine-tuning' },
      { id: 'cpt', label: 'Continued pre-training' },
      { id: 'agents', label: 'Bedrock Agents' },
    ],
    items: [
      {
        id: 'c-weekly-docs',
        answer: 'rag',
        cue: b('Answer staff questions from an HR handbook that is updated every week.', 'ตอบคำถามพนักงานจากคู่มือ HR ที่อัปเดตทุกสัปดาห์'),
        why: b('Changing documents are retrieved at question time without retraining.', 'เอกสารที่เปลี่ยนบ่อยถูกดึงตอนมีคำถามโดยไม่ต้องเทรนใหม่'),
      },
      {
        id: 'c-cite',
        answer: 'rag',
        cue: b('Answers must include links to the source documents.', 'คำตอบต้องมีลิงก์ไปยังเอกสารต้นทาง'),
        why: b('RAG retrieves specific passages, so sources can be cited.', 'RAG ดึงเนื้อหาเฉพาะส่วนมา จึงอ้างแหล่งที่มาได้'),
      },
      {
        id: 'c-format',
        answer: 'fine-tune',
        cue: b('10,000 labelled examples of tickets and the exact reply format the support team uses.', 'ตัวอย่างที่มี label 10,000 รายการ ของตั๋วซัพพอร์ตกับรูปแบบคำตอบที่ทีมใช้แบบเป๊ะ ๆ'),
        why: b('Labelled pairs for a specific format are what fine-tuning uses.', 'คู่ข้อมูลที่มี label สำหรับรูปแบบเฉพาะคือสิ่งที่ fine-tuning ใช้'),
      },
      {
        id: 'c-medical',
        answer: 'cpt',
        cue: b('Millions of unlabelled medical journals, so the model learns clinical vocabulary.', 'วารสารการแพทย์ที่ไม่มี label หลายล้านฉบับ เพื่อให้โมเดลเรียนรู้ศัพท์ทางคลินิก'),
        why: b('Unlabelled domain text teaches vocabulary through continued pre-training.', 'ข้อความในสายงานที่ไม่มี label สอนศัพท์ได้ผ่าน continued pre-training'),
      },
      {
        id: 'c-quick',
        answer: 'prompt',
        cue: b('Try a product-description feature by tomorrow with no data and no budget.', 'ลองฟีเจอร์เขียนคำบรรยายสินค้าภายในพรุ่งนี้ โดยไม่มีข้อมูลและไม่มีงบ'),
        why: b('Prompt engineering is the fastest and cheapest first step.', 'Prompt engineering เป็นขั้นแรกที่เร็วและถูกที่สุด'),
      },
      {
        id: 'c-tone',
        answer: 'prompt',
        cue: b('Make answers friendlier and shorter.', 'ทำให้คำตอบเป็นกันเองและสั้นลง'),
        why: b('Instructions in the prompt or system prompt are enough for tone and length.', 'คำสั่งใน prompt หรือ system prompt เพียงพอสำหรับน้ำเสียงและความยาว'),
      },
      {
        id: 'c-book',
        answer: 'agents',
        cue: b('The assistant must check stock, place an order through an API and email a confirmation.', 'ผู้ช่วยต้องเช็กสต็อก สั่งซื้อผ่าน API และส่งอีเมลยืนยัน'),
        why: b('Multi-step tasks that call APIs are what Bedrock Agents orchestrate.', 'งานหลายขั้นตอนที่ต้องเรียก API คือสิ่งที่ Bedrock Agents ประสานให้'),
      },
      {
        id: 'c-catalog',
        answer: 'rag',
        cue: b('A shopping assistant must quote today\u2019s prices from the product catalogue.', 'ผู้ช่วยช็อปปิงต้องบอกราคาวันนี้จากแคตตาล็อกสินค้า'),
        why: b('Current facts from your own data come from retrieval, not from model weights.', 'ข้อเท็จจริงล่าสุดจากข้อมูลของคุณต้องมาจากการดึงข้อมูล ไม่ใช่จาก weight ของโมเดล'),
      },
    ],
  },
  matchGroups: [
    {
      id: 'approaches',
      label: b('Customization approaches', 'วิธีปรับโมเดล'),
      hint: b('Approach ↔ what it needs or does', 'วิธี ↔ สิ่งที่ต้องใช้หรือสิ่งที่ทำ'),
      pairs: [
        { id: 'pe', term: 'Prompt engineering', meaning: b('Better instructions; no change to the model', 'เขียนคำสั่งให้ดีขึ้น ไม่เปลี่ยนโมเดล') },
        { id: 'rag', term: 'RAG', meaning: b('Adds retrieved documents to the prompt', 'เพิ่มเอกสารที่ดึงมาลงใน prompt') },
        { id: 'ft', term: 'Fine-tuning', meaning: b('Trains on labelled prompt-response pairs', 'เทรนด้วยคู่ prompt กับคำตอบที่มี label') },
        { id: 'cpt', term: 'Continued pre-training', meaning: b('Trains on unlabelled domain text', 'เทรนด้วยข้อความในสายงานที่ไม่มี label') },
        { id: 'scratch', term: 'Train from scratch', meaning: b('Highest cost: a brand-new model', 'แพงที่สุด สร้างโมเดลใหม่ทั้งหมด') },
      ],
    },
    {
      id: 'bedrock',
      label: b('Bedrock features', 'ฟีเจอร์ของ Bedrock'),
      hint: b('Feature ↔ purpose', 'ฟีเจอร์ ↔ หน้าที่'),
      pairs: [
        { id: 'kb', term: 'Knowledge Bases', meaning: b('Managed RAG over your documents', 'RAG แบบ managed บนเอกสารของคุณ') },
        { id: 'ag', term: 'Agents', meaning: b('Multi-step tasks that call APIs', 'งานหลายขั้นตอนที่เรียก API') },
        { id: 'gr', term: 'Guardrails', meaning: b('Content filters, denied topics, PII masking', 'กรองเนื้อหา หัวข้อต้องห้าม ปิดบัง PII') },
        { id: 'ev', term: 'Model evaluation', meaning: b('Compare models with metrics or people', 'เทียบโมเดลด้วย metric หรือคน') },
        { id: 'pt', term: 'Provisioned Throughput', meaning: b('Reserved model units; needed for custom models', 'จอง model unit จำเป็นสำหรับโมเดลที่ปรับแต่งแล้ว') },
        { id: 'od', term: 'On-demand pricing', meaning: b('Pay per input and output token', 'จ่ายต่อ token ของ input และ output') },
      ],
    },
    {
      id: 'eval',
      label: b('Evaluation metrics', 'Metric สำหรับประเมิน'),
      hint: b('Metric ↔ task', 'Metric ↔ งาน'),
      pairs: [
        { id: 'rouge', term: 'ROUGE', meaning: b('Summary overlap with references', 'การซ้อนทับของบทสรุปกับบทสรุปอ้างอิง') },
        { id: 'bleu', term: 'BLEU', meaning: b('Machine translation quality', 'คุณภาพการแปลด้วยเครื่อง') },
        { id: 'bert', term: 'BERTScore', meaning: b('Semantic similarity with embeddings', 'ความคล้ายเชิงความหมายด้วย embedding') },
        { id: 'human', term: 'Human evaluation', meaning: b('People judge quality and tone', 'คนตัดสินคุณภาพและน้ำเสียง') },
        { id: 'bench', term: 'Benchmark dataset', meaning: b('Standard question set to compare models', 'ชุดคำถามมาตรฐานสำหรับเทียบโมเดล') },
      ],
    },
  ],
  sources: [
    { label: 'Amazon Bedrock pricing', url: 'https://aws.amazon.com/bedrock/pricing/' },
    { label: 'Amazon Bedrock Knowledge Bases', url: 'https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html' },
    { label: 'Amazon Bedrock custom models', url: 'https://docs.aws.amazon.com/bedrock/latest/userguide/custom-models.html' },
  ],
}
