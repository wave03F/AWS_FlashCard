import type { ServiceEn } from './services-1'

/** English text for CLF-C02 services: end of Management, Developer Tools, Business Apps, End-User Computing, IoT, AI/ML, Migration and the first Billing entries. */
export const SERVICES_EN_3: Record<string, ServiceEn> = {
  'service-quotas': {
    description: 'View and request increases to the usage limits of each service',
    answer:
      'A service that shows the quotas (formerly called service limits) of AWS services in each region, such as the number of EC2 vCPUs or VPCs per region. You can request a quota increase from one page and set a CloudWatch alarm when you near the limit.',
    hint: 'Cannot create more EC2 because you hit a limit? Go and request an increase in Service Quotas.',
    examTips:
      'The clue is "service limits" or "request a quota increase". Trusted Advisor can also warn you about service limits.',
  },
  'well-architected-tool': {
    description: 'Answer a set of questions to review a workload against the Well-Architected Framework',
    answer:
      'A free tool in the Console where you answer questions across the 6 pillars of the Well-Architected Framework. It summarises risks (high/medium risk) with an improvement plan and tracks progress as milestones.',
    hint: 'The Framework is the principles. The Tool is the form you use to review a real workload against them.',
    examTips:
      'The clue is "review workloads against best practices". The answer is the Well-Architected Tool, not Trusted Advisor.',
  },

  'aws-cli': {
    description: 'Control AWS services with commands in a terminal and script them',
    answer:
      'A command-line tool that controls almost every AWS service through commands such as aws s3 cp. It authenticates with access keys or IAM Identity Center and can be scripted to automate work.',
    hint: 'If you do the same thing every day by clicking in the Console, switch to a script using the CLI.',
    examTips: 'The CLI and SDKs call the same APIs as the Console. For "automate with a script", answer CLI.',
  },
  codebuild: {
    description: 'Compiles code, runs tests and builds packages without a build server',
    answer:
      'A fully managed continuous integration (CI) service that compiles source code, runs tests and produces artifacts ready to deploy. It scales automatically and you pay only for the build minutes.',
    hint: 'CodeBuild = the "build + test" step inside a pipeline that CodePipeline controls.',
    examTips: 'The clue is "compile", "run tests", "no build servers to manage". The answer is CodeBuild.',
  },
  codepipeline: {
    description: 'An automated CI/CD pipeline from commit to production',
    answer:
      'A fully managed continuous delivery service that detects changes in a repository and then runs the source, build, test and deploy stages automatically on every commit.',
    hint: 'CodePipeline is the "conductor" that calls CodeBuild and the deploy tools in order.',
    examTips: 'The clue is "CI/CD" or "automate the release pipeline". The answer is CodePipeline.',
  },
  'x-ray': {
    description: 'Traces requests across many services to find what is slow or broken',
    answer:
      'A distributed tracing service that follows a request as it passes through microservices, Lambda and databases. It shows a service map so you can see performance bottlenecks and where errors happen.',
    hint: 'X-Ray is like an X-ray of the app: it looks through to show where a request gets stuck.',
    examTips:
      'The clue is "trace", "debug" or "performance bottleneck" in an app. X-Ray is not CloudWatch (metrics/logs) and not CloudTrail (API audit).',
  },
  appsync: {
    description: 'Builds a GraphQL API that merges data from many sources into one API',
    answer:
      'A fully managed GraphQL (and Pub/Sub) API service that connects frontends to many backend data sources such as DynamoDB, Lambda and HTTP APIs. Clients ask only for the data they need, and real-time subscriptions are supported.',
    hint: 'Remember the pair: GraphQL = AppSync, REST/HTTP/WebSocket API = API Gateway.',
    examTips: 'The clue is "GraphQL". The answer is AppSync.',
  },
  amplify: {
    description: 'A toolset for quickly building and hosting full-stack web and mobile apps',
    answer:
      'A service for frontend developers that adds authentication, APIs, storage and hosting to web and mobile apps with a few commands. It has CI/CD that deploys automatically from Git, and you manage no infrastructure yourself.',
    hint: 'A React/Next.js developer who wants a backend and hosting without knowing AWS deeply should use Amplify.',
    examTips: 'The clue is "full-stack web and mobile app" or "frontend developers". The answer is Amplify.',
  },

  connect: {
    description: 'A cloud contact center with AI that answers calls, handles chat and analyses conversations',
    answer:
      'An AI-powered cloud contact center you can set up in minutes. It has call routing, call recording and real-time analytics, integrates with Lex (chatbot), Transcribe and Contact Lens, and is pay-as-you-go with no minimum fee.',
    hint: 'The clue is "call center", "customer service" or "call routing / recording".',
    examTips: 'If the question needs a contact center with routing, recording and analytics, answer Connect.',
  },
  ses: {
    description: 'Sends large volumes of email, both transactional and marketing, at low cost',
    answer:
      'A scalable email sending service through an API or SMTP, used for order confirmations, password resets, newsletters and promotions, with tracking of deliverability, bounces and complaints.',
    hint: 'SNS can send short notifications over many channels, but for high-volume email where you design the content, use SES.',
    examTips: 'The clue is "high-volume email" or "marketing / transactional email". The answer is SES.',
  },

  appstream: {
    description: 'Streams applications from the cloud to a browser on any device',
    answer:
      'Fully managed application streaming that runs desktop apps in the cloud and streams the picture to users in a browser. It delivers apps like SaaS with no code changes and no need for high-spec machines on the user side.',
    hint: 'It streams individual "apps" (for example CAD software), not a whole desktop like WorkSpaces.',
    examTips:
      'AWS renamed it WorkSpaces Applications in Nov 2025, but the exam guide still uses AppStream 2.0. For "let staff reach a SaaS / desktop app through a browser", answer this.',
  },
  workspaces: {
    description: 'A virtual desktop (VDI) in the cloud, usable from anywhere',
    answer:
      'A fully managed virtual desktop infrastructure (DaaS) that gives each employee a Windows or Linux desktop in the cloud, reachable from any internet-connected device. You pay monthly or hourly.',
    hint: 'A work-from-home employee gets a whole "office computer" with no data stored on their personal machine.',
    examTips: 'The clue is "virtual desktop", "VDI" or "desktop as a service". The answer is WorkSpaces.',
  },
  'workspaces-secure-browser': {
    description: 'A cloud enterprise browser for safely reaching internal sites and SaaS apps',
    answer:
      'A fully managed remote enterprise browser that lets staff reach internal websites, SaaS apps and the internet in a secure environment. No special client to install and no infrastructure or VPN to manage.',
    hint: 'Staff only need the "web", not a whole desktop. It is the lighter option compared with WorkSpaces.',
    examTips: 'Heaviest to lightest: WorkSpaces (whole desktop) → AppStream 2.0 (individual apps) → Secure Browser (web only).',
  },

  'iot-core': {
    description: 'Connects billions of IoT devices to the cloud securely',
    answer:
      'A managed cloud service that lets IoT devices send and receive messages with cloud apps over MQTT, HTTPS or WebSocket. It uses mutual authentication, end-to-end encryption, and a rules engine that forwards data to Lambda, S3 or DynamoDB.',
    hint: 'A smart security camera, a pet feeder controlled from a phone, or a Wi-Fi plug you switch off remotely.',
    examTips: 'The clue is "connected devices", "sensors" or "IoT". The answer is IoT Core.',
  },

  sagemaker: {
    description: 'An all-in-one platform to build, train and deploy machine learning models',
    answer:
      'An end-to-end ML service that puts data preparation, notebooks, training, hyperparameter tuning and deployment as an endpoint in one place.',
    hint: 'If the question says you must "build your own model", answer SageMaker, not a ready-made AI service.',
    examTips:
      'Be clear: SageMaker = build your own model, services such as Rekognition/Comprehend = ready-made models you call through an API.',
  },
  bedrock: {
    description: 'Use foundation models for generative AI through a single API',
    answer:
      'A serverless service that gives access to foundation models from several providers (Anthropic, Meta, Mistral, Amazon Titan) through one API. You can customise them with your own data without that data being used to train public models.',
    hint: 'The clue is "generative AI", "foundation model" or "build a chatbot that understands natural language".',
    examTips: 'Bedrock is serverless with no infrastructure to manage, unlike SageMaker where you choose training machines.',
  },
  rekognition: {
    description: 'Analyses images and video to detect objects, faces and inappropriate content',
    answer:
      'A computer vision service that detects objects, scenes, faces and text in images, and screens inappropriate content (content moderation), in both still images and video.',
    hint: 'Remember the pair: images and video = Rekognition.',
    examTips: 'If the question needs to automatically screen images users upload, answer Rekognition.',
  },
  comprehend: {
    description: 'Analyses text for sentiment, key points and the entities mentioned',
    answer:
      'A natural language processing service that finds sentiment, key phrases, entities and language, and groups topics from text. Comprehend Medical handles medical text.',
    hint: 'The clue is "sentiment analysis" or "analyse customer reviews as positive or negative".',
    examTips: 'Remember the pair: text (text analytics) = Comprehend.',
  },
  polly: {
    description: 'Turns text into natural-sounding speech',
    answer:
      'A text-to-speech service that creates audio from text. It has natural-sounding neural voices (NTTS) and supports many languages and voices.',
    hint: 'Remember the direction: Polly = text to sound (text → speech).',
    examTips: 'The exam likes opposite pairs: Polly = text→speech, Transcribe = speech→text.',
  },
  transcribe: {
    description: 'Turns speech into text, with speaker separation and automatic captions',
    answer:
      'An automatic speech recognition service that converts audio files or streams into text. It supports speaker diarization, custom vocabulary and redaction of sensitive information.',
    hint: 'Making subtitles for a video, or transcribing call center conversations.',
    examTips: 'Remember the direction: Transcribe = sound to text (speech → text).',
  },
  translate: {
    description: 'Translates text between languages with neural machine translation',
    answer:
      'An automatic translation service using neural machine translation. It supports dozens of languages, translates in real time or in batches, and can be tuned for specialist vocabulary with custom terminology.',
    hint: 'Often chained together: Transcribe → Translate → Polly to make dubbed audio in another language.',
    examTips: 'Remember the pair: translation = Translate.',
  },
  lex: {
    description: 'Builds chatbots and voice or text conversation systems',
    answer:
      'A service for building conversational interfaces that understand intent and collect slots from the conversation. It uses the same engine as Alexa and connects to Lambda to do the real work behind the scenes.',
    hint: 'The clue is "chatbot", "virtual agent" or "automated answering system".',
    examTips: 'Remember the pair: chatbot = Lex (often paired with Connect for a call center).',
  },
  kendra: {
    description: 'An internal enterprise search that answers questions in natural language',
    answer:
      'Intelligent enterprise search that connects to many data sources (S3, SharePoint, Salesforce) and answers natural-language questions with references to the source documents.',
    hint: 'The clue is "enterprise search" or "staff search company documents and get an answer, not just links".',
    examTips: 'Kendra = document search, Lex = conversation. A question may make you choose between the two.',
  },
  textract: {
    description: 'Extracts text, tables and forms from scanned documents and PDFs',
    answer:
      'A document analysis service that does more than plain OCR, because it understands tables and key-value pairs in forms. It suits invoices and applications.',
    hint: 'Unlike Rekognition, which reads short text in a picture, Textract understands the structure of a whole document.',
    examTips: 'The clue is "extract data from scanned documents/forms". The answer is Textract.',
  },
  personalize: {
    description: 'Builds real-time personalised product and content recommendations',
    answer:
      'A recommendation engine service using the same technology as Amazon.com. It creates personalised recommendations from user behaviour without needing an ML team.',
    hint: 'The clue is "personalized recommendation" or "products you may like".',
    examTips: 'Remember the pair: recommendation system = Personalize (no need to build your own model on SageMaker).',
  },
  'amazon-q': {
    description: 'A generative AI assistant for software development and work inside the organisation',
    answer:
      'A generative AI assistant with two main groups: Amazon Q Developer (helps write code, explains code and troubleshoots on AWS in the IDE and Console) and Amazon Q Business (answers questions from the organisation\'s own data and documents while respecting existing access permissions).',
    hint: 'Bedrock = a platform for developers to build their own gen AI apps, Q = a ready-to-use assistant.',
    examTips:
      'The clue is "AI-powered assistant", "code suggestions" or "ask questions about company data". The answer is Amazon Q.',
  },

  dms: {
    description: 'Migrates databases into AWS while the source system keeps running',
    answer:
      'A database migration service that supports homogeneous migrations (Oracle to Oracle) and heterogeneous ones (Oracle to Aurora using the Schema Conversion Tool), while the source keeps working during the move.',
    hint: 'The clue is "minimal downtime database migration".',
    examTips: 'Migrating between different database types needs AWS SCT (Schema Conversion Tool) together with DMS.',
  },
  'migration-hub': {
    description: 'A single place to track migration progress from every tool',
    answer:
      'A hub that tracks migration status from tools such as DMS and MGN in one place, and lets you discover and group applications that are still on-premises.',
    hint: 'The clue is "single location to track migration progress".',
    examTips: 'Migration Hub does not migrate anything itself. It gathers status from the other migration tools.',
  },
  mgn: {
    description: 'Lifts whole servers to AWS automatically, lift-and-shift style',
    answer:
      'A lift-and-shift service that does block-level replication from the source server to AWS and automatically converts it into an EC2 instance, reducing downtime at cutover.',
    hint: 'This is the service AWS recommends in place of the retired Server Migration Service (SMS).',
    examTips: 'For "rehost the existing app in the cloud without changing code", answer Application Migration Service.',
  },
  'application-discovery': {
    description: 'Surveys servers in a data center before migrating: what exists and how they depend on each other',
    answer:
      'A service that collects on-premises server specs, usage and the connections between machines (dependencies) through an agent or an agentless collector, then sends the results to Migration Hub to plan the migration.',
    hint: 'The first step of migrating is "know what you have at home first". Discovery Service does that.',
    examTips: 'The clue is "discover on-premises servers" or "map dependencies" before migrating.',
  },
  'migration-evaluator': {
    description: 'Builds a business case estimating cost and value before moving to AWS',
    answer:
      'A migration assessment service that analyses real on-premises usage and models the cost on AWS with right-sized resources, including licensing options, to build a business case for decision makers.',
    hint: 'Formerly TSO Logic. Use it to answer "how much will we save by moving?".',
    examTips: 'The clue is "build a business case" or "TCO before migrating". The answer is Migration Evaluator.',
  },
  sct: {
    description: 'Converts database schemas and code when moving between database engine types',
    answer:
      'A tool that converts database schemas, stored procedures and SQL code from one engine to another, such as Oracle to Aurora PostgreSQL or SQL Server to MySQL, then DMS moves the actual data.',
    hint: 'SCT converts the "structure", DMS moves the "data".',
    examTips: 'A heterogeneous migration (different engines) needs SCT + DMS, while a homogeneous one can use DMS alone.',
  },

  'free-tier': {
    description: 'Free usage allowances for beginners, some that expire and some that are free forever',
    answer:
      'Three kinds of free usage: the 12-month free tier (for example EC2 t2.micro 750 hours per month), always free (for example Lambda 1 million requests per month) and short-term trials.',
    hint: 'Be careful: once you exceed the quota, charging starts straight away. Set a Budget alert.',
    examTips: 'The exam likes to ask how many kinds of Free Tier there are. Answer 3, as above.',
  },
  'pricing-calculator': {
    description: 'Estimates cost in advance, before creating real resources',
    answer:
      'A tool that estimates monthly cost from the specs you plan, produces a quote grouped by service, and lets you share the estimate link with others.',
    hint: 'Remember the direction of time: Pricing Calculator = estimate the future, Cost Explorer = analyse the past.',
    examTips:
      'If the question says "has not moved to the cloud yet but wants to estimate cost", answer Pricing Calculator.',
  },
  'cost-explorer': {
    description: 'Views and analyses past costs, with a forecast of the trend',
    answer:
      'A tool that charts cost for up to the last 12 months, broken down by service, tag, account and region, with a forecast of future cost and Reserved Instance or Savings Plans recommendations.',
    hint: 'The clue is "visualize" or "analyse which service the money went to last month".',
    examTips: 'Cost Explorer analyses and forecasts, while Budgets sends alerts when you pass a ceiling.',
  },
}
