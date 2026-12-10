import type { ServiceEn } from './services-1'

/** English text for CLF-C02 services: the rest of Networking, Security, Serverless and most of Management. */
export const SERVICES_EN_2: Record<string, ServiceEn> = {
  'transit-gateway': {
    description: 'A central hub that connects many VPCs and on-premises networks',
    answer:
      'A hub-and-spoke network transit hub that connects many VPCs, VPNs and Direct Connect, replacing hard-to-manage full-mesh VPC peering.',
    hint: 'With 30 VPCs that all need to talk, peering becomes a spider web. Put a Transit Gateway in the middle.',
    examTips: 'The clue is "simplify network topology" or "connect many VPCs centrally".',
  },
  'nat-gateway': {
    description: 'Lets machines in a private subnet reach the internet, but blocks inbound connections',
    answer:
      'A managed NAT service placed in a public subnet so instances in a private subnet can call out to the internet (for example to download patches), while the internet cannot open connections back in.',
    hint: 'Out is allowed, in is not. That is the heart of a NAT Gateway.',
    examTips:
      'A NAT Gateway charges per hour plus per GB processed, and you should place one per AZ for resilience.',
  },
  'global-accelerator': {
    description: 'Gives global static IPs and sends traffic over the AWS internal backbone',
    answer:
      'A service that provides two anycast static IPs and brings traffic onto the AWS global network at the nearest edge, giving low latency and fast cross-region failover.',
    hint: 'Unlike CloudFront, which caches content, Global Accelerator does not cache. It speeds up the network path.',
    examTips:
      'For non-HTTP workloads (games, VoIP, TCP/UDP) that need a static IP and low latency, answer Global Accelerator.',
  },
  privatelink: {
    description: 'Reach AWS services or another account\'s services privately, without the internet',
    answer:
      'A technology that creates interface VPC endpoints in your subnets to reach AWS services, partner services or services in other accounts over the AWS network, with no Internet Gateway, NAT or VPC peering needed.',
    hint: 'You want EC2 in a private subnet to talk to another service with traffic that never leaves the AWS network.',
    examTips:
      'The clue is "private connectivity" + "do not expose traffic to the public internet". The answer is PrivateLink.',
  },
  'client-vpn': {
    description: 'A VPN that lets each employee connect to AWS or the company network from anywhere',
    answer:
      'A managed client-based VPN (OpenVPN) that lets individual users connect from their own laptops or devices to a VPC and on-premises networks securely, and it scales with the number of users automatically.',
    hint: 'Client VPN = a person connects in, Site-to-Site VPN = a whole office connects to the VPC.',
    examTips:
      'If the question says "employees working from home need to reach VPC resources", answer Client VPN, not Site-to-Site VPN.',
  },

  iam: {
    description: 'Manages users, groups, roles and permissions for AWS resources',
    answer:
      'The identity and permissions service made of users, groups, roles and policies (JSON). It is global, not tied to a Region, and free to use.',
    hint: 'The key principles are least privilege and using roles instead of embedding access keys in code.',
    examTips:
      'Enable MFA on the root user and do not use it for daily work. The exam asks about this often, and IAM policies are deny by default.',
  },
  'iam-identity-center': {
    description: 'Sign in once to reach many AWS accounts and external apps',
    answer:
      'A single sign-on service that centralises access to many AWS accounts in Organizations and SaaS apps. It connects to external identity providers such as Active Directory or Okta.',
    hint: 'Formerly AWS SSO. Questions still use both names.',
    examTips:
      'If the question says "users need to reach several accounts with one set of credentials", answer IAM Identity Center.',
  },
  kms: {
    description: 'Creates and manages the encryption keys used with other AWS services',
    answer:
      'A centralised encryption key management service. It supports AWS managed keys and customer managed keys (CMK), can rotate keys automatically, integrates with S3, EBS and RDS, and logs key usage to CloudTrail.',
    hint: 'KMS uses shared hardware security modules, while CloudHSM is a dedicated HSM of your own.',
    examTips:
      'For ordinary encryption-at-rest questions, answer KMS. Choose CloudHSM only when the question specifies FIPS 140-2 Level 3 or says you must control the keys entirely.',
  },
  cloudhsm: {
    description: 'Our own dedicated HSM device that AWS cannot access the keys of',
    answer:
      'A single-tenant hardware security module certified to FIPS 140-2 Level 3. The customer holds and fully controls the keys, and AWS has no access to them.',
    hint: 'The clue is "must control the keys entirely" or very strict compliance requirements.',
    examTips: 'Unlike KMS, which is multi-tenant and co-managed by AWS, CloudHSM is dedicated hardware.',
  },
  shield: {
    description: 'Protects internet-facing services against DDoS attacks',
    answer:
      'A two-tier DDoS protection service: Shield Standard is on automatically and free for every account, and Shield Advanced adds the DDoS Response Team, deep reporting and cost protection.',
    hint: 'DDoS = Shield, application-level attacks such as SQL injection = WAF.',
    examTips:
      'Shield Standard is free and already on. Shield Advanced has a monthly fee and is worth it if you are attacked often.',
  },
  waf: {
    description: 'Filters web traffic at layer 7 according to rules you define',
    answer:
      'A web application firewall placed in front of CloudFront, ALB, API Gateway or AppSync to block SQL injection, cross-site scripting and bots, and to rate-limit by IP.',
    hint: 'The clue in the question is the name of an application-level vulnerability such as SQL injection or XSS.',
    examTips: 'WAF = layer 7 (HTTP), Shield = layer 3/4 (network/transport). The exam likes to make you tell them apart.',
  },
  guardduty: {
    description: 'Continuously detects abnormal behaviour and threats from logs',
    answer:
      'A threat detection service that uses machine learning on CloudTrail, VPC Flow Logs and DNS logs to find suspicious behaviour such as crypto mining or stolen credentials.',
    hint: 'The clue is "intelligent threat detection". It can be turned on in one click with no agent to install.',
    examTips: 'GuardDuty = detects threats, Inspector = scans for vulnerabilities, Macie = finds sensitive data.',
  },
  inspector: {
    description: 'Automatically scans EC2, container images and Lambda for vulnerabilities',
    answer:
      'Automated vulnerability management that scans EC2 instances, container images in ECR and Lambda functions against the CVE database and scores the risk.',
    hint: 'Think of Inspector as a "health check for workloads" that finds software vulnerabilities and network misconfigurations.',
    examTips: 'If the question mentions "vulnerability" or "CVE", answer Inspector.',
  },
  macie: {
    description: 'Finds sensitive data such as card numbers and PII stored in S3',
    answer:
      'A service that uses machine learning to find and classify sensitive data (PII, credit card data, credentials) in S3 buckets and alerts you to privacy risks.',
    hint: 'Remember the word set: Macie + S3 + PII.',
    examTips: 'If the question says you must find personal data in S3, the answer is Macie.',
  },
  'security-hub': {
    description: 'One dashboard that gathers security check results from many services',
    answer:
      'A hub for security findings from GuardDuty, Inspector, Macie and partner tools, with compliance checks against standards such as CIS AWS Foundations and PCI DSS.',
    hint: 'The clue is "single pane of glass" or "a combined security view across all accounts".',
    examTips:
      'Security Hub does not detect anything itself. It collects results from other services, shows them and scores compliance.',
  },
  cloudtrail: {
    description: 'Records who called which API, when, and from where, for auditing',
    answer:
      'An audit log service that records every API call and action in the account, from the Console, CLI and SDKs. It keeps 90 days of event history by default and can deliver to S3 or CloudWatch Logs.',
    hint: 'Remember this: CloudTrail = "who did what", CloudWatch = "how is the system doing".',
    examTips:
      'Questions about governance, auditing, or investigating who deleted a resource should answer CloudTrail.',
  },
  config: {
    description: 'Tracks resource configuration and checks it against the rules you set',
    answer:
      'A service that records the configuration history of resources so you can see how settings changed over time, and lets you set Config Rules to check compliance with automatic remediation.',
    hint: 'The clue is "configuration change" or "does the resource currently match our policy?".',
    examTips: 'CloudTrail = actions, Config = configuration state. Do not mix them up.',
  },
  artifact: {
    description: 'Where you download AWS compliance reports and agreements such as SOC and ISO',
    answer:
      'A portal to AWS compliance documents such as SOC 1/2/3, ISO 27001 and PCI DSS, and to manage agreements such as the Business Associate Addendum (BAA). It is free.',
    hint: 'An auditor asks for proof of which standards AWS is certified to. Download it from Artifact.',
    examTips: 'If the question says "the auditor asks for a compliance report", the answer is AWS Artifact.',
  },
  acm: {
    description: 'Issues and renews SSL/TLS certificates for free and automatically',
    answer:
      'A service for managing SSL/TLS certificates. It issues public certificates for free, renews them automatically and installs them directly on CloudFront, ALB and API Gateway.',
    hint: 'The clue is "HTTPS" + "do not want to renew certificates by hand every year".',
    examTips:
      'Public certificates from ACM are free but can only be used with integrated services (they cannot be exported to your own EC2).',
  },
  'secrets-manager': {
    description: 'Stores passwords and API keys safely with automatic rotation',
    answer:
      'A service for storing secrets such as database credentials and API keys. They are encrypted with KMS, rotated automatically, and access is controlled through IAM.',
    hint: 'Unlike Systems Manager Parameter Store, which is free but has no automatic rotation.',
    examTips: 'The decisive clue is "automatic credential rotation". The answer is Secrets Manager.',
  },
  cognito: {
    description: 'Sign-up and sign-in for the users of a web or mobile app',
    answer:
      'An identity service for an app\'s customers. User Pools handle sign-up/sign-in, MFA and login with Google, Facebook or SAML, and Identity Pools exchange tokens for temporary AWS permissions.',
    hint: 'IAM = the staff who manage the AWS account, Cognito = the millions of end users of our app.',
    examTips: 'The clue is "add sign-up and sign-in to a web/mobile app" or "social login". The answer is Cognito.',
  },
  detective: {
    description: 'Investigates the root cause of security events using relationship graphs',
    answer:
      'A service that collects logs from CloudTrail, VPC Flow Logs and GuardDuty findings and builds a behaviour graph to help analyse the root cause and scope of a security event.',
    hint: 'GuardDuty "blows the whistle" that something is wrong, then Detective "investigates" what caused it.',
    examTips:
      'The clue is "investigate" or "root cause" of a security finding. The answer is Detective, not GuardDuty.',
  },
  'directory-service': {
    description: 'Managed Microsoft Active Directory on AWS',
    answer:
      'A directory service that lets you run Microsoft Active Directory on AWS as AWS Managed Microsoft AD, AD Connector (forwards to your on-premises AD) or Simple AD. Used to join EC2 Windows, WorkSpaces and RDS for SQL Server to a domain.',
    hint: 'The organisation already uses Active Directory and wants AWS resources to use the same users.',
    examTips: 'The clue is "Active Directory" or "Microsoft AD". The answer is Directory Service.',
  },
  'firewall-manager': {
    description: 'Set firewall rules once for every account in Organizations',
    answer:
      'A centralised security rule service used to define WAF rules, Shield Advanced, Security Groups, Network Firewall and Route 53 Resolver DNS Firewall across every account and new resource in AWS Organizations automatically.',
    hint: 'With 50 accounts, you do not want to set up WAF account by account. Use Firewall Manager.',
    examTips: 'The clue is "centrally configure firewall rules across accounts". AWS Organizations must be enabled first.',
  },
  ram: {
    description: 'Safely share AWS resources with other accounts',
    answer:
      'A resource sharing service for items such as subnets, Transit Gateway, License Manager configurations and Route 53 Resolver rules. You share with other accounts or a whole OU in Organizations without duplicating resources.',
    hint: 'Create a Transit Gateway in one account, then share it with every account using RAM.',
    examTips: 'The clue is "share resources across AWS accounts". The answer is RAM, not IAM.',
  },

  'step-functions': {
    description: 'Chains several steps of work into a state machine workflow',
    answer:
      'Serverless orchestration that defines a workflow as a state machine. You can see each step, and it handles retries, error handling and parallel branches automatically.',
    hint: 'Several Lambda functions must run in sequence with conditions? Let Step Functions control them instead of writing code that calls each other.',
    examTips: 'The clue is "coordinate multiple services" or "visual workflow".',
  },
  sqs: {
    description: 'A message queue where sender and receiver work independently (decoupling)',
    answer:
      'A pull-based message queue where the consumer fetches messages to process. It has Standard queues (high throughput, ordering not guaranteed) and FIFO queues (ordering guaranteed, delivered once).',
    hint: 'The clearest clue is "decouple": split parts of the system so they can fail independently.',
    examTips: 'SQS = one message, one consumer (pull). SNS = one message sent to many receivers (push).',
  },
  sns: {
    description: 'Sends pub/sub notifications to many receivers at once',
    answer:
      'A pub/sub service where a publisher sends a message to a topic and every subscriber receives it at the same time. It supports many endpoints such as Lambda, SQS, HTTP, email and SMS.',
    hint: 'A popular fan-out pattern is SNS sending into several SQS queues so each system processes its own copy.',
    examTips: 'Remember SNS is push and one-to-many, while SQS is pull and one-to-one.',
  },
  eventbridge: {
    description: 'A central event bus with filtering rules and schedules',
    answer:
      'A serverless event bus that receives events from AWS services, your own apps and external SaaS, then routes them to targets by rule. It supports cron-style scheduled events.',
    hint: 'Formerly CloudWatch Events. EventBridge now does more because it can receive events from SaaS.',
    examTips: 'Questions that need "run a job on a schedule" or "event-driven architecture" usually answer EventBridge.',
  },
  kinesis: {
    description: 'Ingests and analyses huge volumes of real-time streaming data',
    answer:
      'A family of streaming data services: Data Streams (real-time streams), Data Firehose (delivers to S3/Redshift with no code) and Managed Service for Apache Flink (analyses streams).',
    hint: 'The clue is "real-time", "streaming", "clickstream" or "IoT data flowing in continuously".',
    examTips: 'Kinesis = continuous real-time data flow, SQS = a work queue processed one item at a time.',
  },

  cloudwatch: {
    description: 'Collects metrics and logs, and sets alarms on system health',
    answer:
      'A monitoring and observability service that collects metrics, CloudWatch Logs and dashboards, plus CloudWatch Alarms that trigger Auto Scaling or send SNS when values go wrong.',
    hint: 'Remember: CloudWatch shows "how is the system doing", CloudTrail shows "who did what".',
    examTips:
      'Basic metrics are collected every 5 minutes, while detailed monitoring is every 1 minute and costs extra.',
  },
  cloudformation: {
    description: 'Builds infrastructure from template files as Infrastructure as Code',
    answer:
      'An Infrastructure as Code service where you declare resources in a JSON or YAML file and it creates them as a stack. It is repeatable in every environment and rolls back automatically if creation fails.',
    hint: 'The clue is "repeatable", "template" or "recreate the same environment in another region".',
    examTips: 'The service itself is free and you only pay for the resources created. It supports drift detection.',
  },
  cdk: {
    description: 'Write infrastructure in a real programming language and convert it to CloudFormation',
    answer:
      'A framework for defining infrastructure in TypeScript, Python, Java, C# or Go and synthesising it into a CloudFormation template. You can use loops, variables and unit tests.',
    hint: 'A developer team wants to use a language they know instead of writing long YAML.',
    examTips: 'CDK does not replace CloudFormation. It generates the template that CloudFormation deploys.',
  },
  'systems-manager': {
    description: 'A toolset for managing many machines: patching, commands and parameters',
    answer:
      'An operations toolset that includes Patch Manager, Run Command, Session Manager (shell into a machine without opening port 22) and Parameter Store for configuration values.',
    hint: 'Want to get into an EC2 instance without opening an inbound port or using a bastion host? Use Session Manager.',
    examTips:
      'Parameter Store can hold basic configuration and secrets for free, unlike Secrets Manager, which costs money but rotates passwords automatically.',
  },
  'trusted-advisor': {
    description: 'Checks the account and recommends improvements in 5 areas, including lowering cost',
    answer:
      'An automated recommendation tool in 5 categories: cost optimization, performance, security, fault tolerance and service limits, pointing out what to fix right away.',
    hint: 'Remember the 5 pillars. Questions often ask what Trusted Advisor checks.',
    examTips:
      'Basic and Developer plans only see some security and service limit checks. You need Business or above to see them all.',
  },
  organizations: {
    description: 'Groups many AWS accounts under one umbrella with consolidated billing and policies',
    answer:
      'A central multi-account management service. Accounts are grouped into Organizational Units, Service Control Policies (SCPs) set the maximum permissions, and costs are combined with consolidated billing.',
    hint: 'An SCP does not grant permissions. It sets a "ceiling" on the most an account can do.',
    examTips:
      'The benefits the exam stresses are volume discounts from combined usage, and separating environments into different accounts.',
  },
  'control-tower': {
    description: 'Sets up a best-practice multi-account landing zone automatically',
    answer:
      'A service that builds a multi-account landing zone automatically, with preventive and detective guardrails, an account factory for creating new accounts, and a compliance dashboard.',
    hint: 'Control Tower runs on Organizations and adds best-practice setup in one click.',
    examTips:
      'The clue is "landing zone" or "set up a secure multi-account environment from day one".',
  },
  'health-dashboard': {
    description: 'Shows AWS service status and events that directly affect our resources',
    answer:
      'A dashboard showing overall Service health and events specific to your own account (Your account health), such as maintenance that affects your instances.',
    hint: 'Unlike a general status page, it tells you which of your resources the event affects.',
    examTips:
      'If the question asks "how do you know in advance that AWS will do maintenance on our machines?", answer Health Dashboard.',
  },
  'auto-scaling': {
    description: 'Adds or removes resources automatically according to the real load',
    answer:
      'A service that scales resources automatically, such as EC2 Auto Scaling groups, ECS tasks, DynamoDB capacity and Aurora replicas, using scaling policies (target tracking, step, scheduled) to keep performance at the lowest cost.',
    hint: 'During a sale, web traffic spikes and the system adds machines by itself. When traffic drops, it removes them.',
    examTips:
      'Auto Scaling answers both elasticity and high availability (it replaces machines that fail health checks). It is often paired with ELB.',
  },
  'compute-optimizer': {
    description: 'Uses ML to analyse usage and recommend the right resource size (right-sizing)',
    answer:
      'A service that analyses past usage metrics of EC2, Auto Scaling groups, EBS, Lambda and ECS on Fargate, then recommends a suitable instance type or size to cut cost or improve performance.',
    hint: 'A machine that is too big wastes money and one that is too small is slow. Compute Optimizer tells you what size is just right.',
    examTips:
      'The clue is "right-size" or "over-provisioned / under-provisioned". The answer is Compute Optimizer.',
  },
  'license-manager': {
    description: 'Tracks and controls software licence counts, such as Microsoft and Oracle',
    answer:
      'A service for managing software licences from vendors such as Microsoft, Oracle, SAP and IBM, on AWS and on-premises. You set usage limit rules so you do not exceed entitlement, reducing audit risk.',
    hint: 'You bring existing licences to the cloud (BYOL) and must make sure you do not use more than you bought.',
    examTips: 'The clue is "track license usage" or "BYOL compliance". The answer is License Manager.',
  },
  'management-console': {
    description: 'The web interface for using and managing AWS services in a browser',
    answer:
      'A web-based user interface for creating and managing AWS resources by clicking, viewing bills and opening support cases. There is also the AWS Console Mobile Application for checking resource status.',
    hint: 'Three ways to reach AWS: Console (click), CLI (type commands), SDK (write code).',
    examTips: 'The exam often asks what ways there are to access AWS: Console, CLI, SDKs and Infrastructure as Code.',
  },
  'service-catalog': {
    description: 'A catalogue of approved resources that staff can launch themselves',
    answer:
      'A service that lets the IT team create and manage a catalogue of approved products (CloudFormation templates). End users launch them on their own within the organisation\'s governance and compliance rules.',
    hint: 'Like a restaurant menu: staff can only order what is on the menu IT has approved.',
    examTips:
      'The clue is "approved IT services" or "self-service provisioning with controlled standards". The answer is Service Catalog.',
  },
}
