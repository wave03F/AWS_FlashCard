import type { QuizQuestion } from '../../types'
import { aifQuestion as q } from './aifQuizBuild'

/**
 * AIF-C01 practice questions, domains 1 and 2. Original questions written in
 * the style of the exam guide, not copied from real exam material.
 */
export const AIF_QUIZ_1: QuizQuestion[] = [
  // ---------------------------------------------- Domain 1: AI & ML Fundamentals (8)
  q(
    'aif-d1-supervised',
    'AI & ML Fundamentals',
    {
      scenario:
        'A bank has five years of past loan applications. Each record is labelled with whether the customer later repaid or defaulted. The bank wants to predict the outcome for new applications.',
      question: 'Which type of machine learning fits this problem?',
      choices: ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Generative AI image synthesis'],
      explanation:
        'The data already has the right answer (repaid or defaulted) for every record, so the model learns from labelled examples. That is supervised learning, and this task is binary classification. Unsupervised learning has no labels and finds groups. Reinforcement learning learns from rewards through trial and error.',
    },
    {
      scenario:
        'ธนาคารมีข้อมูลใบสมัครสินเชื่อย้อนหลัง 5 ปี ทุกรายการมีป้ายกำกับว่าลูกค้าชำระคืนได้หรือผิดนัด ธนาคารต้องการทำนายผลของใบสมัครใหม่',
      question: 'ปัญหานี้เหมาะกับ machine learning ประเภทใด',
      choices: ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Generative AI สำหรับสร้างภาพ'],
      explanation:
        'ข้อมูลมีคำตอบที่ถูก (ชำระคืนหรือผิดนัด) อยู่แล้วทุกรายการ โมเดลจึงเรียนจากตัวอย่างที่มี label ซึ่งคือ supervised learning และงานนี้เป็น binary classification ส่วน unsupervised ไม่มี label และใช้จัดกลุ่ม reinforcement learning เรียนจากรางวัลผ่านการลองผิดลองถูก',
    },
  ),
  q(
    'aif-d1-clustering',
    'AI & ML Fundamentals',
    {
      scenario:
        'A retailer wants to split its customers into groups with similar buying habits for marketing. Nobody has defined the groups in advance and the data has no labels.',
      question: 'Which approach should the team use?',
      choices: [
        'Clustering, an unsupervised learning technique',
        'Regression, a supervised learning technique',
        'Binary classification',
        'Reinforcement learning with a reward function',
      ],
      explanation:
        'Finding natural groups in unlabelled data is clustering, which is unsupervised learning (for example k-means). Regression predicts a number and classification predicts a known label, and both need labelled data. Reinforcement learning is for an agent that takes actions and receives rewards.',
    },
    {
      scenario:
        'ร้านค้าปลีกต้องการแบ่งลูกค้าเป็นกลุ่มที่มีพฤติกรรมการซื้อคล้ายกันเพื่อทำการตลาด ไม่มีใครกำหนดกลุ่มไว้ล่วงหน้าและข้อมูลไม่มี label',
      question: 'ทีมควรใช้วิธีใด',
      choices: [
        'Clustering ซึ่งเป็นเทคนิคของ unsupervised learning',
        'Regression ซึ่งเป็นเทคนิคของ supervised learning',
        'Binary classification',
        'Reinforcement learning ที่มี reward function',
      ],
      explanation:
        'การหากลุ่มที่เกิดขึ้นเองตามธรรมชาติในข้อมูลที่ไม่มี label คือ clustering ซึ่งเป็น unsupervised learning (เช่น k-means) ส่วน regression ทำนายตัวเลข และ classification ทำนาย label ที่รู้อยู่แล้ว ทั้งสองต้องใช้ข้อมูลที่มี label ส่วน reinforcement learning ใช้กับ agent ที่ลงมือทำแล้วได้รางวัล',
    },
  ),
  q(
    'aif-d1-regression',
    'AI & ML Fundamentals',
    {
      scenario:
        'A real estate company wants a model that estimates the selling price of a house from its size, location and number of rooms.',
      question: 'What kind of ML problem is this?',
      choices: ['Regression', 'Classification', 'Clustering', 'Anomaly detection'],
      explanation:
        'The output is a continuous number (a price), so it is regression. Classification outputs a category, clustering groups unlabelled items, and anomaly detection flags unusual records.',
    },
    {
      scenario: 'บริษัทอสังหาริมทรัพย์ต้องการโมเดลที่ประเมินราคาขายบ้านจากขนาด ทำเล และจำนวนห้อง',
      question: 'นี่คือปัญหา ML ประเภทใด',
      choices: ['Regression', 'Classification', 'Clustering', 'Anomaly detection'],
      explanation:
        'ผลลัพธ์เป็นตัวเลขต่อเนื่อง (ราคา) จึงเป็น regression ส่วน classification ให้ผลเป็นหมวดหมู่ clustering จัดกลุ่มข้อมูลที่ไม่มี label และ anomaly detection ใช้จับรายการที่ผิดปกติ',
    },
  ),
  q(
    'aif-d1-overfitting',
    'AI & ML Fundamentals',
    {
      scenario:
        'A model scores 99% accuracy on its training data but only 62% on new data it has never seen.',
      question: 'What is the most likely problem?',
      choices: [
        'Overfitting: the model memorised the training data and does not generalise',
        'Underfitting: the model is too simple to learn the pattern',
        'The inference endpoint is too small',
        'The training data has too many labels',
      ],
      explanation:
        'Very high training accuracy with much lower accuracy on new data is the classic sign of overfitting (high variance). Common fixes are more and more varied training data, regularisation, early stopping or a simpler model. Underfitting would score badly on both training and new data.',
    },
    {
      scenario: 'โมเดลได้ความแม่นยำ 99% กับข้อมูลที่ใช้เทรน แต่ได้แค่ 62% กับข้อมูลใหม่ที่ไม่เคยเห็น',
      question: 'ปัญหาที่น่าจะเป็นมากที่สุดคืออะไร',
      choices: [
        'Overfitting: โมเดลจำข้อมูลเทรนแต่ใช้กับข้อมูลใหม่ไม่ได้',
        'Underfitting: โมเดลง่ายเกินไปจนเรียนรู้รูปแบบไม่ได้',
        'Inference endpoint มีขนาดเล็กเกินไป',
        'ข้อมูลเทรนมี label มากเกินไป',
      ],
      explanation:
        'ความแม่นยำตอนเทรนสูงมากแต่กับข้อมูลใหม่ต่ำกว่ามาก คืออาการคลาสสิกของ overfitting (variance สูง) วิธีแก้ที่ใช้บ่อยคือเพิ่มข้อมูลเทรนให้มากและหลากหลายขึ้น ใช้ regularization หยุดเทรนก่อน (early stopping) หรือใช้โมเดลที่ง่ายลง ส่วน underfitting จะได้คะแนนแย่ทั้งข้อมูลเทรนและข้อมูลใหม่',
    },
  ),
  q(
    'aif-d1-recall',
    'AI & ML Fundamentals',
    {
      scenario:
        'A hospital builds a model that flags scans that may show a rare disease. Missing a real case is far worse than sending a healthy patient for an extra check.',
      question: 'Which metric should the team focus on most?',
      choices: ['Recall', 'Precision', 'Mean squared error (MSE)', 'BLEU score'],
      explanation:
        'Recall measures how many of the real positive cases the model catches. When false negatives (missed cases) are the costly error, maximise recall. Precision matters when false positives are costly. MSE is a regression metric and BLEU is for machine translation.',
    },
    {
      scenario:
        'โรงพยาบาลสร้างโมเดลที่ช่วยคัดภาพสแกนที่อาจเป็นโรคหายาก การพลาดผู้ป่วยจริงร้ายแรงกว่าการส่งคนที่ไม่ได้ป่วยไปตรวจซ้ำมาก',
      question: 'ทีมควรให้ความสำคัญกับ metric ใดมากที่สุด',
      choices: ['Recall', 'Precision', 'Mean squared error (MSE)', 'BLEU score'],
      explanation:
        'Recall วัดว่าโมเดลจับเคสที่เป็นบวกจริงได้กี่เปอร์เซ็นต์ เมื่อ false negative (พลาดเคสจริง) เป็นความผิดพลาดที่แพงที่สุด ให้เน้น recall ส่วน precision สำคัญเมื่อ false positive แพง MSE เป็น metric ของ regression และ BLEU ใช้กับการแปลภาษา',
    },
  ),
  q(
    'aif-d1-batch-transform',
    'AI & ML Fundamentals',
    {
      scenario:
        'Every night a company needs predictions for 10 million records stored in Amazon S3. Nobody needs the results until the next morning, and nobody calls the model during the day.',
      question: 'Which SageMaker inference option is the best fit?',
      choices: ['Batch transform', 'Real-time inference endpoint', 'Serverless inference', 'Asynchronous inference'],
      explanation:
        'Batch transform runs predictions over a whole dataset in S3, then shuts down, so you pay only while the job runs. A real-time endpoint stays up for low-latency requests. Serverless inference suits intermittent requests with small payloads. Asynchronous inference queues single large requests that take minutes.',
    },
    {
      scenario:
        'ทุกคืนบริษัทต้องการผลทำนายของข้อมูล 10 ล้านรายการที่เก็บใน Amazon S3 ไม่มีใครต้องใช้ผลก่อนเช้าวันถัดไป และไม่มีใครเรียกโมเดลระหว่างวัน',
      question: 'ตัวเลือก inference ของ SageMaker แบบใดเหมาะที่สุด',
      choices: ['Batch transform', 'Real-time inference endpoint', 'Serverless inference', 'Asynchronous inference'],
      explanation:
        'Batch transform รันการทำนายกับข้อมูลทั้งชุดใน S3 แล้วปิดตัวเอง จ่ายเฉพาะช่วงที่งานรัน ส่วน real-time endpoint เปิดค้างไว้ตอบคำขอแบบหน่วงต่ำ serverless inference เหมาะกับคำขอที่มาเป็นช่วง ๆ และขนาดเล็ก asynchronous inference ใช้เข้าคิวคำขอเดี่ยวขนาดใหญ่ที่ใช้เวลาหลายนาที',
    },
  ),
  q(
    'aif-d1-not-ml',
    'AI & ML Fundamentals',
    {
      scenario:
        'A shop wants to add a 7% tax to every order total. The rule is fixed by law and never changes.',
      question: 'What is the best way to implement this?',
      choices: [
        'Write a simple rule in code, because ML is not needed for a fixed, exact calculation',
        'Train a regression model on past orders',
        'Fine-tune a foundation model to calculate tax',
        'Use Amazon Comprehend to read the order totals',
      ],
      explanation:
        'ML fits problems where the pattern must be learned from data and a probabilistic answer is acceptable. A fixed rule that must be exactly right every time is cheaper, faster and more reliable as normal code. The exam tests knowing when AI/ML is not the right tool.',
    },
    {
      scenario: 'ร้านค้าต้องการบวกภาษี 7% กับยอดรวมทุกคำสั่งซื้อ กฎนี้กำหนดโดยกฎหมายและไม่เคยเปลี่ยน',
      question: 'วิธีที่ดีที่สุดในการทำเรื่องนี้คืออะไร',
      choices: [
        'เขียนกฎง่าย ๆ ในโค้ด เพราะการคำนวณที่ตายตัวและต้องแม่นยำไม่จำเป็นต้องใช้ ML',
        'เทรนโมเดล regression จากคำสั่งซื้อในอดีต',
        'Fine-tune foundation model ให้คำนวณภาษี',
        'ใช้ Amazon Comprehend อ่านยอดรวมคำสั่งซื้อ',
      ],
      explanation:
        'ML เหมาะกับปัญหาที่ต้องเรียนรู้รูปแบบจากข้อมูลและยอมรับคำตอบเชิงความน่าจะเป็นได้ กฎที่ตายตัวและต้องถูกทุกครั้งเขียนเป็นโค้ดปกติจะถูกกว่า เร็วกว่า และเชื่อถือได้กว่า ข้อสอบชอบถามว่าเมื่อไรที่ AI/ML ไม่ใช่เครื่องมือที่เหมาะ',
    },
  ),
  q(
    'aif-d1-data-wrangler',
    'AI & ML Fundamentals',
    {
      scenario:
        'A data analyst with little coding experience needs to clean missing values, combine two datasets and create new features before training a model in SageMaker.',
      question: 'Which tool helps most with this step?',
      choices: [
        'Amazon SageMaker Data Wrangler',
        'Amazon SageMaker Model Monitor',
        'Amazon SageMaker Clarify',
        'Amazon Bedrock Guardrails',
      ],
      explanation:
        'Data Wrangler is the visual tool for data preparation and feature engineering in the ML pipeline. Model Monitor watches deployed models for drift, Clarify detects bias and explains predictions, and Bedrock Guardrails filters generative AI input and output.',
    },
    {
      scenario:
        'นักวิเคราะห์ข้อมูลที่เขียนโค้ดไม่เก่งต้องจัดการค่าที่หายไป รวมข้อมูลสองชุด และสร้าง feature ใหม่ ก่อนเทรนโมเดลใน SageMaker',
      question: 'เครื่องมือใดช่วยในขั้นตอนนี้ได้มากที่สุด',
      choices: [
        'Amazon SageMaker Data Wrangler',
        'Amazon SageMaker Model Monitor',
        'Amazon SageMaker Clarify',
        'Amazon Bedrock Guardrails',
      ],
      explanation:
        'Data Wrangler เป็นเครื่องมือแบบ visual สำหรับเตรียมข้อมูลและทำ feature engineering ใน ML pipeline ส่วน Model Monitor เฝ้าดู drift ของโมเดลที่ deploy แล้ว Clarify ตรวจ bias และอธิบายผลทำนาย และ Bedrock Guardrails กรอง input และ output ของ generative AI',
    },
  ),

  // ---------------------------------------------- Domain 2: GenAI Fundamentals (9)
  q(
    'aif-d2-tokens',
    'GenAI Fundamentals',
    {
      scenario:
        'A developer sees that a model provider charges for input and output separately, and that long documents hit a "context window" limit.',
      question: 'In what unit are both the price and the context window usually measured?',
      choices: ['Tokens', 'Characters of the original file', 'Model parameters', 'Embedding dimensions'],
      explanation:
        'Language models split text into tokens (whole words or pieces of words). On-demand pricing counts input and output tokens, and the context window is the maximum number of tokens the model can consider at once. Parameters describe model size, and embedding dimensions describe vector length.',
    },
    {
      scenario:
        'นักพัฒนาเห็นว่าผู้ให้บริการโมเดลคิดเงินฝั่ง input และ output แยกกัน และเอกสารยาว ๆ ติดขีดจำกัด "context window"',
      question: 'ทั้งราคาและ context window มักวัดเป็นหน่วยใด',
      choices: ['Token', 'จำนวนตัวอักษรของไฟล์ต้นฉบับ', 'จำนวน parameter ของโมเดล', 'จำนวนมิติของ embedding'],
      explanation:
        'โมเดลภาษาตัดข้อความเป็น token (ทั้งคำหรือบางส่วนของคำ) ราคาแบบ on-demand นับ token ของ input และ output ส่วน context window คือจำนวน token สูงสุดที่โมเดลพิจารณาได้ในครั้งเดียว parameter บอกขนาดโมเดล และมิติของ embedding บอกความยาวของเวกเตอร์',
    },
  ),
  q(
    'aif-d2-embeddings',
    'GenAI Fundamentals',
    {
      scenario:
        'A support team wants search that finds articles with the same meaning as a question, even when they share no keywords. For example, "reset my password" should find "recover account access".',
      question: 'What should the team generate from the articles to make this possible?',
      choices: [
        'Embeddings, numeric vectors that capture meaning, stored in a vector database',
        'A larger temperature setting',
        'More stop sequences',
        'A list of keywords for each article',
      ],
      explanation:
        'Embeddings turn text into vectors where similar meanings sit close together, so semantic search compares vectors instead of matching words. The vectors are stored in a vector store such as Amazon OpenSearch Service. Temperature and stop sequences are inference settings, and keyword lists still miss synonyms.',
    },
    {
      scenario:
        'ทีมซัพพอร์ตต้องการระบบค้นหาที่เจอบทความที่ความหมายเหมือนคำถาม แม้ไม่มีคำซ้ำกันเลย เช่น "รีเซ็ตรหัสผ่าน" ควรเจอบทความ "กู้คืนการเข้าถึงบัญชี"',
      question: 'ทีมควรสร้างอะไรจากบทความเพื่อให้ทำแบบนี้ได้',
      choices: [
        'Embedding ซึ่งเป็นเวกเตอร์ตัวเลขที่จับความหมายไว้ แล้วเก็บใน vector database',
        'ตั้งค่า temperature ให้สูงขึ้น',
        'เพิ่ม stop sequence',
        'รายการคีย์เวิร์ดของแต่ละบทความ',
      ],
      explanation:
        'Embedding แปลงข้อความเป็นเวกเตอร์ที่ความหมายใกล้กันจะอยู่ใกล้กัน semantic search จึงเทียบเวกเตอร์แทนการจับคู่คำ เวกเตอร์เหล่านี้เก็บใน vector store เช่น Amazon OpenSearch Service ส่วน temperature และ stop sequence เป็นค่าตั้งตอน inference และรายการคีย์เวิร์ดยังพลาดคำพ้องความหมาย',
    },
  ),
  q(
    'aif-d2-temperature',
    'GenAI Fundamentals',
    {
      scenario:
        'A chatbot that answers HR policy questions sometimes gives creative, different answers to the same question. The team wants answers that are more consistent and focused.',
      question: 'Which inference parameter change helps most?',
      choices: [
        'Lower the temperature',
        'Raise the temperature',
        'Raise the maximum output tokens',
        'Remove the system prompt',
      ],
      explanation:
        'Temperature controls randomness. A low value makes the model pick the most likely tokens, so answers are more deterministic and consistent. A high value gives more varied, creative output. Max tokens only limits length.',
    },
    {
      scenario:
        'แชตบอตตอบคำถามนโยบาย HR บางครั้งตอบแบบสร้างสรรค์และไม่เหมือนกันกับคำถามเดิม ทีมต้องการคำตอบที่สม่ำเสมอและตรงประเด็นกว่านี้',
      question: 'การปรับ inference parameter แบบใดช่วยได้มากที่สุด',
      choices: ['ลด temperature', 'เพิ่ม temperature', 'เพิ่มจำนวน output token สูงสุด', 'เอา system prompt ออก'],
      explanation:
        'Temperature คุมความสุ่ม ค่าต่ำทำให้โมเดลเลือก token ที่น่าจะเป็นที่สุด คำตอบจึงคงที่และสม่ำเสมอกว่า ค่าสูงให้ผลลัพธ์หลากหลายและสร้างสรรค์กว่า ส่วน max tokens จำกัดแค่ความยาว',
    },
  ),
  q(
    'aif-d2-hallucination',
    'GenAI Fundamentals',
    {
      scenario:
        'A model answers a question about a company policy with a confident, well-written answer that cites a policy section that does not exist.',
      question: 'What is this behaviour called?',
      choices: ['Hallucination', 'Prompt injection', 'Data drift', 'Overfitting'],
      explanation:
        'A hallucination is output that sounds plausible but is false or made up. Grounding the model with RAG on trusted documents and using Guardrails contextual grounding checks reduce it. Prompt injection is an attack through the input, and data drift is a change in the input data over time.',
    },
    {
      scenario:
        'โมเดลตอบคำถามเรื่องนโยบายบริษัทอย่างมั่นใจและเขียนดี แต่อ้างถึงหัวข้อนโยบายที่ไม่มีอยู่จริง',
      question: 'พฤติกรรมนี้เรียกว่าอะไร',
      choices: ['Hallucination', 'Prompt injection', 'Data drift', 'Overfitting'],
      explanation:
        'Hallucination คือผลลัพธ์ที่ฟังดูน่าเชื่อแต่ผิดหรือแต่งขึ้นมาเอง ลดได้ด้วยการให้โมเดลอ้างอิงเอกสารที่เชื่อถือได้ผ่าน RAG และใช้ contextual grounding check ของ Guardrails ส่วน prompt injection คือการโจมตีผ่าน input และ data drift คือข้อมูล input ที่เปลี่ยนไปตามเวลา',
    },
  ),
  q(
    'aif-d2-diffusion',
    'GenAI Fundamentals',
    {
      scenario:
        'A marketing team wants to create new product images from text descriptions such as "a red backpack on a mountain at sunrise".',
      question: 'Which type of model is designed for this?',
      choices: [
        'A diffusion model for text-to-image generation',
        'A linear regression model',
        'A k-means clustering model',
        'A text classification model',
      ],
      explanation:
        'Diffusion models generate images by starting from noise and removing it step by step, guided by the text prompt. Examples on Amazon Bedrock include Amazon Nova Canvas and Stability AI models. The other options predict numbers, group data or label text, and do not create images.',
    },
    {
      scenario: 'ทีมการตลาดต้องการสร้างภาพสินค้าใหม่จากคำบรรยาย เช่น "กระเป๋าเป้สีแดงบนภูเขาตอนพระอาทิตย์ขึ้น"',
      question: 'โมเดลประเภทใดออกแบบมาสำหรับงานนี้',
      choices: [
        'Diffusion model สำหรับสร้างภาพจากข้อความ',
        'โมเดล linear regression',
        'โมเดล k-means clustering',
        'โมเดล text classification',
      ],
      explanation:
        'Diffusion model สร้างภาพโดยเริ่มจาก noise แล้วค่อย ๆ ลบ noise ออกทีละขั้นตามที่ prompt บอก ตัวอย่างบน Amazon Bedrock เช่น Amazon Nova Canvas และโมเดลของ Stability AI ส่วนตัวเลือกอื่นทำนายตัวเลข จัดกลุ่มข้อมูล หรือติด label ข้อความ ไม่ได้สร้างภาพ',
    },
  ),
  q(
    'aif-d2-few-shot',
    'GenAI Fundamentals',
    {
      scenario:
        'A team wants a model to write product descriptions in a very specific style. They do not want to train or fine-tune anything.',
      question: 'Which prompt engineering technique fits best?',
      choices: [
        'Few-shot prompting: include a few example descriptions in the prompt',
        'Zero-shot prompting with no examples',
        'Continued pre-training on product data',
        'Raising the Top P value to 1.0',
      ],
      explanation:
        'Few-shot prompting shows the model a few examples of the desired output inside the prompt, so it copies the style without any training. Zero-shot gives no examples, so the style is less predictable. Continued pre-training changes the model weights, which the team wants to avoid.',
    },
    {
      scenario: 'ทีมต้องการให้โมเดลเขียนคำบรรยายสินค้าในสไตล์ที่เฉพาะมาก โดยไม่ต้องเทรนหรือ fine-tune อะไรเลย',
      question: 'เทคนิค prompt engineering แบบใดเหมาะที่สุด',
      choices: [
        'Few-shot prompting: ใส่ตัวอย่างคำบรรยายสัก 2-3 ตัวอย่างไว้ใน prompt',
        'Zero-shot prompting ที่ไม่มีตัวอย่าง',
        'Continued pre-training ด้วยข้อมูลสินค้า',
        'ปรับค่า Top P เป็น 1.0',
      ],
      explanation:
        'Few-shot prompting ใส่ตัวอย่างผลลัพธ์ที่ต้องการไว้ใน prompt โมเดลจึงเลียนแบบสไตล์ได้โดยไม่ต้องเทรน ส่วน zero-shot ไม่มีตัวอย่าง สไตล์จึงคาดเดาได้ยากกว่า และ continued pre-training เปลี่ยน weight ของโมเดล ซึ่งทีมไม่ต้องการ',
    },
  ),
  q(
    'aif-d2-chain-of-thought',
    'GenAI Fundamentals',
    {
      scenario:
        'A model often gets multi-step maths word problems wrong when it answers immediately.',
      question: 'Which prompting technique is most likely to improve the answers?',
      choices: [
        'Chain-of-thought prompting: ask the model to reason step by step',
        'Lowering the maximum output tokens',
        'Adding a stop sequence after the first sentence',
        'Removing all examples from the prompt',
      ],
      explanation:
        'Chain-of-thought prompting asks the model to show intermediate reasoning steps, which improves accuracy on multi-step reasoning tasks. Limiting output tokens or stopping early would cut that reasoning off.',
    },
    {
      scenario: 'โมเดลมักตอบโจทย์คณิตศาสตร์หลายขั้นตอนผิดเมื่อตอบทันที',
      question: 'เทคนิค prompting แบบใดน่าจะทำให้คำตอบดีขึ้นมากที่สุด',
      choices: [
        'Chain-of-thought prompting: ให้โมเดลคิดทีละขั้นตอน',
        'ลดจำนวน output token สูงสุด',
        'ใส่ stop sequence หลังประโยคแรก',
        'เอาตัวอย่างทั้งหมดออกจาก prompt',
      ],
      explanation:
        'Chain-of-thought prompting ให้โมเดลแสดงขั้นตอนการคิดระหว่างทาง ทำให้แม่นขึ้นกับงานที่ต้องให้เหตุผลหลายขั้น การจำกัด output token หรือหยุดเร็วจะตัดขั้นตอนการคิดนั้นทิ้ง',
    },
  ),
  q(
    'aif-d2-foundation-model',
    'GenAI Fundamentals',
    {
      scenario:
        'A company wants one large pre-trained model that can summarise, translate, answer questions and write code, then adapt it to its own tasks.',
      question: 'What is this kind of model called?',
      choices: [
        'A foundation model (FM)',
        'A decision tree',
        'A rules engine',
        'A single-purpose classification model',
      ],
      explanation:
        'Foundation models are large models pre-trained on huge, broad datasets (often with self-supervised learning), so one model handles many tasks and can be adapted with prompts, RAG or fine-tuning. A decision tree or a classifier is trained for one narrow task.',
    },
    {
      scenario:
        'บริษัทต้องการโมเดลขนาดใหญ่ที่เทรนมาแล้วตัวเดียวที่สรุปความ แปลภาษา ตอบคำถาม และเขียนโค้ดได้ แล้วนำมาปรับใช้กับงานของตัวเอง',
      question: 'โมเดลแบบนี้เรียกว่าอะไร',
      choices: ['Foundation model (FM)', 'Decision tree', 'Rules engine', 'โมเดล classification แบบงานเดียว'],
      explanation:
        'Foundation model คือโมเดลขนาดใหญ่ที่เทรนล่วงหน้าด้วยข้อมูลจำนวนมากและกว้าง (มักใช้ self-supervised learning) โมเดลเดียวจึงทำได้หลายงาน และปรับใช้ได้ด้วย prompt, RAG หรือ fine-tuning ส่วน decision tree หรือ classifier เทรนมาเพื่องานแคบ ๆ งานเดียว',
    },
  ),
  q(
    'aif-d2-genai-limit',
    'GenAI Fundamentals',
    {
      scenario:
        'A regulator requires that every automated loan decision can be explained precisely and gives the same result for the same input every time.',
      question: 'Why is a general-purpose generative AI model a weak choice for making this decision?',
      choices: [
        'Its outputs are non-deterministic and hard to interpret',
        'It cannot read numbers',
        'It is only available in one AWS Region',
        'It always needs labelled training data',
      ],
      explanation:
        'Generative models can give different outputs for the same input and their reasoning is hard to explain, which conflicts with strict explainability and repeatability requirements. A simpler, interpretable model or rules are a better fit. Knowing the disadvantages of generative AI is part of domain 2.',
    },
    {
      scenario:
        'หน่วยงานกำกับกำหนดว่าการตัดสินอนุมัติสินเชื่ออัตโนมัติทุกครั้งต้องอธิบายได้อย่างแม่นยำ และให้ผลเหมือนเดิมทุกครั้งเมื่อ input เหมือนเดิม',
      question: 'ทำไมโมเดล generative AI ทั่วไปจึงไม่เหมาะกับการตัดสินใจเรื่องนี้',
      choices: [
        'ผลลัพธ์ไม่คงที่ (non-deterministic) และตีความได้ยาก',
        'อ่านตัวเลขไม่ได้',
        'มีให้ใช้แค่ใน AWS Region เดียว',
        'ต้องใช้ข้อมูลเทรนที่มี label เสมอ',
      ],
      explanation:
        'Generative model อาจให้ผลต่างกันกับ input เดียวกัน และอธิบายเหตุผลได้ยาก ซึ่งขัดกับข้อกำหนดเรื่องอธิบายได้และทำซ้ำได้ โมเดลที่ง่ายและตีความได้ หรือกฎธรรมดาจะเหมาะกว่า การรู้ข้อเสียของ generative AI เป็นส่วนหนึ่งของ domain 2',
    },
  ),
]
