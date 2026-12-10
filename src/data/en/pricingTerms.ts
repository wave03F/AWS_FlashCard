/** English text for the pricing study data. Lists keep the same order as the Thai originals. */

/** Match pairs by pairId: only the fields that differ are listed. */
export const PRICING_PAIRS_EN: Record<string, { term?: string; termSubtitle?: string; meaning: string }> = {
  'pm-on-demand': {
    termSubtitle: 'Pay for what you use',
    meaning: 'Pay by the second or hour for what you use, with no contract. Good for short jobs or when load is unpredictable.',
  },
  'pm-reserved': {
    termSubtitle: 'Reserve for 1 or 3 years',
    meaning: 'Commit to a specific instance for 1 or 3 years to save up to 72%, in exchange for less flexibility.',
  },
  'pm-savings-plans': {
    termSubtitle: 'Commit to dollars per hour',
    meaning: 'Commit to an hourly spend for 1 or 3 years to save up to 72%, covering EC2, Fargate and Lambda.',
  },
  'pm-spot': {
    termSubtitle: "Use AWS's spare capacity",
    meaning: 'The cheapest, up to 90% off, but AWS can reclaim the machine, so it suits work that can be interrupted.',
  },
  'pm-dedicated-host': {
    termSubtitle: 'A whole physical server just for you',
    meaning: 'Rent a whole physical server. Used when compliance or licence terms are tied to hardware.',
  },
  'pm-free-tier': {
    termSubtitle: 'Free usage allowance',
    meaning: 'It comes as free for the first 12 months, always free, and short-term trials.',
  },
  'pm-savings-flex': {
    termSubtitle: 'The most flexible kind of Savings Plan',
    meaning: 'Discounts apply across instance family, size, OS, tenancy and Region, including Fargate and Lambda.',
  },
  'pt-calculator': {
    meaning: 'Estimates cost in advance, before creating real resources. Used for a business case.',
  },
  'pt-cost-explorer': {
    meaning: 'Views and analyses past cost, with a forecast of the trend ahead.',
  },
  'pt-budgets': {
    meaning: 'Sets a ceiling on cost or usage, then alerts you when you are near or over budget.',
  },
  'pt-cur': {
    meaning: 'The most detailed line-item report, delivered to S3 for further analysis.',
  },
  'pt-allocation-tags': {
    meaning: 'Tag resources so cost can be split by team, project or environment.',
  },
  'pt-consolidated': {
    meaning: 'Combines the bills of every account in the organisation into one, and pools usage for volume discounts.',
  },
  'pt-trusted-advisor': {
    meaning: 'Checks the account and suggests what to adjust for cost, security and performance.',
  },
  'pr-transfer-in': {
    term: 'Data into AWS (data transfer in)',
    meaning: 'There is no charge for data coming in from the internet.',
  },
  'pr-transfer-out': {
    term: 'Data out of AWS (data transfer out)',
    meaning: 'Charged by volume, and it is the cost people most often forget when estimating.',
  },
  'pr-same-az': {
    term: 'Data transfer within the same AZ over private IP',
    meaning: 'No charge, unlike crossing AZs or Regions, which are charged.',
  },
  'pr-ebs': {
    meaning: 'Charged by provisioned size, not by actual use. After stopping the machine, the volume is still charged.',
  },
  'pr-s3': {
    meaning: 'Charged by the data actually stored, the number of requests, and retrieval fees on colder storage classes.',
  },
  'pr-lambda': {
    meaning: 'Charged by the number of invocations and run time times memory. There is no idle machine to pay for.',
  },
  'pr-glacier': {
    meaning: 'The cheapest storage but slow to retrieve, and retrieval has a fee. Suits data that is almost never touched.',
  },
  'pr-support-charge': {
    term: 'AWS Support plan fee',
    meaning: 'Charged as the monthly minimum or a percentage of usage, whichever is higher.',
  },
  'pr-three-ways': {
    term: 'The three ways AWS saves you money',
    meaning: 'Pay as you go · Save when you commit · Pay less by using more',
  },
}

export const FUNDAMENTALS_EN: { title: string; detail: string }[] = [
  {
    title: 'Pay as you go',
    detail: 'No upfront investment. Pay only for what you turn on, and stop paying when you turn it off. It changes spending from CapEx to OpEx.',
  },
  {
    title: 'Save when you commit',
    detail: 'Commit to 1 or 3 years with Reserved Instances or Savings Plans in exchange for a discount of up to 72%.',
  },
  {
    title: 'Pay less by using more',
    detail:
      'Services such as S3 and data transfer out are priced in tiers, so the more you use, the lower the unit price, and consolidating the whole organisation\'s bill helps push the total into cheaper tiers.',
  },
]

export const COMPUTE_ROWS_EN: { commitment: string; discount: string; interruption: string; bestFor: string }[] = [
  {
    commitment: 'None',
    discount: 'Full price',
    interruption: 'Not interrupted',
    bestFor: 'Short jobs, new work where load is unknown, or dev/test that is switched on and off often',
  },
  {
    commitment: '1 or 3 years, tied to a specific instance',
    discount: 'Up to 72%',
    interruption: 'Not interrupted',
    bestFor: 'Steady load where you know you will use that kind of instance for a long time',
  },
  {
    commitment: '1 or 3 years, tied to dollars per hour',
    discount: 'Up to 72%',
    interruption: 'Not interrupted',
    bestFor: 'Steady load, but you still want to change instance family or move to Fargate and Lambda',
  },
  {
    commitment: 'None',
    discount: 'Up to 90%',
    interruption: 'AWS can reclaim at any time',
    bestFor: 'Batch jobs, work that can restart, or workloads that tolerate interruption',
  },
  {
    commitment: 'Available On-Demand and reserved',
    discount: 'The most expensive per unit',
    interruption: 'Not interrupted',
    bestFor: 'Compliance requirements or licences tied to a physical server',
  },
]

export const FREE_TIER_EN: { name: string; rule: string; examples: string }[] = [
  {
    name: 'Free for the first 12 months',
    rule: 'Counted from the day the account is opened. After it expires you pay the normal price.',
    examples: 'EC2 t2.micro or t3.micro 750 hours a month · S3 Standard 5 GB',
  },
  {
    name: 'Always free',
    rule: 'Never expires, but has a monthly usage cap.',
    examples: 'Lambda 1 million requests a month · DynamoDB 25 GB of storage',
  },
  {
    name: 'Short-term trials',
    rule: 'Free for a short period, counted from the day you start using that service.',
    examples: 'Some specialised services that offer a 30 or 90 day trial',
  },
]

export const TRANSFER_RULES_EN: { item: string; note: string }[] = [
  { item: 'Data into AWS from the internet', note: 'Always free' },
  { item: 'Data out of AWS to the internet', note: 'Charged in tiers. It is a cost often forgotten when estimating.' },
  {
    item: 'Data transfer within the same AZ over private IP',
    note: 'Free, so place resources that talk a lot in the same AZ if that does not conflict with durability.',
  },
  { item: 'Data transfer across AZs in the same Region', note: 'Charged in both directions' },
  { item: 'Data transfer across Regions', note: 'Charged and more expensive than across AZs' },
  {
    item: 'Data from CloudFront to users',
    note: 'Charged at CloudFront rates, which are cheaper than going out directly from EC2',
  },
]

export const PRICING_DRILL_EN: Record<string, { cue: string; why: string }> = {
  'pd-batch': {
    cue: 'A video rendering job runs overnight. If it is interrupted midway that piece can restart, and you want the cheapest option',
    why: 'Tolerating interruption and wanting the cheapest are the conditions for Spot Instances, saving up to 90%',
  },
  'pd-steady-flexible': {
    cue: 'Steady load for 3 years, but the team may change instance family and move some of it to Lambda',
    why: 'Wanting a commitment discount with flexibility across services is Compute Savings Plans',
  },
  'pd-steady-fixed': {
    cue: 'A database runs on the same instance generation for 3 years with no plan to change spec, and wants the biggest discount',
    why: 'Steady load on a fixed instance that will not change suits Reserved Instances',
  },
  'pd-unknown': {
    cue: 'A new app has just launched. It is unknown how many users there will be and the project might be shut down in three months',
    why: 'Load cannot yet be predicted and you do not want a contract, so use On-Demand',
  },
  'pd-license': {
    cue: 'Purchased software has a licence tied to the number of sockets on a physical server, and compliance requires a separate machine',
    why: 'A hardware-bound licence and a requirement for an isolated machine are the reasons for Dedicated Hosts',
  },
  'pd-free-tier': {
    cue: 'A student has just opened a new account and wants to try a small EC2 for 750 hours a month without paying',
    why: '750 hours a month in the first 12 months is the expiring kind of Free Tier',
  },
  'pd-spot-fleet': {
    cue: 'A data analysis cluster that can grow and shrink freely and tolerates some machines dropping out midway',
    why: 'Being fine with machines dropping out is the signal for Spot Instances',
  },
  'pd-lambda-commit': {
    cue: 'An organisation mainly uses Fargate and Lambda and wants a discount from committing hourly spend',
    why: 'Reserved Instances cannot be used with Fargate and Lambda. It must be Compute Savings Plans',
  },
  'pd-always-free': {
    cue: 'A team wants to use Lambda up to 1 million requests a month indefinitely at no cost',
    why: 'This quota is in the always-free group of Free Tier, which never expires',
  },
  'pd-short-spike': {
    cue: 'A 2-week campaign that needs extra machines temporarily and must not be reclaimed during the campaign',
    why: 'It is too short to commit to and must not be interrupted, so On-Demand',
  },
}

export const PRICING_OPTION_SUBLABELS_EN: Record<string, string> = {
  'on-demand': 'Pay as you use, no contract',
  reserved: 'Reserve a specific instance',
  'savings-plans': 'Commit to dollars per hour',
  spot: 'Cheapest, can be reclaimed',
  'dedicated-hosts': 'A whole physical machine',
  'free-tier': 'Free usage allowance',
}

export const PRICING_NUMBERS_EN: { label: string; value: string }[] = [
  { label: 'Reserved Instances save up to', value: '72%' },
  { label: 'Savings Plans save up to', value: '72%' },
  { label: 'Spot Instances save up to', value: '90%' },
  { label: 'Commitment length for RI and Savings Plans', value: '1 year or 3 years' },
  { label: 'Expiring Free Tier', value: 'First 12 months from account opening' },
  { label: 'Minimum monthly fee for Developer Support', value: '29 USD per month' },
  { label: 'Minimum monthly fee for Business Support', value: '100 USD per month' },
]
