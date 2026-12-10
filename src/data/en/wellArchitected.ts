import type { PillarId } from '../../types'

/** English text for one pillar. `principles` are the English explanations, in the same order as the Thai list. */
export interface PillarEn {
  focus: string
  definition: string
  principles: string[]
  keywords: string[]
  examTips: string
}

export const PILLARS_EN: Record<PillarId, PillarEn> = {
  'operational-excellence': {
    focus: 'How well do we run and monitor the system, and how do we keep improving our processes?',
    definition:
      'The ability to support development and run workloads effectively, gain insight into what is happening in the system, and continually improve processes and operating procedures.',
    principles: [
      'Organise teams around business outcomes, not around technology',
      'Add observability so you know the behaviour, performance and health of the system well enough to act in time',
      'Automate safely: define the whole system as code and put guardrails in place',
      'Change often, in small steps, and in ways you can reverse, to reduce the blast radius',
      'Review and refine operating procedures continually',
      'Rehearse failure scenarios in advance to learn the real risks',
      'Learn from every operational event and metric, then share the lessons across the organisation',
      'Use managed services to reduce operational burden',
    ],
    keywords: [
      'infrastructure as code',
      'CI/CD and automated deployment',
      'runbook / playbook',
      'monitoring and logging to improve processes',
      'small reversible changes',
    ],
    examTips:
      'The line people often miss: Operational Excellence is about "how work is done and improved", while Reliability is about "the system staying up". If the question mentions IaC, CI/CD or runbooks, answer Operational Excellence.',
  },
  security: {
    focus: 'How well do we protect data, systems and assets?',
    definition:
      'The ability to protect data, systems and assets, using cloud technology to raise the level of security.',
    principles: [
      'Build a strong identity foundation: use least privilege, separate duties and stop depending on long-lived credentials',
      'Make everything traceable, with logs, alerts and real-time auditing of changes',
      'Protect in layers, as defence in depth, from the network edge to the code',
      'Automate security measures and manage them as code',
      'Encrypt data both in transit and at rest, and classify data by sensitivity',
      'Reduce how often people touch data directly, to cut human error',
      'Prepare a response plan for security events and rehearse it in advance',
    ],
    keywords: [
      'least privilege and IAM',
      'MFA',
      'encryption at rest / in transit',
      'defense in depth',
      'incident response',
    ],
    examTips:
      'Security has 7 design principles, the most of the pillars that are tested often. If you see least privilege, MFA, encryption or traceability, answer Security straight away.',
  },
  reliability: {
    focus: 'How well does the system do what it should and recover from failure?',
    definition:
      'The ability of a workload to perform its intended function correctly and consistently, including recovering from failure and adapting to changing demand.',
    principles: [
      'Recover from failure automatically: watch KPIs and trigger automation when they cross a threshold',
      'Test recovery procedures for real, not just whether the system works',
      'Scale horizontally with many small machines instead of one big one, to reduce the impact of a single point of failure',
      'Stop guessing capacity: watch real demand and add or remove resources automatically',
      'Manage change through automation so it can be traced and reviewed',
    ],
    keywords: [
      'Multi-AZ and multiple Regions',
      'Auto Scaling and Elastic Load Balancing',
      'backup, DR, RTO/RPO',
      'fault tolerance and high availability',
      'test recovery',
    ],
    examTips:
      'The phrases "keeps serving after a failure" or "can recover" mean Reliability, while "faster" or "latency" means Performance Efficiency. Do not mix these two up.',
  },
  'performance-efficiency': {
    focus: 'How efficiently do we use resources to meet changing demand?',
    definition:
      'The ability to use computing resources efficiently to meet system requirements, and to keep that efficiency as demand or technology changes.',
    principles: [
      'Hand hard technical work to the cloud provider and consume it as a service, such as NoSQL or machine learning',
      'Expand to several Regions in minutes to cut latency for users worldwide',
      'Use serverless architectures to remove the burden of running servers',
      'Experiment more often and compare instance types, storage and settings quickly',
      'Choose technology that matches the goal of the work, for example look at data access patterns before choosing a database',
    ],
    keywords: [
      'latency and throughput',
      'choose the right instance type',
      'caching, such as CloudFront or ElastiCache',
      'serverless',
      'expand to multiple Regions for speed',
    ],
    examTips:
      'Remember the phrase "Consider mechanical sympathy". It looks the oddest of the options but it is real in this pillar and is often used as the correct answer.',
  },
  'cost-optimization': {
    focus: 'Are we getting the most business value for the money we spend?',
    definition: 'The ability to run systems that deliver the intended business value at the lowest price point.',
    principles: [
      'Build Cloud Financial Management (Cloud FinOps) capability so someone really owns it',
      'Pay for what you use and scale with real demand, for example switch off dev/test machines outside working hours',
      'Measure business outcomes against the cost paid',
      'Stop paying for work that does not differentiate you, such as running a data center or patching the OS yourself',
      'Analyse and attribute spending to workload owners with tags and reports',
    ],
    keywords: [
      'right-sizing',
      'Reserved Instances, Savings Plans, Spot',
      'switch off unused resources',
      'tagging and cost allocation',
      'Cost Explorer and Budgets',
    ],
    examTips:
      'Cost Optimization is about money, while Sustainability is about resources and energy. They use similar methods (right-sizing, managed services), so look at what the question measures.',
  },
  sustainability: {
    focus: 'How much do we reduce the environmental impact of running workloads?',
    definition:
      'Reducing the environmental impact of running workloads in the cloud, for example energy use and the efficiency of resource use.',
    principles: [
      'Measure the impact the system creates and forecast future impact',
      'Set long-term goals, such as reducing the resources used per transaction',
      'Use resources fully: right-size and cut idle machines',
      'Follow and move to more energy-efficient hardware and software as new options appear',
      'Use managed services, because sharing resources means less infrastructure is needed overall',
      'Reduce downstream impact, such as not forcing users to upgrade their devices',
    ],
    keywords: [
      'carbon footprint',
      'energy efficiency',
      'cut idle machines',
      'choose a Region that uses clean energy',
      'Graviton and more efficient hardware',
    ],
    examTips:
      'Sustainability is the 6th pillar, added in 2021, and the only one that talks about the environment directly. If you see carbon footprint or environmental impact, choose this one.',
  },
}

export const PILLAR_MNEMONICS_EN: { label: string; value: string; note: string }[] = [
  {
    label: 'First letters in English',
    value: 'O · S · R · P · C · S',
    note: 'Operational excellence, Security, Reliability, Performance efficiency, Cost optimization, Sustainability, in the order AWS publishes them',
  },
  {
    label: 'A sentence to help you remember',
    value: 'Only Smart Racers Post Cool Selfies',
    note: 'A silly sentence that is easy to remember. It gives the first letter of all 6 pillars in order.',
  },
  {
    label: 'Plain-word shortcut',
    value: 'Operate · Secure · Recover · Speed · Value · Green',
    note: 'If the English names do not come fast enough, recite these 6 words first and then map them back to the pillar names.',
  },
  {
    label: 'Remember the number of design principles',
    value: '8 · 7 · 5 · 5 · 5 · 6',
    note: 'Operational Excellence 8, Security 7, Reliability 5, Performance Efficiency 5, Cost Optimization 5, Sustainability 6',
  },
]

export const PILLAR_CONFUSIONS_EN: { pair: string; rule: string }[] = [
  {
    pair: 'Operational Excellence vs Reliability',
    rule: 'Asks about the deployment process, runbooks or IaC = Operational Excellence · Asks about recovering when the system goes down = Reliability',
  },
  {
    pair: 'Reliability vs Performance Efficiency',
    rule: 'Wants "does not go down" or "can recover" = Reliability · Wants "faster" or "low latency" = Performance Efficiency',
  },
  {
    pair: 'Cost Optimization vs Sustainability',
    rule: 'Measured by money saved = Cost Optimization · Measured by energy or carbon = Sustainability',
  },
  {
    pair: 'Security vs Reliability',
    rule: 'Protecting against attackers or data leaks = Security · Protecting against outages from mistakes or load = Reliability',
  },
  {
    pair: 'Well-Architected Framework vs Cloud Adoption Framework',
    rule: 'WAF = designing and reviewing a workload technically (6 pillars) · CAF = the business-level plan to move an organisation to the cloud (6 perspectives). Do not swap them.',
  },
]

export const WA_TOOL_FACTS_EN: string[] = [
  'The AWS Well-Architected Tool is in the AWS Management Console and is free of charge',
  'You use it by answering questions for each pillar, and the tool produces a risk report with an improvement plan',
  'A Lens is a specialised set of questions, such as the Serverless Lens, SaaS Lens or Machine Learning Lens, used to review a particular type of workload in depth',
  'Customers on the Enterprise Support plan get a Well-Architected review together with their Technical Account Manager',
  'The framework is not mandatory and does not give a certificate. It is guidance for weighing the trade-offs of design decisions.',
]

/** Drill item text, keyed by drill item id. */
export const PILLAR_DRILL_EN: Record<string, { cue: string; why: string }> = {
  'drill-iac': {
    cue: 'The team wants to define all its infrastructure as code templates and deploy them identically every time',
    why: 'Working as code and deploying automatically is the heart of Operational Excellence, following the principle Safely automate where possible',
  },
  'drill-mfa': {
    cue: 'Enforce MFA on every account and grant only the permissions that are necessary',
    why: 'Least privilege and MFA fall under the principle Implement a strong identity foundation in Security',
  },
  'drill-multi-az': {
    cue: 'Move the database to Multi-AZ so the system stays usable when one AZ goes down',
    why: 'Tolerating failure and recovering by itself is Reliability',
  },
  'drill-cloudfront': {
    cue: 'Users in Europe load the site slowly, so the team adds a CDN to reduce latency',
    why: 'Speed and latency are Performance Efficiency, following the principle Go global in minutes',
  },
  'drill-rightsizing': {
    cue: 'Several machines were found using only 5% CPU, so their size is reduced to save money',
    why: 'Right-sizing to cut cost is Cost Optimization because success is measured in money',
  },
  'drill-carbon': {
    cue: 'The sustainability team asks to cut the workload\'s carbon footprint by 30% this year',
    why: 'Environmental impact and energy are Sustainability',
  },
  'drill-runbook': {
    cue: 'The team reviews its runbooks every quarter and regularly rehearses outage response',
    why: 'Refine operations procedures frequently and Anticipate failure belong to Operational Excellence',
  },
  'drill-encryption': {
    cue: 'Encrypt data both while it crosses the network and while it is stored in S3',
    why: 'Protect data in transit and at rest is a Security principle',
  },
  'drill-autoscaling': {
    cue: 'Set up Auto Scaling to add machines automatically when load spikes, so the system does not fail from lack of resources',
    why: 'Stop guessing capacity is a Reliability principle, because the goal is that the system does not go down',
  },
  'drill-serverless': {
    cue: 'Move processing to Lambda so there are no servers to run and it handles load better',
    why: 'Use serverless architectures is a Performance Efficiency principle',
  },
  'drill-tagging': {
    cue: 'Tag every resource so costs can be allocated back to each department',
    why: 'Analyze and attribute expenditure is a Cost Optimization principle',
  },
  'drill-idle': {
    cue: 'Shut down idle resources and consolidate work so machines run at full capacity, to reduce the energy used',
    why: 'Maximize utilization is a Sustainability principle, because the question measures energy',
  },
  'drill-dr-test': {
    cue: 'Rehearse restoring the system from backup every six months to confirm the set RTO can really be met',
    why: 'Test recovery procedures is a Reliability principle',
  },
  'drill-observability': {
    cue: 'Set up dashboards and KPIs that show system health, so the team can decide how to fix issues faster',
    why: 'Implement observability for actionable insights is an Operational Excellence principle',
  },
  'drill-incident': {
    cue: 'Prepare a data breach response plan and rehearse the team\'s response',
    why: 'Prepare for security events is a Security principle',
  },
  'drill-consumption': {
    cue: 'Switch off dev/test machines outside working hours because you pay for what you use',
    why: 'Adopt a consumption model is a Cost Optimization principle',
  },
  'drill-graviton': {
    cue: 'Move to a newer, more energy-efficient instance generation when AWS makes it available',
    why: 'Anticipate and adopt new, more efficient hardware and software offerings is a Sustainability principle',
  },
  'drill-mechanical': {
    cue: 'Choose the database type by first looking at the read and write patterns, so the technology matches the goal of the work',
    why: 'Consider mechanical sympathy is a Performance Efficiency principle',
  },
}
