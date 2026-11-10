# AWS Certified AI Practitioner (AIF-C01): services in the app

Collected on 2026-11-10 from the official exam guide, **version 1.2 (published October 29, 2026)**:

- In-scope list: https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/aif-01-in-scope-services.html
- Out-of-scope list: https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/aif-01-out-of-scope-services.html
- Task statements (Domains 1-5): https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html
- Revision history: https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/aif-01-revisions.html

AWS says the in-scope list is non-exhaustive and subject to change. Re-check the revision page
before each exam season. The data lives in `src/data/aif/aifServices.ts` (69 entries), and every entry has a
`scope` field.

## 1. Official in-scope services (51, `scope: 'in-scope'`)

| Exam guide category | Services |
| --- | --- |
| Analytics (8) | AWS Data Exchange, Amazon EMR, AWS Glue, AWS Glue DataBrew, AWS Lake Formation, Amazon OpenSearch Service, Amazon Quick, Amazon Redshift |
| Cloud Financial Management (2) | AWS Budgets, AWS Cost Explorer |
| Compute (2) | Amazon EC2, AWS Lambda |
| Containers (2) | Amazon ECS, Amazon EKS |
| Database (6) | Amazon Aurora, Amazon DocumentDB, Amazon DynamoDB, Amazon ElastiCache, Amazon Neptune, Amazon RDS |
| Developer Tools (2) | Kiro, Strands Agents |
| Machine Learning (14) | Amazon Bedrock, Amazon Bedrock AgentCore, Amazon Comprehend, Amazon Lex, Amazon Nova, Amazon Personalize, Amazon Polly, Amazon Rekognition, Amazon SageMaker AI, Amazon SageMaker JumpStart, Amazon Textract, Amazon Transcribe, Amazon Translate, AWS Transform |
| Management and Governance (5) | AWS CloudTrail, Amazon CloudWatch, AWS Config, AWS Trusted Advisor, AWS Well-Architected Tool |
| Networking and Content Delivery (2) | Amazon CloudFront, Amazon VPC |
| Security, Identity, and Compliance (6) | AWS Artifact, AWS IAM, Amazon Inspector, AWS KMS, Amazon Macie, AWS Secrets Manager |
| Storage (2) | Amazon S3, Amazon S3 Glacier |

## 2. Features named in the task statements (8, `scope: 'guide-feature'`)

| Feature | Where the guide names it |
| --- | --- |
| Amazon Bedrock Knowledge Bases | Task 3.1 (RAG) |
| Amazon Bedrock Guardrails | Tasks 4.1 and 5.1 |
| Amazon Bedrock Model Evaluation | Tasks 3.4 and 4.2 |
| Amazon Bedrock Prompt Management | Task 3.2 |
| Amazon SageMaker Model Cards | Tasks 4.2 and 5.1 |
| Amazon Bedrock AgentCore Identity | Task 5.1 |
| Policy in Amazon Bedrock AgentCore | Task 5.1 |
| AWS PrivateLink | Task 5.1 |

Task 3.1 also names Amazon RDS for PostgreSQL as a vector store. That is covered in the RDS entry (pgvector)
instead of a separate card.

## 3. Related features common in practice exams (10, `scope: 'related'`)

The guide does not name these, but they are part of in-scope services (SageMaker AI, Bedrock) and show up
in practice question banks. Each card is badged "เจอในข้อสอบฝึก" so learners know the source.

SageMaker Canvas, SageMaker Ground Truth, SageMaker Data Wrangler, SageMaker Feature Store,
SageMaker Clarify, SageMaker Model Monitor, SageMaker Pipelines (with Model Registry),
Amazon Augmented AI (A2I), Amazon Bedrock Agents, Amazon Q Developer.

## Deliberately left out

- **Amazon Kendra, Amazon Forecast, Amazon Fraud Detector, Amazon MemoryDB**: not on the current in-scope
  list. Forecast and Fraud Detector are closed to new customers.
- **AWS Trainium / AWS Inferentia**: not listed separately. They are covered in the EC2 entry.
- Everything on the out-of-scope list (for example Amazon Cognito, Amazon GuardDuty, AWS Shield, AWS WAF,
  Amazon Route 53 and AWS Support).
