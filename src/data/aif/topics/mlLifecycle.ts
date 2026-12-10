import { b } from '../../../i18n/bilingual'
import type { Topic } from '../../topics/topicTypes'

/** AIF-C01 domain 1: AI and ML fundamentals, learning types, the ML pipeline and metrics. */
export const ML_LIFECYCLE_TOPIC: Topic = {
  id: 'ml-lifecycle',
  title: 'ML Fundamentals & Lifecycle',
  domain: b('Domain 1 · Fundamentals of AI and ML (20%)', 'Domain 1 · Fundamentals of AI and ML (20%)'),
  intro: b(
    'Domain 1 checks that you can tell the kinds of AI and ML apart, pick the right learning type for a problem, name the stages of an ML pipeline and choose the right metric.',
    'Domain 1 วัดว่าแยกประเภทของ AI และ ML ได้ เลือกชนิดการเรียนรู้ให้ตรงกับปัญหาได้ บอกขั้นตอนของ ML pipeline ได้ และเลือก metric ได้ถูก',
  ),
  sections: [
    {
      kind: 'cards',
      title: b('AI, ML, deep learning and generative AI', 'AI, ML, deep learning และ generative AI'),
      blurb: b('Each one is a subset of the one before it.', 'แต่ละข้อเป็นส่วนย่อยของข้อก่อนหน้า'),
      columns: 2,
      items: [
        {
          term: 'Artificial intelligence (AI)',
          detail: b(
            'The broad field of building systems that do tasks that normally need human intelligence, such as understanding language or recognising images.',
            'สาขากว้างของการสร้างระบบที่ทำงานซึ่งปกติต้องใช้สติปัญญามนุษย์ เช่น เข้าใจภาษาหรือจดจำภาพ',
          ),
        },
        {
          term: 'Machine learning (ML)',
          detail: b(
            'A part of AI where a model learns patterns from data instead of following rules written by hand.',
            'ส่วนหนึ่งของ AI ที่โมเดลเรียนรู้รูปแบบจากข้อมูล แทนการทำตามกฎที่คนเขียนไว้',
          ),
        },
        {
          term: 'Deep learning',
          detail: b(
            'ML with neural networks of many layers. It works well on unstructured data such as images, audio and text.',
            'ML ที่ใช้ neural network หลายชั้น ทำงานได้ดีกับข้อมูลไม่มีโครงสร้าง เช่น ภาพ เสียง และข้อความ',
          ),
        },
        {
          term: 'Generative AI',
          detail: b(
            'Deep learning models, usually foundation models, that create new content such as text, images, audio or code.',
            'โมเดล deep learning ซึ่งมักเป็น foundation model ที่สร้างเนื้อหาใหม่ เช่น ข้อความ ภาพ เสียง หรือโค้ด',
          ),
        },
      ],
    },
    {
      kind: 'cards',
      title: b('Learning types', 'ชนิดของการเรียนรู้'),
      blurb: b(
        'First question to ask: does the data have labels (the right answers)?',
        'คำถามแรกที่ต้องถาม: ข้อมูลมี label (คำตอบที่ถูก) หรือไม่',
      ),
      columns: 2,
      items: [
        {
          term: 'Supervised learning',
          tag: b('Labelled data', 'ข้อมูลมี label'),
          detail: b(
            'Learns from examples with the right answer. Classification predicts a category (spam or not spam); regression predicts a number (a price).',
            'เรียนจากตัวอย่างที่มีคำตอบ classification ทำนายหมวดหมู่ (สแปมหรือไม่) ส่วน regression ทำนายตัวเลข (ราคา)',
          ),
        },
        {
          term: 'Unsupervised learning',
          tag: b('No labels', 'ไม่มี label'),
          detail: b(
            'Finds structure in unlabelled data: clustering (customer segments), anomaly detection (unusual transactions) and dimensionality reduction.',
            'หาโครงสร้างในข้อมูลที่ไม่มี label เช่น clustering (แบ่งกลุ่มลูกค้า) anomaly detection (ธุรกรรมผิดปกติ) และการลดมิติข้อมูล',
          ),
        },
        {
          term: 'Reinforcement learning',
          tag: b('Rewards', 'รางวัล'),
          detail: b(
            'An agent takes actions in an environment and learns from rewards and penalties, for example robot navigation, games or AWS DeepRacer.',
            'Agent ลงมือทำในสภาพแวดล้อมแล้วเรียนรู้จากรางวัลและบทลงโทษ เช่น หุ่นยนต์นำทาง เกม หรือ AWS DeepRacer',
          ),
        },
        {
          term: 'Self-supervised learning',
          tag: b('Labels from the data itself', 'สร้าง label จากตัวข้อมูลเอง'),
          detail: b(
            'The model creates its own targets, such as predicting the next word. This is how foundation models are pre-trained on huge unlabelled datasets.',
            'โมเดลสร้างเป้าหมายจากข้อมูลเอง เช่น ทายคำถัดไป เป็นวิธีที่ใช้ pre-train foundation model ด้วยข้อมูลไม่มี label จำนวนมหาศาล',
          ),
        },
      ],
    },
    {
      kind: 'steps',
      title: b('The ML pipeline', 'ขั้นตอนของ ML pipeline'),
      blurb: b('With the SageMaker feature that the exam links to each stage.', 'พร้อมฟีเจอร์ของ SageMaker ที่ข้อสอบมักผูกกับแต่ละขั้น'),
      items: [
        {
          term: 'Business goal & problem framing',
          detail: b(
            'Define the business metric and decide whether ML is even needed. Fixed, exact rules are better as normal code.',
            'กำหนด metric ทางธุรกิจ และตัดสินว่าจำเป็นต้องใช้ ML หรือไม่ กฎตายตัวที่ต้องแม่นทุกครั้งเขียนเป็นโค้ดปกติดีกว่า',
          ),
        },
        {
          term: 'Data collection & labelling',
          detail: b(
            'Gather data and label it. SageMaker Ground Truth manages human labelling.',
            'เก็บข้อมูลและติด label โดย SageMaker Ground Truth ช่วยจัดการงานติด label โดยคน',
          ),
        },
        {
          term: 'Data preparation & feature engineering',
          detail: b(
            'Clean, transform and create features. SageMaker Data Wrangler prepares data visually; Feature Store keeps features for reuse.',
            'ทำความสะอาด แปลง และสร้าง feature โดย SageMaker Data Wrangler เตรียมข้อมูลแบบ visual และ Feature Store เก็บ feature ไว้ใช้ซ้ำ',
          ),
        },
        {
          term: 'Training & tuning',
          detail: b(
            'Train the model and search for the best hyperparameters with SageMaker automatic model tuning. SageMaker Autopilot and Canvas automate this.',
            'เทรนโมเดลและหา hyperparameter ที่ดีที่สุดด้วย automatic model tuning ของ SageMaker ส่วน SageMaker Autopilot และ Canvas ช่วยทำขั้นนี้อัตโนมัติ',
          ),
        },
        {
          term: 'Evaluation',
          detail: b(
            'Measure the model on data it has not seen, using metrics that match the business goal.',
            'วัดผลโมเดลกับข้อมูลที่ไม่เคยเห็น ด้วย metric ที่ตรงกับเป้าหมายทางธุรกิจ',
          ),
        },
        {
          term: 'Deployment',
          detail: b(
            'Serve predictions through a real-time, serverless or asynchronous endpoint, or a batch transform job. Model Registry tracks approved versions.',
            'ให้บริการผลทำนายผ่าน endpoint แบบ real-time, serverless หรือ asynchronous หรือรันงาน batch transform โดย Model Registry เก็บเวอร์ชันที่อนุมัติแล้ว',
          ),
        },
        {
          term: 'Monitoring',
          detail: b(
            'SageMaker Model Monitor detects data and model quality drift, so you know when to retrain.',
            'SageMaker Model Monitor ตรวจจับ drift ของข้อมูลและคุณภาพโมเดล จะได้รู้ว่าเมื่อไรต้องเทรนใหม่',
          ),
        },
      ],
    },
    {
      kind: 'table',
      title: b('SageMaker inference options', 'ตัวเลือก inference ของ SageMaker'),
      blurb: b('Decide by latency, request size and how steady the traffic is.', 'ตัดสินจาก latency ขนาดคำขอ และความสม่ำเสมอของทราฟฟิก'),
      headers: [b('Option', 'ตัวเลือก'), b('How it works', 'ทำงานอย่างไร'), b('Use when', 'ใช้เมื่อ')],
      rows: [
        {
          head: 'Real-time',
          cells: [
            b('A persistent endpoint answers each request in milliseconds.', 'Endpoint ที่เปิดค้างไว้ตอบแต่ละคำขอในระดับมิลลิวินาที'),
            b('Steady traffic that needs low latency.', 'ทราฟฟิกสม่ำเสมอที่ต้องการ latency ต่ำ'),
          ],
        },
        {
          head: 'Serverless',
          cells: [
            b('Scales to zero between requests; you pay per use.', 'ลดเหลือศูนย์เมื่อไม่มีคำขอ จ่ายตามการใช้'),
            b('Intermittent traffic that can tolerate cold starts.', 'ทราฟฟิกที่มาเป็นช่วง ๆ และรับ cold start ได้'),
          ],
        },
        {
          head: 'Asynchronous',
          cells: [
            b('Requests are queued and results are written to S3.', 'คำขอเข้าคิวแล้วเขียนผลลง S3'),
            b('Large payloads or long processing (up to about an hour).', 'Payload ใหญ่หรือประมวลผลนาน (ถึงราวหนึ่งชั่วโมง)'),
          ],
        },
        {
          head: 'Batch transform',
          cells: [
            b('Runs over a whole dataset, then shuts down. No endpoint.', 'รันกับข้อมูลทั้งชุดแล้วปิดตัว ไม่มี endpoint'),
            b('Offline predictions for big datasets, e.g. nightly jobs.', 'ทำนายแบบออฟไลน์กับข้อมูลขนาดใหญ่ เช่น งานทุกคืน'),
          ],
        },
      ],
    },
    {
      kind: 'table',
      title: b('Model metrics', 'Metric ของโมเดล'),
      blurb: b('Match the metric to the problem type and to the costly mistake.', 'เลือก metric ให้ตรงกับชนิดปัญหาและความผิดพลาดที่แพง'),
      headers: [b('Metric', 'Metric'), b('Problem type', 'ชนิดปัญหา'), b('What it tells you', 'บอกอะไร')],
      rows: [
        {
          head: 'Accuracy',
          cells: [b('Classification', 'Classification'), b('Share of all predictions that are right. Misleading on imbalanced data.', 'สัดส่วนผลทำนายที่ถูกจากทั้งหมด หลอกตาได้เมื่อข้อมูลไม่สมดุล')],
        },
        {
          head: 'Precision',
          cells: [b('Classification', 'Classification'), b('Of the items flagged positive, how many really are. Use when false positives are costly.', 'ในรายการที่ทายว่าเป็นบวก มีกี่รายการที่เป็นบวกจริง ใช้เมื่อ false positive แพง')],
        },
        {
          head: 'Recall',
          cells: [b('Classification', 'Classification'), b('Of the real positives, how many were caught. Use when false negatives are costly.', 'ในรายการที่เป็นบวกจริง จับได้กี่รายการ ใช้เมื่อ false negative แพง')],
        },
        {
          head: 'F1 score',
          cells: [b('Classification', 'Classification'), b('Balance of precision and recall in one number.', 'ค่าสมดุลของ precision และ recall ในตัวเลขเดียว')],
        },
        {
          head: 'AUC-ROC',
          cells: [b('Classification', 'Classification'), b('How well the model separates classes across all thresholds.', 'โมเดลแยกคลาสได้ดีแค่ไหนในทุก threshold')],
        },
        {
          head: 'MSE / RMSE',
          cells: [b('Regression', 'Regression'), b('Average size of the error between predicted and actual numbers.', 'ขนาดความคลาดเคลื่อนเฉลี่ยระหว่างค่าที่ทำนายกับค่าจริง')],
        },
        {
          head: 'R squared',
          cells: [b('Regression', 'Regression'), b('How much of the variation in the target the model explains.', 'โมเดลอธิบายความแปรผันของค่าเป้าหมายได้มากแค่ไหน')],
        },
      ],
    },
    {
      kind: 'cards',
      title: b('When a model fits badly', 'เมื่อโมเดลเรียนรู้ไม่พอดี'),
      columns: 3,
      items: [
        {
          term: 'Overfitting',
          tag: b('High variance', 'Variance สูง'),
          detail: b(
            'Great on training data, poor on new data. Fix with more varied data, regularisation, early stopping or a simpler model.',
            'ดีมากกับข้อมูลเทรนแต่แย่กับข้อมูลใหม่ แก้ด้วยข้อมูลที่หลากหลายขึ้น regularization หยุดเทรนก่อน หรือโมเดลที่ง่ายลง',
          ),
        },
        {
          term: 'Underfitting',
          tag: b('High bias', 'Bias สูง'),
          detail: b(
            'Poor on both training and new data. Fix with more features, a more complex model or longer training.',
            'แย่ทั้งข้อมูลเทรนและข้อมูลใหม่ แก้ด้วยการเพิ่ม feature ใช้โมเดลที่ซับซ้อนขึ้น หรือเทรนนานขึ้น',
          ),
        },
        {
          term: 'Good fit',
          tag: b('Balanced', 'สมดุล'),
          detail: b(
            'Similar, good scores on training and validation data. This is the bias-variance balance you aim for.',
            'คะแนนดีและใกล้เคียงกันทั้งข้อมูลเทรนและข้อมูล validation คือจุดสมดุล bias-variance ที่ต้องการ',
          ),
        },
      ],
    },
    {
      kind: 'traps',
      title: b('Exam traps', 'กับดักในข้อสอบ'),
      items: [
        b('"Labelled historical data" points to supervised learning; "find groups" with no labels points to clustering.', '"ข้อมูลย้อนหลังที่มี label" ชี้ไปที่ supervised learning ส่วน "หากลุ่ม" โดยไม่มี label ชี้ไปที่ clustering'),
        b('Predicting a number is regression, even if the number is a score from 1 to 5.', 'ทำนายตัวเลขคือ regression แม้ตัวเลขนั้นจะเป็นคะแนน 1 ถึง 5'),
        b('High accuracy on imbalanced data can hide a useless model. Look at precision and recall.', 'Accuracy สูงกับข้อมูลไม่สมดุลอาจซ่อนโมเดลที่ใช้ไม่ได้ ให้ดู precision และ recall'),
        b('Nightly predictions on a big S3 dataset point to batch transform, not a real-time endpoint.', 'การทำนายทุกคืนกับข้อมูลใหญ่ใน S3 ชี้ไปที่ batch transform ไม่ใช่ real-time endpoint'),
      ],
    },
  ],
  drill: {
    title: b('Which learning type is it?', 'เป็นการเรียนรู้ชนิดใด'),
    blurb: b(
      'Read the scenario and pick the learning type, or "No ML needed" when a plain rule is enough.',
      'อ่านสถานการณ์แล้วเลือกชนิดการเรียนรู้ หรือเลือก "ไม่ต้องใช้ ML" ถ้ากฎธรรมดาก็พอ',
    ),
    options: [
      { id: 'supervised', label: 'Supervised' },
      { id: 'unsupervised', label: 'Unsupervised' },
      { id: 'reinforcement', label: 'Reinforcement' },
      { id: 'none', label: 'No ML needed' },
    ],
    items: [
      {
        id: 'd-spam',
        answer: 'supervised',
        cue: b('Classify emails as spam using 50,000 emails already marked spam or not spam.', 'จัดอีเมลว่าเป็นสแปมหรือไม่ จากอีเมล 50,000 ฉบับที่ติดป้ายไว้แล้ว'),
        why: b('Labelled examples and a category output: supervised classification.', 'มีตัวอย่างที่ติด label และผลเป็นหมวดหมู่: supervised classification'),
      },
      {
        id: 'd-price',
        answer: 'supervised',
        cue: b('Predict next month\u2019s sales from past months with known sales figures.', 'ทำนายยอดขายเดือนหน้าจากเดือนก่อน ๆ ที่รู้ยอดขายจริงแล้ว'),
        why: b('Known past values and a number output: supervised regression.', 'มีค่าจริงในอดีตและผลเป็นตัวเลข: supervised regression'),
      },
      {
        id: 'd-segments',
        answer: 'unsupervised',
        cue: b('Group shoppers by behaviour when no segments have been defined.', 'แบ่งกลุ่มผู้ซื้อตามพฤติกรรม โดยยังไม่มีการกำหนดกลุ่มไว้'),
        why: b('No labels, find natural groups: clustering.', 'ไม่มี label และหากลุ่มเอง: clustering'),
      },
      {
        id: 'd-fraud',
        answer: 'unsupervised',
        cue: b('Flag unusual card transactions when there are almost no confirmed fraud examples.', 'แจ้งเตือนธุรกรรมบัตรที่ผิดปกติ ทั้งที่แทบไม่มีตัวอย่างการโกงที่ยืนยันแล้ว'),
        why: b('Spotting outliers without labels is anomaly detection, an unsupervised task.', 'การจับค่าผิดปกติโดยไม่มี label คือ anomaly detection ซึ่งเป็นงาน unsupervised'),
      },
      {
        id: 'd-robot',
        answer: 'reinforcement',
        cue: b('A warehouse robot learns the fastest route by getting points for quick deliveries and losing points for collisions.', 'หุ่นยนต์ในคลังสินค้าเรียนรู้เส้นทางที่เร็วที่สุด โดยได้แต้มเมื่อส่งของเร็วและเสียแต้มเมื่อชน'),
        why: b('Actions, an environment and rewards: reinforcement learning.', 'มีการลงมือ สภาพแวดล้อม และรางวัล: reinforcement learning'),
      },
      {
        id: 'd-deepracer',
        answer: 'reinforcement',
        cue: b('Train a model car in AWS DeepRacer to stay on the track.', 'เทรนรถจำลองใน AWS DeepRacer ให้วิ่งอยู่ในสนาม'),
        why: b('DeepRacer is AWS\u2019s classic reinforcement learning example: a reward function scores each move.', 'DeepRacer คือตัวอย่าง reinforcement learning คลาสสิกของ AWS โดยมี reward function ให้คะแนนแต่ละการเคลื่อนที่'),
      },
      {
        id: 'd-tax',
        answer: 'none',
        cue: b('Add a fixed 7% VAT to every invoice.', 'บวก VAT 7% แบบตายตัวกับทุกใบแจ้งหนี้'),
        why: b('A fixed, exact rule is cheaper and more reliable as normal code.', 'กฎตายตัวที่ต้องแม่นยำเขียนเป็นโค้ดปกติจะถูกและเชื่อถือได้กว่า'),
      },
      {
        id: 'd-sort',
        answer: 'none',
        cue: b('Sort a customer list alphabetically by last name.', 'เรียงรายชื่อลูกค้าตามนามสกุลตามตัวอักษร'),
        why: b('Sorting is deterministic; there is no pattern to learn.', 'การเรียงลำดับให้ผลแน่นอน ไม่มีรูปแบบอะไรให้เรียนรู้'),
      },
      {
        id: 'd-churn',
        answer: 'supervised',
        cue: b('Predict which subscribers will cancel, using past subscribers marked as stayed or cancelled.', 'ทำนายว่าสมาชิกคนไหนจะยกเลิก โดยใช้สมาชิกในอดีตที่ติดป้ายว่าอยู่ต่อหรือยกเลิก'),
        why: b('Labelled outcome and a yes/no output: supervised binary classification.', 'มีผลลัพธ์ที่ติด label และตอบแบบใช่หรือไม่: supervised binary classification'),
      },
    ],
  },
  matchGroups: [
    {
      id: 'learning',
      label: b('Learning types & tasks', 'ชนิดการเรียนรู้และงาน'),
      hint: b('Term ↔ what it means', 'คำศัพท์ ↔ ความหมาย'),
      pairs: [
        { id: 'sup', term: 'Supervised learning', meaning: b('Learns from labelled examples', 'เรียนจากตัวอย่างที่มี label') },
        { id: 'unsup', term: 'Unsupervised learning', meaning: b('Finds structure in unlabelled data', 'หาโครงสร้างในข้อมูลที่ไม่มี label') },
        { id: 'rl', term: 'Reinforcement learning', meaning: b('An agent learns from rewards and penalties', 'Agent เรียนรู้จากรางวัลและบทลงโทษ') },
        { id: 'ssl', term: 'Self-supervised learning', meaning: b('Creates its own targets; used to pre-train FMs', 'สร้างเป้าหมายจากข้อมูลเอง ใช้ pre-train FM') },
        { id: 'cls', term: 'Classification', meaning: b('Predicts a category', 'ทำนายหมวดหมู่') },
        { id: 'reg', term: 'Regression', meaning: b('Predicts a continuous number', 'ทำนายตัวเลขต่อเนื่อง') },
        { id: 'clu', term: 'Clustering', meaning: b('Groups similar unlabelled items', 'จัดกลุ่มรายการที่คล้ายกันโดยไม่มี label') },
        { id: 'ano', term: 'Anomaly detection', meaning: b('Flags unusual records', 'จับรายการที่ผิดปกติ') },
      ],
    },
    {
      id: 'pipeline',
      label: b('Pipeline & SageMaker tools', 'Pipeline และเครื่องมือ SageMaker'),
      hint: b('Tool ↔ pipeline stage', 'เครื่องมือ ↔ ขั้นใน pipeline'),
      pairs: [
        { id: 'gt', term: 'SageMaker Ground Truth', meaning: b('Data labelling with human workers', 'ติด label ข้อมูลโดยคน') },
        { id: 'dw', term: 'SageMaker Data Wrangler', meaning: b('Visual data preparation and feature engineering', 'เตรียมข้อมูลและทำ feature แบบ visual') },
        { id: 'fs', term: 'SageMaker Feature Store', meaning: b('Stores and shares features for reuse', 'เก็บและแชร์ feature ไว้ใช้ซ้ำ') },
        { id: 'amt', term: 'Automatic model tuning', meaning: b('Searches for the best hyperparameters', 'หาค่า hyperparameter ที่ดีที่สุด') },
        { id: 'reg', term: 'SageMaker Model Registry', meaning: b('Catalogues and approves model versions', 'จัดทำบัญชีและอนุมัติเวอร์ชันโมเดล') },
        { id: 'mm', term: 'SageMaker Model Monitor', meaning: b('Detects drift in deployed models', 'ตรวจจับ drift ของโมเดลที่ deploy แล้ว') },
        { id: 'bt', term: 'Batch transform', meaning: b('Offline predictions over a whole dataset', 'ทำนายแบบออฟไลน์กับข้อมูลทั้งชุด') },
        { id: 'canvas', term: 'SageMaker Canvas', meaning: b('Build ML models with no code', 'สร้างโมเดล ML โดยไม่ต้องเขียนโค้ด') },
      ],
    },
    {
      id: 'metrics',
      label: b('Metrics & fit', 'Metric และความพอดีของโมเดล'),
      hint: b('Metric ↔ what it measures', 'Metric ↔ สิ่งที่วัด'),
      pairs: [
        { id: 'prec', term: 'Precision', meaning: b('Of flagged positives, how many are real', 'ในที่ทายว่าเป็นบวก มีกี่อันที่จริง') },
        { id: 'rec', term: 'Recall', meaning: b('Of real positives, how many were caught', 'ในบวกจริง จับได้กี่อัน') },
        { id: 'f1', term: 'F1 score', meaning: b('Balance of precision and recall', 'สมดุลของ precision และ recall') },
        { id: 'rmse', term: 'RMSE', meaning: b('Average error size for a regression model', 'ขนาดความคลาดเคลื่อนเฉลี่ยของโมเดล regression') },
        { id: 'auc', term: 'AUC-ROC', meaning: b('Class separation across all thresholds', 'การแยกคลาสในทุก threshold') },
        { id: 'over', term: 'Overfitting', meaning: b('Great on training data, poor on new data', 'ดีกับข้อมูลเทรนแต่แย่กับข้อมูลใหม่') },
        { id: 'under', term: 'Underfitting', meaning: b('Poor on both training and new data', 'แย่ทั้งข้อมูลเทรนและข้อมูลใหม่') },
      ],
    },
  ],
  sources: [
    { label: 'AWS Certified AI Practitioner exam guide', url: 'https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html' },
    { label: 'SageMaker inference options', url: 'https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model.html' },
  ],
}
