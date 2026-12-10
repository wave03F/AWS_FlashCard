import type { ServiceEn } from './services-1'

/** English labels for the AIF-C01 provenance badges. */
export const SCOPE_META_EN: Record<'in-scope' | 'guide-feature' | 'related', { label: string; description: string }> = {
  'in-scope': {
    label: 'In-scope',
    description: 'On the official In-Scope AWS Services list of the AIF-C01 exam guide',
  },
  'guide-feature': {
    label: 'Named in the exam guide',
    description: 'A feature named in a task statement of the exam guide',
  },
  related: {
    label: 'Seen in practice exams',
    description: 'Not on the official list, but part of an in-scope service and common in practice exams',
  },
}

/** English text for AIF-C01 services: Generative AI, AI Services and the first SageMaker AI entries. */
export const AIF_SERVICES_EN_1: Record<string, ServiceEn> = {
  bedrock: {
    description: 'Use foundation models from several providers through one serverless API',
    answer:
      'A fully managed service for building GenAI apps. You call foundation models (FMs) from Amazon Nova, Anthropic, Meta, Mistral and others through a single API with no servers to run. You can customise models with fine-tuning, continued pre-training and model distillation, and it includes Knowledge Bases, Agents, Guardrails, Model Evaluation and Prompt Management.',
    hint: 'If the question says "use an FM through an API", "do not want to manage infrastructure" or "choose models from several providers", answer Bedrock.',
    examTips:
      'Customer prompts and responses are not used to train the base models and are not shared with the model providers · On-demand pricing is per token (input + output) · Provisioned Throughput reserves capacity for steady volume and is required for custom models · Batch inference is cheaper for work that is not urgent.',
  },
  'bedrock-knowledge-bases': {
    description: 'Ready-made RAG so the model answers from company documents with source citations',
    answer:
      'A Bedrock feature that runs Retrieval Augmented Generation (RAG) end to end. It pulls documents from S3 or other sources, splits them into chunks, converts them to embeddings and stores them in a vector store. At question time it finds the relevant pieces, adds them to the prompt and the model answers with citations.',
    hint: 'Internal company data, data that changes often, or "do not want to retrain the model": think RAG with Knowledge Bases.',
    examTips:
      'RAG does not change the model weights, so it is cheaper and faster than fine-tuning · It reduces hallucination by grounding answers in real documents · Vector stores the exam mentions: OpenSearch Service, Aurora / RDS for PostgreSQL (pgvector), Neptune.',
  },
  'bedrock-agents': {
    description: 'Ready-made agents in Bedrock that plan multi-step work and call APIs on the user\'s behalf',
    answer:
      'Configure an agent in Bedrock to break a task into steps, call your systems\' APIs through an action group (Lambda or an OpenAPI schema) and look up data from Knowledge Bases, while AWS handles the orchestration.',
    hint: 'If the question says "multi-step task", "book it for me", "update data in the system" or "call an external API", it is an agent.',
    examTips:
      'Tell them apart: Bedrock Agents = an agent configured entirely in Bedrock · AgentCore = a platform to run agents from any framework in production · Strands Agents = an SDK for writing agents.',
  },
  'bedrock-guardrails': {
    description: 'Safety filters for input and output: denied topics, profanity, PII masking',
    answer:
      'Define safety policies for a GenAI app that apply to both the prompt and the response. It has content filters (hate, violence, prompt attack), denied topics, word filters, sensitive information filters to mask or block PII, contextual grounding checks and automated reasoning checks.',
    hint: 'If the question says "must not discuss X", "mask personal data" or "block harmful answers", answer Guardrails.',
    examTips:
      'The contextual grounding check blocks answers that have no support in the source documents and is used to reduce hallucination · Guardrails filters content at runtime, while SageMaker Clarify measures bias and explains ML model results. Do not mix them up.',
  },
  'bedrock-model-evaluation': {
    description: 'Compare and score models or RAG systems with automatic metrics, humans or an LLM judge',
    answer:
      'Evaluate FMs before choosing one. There is automatic evaluation (for example accuracy, robustness, toxicity), human evaluation where people score things that are hard to measure numerically, and LLM-as-a-judge where a stronger model reviews the output. It can also evaluate Knowledge Bases (RAG).',
    hint: 'If the question asks "which model should we pick?" or "measure answer quality", think Model Evaluation.',
    examTips:
      'Remember the metrics: ROUGE = summarization · BLEU = translation · BERTScore = meaning is close even when the words differ · For tone or brand fit use human evaluation.',
  },
  'bedrock-prompt-management': {
    description: 'Stores prompt templates, versions them and lets you test them side by side',
    answer:
      'A Bedrock feature for creating prompt templates with variables, saving them as versions, comparing several versions or models, and calling them from apps by prompt id.',
    hint: 'If the question says "manage versions of prompts" or "reuse the same prompt across apps", it is Prompt Management.',
    examTips:
      'A new topic in task 3.2 of the exam guide · Prompt templates keep output consistent and can be edited from one place.',
  },
  nova: {
    description: "Amazon's own family of foundation models, used through Bedrock",
    answer:
      'FMs that Amazon builds itself. There are text-and-image understanding models in several sizes (for example Micro, Lite, Pro, Premier), Nova Canvas for image generation, Nova Reel for video generation and Nova Sonic for conversational speech, with a focus on good price-performance.',
    hint: 'If the question asks for Amazon\'s own models, or "generate images / video" in Bedrock, think Nova.',
    examTips:
      'Nova is the model and Bedrock is the service that lets you call it · Canvas = image, Reel = video, Sonic = speech · Smaller models are cheaper and faster, which fits when the question stresses latency or cost.',
  },
  'bedrock-agentcore': {
    description: 'A platform to run and govern AI agents in production, with any framework and model',
    answer:
      'A set of services for taking agents to production safely. It supports any framework (Strands Agents, LangGraph, CrewAI) and any model, and includes Runtime (runs agents serverlessly with session isolation), Memory (short and long term), Gateway (turns APIs and Lambda into tools agents can call over MCP), Identity, Policy and Observability, plus Code Interpreter and Browser.',
    hint: 'If the question says "deploy agents at scale", "use any framework" or "the agent needs memory / identity", answer AgentCore.',
    examTips:
      'Gateway is where agents connect to tools through the Model Context Protocol (MCP) · Memory: short-term lives within one conversation, long-term remembers across conversations.',
  },
  'agentcore-identity': {
    description: 'Manages agent identity and the permissions agents use to reach outside systems on a user\'s behalf',
    answer:
      'Gives an agent its own identity, authenticates users through existing identity providers (for example Amazon Cognito, Okta, Microsoft Entra ID) and securely stores the tokens or API keys the agent needs to call external tools, so credentials never go into code.',
    hint: 'If the question says "the agent must sign in to a tool for the user" or "manage the agent\'s OAuth", it is AgentCore Identity.',
    examTips:
      'Falls under task 5.1 (securing AI systems) · Pairs with Policy in AgentCore: Identity answers "who is this agent?", Policy answers "what may this agent do?".',
  },
  'agentcore-policy': {
    description: 'Rules that define which tools an agent may call and under what conditions',
    answer:
      'Sets the boundary of what an agent may do in a deterministic way, checking every request at the Gateway before the agent calls a tool, for example allowing refunds only up to a set limit. You can write rules in natural language and the system converts them to Cedar.',
    hint: 'If the question says "limit what the agent can do" or "stop the agent calling tools beyond its rights", answer Policy in AgentCore.',
    examTips:
      'The rules run outside the model, so a prompt injection cannot trick the agent into skipping them, unlike writing prohibitions inside the prompt.',
  },
  'aws-transform': {
    description: 'AI agents that help migrate and modernise legacy systems such as mainframe, .NET and VMware',
    answer:
      'An agentic AI service for modernising workloads: it converts mainframe (COBOL) code to modern languages, ports .NET Framework apps to .NET that runs on Linux, and moves VMware VMs to Amazon EC2. Agents analyse, plan and do most of the work.',
    hint: 'If the question talks about "modernising legacy systems" or "mainframe / .NET / VMware" with AI, answer AWS Transform.',
    examTips: 'It is an example of agentic AI applied to real business work, not for building chatbots or training models.',
  },

  comprehend: {
    description: 'Analyses text (NLP): sentiment, entities, key phrases, language and PII',
    answer:
      'A ready-made NLP service. It reads text and reports sentiment, entities (people, places, organisations), key phrases, the language used and topics (topic modelling), and can detect PII in text. You can build your own custom classifiers or custom entities, and Comprehend Medical handles medical text.',
    hint: 'Customer reviews "liked or disliked", or "pull company names out of emails": think Comprehend.',
    examTips:
      'Comprehend understands text but does not read document images. If you must pull text from a scanned file first, use Textract · Comprehend finds PII in the text you send it, while Macie scans S3 for PII.',
  },
  lex: {
    description: 'Builds chatbots, by voice and text, that understand the user\'s intent',
    answer:
      'A service for building conversational interfaces using the same technology as Alexa. It does speech recognition (ASR) and language understanding (NLU), lets you define intents and the slots to ask the user for, connects to Lambda to do real work, and can power the IVR of a call center with Amazon Connect.',
    hint: 'If the question says "chatbot", "voice bot", "book a table through chat" or "IVR", answer Lex.',
    examTips:
      'Lex = conversation (intent / slot) · Polly = text to speech only · Transcribe = speech to text only.',
  },
  personalize: {
    description: 'Real-time personalised product or content recommendations',
    answer:
      'A recommendation service using the same technology as Amazon.com. You send in user behaviour, items and users, and get APIs to recommend items, re-rank by interest or find similar items, with no ML knowledge needed.',
    hint: '"Customers who bought this also bought…" or "recommend movies to each person": answer Personalize.',
    examTips:
      'If the question is about personalised recommendations or ranking, Personalize is the lower-effort answer compared with building your own model in SageMaker.',
  },
  polly: {
    description: 'Turns text into natural speech (text-to-speech)',
    answer:
      'A text-to-speech service with voices in many languages, including natural-sounding neural and generative voices. You can adjust pacing, emphasis and pronunciation with SSML, and use lexicons to set how specific words are read.',
    hint: 'A parrot (Polly) can talk: text → speech.',
    examTips: 'Do not mix it up with Transcribe, which does the opposite (speech → text).',
  },
  rekognition: {
    description: 'Analyses images and video: objects, faces, celebrities, inappropriate content',
    answer:
      'A ready-made computer vision service. It detects objects and scenes, analyses and compares faces, recognises celebrities, flags inappropriate content (content moderation), checks protective equipment (PPE) and reads text in images. It works on still images and video, and Custom Labels lets you teach it your own business-specific objects.',
    hint: 'If the question mentions "images", "video", "faces" or "filter inappropriate pictures", answer Rekognition.',
    examTips:
      'Rekognition looks at images in general, while Textract reads documents (forms, tables, invoices) · Use it with Augmented AI (A2I) when people must review images the model is unsure about.',
  },
  textract: {
    description: 'Extracts text, forms and tables from scanned documents (OCR that understands structure)',
    answer:
      'A document data extraction service that does more than OCR because it understands structure as key-value pairs in forms and cells in tables. It has specific abilities for invoices and receipts (AnalyzeExpense), ID documents (AnalyzeID) and lets you ask questions of a document (Queries).',
    hint: 'If the question says "scanned PDF", "invoice", "form" or "OCR", answer Textract.',
    examTips: 'A popular pipeline: Textract extracts text → Comprehend analyses meaning → A2I has people review the uncertain parts.',
  },
  transcribe: {
    description: 'Turns speech into text (speech-to-text), for files and in real time',
    answer:
      'An automatic speech recognition (ASR) service that converts audio to text, separates speakers (speaker diarization), supports custom vocabulary and redacts PII in transcripts. It has Call Analytics for analysing call center calls and Transcribe Medical.',
    hint: 'If the question says "transcribe a meeting", "make subtitles" or "analyse customer calls", answer Transcribe.',
    examTips: 'Transcribe = speech → text · If you also need translation, follow it with Translate · If you need sentiment, follow it with Comprehend.',
  },
  translate: {
    description: 'Translates languages with neural machine translation, in real time and in batches',
    answer:
      'An automatic translation service using neural machine translation. It supports many languages, translates in real time or whole sets of documents, and lets you define custom terminology so brand names or specialist terms are always translated correctly.',
    hint: 'If the question says "localise a website" or "translate reviews into many languages", answer Translate.',
    examTips: 'Translation quality is measured with BLEU · Translate does not convert audio. If you start from speech you need Transcribe first.',
  },

  sagemaker: {
    description: 'An all-in-one platform to prepare data, train, tune and deploy your own ML models',
    answer:
      'A fully managed service for every stage of ML: preparing data, training models, tuning hyperparameters (Automatic Model Tuning), deploying and monitoring. SageMaker Studio is the IDE, and there are 4 inference options: real-time, serverless, asynchronous and batch transform.',
    hint: 'If the question says "build or train your own model", "full control of the model" or "data scientist", answer SageMaker AI.',
    examTips:
      'Choosing inference: real-time = low latency, instant answers · serverless = uneven traffic, cold starts acceptable · asynchronous = payloads up to 1 GB or processing up to 1 hour · batch transform = process a whole dataset with no instant answer needed · Bedrock = use ready-made FMs, SageMaker AI = build and run your own models.',
  },
  'sagemaker-jumpstart': {
    description: 'A hub of pre-trained and open-source models you can deploy or fine-tune in one click',
    answer:
      'An ML hub in SageMaker AI with hundreds of foundation models and open-source models, plus solution templates, that you can deploy to a SageMaker endpoint or fine-tune with your data right away.',
    hint: 'If the question says "use an open-source model", "deploy in one click" but "must control the instances yourself", answer JumpStart.',
    examTips:
      'Bedrock and JumpStart both have pre-trained models, but Bedrock is a serverless API while JumpStart deploys to an endpoint where you choose the instance and manage it yourself.',
  },
  'sagemaker-canvas': {
    description: 'Build ML models with no code, for business analysts',
    answer:
      'A visual tool where business analysts import data, prepare it, build prediction models (classification, regression, time-series forecasting) and use FMs, all without writing code.',
    hint: 'If the question says "analysts with no ML skills / no coding", answer Canvas.',
    examTips: 'Amazon Forecast no longer takes new customers. For no-code forecasting in the current exam, think SageMaker Canvas.',
  },
  'sagemaker-ground-truth': {
    description: 'Labels training data with human workers, combined with ML',
    answer:
      'A service for creating high-quality training data. People label images, text or video, or rate model responses. You can pick Amazon Mechanical Turk, your own in-house team or a vendor, and Ground Truth Plus has AWS provide the team.',
    hint: 'If the question says "need labelled data" or "have people tag the data", answer Ground Truth.',
    examTips:
      'It can collect human feedback for RLHF · Ground Truth labels before training, while A2I has people review predictions after deployment.',
  },
  'sagemaker-data-wrangler': {
    description: 'Prepares and transforms data for ML in a visual tool',
    answer:
      'A data preparation tool in SageMaker AI. It imports data from S3, Athena, Redshift and more, cleans it, transforms it with hundreds of built-in transforms, shows data statistics and quality, then passes it on to training.',
    hint: 'If the question says "prepare data / feature engineering before training" in SageMaker, answer Data Wrangler.',
    examTips: 'Data Wrangler is inside SageMaker for ML work, while Glue DataBrew is a no-code data preparation tool for general analytics.',
  },
  'sagemaker-feature-store': {
    description: 'A central store to keep and share the features of ML models',
    answer:
      'A centralised feature repository with an online store for low-latency inference and an offline store for training. Teams can reuse the same features, and feature values at training time match those used in production.',
    hint: 'If the question says "several teams reuse features" or "training features do not match production", answer Feature Store.',
    examTips: 'Part of MLOps. It helps make the process repeatable.',
  },
  'sagemaker-clarify': {
    description: 'Detects bias in data and models and explains why a model predicted what it did',
    answer:
      'Detects bias both in data before training and in predictions after training, explains results with feature importance (SHAP) to show which features drove a decision, and can evaluate FMs for accuracy, toxicity and robustness.',
    hint: 'If the question says "the model is unfair to some groups" or "must explain why a loan was rejected", answer Clarify.',
    examTips:
      'Clarify = bias and explainability · Model Monitor = watches drift of a deployed model · Guardrails = filters GenAI content at runtime.',
  },
  'sagemaker-model-monitor': {
    description: 'Watches deployed models and alerts when quality drops or data changes (drift)',
    answer:
      'Continuously checks live endpoints against the baseline from training. It catches data quality drift, model quality drift, bias drift and feature attribution drift, and alerts through CloudWatch so you can retrain in time.',
    hint: 'If the question says "the model gets less accurate over time after deployment", answer Model Monitor.',
    examTips: 'Drift is the main reason to retrain in the MLOps cycle.',
  },
  'sagemaker-pipelines': {
    description: 'Automates ML workflows so they are repeatable (MLOps / CI/CD for ML)',
    answer:
      'An orchestration service for ML. You define the steps of data preparation, training, evaluation and registering a model as a repeatable pipeline, used with Model Registry, which stores model versions and approval status before deployment.',
    hint: 'If the question says "MLOps", "repeatable" or "automated from training to deployment", answer Pipelines.',
    examTips: 'The MLOps principles in the exam guide: experimentation, repeatable processes, scalable systems, model monitoring and model re-training.',
  },
  'sagemaker-model-cards': {
    description: 'Documentation for a model: what it is for, risks, training data and evaluation results',
    answer:
      'Records the key facts about a model in one place, such as its purpose, intended users, risk level, training details, the data used and evaluation results, for transparency, auditing and governance.',
    hint: 'If the question says "document the model", "transparency" or "record where the data came from", answer Model Cards.',
    examTips:
      'SageMaker Model Cards = documents for models we build · AWS AI Service Cards = documents AWS writes to describe its own AI services.',
  },
}
