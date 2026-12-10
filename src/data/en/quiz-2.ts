import type { QuizEn } from './quiz-1'
import { QUIZ_EN_1 } from './quiz-1'

/** The remaining Technology questions and all Billing & Support questions. */
const QUIZ_EN_2: Record<string, QuizEn> = {
  'tech-nat-gateway': {
    scenario:
      'An EC2 instance in a private subnet needs to download patches from the internet, but nobody on the internet must be able to open a connection into those instances.',
    question: 'What should be used?',
    choices: [
      'A NAT Gateway in a public subnet',
      'An Internet Gateway attached directly to the private subnet',
      'AWS Direct Connect',
      'An interface VPC endpoint for every service',
    ],
    explanation:
      'A NAT Gateway makes traffic "out but not in", which matches the scenario exactly, and it must be placed in a public subnet. Attaching an Internet Gateway to the subnet would make it public and accept inbound connections. Direct Connect is a line to on-premises, not a way out to the internet. VPC endpoints reach AWS services without leaving the AWS network, but do not cover downloading patches from arbitrary outside sources.',
  },
  'tech-snow-family': {
    scenario:
      'A company must move 500 TB of old data from a data center to Amazon S3. The internet at the site is slow, and sending it over the wire would take many months.',
    question: 'Which approach should be used?',
    choices: [
      'Use AWS Snow Family devices to move the data offline',
      'Set up AWS Direct Connect and upload over the leased line',
      'Use AWS DataSync over the existing internet',
      'Use AWS Database Migration Service',
    ],
    explanation:
      'When bandwidth is the bottleneck and the data is hundreds of TB, shipping a physical device such as Snowball Edge is faster and more economical. Direct Connect helps with long-term bandwidth but takes weeks to months to set up and is not designed for a one-time bulk move. DataSync would still depend on the slow existing internet. DMS moves databases, not huge numbers of files.',
  },
  'tech-rds-multi-az': {
    scenario:
      'A MySQL database on Amazon RDS is the company\'s main system. The team wants it to switch automatically to a standby machine if the primary instance, or the AZ it is in, fails. The goal is availability, not faster reads.',
    question: 'What should be configured?',
    choices: [
      'Enable a Multi-AZ deployment',
      'Add a Read Replica in another AZ',
      'Switch to a DynamoDB global table',
      'Run automated backups more often',
    ],
    explanation:
      'Multi-AZ creates a synchronous standby in another AZ with automatic failover for availability, which matches the scenario. A Read Replica is asynchronous and exists to spread read load, not as the main HA mechanism. Moving to DynamoDB changes the whole database type, which goes beyond the scenario. Backups help restore data but do not make the system switch machines automatically.',
  },
  'tech-dynamodb': {
    scenario:
      'A mobile game must store tens of millions of player profiles, read and written mostly by player key. It needs single-digit-millisecond latency, must handle huge traffic spikes, and the team does not want to manage database servers.',
    question: 'Which database should be chosen?',
    choices: [
      'Amazon DynamoDB',
      'Amazon RDS for PostgreSQL',
      'Amazon Redshift',
      'Amazon Neptune',
    ],
    explanation:
      'The clues are key-value, massive scale, single-digit-millisecond latency and serverless, which are DynamoDB properties. RDS is a relational database where you pick machine sizes and scaling is more limited. Redshift is a data warehouse for analytics, and Neptune is a graph database for relationship data.',
  },
  'tech-redshift-olap': {
    scenario:
      'A BI team must run SQL queries that summarise 5 years of sales from tens of terabytes of data to build executive reports. It is not used for the stores\' daily transactions.',
    question: 'Which service should be used?',
    choices: [
      'Amazon Redshift',
      'Amazon Aurora',
      'Amazon ElastiCache',
      'Amazon DocumentDB',
    ],
    explanation:
      'This is OLAP, analysing large volumes of data, which Redshift is built for with columnar storage and parallel processing. Aurora suits OLTP, the daily transactions. ElastiCache is an in-memory cache, and DocumentDB is a document database compatible with MongoDB.',
  },
  'tech-efs-shared': {
    scenario:
      '12 Linux EC2 instances are spread across several Availability Zones, and every one needs to read and write the same set of files at the same time.',
    question: 'What kind of storage should be used?',
    choices: [
      'Amazon EFS',
      'A single Amazon EBS volume attached to every machine',
      'Amazon S3 Glacier',
      'The instance store of each machine',
    ],
    explanation:
      'EFS is a managed NFS file system that many instances can mount at once across AZs, so it fits. A regular EBS volume is tied to one AZ and designed mainly to attach to one instance. S3 Glacier is an archive with slow retrieval, not a file system. Instance store is temporary disk attached to the host and is lost when the machine stops.',
  },
  'tech-cloudformation-iac': {
    scenario:
      'A team must create dev, staging and production environments that are identical every time, and be able to recreate them in another Region, without clicking to create each resource in the Console.',
    question: 'Which service should be used?',
    choices: [
      'AWS CloudFormation',
      'AWS Systems Manager Run Command',
      'AWS Config',
      'AWS Trusted Advisor',
    ],
    explanation:
      'The clues are repeatable and template, which is CloudFormation\'s job: declare resources in JSON or YAML and create them as a repeatable stack. The service itself is free and you pay only for the resources created. Run Command runs commands on existing machines, AWS Config tracks configuration, and Trusted Advisor gives recommendations.',
  },

  'bill-savings-plans': {
    scenario:
      'A company has a workload that runs 24 hours a day and is expected to run for at least 3 years. Usage is fairly steady, but the team might change instance families and move some parts to Fargate or Lambda in the future. It wants the biggest discount with flexibility.',
    question: 'Which pricing model should be chosen?',
    choices: [
      'A 3-year Compute Savings Plan',
      'A 3-year Standard Reserved Instance tied to an instance type',
      'Spot Instances',
      'On-Demand Instances',
    ],
    explanation:
      'Compute Savings Plans commit to an hourly spend, save about 66-72%, and cover EC2 across instance families and Regions, plus Fargate and Lambda, so they fit the flexibility requirement. Standard RIs give a high discount but are tied to the reserved spec. Spot is cheapest but can be reclaimed, so it is not suitable for work that must run continuously. On-Demand has no discount.',
  },
  'bill-spot': {
    scenario:
      'A batch image processing job runs overnight. If the job is interrupted midway, that piece can simply restart without affecting anyone. The team wants the lowest cost possible.',
    question: 'Which purchasing option should be used?',
    choices: [
      'Spot Instances',
      'On-Demand Instances',
      'All Upfront Reserved Instances',
      'Dedicated Hosts',
    ],
    explanation:
      'Spot gives up to about 90% off, in exchange for AWS being able to reclaim the machine with 2 minutes of notice. That is acceptable because the scenario says interrupted work can restart. On-Demand has no discount, RIs suit steady long-running work, not occasional overnight jobs, and Dedicated Hosts are for licence or hardware isolation requirements and cost more.',
  },
  'bill-budgets-alert': {
    scenario:
      'Finance once had a monthly bill shoot past budget without anyone noticing until month end. The team wants an email alert immediately when actual or forecast cost passes the ceiling that was set.',
    question: 'Which service should be used?',
    choices: [
      'AWS Budgets',
      'AWS Cost Explorer',
      'AWS Pricing Calculator',
      'AWS Cost and Usage Report',
    ],
    explanation:
      'The clearest clue is "alert when over the ceiling", which is the job of AWS Budgets: set a budget and send alerts by email or SNS. Cost Explorer views and analyses past cost, Pricing Calculator estimates cost before creating resources, and the Cost and Usage Report is a detailed usage file for deep analysis.',
  },
  'bill-cost-explorer': {
    scenario:
      'An executive asks which service the company has paid the most for over the last 6 months, and what next month\'s cost trend is likely to be.',
    question: 'Which tool should be used?',
    choices: [
      'AWS Cost Explorer',
      'AWS Budgets',
      'AWS Pricing Calculator',
      'AWS Artifact',
    ],
    explanation:
      'Cost Explorer charts cost for up to the last 12 months by service, tag, account and region, with a forecast of future cost, so it answers both questions. Budgets focuses on alerts when over budget, Pricing Calculator estimates before real usage, and Artifact is where compliance reports are downloaded.',
  },
  'bill-support-enterprise': {
    scenario:
      'An organisation runs systems on AWS that the business cannot afford to have down. It wants a designated technical advisor who knows its environment, and a response time of 15 minutes for business-critical cases.',
    question: 'Which AWS Support plan should be used?',
    choices: ['Enterprise', 'Business', 'Developer', 'Basic'],
    explanation:
      'The Enterprise plan provides a Technical Account Manager (TAM) as a designated advisor and a 15-minute response for business-critical cases. Business answers a production-down case within 1 hour and has no TAM, Developer answers by email during business hours, and Basic is free with no case-based technical support.',
  },
  'bill-organizations': {
    scenario:
      'A company has 12 separate AWS accounts by team. Finance is tired of paying 12 bills, and management wants volume discounts based on the combined usage of the whole organisation.',
    question: 'What should be done?',
    choices: [
      'Join the accounts into AWS Organizations to use consolidated billing',
      'Merge every team into one AWS account',
      'Ask AWS Support for a combined invoice every month',
      'Buy Reserved Instances separately in each account',
    ],
    explanation:
      'AWS Organizations with consolidated billing combines the cost of all accounts into one payment at the management account, pools usage for volume discounts, and shares Reserved Instance and Savings Plans benefits across accounts. Merging into one account loses the security boundaries between teams. Buying RIs per account does not help with a combined bill or pooled-volume discounts.',
  },
  'bill-support-business-24x7': {
    scenario:
      'A startup has just moved its system to production on AWS. The team wants to be able to call AWS 24 hours a day if production goes down, and wants full Trusted Advisor checks to tune cost and security. The budget is limited, so it does not want a designated advisor.',
    question: 'Which AWS Support plan should be chosen?',
    choices: ['Business', 'Developer', 'Basic', 'Enterprise'],
    explanation:
      'Business is the lowest plan with 24/7 phone, chat and email contact, a 1-hour response when production is down, and the first plan to unlock the full set of Trusted Advisor checks. Developer is email during business hours only and gets just the core checks. Basic cannot open technical cases at all. Enterprise would work but is more than needed and much more expensive, since the scenario says it does not want a designated advisor.',
  },
  'bill-support-onramp': {
    scenario:
      'A mid-sized company is starting to put important workloads on AWS. It wants a 30-minute response for business-critical cases and access to a Technical Account Manager for consultative reviews, but cannot yet afford the top plan.',
    question: 'Which AWS Support plan fits best?',
    choices: ['Enterprise On-Ramp', 'Business', 'Enterprise', 'Developer'],
    explanation:
      'Enterprise On-Ramp gives a 30-minute response for business-critical cases and access to a pool of TAMs with consultative reviews, at a lower price than Enterprise. Business has no TAM and does not cover the business-critical severity. Enterprise responds in 15 minutes and gives a designated TAM but costs more than the scenario can accept. Developer only answers during business hours.',
  },
  'bill-support-basic-limit': {
    scenario:
      'A developer opens a new AWS account on the Basic Support plan, hits a Lambda configuration problem, and wants to open a case with an AWS engineer without paying extra.',
    question: 'Which statement correctly explains what happens?',
    choices: [
      'Basic can only open cases about the account, billing and service quota increases. You must upgrade for technical support',
      'Basic can open unlimited technical cases but answers more slowly than other plans',
      'Basic can open 3 technical cases a month',
      'Basic can open technical cases only by phone',
    ],
    explanation:
      'Basic is free for every account but does not give case-based technical support. What you can open cases for is account matters, billing and service quota increases. Technical questions must rely on documentation, whitepapers and AWS re:Post, and to talk to an engineer you need at least Developer. There is no limited quota of technical cases in the Basic plan.',
  },
  'bill-support-trusted-advisor-gate': {
    scenario:
      'The security team wants all Trusted Advisor checks across cost optimization, performance, security, fault tolerance and service limits. The account is on Developer Support and sees only some checks.',
    question: 'What must be done to see all checks?',
    choices: [
      'Upgrade to Business, Enterprise On-Ramp or Enterprise',
      'Enable AWS Config in every Region',
      'Grant extra access through an IAM policy for users in the account',
      'Move the account into AWS Organizations',
    ],
    explanation:
      'The full set of Trusted Advisor checks is an entitlement tied to the support plan, from Business upwards. Basic and Developer see only the core checks, so the plan must be upgraded. It is not an IAM permission matter, which only decides who may view it. AWS Config tracks configuration changes and is a separate service, and joining AWS Organizations helps with combined billing and policies but does not unlock checks.',
  },
  'bill-support-tam-iem': {
    scenario:
      'An online store is preparing a big sale expected to multiply traffic. It wants AWS to help plan for the load and watch the system together during that time, and also have a designated technical advisor who knows the store\'s architecture.',
    question: 'What provides what the scenario needs?',
    choices: [
      'Infrastructure Event Management and a designated Technical Account Manager, both included in the Enterprise plan',
      'AWS Trusted Advisor, which is free on every plan',
      'AWS Professional Services, which is included in the Business plan',
      'AWS Artifact, which provides load readiness reports',
    ],
    explanation:
      'Having AWS help plan and monitor together during a major event is the Infrastructure Event Management service, included in the Enterprise plan (Enterprise On-Ramp gets one per year, and Business must buy it separately). A designated advisor is a designated TAM, available only on Enterprise. Trusted Advisor gives automated recommendations but does not watch your event, and does not offer every check on every plan. Professional Services is charged separately, and Artifact is where compliance reports are downloaded.',
  },
  'bill-data-transfer': {
    scenario:
      'A team is estimating the cost of a website where users upload photos stored in S3 and then download them back to view very often. So far it has estimated only the storage cost.',
    question: 'What important cost has the team not yet counted?',
    choices: [
      'The cost of data transferred out of AWS to the internet, because data in is free but data out is charged',
      'The cost of data transferred into AWS, because uploads are charged by volume',
      'A monthly S3 fee charged per bucket',
      'A one-time fee for enabling S3 in each Region',
    ],
    explanation:
      'AWS does not charge for data coming in from the internet, but charges for data going out to the internet on a tiered scale. When users download photos often this cost gets high and is the one people forget to estimate most. S3 has no per-bucket fee and no activation fee.',
  },
  'bill-free-tier-types': {
    scenario:
      'A developer opened an account 14 months ago and still uses no more than 1 million Lambda requests a month, but has just found that the EC2 t3.micro running there has started to be charged.',
    question: 'Which statement explains this correctly?',
    choices: [
      'The EC2 quota is in the free-for-12-months group, which has expired, while the Lambda quota is in the always-free group, so it is still not charged',
      'Every Free Tier item expires at 12 months together, so Lambda still being free is a system error',
      'Free Tier counts 12 months separately from the day each service is first used, so there is still EC2 quota left',
      'AWS Budgets must be enabled before the Free Tier takes effect',
    ],
    explanation:
      'There are three kinds of Free Tier: free for the first 12 months counted from the day the account is opened, always free with a monthly cap, and short-term trials. The 750 EC2 hours are in the 12-month group, and the 1 million Lambda requests a month are in the always-free group. The 12 months count from the account opening date, not from first use of each service, and Budgets is an alert tool that has nothing to do with Free Tier taking effect.',
  },
  'bill-ri-vs-savings-plans': {
    scenario:
      'An organisation runs a steady workload mostly on Fargate and Lambda and wants a discount for committing spend over 3 years.',
    question: 'What should be chosen?',
    choices: [
      'Compute Savings Plans, because they also cover Fargate and Lambda',
      'Reserved Instances, because they give a higher discount in every case',
      'Spot Instances, because they are the cheapest',
      'Dedicated Hosts, because they allow a long-term commitment',
    ],
    explanation:
      'Reserved Instances apply to EC2 and services with instances as the unit, and do not cover Fargate or Lambda. Compute Savings Plans commit to an hourly amount and discount EC2, Fargate and Lambda by up to 72%. Spot is unsuitable because it can be reclaimed and is not a long-term commitment. Dedicated Hosts are about hardware isolation and are not an answer for this scenario.',
  },
  'bill-ebs-provisioned': {
    scenario:
      'A team stopped an EC2 instance for the whole month to save money, but the bill still shows a charge coming in every day.',
    question: 'What is the remaining cost from?',
    choices: [
      'The EBS volume still attached to the instance, because it is charged by provisioned size, not by use',
      'The EC2 instance charge, which is still half price when stopped',
      'The Elastic IP attached to the instance, which is always free',
      'A stop fee that AWS charges each time',
    ],
    explanation:
      'When you stop an instance, AWS stops charging for the instance, but the attached EBS volume continues to be charged by its provisioned size. To stop this cost you must delete the volume, or take a snapshot and then delete it. An unused Elastic IP actually does cost money, and there is no fee for stopping a machine.',
  },
}

/** English text for every quiz question, keyed by question id. */
export const QUIZ_EN: Readonly<Record<string, QuizEn>> = { ...QUIZ_EN_1, ...QUIZ_EN_2 }
