import type { ServiceEn } from './services-1'

/** English text for AIF-C01 services: Augmented AI, Developer Tools, Analytics, Database, Compute, Containers, Storage, Networking and most of Security. */
export const AIF_SERVICES_EN_2: Record<string, ServiceEn> = {
  'augmented-ai': {
    description: 'Sends predictions the model is unsure about to people for review (human-in-the-loop)',
    answer:
      'Builds a workflow where people review ML results when the confidence falls below a threshold, or review a random sample for quality control. It works straight away with Textract and Rekognition, or with your own models.',
    hint: 'If the question says "have people review low-confidence results", answer A2I.',
    examTips: 'Human-in-the-loop after deployment = A2I · Labelling before training = Ground Truth.',
  },

  kiro: {
    description: 'An agentic IDE and CLI that writes a spec before writing code',
    answer:
      'A development tool with a built-in AI agent that follows spec-driven development: it turns requirements into requirements, a design and a task list before any code is written. It has hooks for automation, steering to set project standards, and connects to external tools through MCP.',
    hint: 'If the question says "spec-driven development" or "agentic IDE", answer Kiro.',
    examTips:
      'The exam guide gives Kiro as an example tool for the development stage of an AI/ML pipeline and for building GenAI apps.',
  },
  'strands-agents': {
    description: 'An open-source AWS SDK for writing AI agents in a few lines of code',
    answer:
      'An open-source SDK (Python and TypeScript) with a model-driven approach: you define only the model, tools and prompt, and the model plans and calls tools itself. It supports MCP, multi-agent setups and models from many providers, and can be deployed to AgentCore, Lambda or containers.',
    hint: 'If the question says "open-source SDK for building agents", answer Strands Agents.',
    examTips: 'Strands = the tool to write agents · AgentCore = where agents run in production · They can be used together.',
  },
  'q-developer': {
    description: 'An AI coding assistant in the IDE, console and command line',
    answer:
      'A GenAI assistant for developers that suggests code in real time, explains and fixes code, scans for security vulnerabilities and answers questions about the AWS resources in your account through the console.',
    hint: 'If the question says "AI that helps write code in the IDE", think Q Developer (or Kiro if it stresses spec-driven).',
    examTips:
      'It is not on the in-scope list of exam guide v1.2 but still shows up in many practice exams. Know that it is a coding assistant.',
  },

  'data-exchange': {
    description: 'Find and subscribe to datasets from outside providers (third-party data)',
    answer:
      'A catalogue of datasets from external providers, such as financial, weather or demographic data. Subscribe and the data is delivered to S3 or reachable directly through an API.',
    hint: 'If the question says "need outside data to enrich training", answer Data Exchange.',
    examTips: 'Use it when internal data is not enough. Check the data licence before using it for training.',
  },
  emr: {
    description: 'Processes big data with Apache Spark, Hadoop and other open-source frameworks',
    answer:
      'A managed cluster service for Spark, Hadoop, Hive and Presto, used to process large volumes of data before training models. It runs on EC2, EKS or as EMR Serverless.',
    hint: 'If the question says "petabyte-scale data" or "Spark", answer EMR.',
    examTips: 'A background service in the data preparation stage. It is rarely the main answer in the AIF exam.',
  },
  glue: {
    description: 'Serverless ETL plus a Data Catalog that stores data metadata',
    answer:
      'A serverless ETL service for extracting, transforming and loading data. The Glue Data Catalog stores schemas and metadata for the whole organisation, crawlers discover data automatically, and Glue Data Quality checks data quality.',
    hint: 'If the question says "ETL", "data catalog" or "prepare data from many sources", answer Glue.',
    examTips: 'Data cataloguing and data lineage are in task 5.1 of the exam guide, and the Glue Data Catalog is the main example.',
  },
  'glue-databrew': {
    description: 'Prepares and cleans data visually with no code',
    answer:
      'A no-code data preparation tool with hundreds of built-in transforms, such as removing duplicates, filling missing values and normalising data, plus a data profile to assess data quality.',
    hint: 'If the question says "analysts clean data without writing code", answer DataBrew.',
    examTips: 'DataBrew = general no-code data prep · Data Wrangler = data prep inside SageMaker for ML work.',
  },
  'lake-formation': {
    description: 'Builds a data lake on S3 and controls access down to the column and row level',
    answer:
      'A service for building and governing a data lake on S3. It manages fine-grained permissions down to database, table, column, row and cell from one place, and works with the Glue Data Catalog, Athena, Redshift and EMR.',
    hint: 'If the question says "this team must not see the salary column" in a data lake, answer Lake Formation.',
    examTips: 'It is the answer for data access control over training data in domain 5.',
  },
  opensearch: {
    description: 'A search engine and vector database for semantic search and RAG',
    answer:
      'A managed OpenSearch service for full-text search, log analytics and vector search (k-NN). It stores embeddings and finds text with similar meaning. OpenSearch Serverless is a vector store that Bedrock Knowledge Bases can create for you automatically.',
    hint: 'If the question says "vector database", "similarity search" or "store embeddings", think OpenSearch first.',
    examTips: 'Other vector stores the exam guide names: Aurora, RDS for PostgreSQL (pgvector) and Neptune.',
  },
  quick: {
    description: 'An agentic workspace for business users: BI, research, automation and chat with company data',
    answer:
      'An AI service for business users that brings dashboards and BI (Quick Sight, built on Amazon QuickSight), deep research, workflow automation and AI agents that answer from company data and documents into one place.',
    hint: 'If the question says "business staff ask company data questions in natural language" or "dashboard", answer Quick.',
    examTips: 'Quick = business users and company data · Kiro / Q Developer = developers writing code · Do not mix them up.',
  },
  redshift: {
    description: 'A data warehouse for analysing large amounts of data with SQL',
    answer:
      'A petabyte-scale columnar data warehouse for SQL analytics. It comes as Redshift Serverless and has Redshift ML, which lets you create models with SQL statements using SageMaker AI behind the scenes.',
    hint: 'If the question says "data warehouse" or "analyse historical data with SQL", answer Redshift.',
    examTips: 'It is more a source of training data than the main answer in the AIF exam.',
  },

  aurora: {
    description: 'A relational database compatible with MySQL/PostgreSQL that can store vectors with pgvector',
    answer:
      'A cloud-native relational database compatible with MySQL and PostgreSQL, with high performance and durability. Aurora PostgreSQL supports the pgvector extension for storing and searching embeddings, so it can be a vector store for Bedrock Knowledge Bases.',
    hint: 'If the question says "we already have PostgreSQL and want embeddings next to business data", think Aurora or RDS for PostgreSQL.',
    examTips: 'The exam guide names Aurora as one of the services that help store embeddings in a vector database.',
  },
  documentdb: {
    description: 'A JSON document database compatible with MongoDB that also supports vector search',
    answer:
      'A managed document database that uses a MongoDB-style API to store JSON data with a flexible structure, and supports vector search for semantic search work.',
    hint: 'If the question says "the existing app uses MongoDB", answer DocumentDB.',
    examTips:
      'If the question stresses the vector store for RAG, the options the guide gives as examples are OpenSearch, Aurora, RDS for PostgreSQL and Neptune.',
  },
  dynamodb: {
    description: 'A key-value NoSQL database that responds in milliseconds',
    answer:
      'A serverless NoSQL database that scales automatically with millisecond latency. It is popular for storing chat history, user sessions and the state of GenAI apps.',
    hint: 'If the question says "store conversation history" or "a very fast key-value store", think DynamoDB.',
    examTips: 'A background service in architecture questions, not the main vector store the guide gives as an example.',
  },
  elasticache: {
    description: 'In-memory caching (Valkey, Redis OSS, Memcached) that reduces latency',
    answer:
      'A managed in-memory cache that cuts response time and database load. In GenAI apps it is used as a semantic cache that stores answers to similar questions, reducing the number of model calls and the token cost.',
    hint: 'If the question says "the same questions come up often and we want to cut model call cost" or "microsecond latency", think ElastiCache.',
    examTips: 'Caching answers is a way to cut cost under token-based pricing.',
  },
  neptune: {
    description: 'A graph database for connected data, and GraphRAG',
    answer:
      'A managed graph database for relationship data such as social networks, knowledge graphs and fraud detection. Neptune Analytics supports vector search and can be used for GraphRAG with Bedrock Knowledge Bases.',
    hint: 'If the question says "relationships between data", "knowledge graph" or "GraphRAG", answer Neptune.',
    examTips: 'The exam guide names Neptune as one of the services that help store embeddings.',
  },
  rds: {
    description: 'A managed relational database; RDS for PostgreSQL stores vectors with pgvector',
    answer:
      'A managed relational database supporting MySQL, PostgreSQL, MariaDB, Oracle, SQL Server and Db2. AWS handles patching, backups and high availability. RDS for PostgreSQL uses pgvector to store and search embeddings.',
    hint: '"RDS for PostgreSQL" in a GenAI question means a vector store using pgvector.',
    examTips: 'The exam guide names "Amazon RDS for PostgreSQL" as an example vector database in task 3.1.',
  },

  ec2: {
    description: 'Virtual servers, including GPU machines and AWS chips for training and inference',
    answer:
      'Virtual servers where you pick the size and OS. For AI work there are GPU instances (for example the P and G families) and AWS\'s own chips: AWS Trainium for training and AWS Inferentia for more cost-effective inference.',
    hint: 'If the question says "control the machine yourself" or "cut training / inference cost with AWS chips", think EC2 with Trainium / Inferentia.',
    examTips: 'Trainium = training, Inferentia = inference · These chips also use less energy, so they fit sustainability questions too.',
  },
  lambda: {
    description: 'Runs code on events with no servers to manage',
    answer:
      'Serverless compute that runs a function when an event occurs, scales automatically and charges by use. In GenAI apps it is used as an action group for Bedrock Agents, as a tool through AgentCore Gateway, or to connect steps in a pipeline.',
    hint: 'If the question says "call the model when a new file arrives in S3" or "code the agent calls", think Lambda.',
    examTips: 'It can run for at most 15 minutes per invocation. Long model training jobs are not work for Lambda.',
  },

  ecs: {
    description: 'AWS-managed container running and management',
    answer:
      'AWS container orchestration that runs on EC2 or AWS Fargate (serverless). You can use it to host a GenAI app, an API that calls models, or your own inference server.',
    hint: 'If the question says "the app is Docker containers" but does not want Kubernetes, think ECS.',
    examTips: 'A self-hosted option compared with a managed API such as Bedrock.',
  },
  eks: {
    description: 'Managed Kubernetes for running containers and large ML workloads',
    answer:
      'A Kubernetes service where AWS manages the control plane. It suits teams that already use Kubernetes, and can run distributed training and inference on GPU machines.',
    hint: 'If the question contains "Kubernetes", answer EKS.',
    examTips: 'ECS = AWS-native containers · EKS = Kubernetes.',
  },

  s3: {
    description: 'Object storage for data lakes, training data and the source documents of RAG',
    answer:
      'Highly durable object storage (11 nines) with unlimited capacity. It holds training data, model artifacts, batch inference results and the source documents for Bedrock Knowledge Bases. It is encrypted with KMS and access is controlled with IAM and bucket policies.',
    hint: 'If the question asks "where are the documents / training data stored?", the answer is usually S3.',
    examTips: 'Use Macie to scan S3 for PII before using the data for training.',
  },
  's3-glacier': {
    description: 'A low-cost storage class for keeping old data long term (archive)',
    answer:
      'A group of storage classes for rarely used data: Glacier Instant Retrieval, Flexible Retrieval and Deep Archive. The price is very low but retrieval is slower. Use it for old datasets, logs and records that must be kept by law.',
    hint: 'If the question says "must keep training data or logs for years for compliance", think Glacier.',
    examTips: 'Related to data retention and the data lifecycle in task 5.2.',
  },

  cloudfront: {
    description: 'A CDN that delivers content from edge locations close to users worldwide',
    answer:
      'A content delivery network that caches content at edge locations to cut latency for users worldwide. It serves the web pages of an AI app and is protected with AWS WAF and Shield.',
    hint: 'If the question says "users worldwide load the page slowly", answer CloudFront.',
    examTips: 'A background service in architecture questions.',
  },
  vpc: {
    description: 'An isolated private network in AWS for placing resources securely',
    answer:
      'A virtual network where you define the IPs, subnets, route tables, security groups and network ACLs. Use it to keep training jobs and SageMaker AI endpoints off the internet, and connect to AWS services privately through VPC endpoints.',
    hint: 'If the question says "data must not travel over the public internet", think VPC together with PrivateLink.',
    examTips: 'Infrastructure protection is one of the AI system security topics in task 5.1.',
  },
  privatelink: {
    description: 'Connects to Bedrock and SageMaker AI from a VPC privately, without the internet',
    answer:
      'Creates interface VPC endpoints so resources in a VPC call Bedrock, SageMaker AI and other AWS services over the AWS internal network, with no internet gateway or public IP.',
    hint: 'If the question says "call Bedrock without going over the internet", answer PrivateLink (VPC endpoint).',
    examTips: 'The exam guide names PrivateLink explicitly in task 5.1 as a way to secure AI systems.',
  },

  artifact: {
    description: 'Download AWS compliance reports (SOC, ISO, PCI) and agreements',
    answer:
      'A self-service portal for downloading AWS audit reports and certifications such as SOC, ISO and PCI DSS, and for managing agreements such as the BAA. Use it as evidence for auditors.',
    hint: 'If the question says "an auditor asks for AWS compliance documents", answer Artifact.',
    examTips: 'Artifact provides AWS\'s documents, while Config checks the configuration of resources in our account.',
  },
  iam: {
    description: 'Controls who or which service can reach which models and data',
    answer:
      'Manages users, groups, roles and policies following least privilege. Use it to limit who can call which model in Bedrock, and let SageMaker AI or Bedrock reach data in S3 through an IAM role instead of access keys.',
    hint: 'If the question says "give the least permission necessary" or "the service must read S3", answer an IAM role / policy.',
    examTips:
      'Under the shared responsibility model, the customer manages IAM, the data and the guardrail configuration.',
  },
  inspector: {
    description: 'Automatically scans EC2, container images and Lambda for vulnerabilities',
    answer:
      'A vulnerability management service that continuously scans EC2, images in ECR and Lambda functions for software vulnerabilities (CVEs) and unintended network exposure.',
    hint: 'If the question says "find vulnerabilities in a workload", answer Inspector.',
    examTips: 'Inspector finds vulnerabilities · Macie finds sensitive data · Do not mix them up.',
  },
  kms: {
    description: 'Creates and manages keys for encrypting data and models',
    answer:
      'A key management service. Use customer managed keys to encrypt training data, model artifacts, custom models in Bedrock and vector stores at rest, and control who can use each key.',
    hint: 'If the question says "encrypt data" or "control the keys yourself", answer KMS.',
    examTips: 'At rest use KMS · in transit use TLS.',
  },
  macie: {
    description: 'Uses ML to find sensitive data (PII) in S3',
    answer:
      'A data security service that uses ML and pattern matching to scan S3 buckets for personal data such as names, ID numbers and credit card data, and warns when a bucket is public or unencrypted.',
    hint: 'If the question says "check whether the training data in S3 contains PII", answer Macie.',
    examTips: 'Macie scans S3 · Comprehend finds PII in text you send it · Guardrails masks PII in model answers.',
  },
  'secrets-manager': {
    description: 'Stores and rotates API keys, passwords and credentials safely',
    answer:
      'Stores secrets such as database passwords or external service API keys, encrypted with KMS and rotated automatically, and apps fetch them at run time instead of embedding them in code.',
    hint: 'If the question says "do not keep API keys in code", answer Secrets Manager.',
    examTips: 'Difference from KMS: KMS manages keys for encryption, while Secrets Manager stores the secret itself.',
  },
}
