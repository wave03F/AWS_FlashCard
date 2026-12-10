import type { ServiceEn } from './services-1'

/** English text for the remaining CLF-C02 Billing services, plus the merged lookup used by awsServices.ts. */
export const SERVICES_EN_4: Record<string, ServiceEn> = {
  budgets: {
    description: 'Set a spending ceiling and get alerts when spending approaches or passes the budget',
    answer:
      'A service for setting budgets on cost, usage, Reserved Instances or Savings Plans, then sending alerts through SNS or email when actual or forecast values pass a threshold.',
    hint: 'The clearest clue is the word "alert" about spending.',
    examTips: 'Remember the set: Budgets = alert in advance, Cost Explorer = look back, Pricing Calculator = estimate before use.',
  },
  'consolidated-billing': {
    description: 'Combines the bills of every account in the organisation into one and gives volume discounts',
    answer:
      'A feature of AWS Organizations that combines the costs of all accounts into one payment at the management account, and pools usage to earn volume discounts and share Reserved Instance benefits.',
    hint: 'The two main benefits are a single bill and discounts from pooled volume.',
    examTips:
      'Questions often ask the benefits of multiple accounts. Answer single bill, volume pricing discounts and sharing RI/Savings Plans.',
  },
  'savings-plans': {
    description: 'Commit to an hourly spend for 1-3 years in exchange for a flexible discount',
    answer:
      'A pricing model where you commit to an amount of spend in dollars per hour for 1 or 3 years, saving up to 72%. It covers EC2, Fargate and Lambda, and lets you change instance family or region.',
    hint: 'More flexible than Reserved Instances because you commit to an amount of money, not to a specific machine spec.',
    examTips:
      'Compute Savings Plans are the most flexible (they also cover Lambda and Fargate). EC2 Instance Savings Plans save more but are tied to an instance family.',
  },
  'reserved-instances': {
    description: 'Reserve machines for 1-3 years to pay much less than On-Demand',
    answer:
      'A commitment to use a specified instance spec for 1 or 3 years, saving up to 72%. You can pay No Upfront, Partial Upfront or All Upfront (cheapest), and there are Standard and Convertible types.',
    hint: 'Suits workloads that run all the time and are predictable, such as the database of a core system.',
    examTips:
      'Paying All Upfront gives the biggest discount, and a Convertible RI can exchange its spec but discounts less than Standard.',
  },
  'spot-instances': {
    description: "Use AWS's spare compute at the lowest price, but it can be taken back",
    answer:
      'Buying unused capacity at up to 90% off, but AWS can reclaim the machine with 2 minutes of notice, so it suits work that can be interrupted.',
    hint: 'Use it for work that can stop midway and restart, such as batch processing or CI/CD workers.',
    examTips:
      'Do not choose Spot for databases or workloads that must run continuously. The exam often sets this trap.',
  },
  'support-plans': {
    description: '5 support plans that differ in response time and what you get',
    answer:
      'There are 5 levels: Basic (free, cannot open technical cases), Developer (email during business hours), Business (24/7 phone and chat, full Trusted Advisor checks), Enterprise On-Ramp (pooled TAM access, critical cases answered in 30 minutes) and Enterprise (designated TAM, critical cases answered in 15 minutes).',
    hint: 'Remember the response times: production down = 1 hour (Business and above), business-critical system down = 30 minutes (On-Ramp) and 15 minutes (Enterprise).',
    examTips:
      'A Technical Account Manager (TAM) is only available on Enterprise (and Enterprise On-Ramp). This is tested very often.',
  },
  marketplace: {
    description: 'A store for third-party software that is billed on your AWS bill',
    answer:
      'A digital marketplace where you buy software and AMIs from third-party vendors. You can deploy them immediately and the cost is included on the same AWS bill.',
    hint: 'The clue is "third-party software" or "buy an appliance from another vendor and pay through AWS".',
    examTips: 'If the question needs ready-to-use commercial software billed together, answer AWS Marketplace.',
  },
  'cost-usage-report': {
    description: 'The most detailed cost report, down to the hour, delivered to S3',
    answer:
      'The most detailed AWS billing report, breaking down cost and usage by service, resource and tag at hourly or daily level. It is delivered as files to S3 for further analysis with Athena, Redshift or QuickSight.',
    hint: 'Cost Explorer shows summary charts, but if you want the detailed raw data on every line to analyse yourself, use CUR.',
    examTips: 'The clue is "most comprehensive / detailed billing data". The answer is Cost and Usage Report.',
  },
}
