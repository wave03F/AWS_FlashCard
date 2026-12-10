/** English text for a quiz question. `choices` keeps the same order as the Thai original, so `correctIndex` still applies. */
export interface QuizEn {
  scenario: string
  question: string
  choices: string[]
  explanation: string
}

/** Cloud Concepts, Security & Compliance, and the first Technology questions. */
export const QUIZ_EN_1: Record<string, QuizEn> = {
  'cc-capex-opex': {
    scenario:
      'A startup used to have to buy servers up front as a big lump sum before launching anything. After moving to AWS, the team pays only for the resources it actually uses each month.',
    question: 'Which advantage of the cloud does this change match most closely?',
    choices: [
      'Trading upfront capital expense (CapEx) for variable operating expense (OpEx) based on usage',
      'Benefiting from economies of scale',
      'Going global in minutes',
      'Stopping guessing the capacity you need',
    ],
    explanation:
      'The key point is "no big upfront payment, pay for what you use", which is exactly trading CapEx for OpEx. The other options are real cloud advantages but are not what the scenario describes: economies of scale means lower unit prices because AWS buys in huge volume, going global is about where you can serve users, and stop guessing capacity is about scaling to the load.',
  },
  'cc-elasticity': {
    scenario:
      'A shopping site gets a huge traffic spike only during a 2-hour flash sale, and very little traffic otherwise. The team wants the number of servers to rise by itself when many people visit and fall by itself when few do, so they do not pay more than necessary.',
    question: 'Which cloud characteristic is this describing?',
    choices: ['Elasticity', 'High availability', 'Fault tolerance', 'Agility'],
    explanation:
      'Elasticity is the ability to add and remove resources automatically with the real load, which matches a scenario that stresses both "grow by itself when busy" and "shrink by itself when quiet to save money". High availability means the system keeps serving when part of it fails, fault tolerance means tolerating failure without affecting users, and agility means how quickly you can experiment and release new features.',
  },
  'cc-multi-az': {
    scenario:
      'An application runs on a single EC2 instance in one Availability Zone. The team wants the system to keep serving if that data center has a problem, while staying in the same Region and keeping cost under control.',
    question: 'How should it be designed?',
    choices: [
      'Spread instances across several Availability Zones and put a load balancer in front',
      'Move to a larger instance type so it can handle more load',
      'Replicate the whole system to 3 Regions around the world',
      'Enable CloudFront edge locations across every continent',
    ],
    explanation:
      'Each AZ is a group of physically separate data centers inside one Region. Spreading across AZs with a load balancer answers "survive an AZ failure" while staying in the same Region. A bigger machine does not help at all if the whole AZ goes down. Multi-Region would work but is beyond the need and much more expensive, and CloudFront is a CDN that reduces latency, not a high-availability mechanism for compute.',
  },
  'cc-well-architected-reliability': {
    scenario:
      'An architecture team is reviewing a system against the AWS Well-Architected Framework. The point under review is that the system must recover from failure automatically, and the recovery procedure must be tested regularly.',
    question: 'Which pillar does this belong to?',
    choices: ['Reliability', 'Operational Excellence', 'Performance Efficiency', 'Cost Optimization'],
    explanation:
      'The Reliability pillar is about a system performing as expected and recovering from failure, including testing recovery. Operational Excellence is about running and improving operating procedures, Performance Efficiency is about using resources efficiently for the load, and Cost Optimization is about avoiding unnecessary spending.',
  },
  'cc-hybrid': {
    scenario:
      'A bank must keep its core banking system in its own data center because of regulatory requirements, but wants to move analytics and its customer website to AWS, with the two sides connected.',
    question: 'What is this cloud usage model called?',
    choices: ['Hybrid cloud', 'Cloud-native', 'Multi-cloud', 'Private cloud'],
    explanation:
      'Hybrid cloud means using on-premises resources together with the cloud and connecting them, which matches the scenario. Cloud-native means building everything in the cloud from the start, multi-cloud means using several cloud providers at once, and private cloud means a cloud used by a single organisation with no public part.',
  },
  'cc-serverless': {
    scenario:
      'A development team wants to write a function that processes images whenever a file is uploaded. They do not want to patch an operating system, set up Auto Scaling, or pay anything when nobody uploads.',
    question: 'Which service should be chosen?',
    choices: [
      'AWS Lambda',
      'Amazon EC2 with an Auto Scaling group',
      'AWS Elastic Beanstalk',
      'Amazon Lightsail',
    ],
    explanation:
      'Lambda is serverless compute that runs on events, scales by itself and costs nothing when not invoked, so it meets every condition. EC2 and Beanstalk still have servers to look after and cost money for the time the machines are on, even with no traffic. Lightsail is a fixed monthly-price VPS, so it also costs money all the time.',
  },
  'cc-agility': {
    scenario:
      'The team used to wait about 3 months for procurement and server installation before trying a new idea. After moving to AWS, it can create a test environment in a few minutes, and delete it immediately if the idea does not work.',
    question: 'Which advantage describes this situation most accurately?',
    choices: [
      'The agility to experiment and fail at low cost',
      'Tolerance of hardware failure',
      'Economies of scale',
      'Higher security automatically',
    ],
    explanation:
      'The scenario focuses on the time from thinking of an idea to being able to try it, cut from 3 months to a few minutes, and being able to cancel at once. That is agility. The other options are unrelated to experimentation speed.',
  },
  'cc-wa-pillar-count': {
    scenario:
      'A project manager has just heard about the AWS Well-Architected Framework from the architecture team and wants to know which pillars it consists of.',
    question: 'Which option lists the pillars of the AWS Well-Architected Framework?',
    choices: [
      'Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability',
      'Security, Compliance, Reliability, Scalability, Cost Optimization, Automation',
      'People, Process, Platform, Security, Governance, Operations',
      'Availability, Durability, Reliability, Security, Performance, Cost',
    ],
    explanation:
      'The Well-Architected Framework has 6 pillars: Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization and Sustainability. Sustainability was added as the sixth in 2021. The option with People, Process and Platform is a set of perspectives from the AWS Cloud Adoption Framework (CAF), a different framework, and the other options are familiar-sounding words that are not pillar names.',
  },
  'cc-wa-sustainability': {
    scenario:
      'The ESG team asks the technology team to reduce the environmental impact of running systems on AWS. It proposes shutting down idle resources, using more managed services and moving to more energy-efficient hardware generations.',
    question: 'Which pillar do these proposals belong to?',
    choices: ['Sustainability', 'Cost Optimization', 'Operational Excellence', 'Reliability'],
    explanation:
      'All three proposals match the Sustainability principles: Maximize utilization, Use managed services, and Anticipate and adopt new, more efficient hardware and software offerings. The deciding point is that the scenario measures success by environmental impact, not by money saved. If it measured success by money, the answer would be Cost Optimization.',
  },
  'cc-wa-operational-excellence': {
    scenario:
      'A team now defines all its infrastructure as code templates, releases changes in small reversible batches, and reviews its runbooks every quarter after an incident.',
    question: 'Which pillar does this approach reflect most?',
    choices: ['Operational Excellence', 'Reliability', 'Security', 'Performance Efficiency'],
    explanation:
      'Working as code, making small reversible changes and refining operating procedures match the Operational Excellence principles Safely automate where possible, Make frequent small reversible changes and Refine operations procedures frequently. Reliability would stress that the system keeps serving and can recover, which is a different goal.',
  },
  'cc-wa-performance-vs-reliability': {
    scenario:
      'Users in Asia complain that the website loads slowly because the servers are in America. The team plans to use a CDN and expand to several Regions to reduce latency.',
    question: 'Which pillar does this plan belong to?',
    choices: ['Performance Efficiency', 'Reliability', 'Operational Excellence', 'Cost Optimization'],
    explanation:
      'The goal in the scenario is speed and latency, which is Performance Efficiency, matching the principle Go global in minutes. If the scenario said the system must keep working when one Region fails, the answer would change to Reliability even though the multi-Region technique is the same.',
  },
  'cc-wa-tool': {
    scenario:
      'A team wants to assess how well a running workload follows AWS good practice by answering a set of questions per pillar, then getting a risk report with an improvement plan, without paying extra.',
    question: 'Which tool should be used?',
    choices: [
      'AWS Well-Architected Tool',
      'AWS Config',
      'AWS Artifact',
      'AWS Systems Manager',
    ],
    explanation:
      'The AWS Well-Architected Tool is in the Management Console and is free. You answer questions per pillar and get a risk report with an improvement plan, and you can pick specialised lenses. AWS Config tracks configuration changes and checks compliance against rules you set, Artifact is where you download AWS compliance reports, and Systems Manager is for managing and commanding many machines.',
  },
  'cc-wa-mechanical-sympathy': {
    scenario:
      'In an architecture review, the team chooses a database type and a storage type by first looking at the real read and write patterns of the data, so the technology matches the goal of the workload.',
    question: 'Which design principle does this match?',
    choices: [
      'Consider mechanical sympathy in Performance Efficiency',
      'Stop guessing capacity in Reliability',
      'Adopt a consumption model in Cost Optimization',
      'Apply security at all layers in Security',
    ],
    explanation:
      'Consider mechanical sympathy means understanding how cloud services are used and choosing the technology that fits the goal of the workload, for example looking at the data access pattern before choosing a database. It belongs to Performance Efficiency. Stop guessing capacity means stop guessing and adjust to real demand, which is in Reliability, and the other two belong to different pillars with different goals.',
  },

  'sec-shared-guest-os': {
    scenario:
      'A company runs Linux on Amazon EC2. An auditor asks who is responsible for installing security patches on the operating system inside those instances.',
    question: 'Under the Shared Responsibility Model, who is the answer?',
    choices: [
      'The customer, because the guest OS is the customer\'s responsibility',
      'AWS, because AWS manages all the infrastructure',
      'Shared equally, half each',
      'The vendor of the original operating system',
    ],
    explanation:
      'An easy rule: AWS is responsible for "security OF the cloud" (hardware, facilities, virtualisation layer) and the customer is responsible for "security IN the cloud", which includes the guest OS, patches, applications, security group settings and their own data. Note: for managed services such as RDS or Lambda, OS patching is AWS\'s job, but this scenario is EC2.',
  },
  'sec-shared-physical': {
    scenario:
      'The security team asks to visit an AWS data center to verify physical access controls for themselves, but is refused.',
    question: 'Why, and how can the customer verify those controls?',
    choices: [
      'Physical security is AWS\'s job. The customer can check through reports in AWS Artifact',
      'A request through AWS Support Enterprise must be made first before a visit is allowed',
      'Visits are allowed only in Regions where the customer has resources',
      'Physical security is the customer\'s job, so they must hire an outside auditor',
    ],
    explanation:
      'Customers cannot enter AWS data centers because physical security is on the AWS side under the Shared Responsibility Model. The way to verify is to download attestation reports such as SOC, ISO 27001 or PCI DSS from AWS Artifact, which is free. No support plan grants site visit rights.',
  },
  'sec-root-user': {
    scenario:
      'A new AWS account has been created and the team is using the root user for all daily work, including sharing the root password with several members.',
    question: 'Which practice is the best to follow?',
    choices: [
      'Enable MFA on the root user, store its credentials safely, and create IAM users or roles for daily work',
      'Make the root password longer and keep sharing it',
      'Create root access keys and give one to each person',
      'Delete the root user after the account is set up',
    ],
    explanation:
      'The root user can do everything in the account and cannot be limited by IAM policies, so you should enable MFA, store the credentials safely and not use it for daily work. Sharing the password or handing out root access keys adds risk and makes it impossible to audit who did what. The root user also cannot be deleted because it is tied to the account itself.',
  },
  'sec-waf-vs-shield': {
    scenario:
      'A web app behind an Application Load Balancer is attacked with SQL injection and cross-site scripting through HTTP requests. The team wants to filter out these harmful requests.',
    question: 'Which service should be used?',
    choices: ['AWS WAF', 'AWS Shield Standard', 'Amazon GuardDuty', 'AWS Network Firewall'],
    explanation:
      'SQL injection and XSS are application-level (layer 7) attacks, which is exactly what AWS WAF is designed to filter, and it can sit in front of an ALB, CloudFront or API Gateway. Shield focuses on DDoS protection at layers 3/4. GuardDuty detects threats from logs and does not block requests.',
  },
  'sec-cloudtrail-audit': {
    scenario:
      'An important S3 bucket was deleted last week. Management wants to know who called the API that deleted it, from which IP, and at what time.',
    question: 'Which service should be checked?',
    choices: [
      'AWS CloudTrail',
      'Amazon CloudWatch metrics',
      'AWS Config',
      'AWS Trusted Advisor',
    ],
    explanation:
      'CloudTrail records every API call in the account with who called it, from where and when, so it is the tool for investigating after the fact. A short rule: CloudTrail = "who did what", CloudWatch = "how is the system doing". AWS Config shows how the configuration changed but does not focus on who did it, and Trusted Advisor gives account improvement recommendations.',
  },
  'sec-macie-pii': {
    scenario:
      'An organisation keeps a large number of files in Amazon S3 and wants to know which buckets accidentally hold personal data or credit card numbers.',
    question: 'Which service answers this most directly?',
    choices: ['Amazon Macie', 'Amazon Inspector', 'Amazon GuardDuty', 'AWS Security Hub'],
    explanation:
      'Macie uses machine learning to find and classify sensitive data such as PII and credit card data specifically in S3. Inspector scans EC2, container images and Lambda for vulnerabilities, GuardDuty detects suspicious behaviour from logs, and Security Hub gathers results from other services into one place.',
  },
  'sec-secrets-rotation': {
    scenario:
      'An application keeps its database password in a config file inside the code. The team wants to move it somewhere safer and have the password rotated automatically on a schedule.',
    question: 'Which service should be used?',
    choices: [
      'AWS Secrets Manager',
      'AWS Systems Manager Parameter Store as a plain String',
      'AWS Key Management Service',
      'An Amazon S3 bucket with encryption enabled',
    ],
    explanation:
      'The decisive clue is "rotate the password automatically", which is a Secrets Manager feature and it integrates with RDS. Parameter Store can hold configuration and secrets (with SecureString) but has no built-in automatic rotation. KMS manages encryption keys and does not store the secret itself, and keeping a file in S3 does not address rotation.',
  },
  'sec-iam-least-privilege': {
    scenario:
      'A new employee only needs to read report files in a single S3 bucket, but was given a policy granting AdministratorAccess for convenience.',
    question: 'Which principle was violated, and how should it be fixed?',
    choices: [
      'The least privilege principle. Grant only what is needed, which is read access to that bucket',
      'The defense in depth principle. Add another firewall layer',
      'Nothing was violated, because an IAM policy can always be changed later',
      'The separation of duties principle. Move the user to another account',
    ],
    explanation:
      'Least privilege means granting only the permissions needed to do the work. Giving AdministratorAccess to someone who only needs to read files opens unnecessary risk. The fix is to write a policy that allows only the read actions on that resource. Adding a firewall or moving accounts does not fix the root cause, which is the permissions.',
  },

  'tech-static-site': {
    scenario:
      'The marketing team wants to host a static website (HTML, CSS, JS, images) for viewers around the world, at the lowest cost and with no servers to manage.',
    question: 'Which architecture fits best?',
    choices: [
      'Store the files in Amazon S3 and distribute them through Amazon CloudFront',
      'Run two EC2 instances behind an Application Load Balancer',
      'Use AWS Elastic Beanstalk with Auto Scaling',
      'Use Amazon Lightsail instances in every Region',
    ],
    explanation:
      'A static site needs no server-side compute. Keeping it in S3 and caching at the edge with CloudFront is the cheapest, has no servers to manage, and is fast for users worldwide. All the other options pay for machines all the time and need more management with no extra benefit.',
  },
  'tech-sqs-decouple': {
    scenario:
      'An order intake system sends work straight to the inventory system. When many orders arrive at once, the inventory system cannot keep up and some orders are lost. The team wants to separate the two systems and make sure no messages are lost.',
    question: 'Which service should be used?',
    choices: [
      'Amazon SQS',
      'Amazon SNS',
      'AWS Step Functions',
      'Amazon Kinesis Data Streams',
    ],
    explanation:
      'The clues are "decouple" and "messages must not be lost". SQS is a queue that holds messages for the receiver to pull and process at its own pace, so orders wait in the queue instead of being dropped. SNS is push-based pub/sub that delivers to many receivers at once, Step Functions chains steps of work in order, and Kinesis suits continuous data streams for real-time analysis.',
  },
}
