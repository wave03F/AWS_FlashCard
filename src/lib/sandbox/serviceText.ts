import type { Lang } from './lang'
import { SERVICE_GUIDE } from './serviceGuide'
import type { ServiceGuide } from './serviceGuide'
import { SERVICE_BLURB, TIER_LABEL } from './spec'
import type { ServiceType, Tier } from './spec'

/** English guide card per service (the Thai ones are in serviceGuide.ts). */
export const SERVICE_GUIDE_EN: Record<ServiceType, ServiceGuide> = {
  route53: {
    summary: 'A DNS service that turns a website name into the address of your system.',
    use: 'It is the first thing users meet. Point your domain at a CDN, a load balancer or an API.',
    trade: 'Very cheap, but it does not lower load or store data by itself.',
  },
  cloudfront: {
    summary: 'A CDN that keeps copies of content close to users.',
    use: 'Good for pages, images and files that many people request again and again. It lowers the load on the origin a lot.',
    trade: 'Content that changes often or is different for every user caches poorly.',
  },
  alb: {
    summary: 'The Application Load Balancer spreads HTTP/HTTPS traffic over several machines.',
    use: 'Put it in front of several EC2 machines so that if one fails the system stays up.',
    trade: 'It has its own limit. At very high traffic you need a CDN to help.',
  },
  nlb: {
    summary: 'The Network Load Balancer works at the TCP/UDP level.',
    use: 'Good for apps that are not websites, such as chat or games, and for work that needs low latency.',
    trade: 'It does not understand HTTP content, so it cannot route by URL.',
  },
  ec2_micro: {
    summary: 'The smallest server in the game.',
    use: 'Light work such as an admin page or a test machine.',
    trade: 'Cheap but takes little. As a single machine it is a risk.',
  },
  ec2_small: {
    summary: 'A medium server, the main workhorse of an ordinary website.',
    use: 'Run several behind an ALB with Auto Scaling, the basic and most common pattern.',
    trade: 'You manage the machines yourself and must turn on an ASG to handle peaks.',
  },
  ec2_large: {
    summary: 'A large server that takes heavy work per machine.',
    use: 'Work that is hard to spread out, or work needing a lot of CPU or memory.',
    trade: 'A high price per machine. Scaling up has a ceiling, unlike scaling out.',
  },
  lambda: {
    summary: 'Runs code on demand with no servers to manage.',
    use: 'APIs or background jobs whose traffic rises and falls a lot. You pay for what you use.',
    trade: 'It has a cold start on the first request and does not suit very long jobs.',
  },
  rds_single: {
    summary: 'A SQL database running in a single AZ.',
    use: 'Small systems, experiments, or data that may be down for a while.',
    trade: 'Cheaper, but if the AZ goes down the whole database goes down.',
  },
  rds_multi: {
    summary: 'A SQL database with a standby in another AZ that takes over automatically.',
    use: 'Core data that must not stop, such as orders or customer records.',
    trade: 'About twice the price of Single-AZ, with no extra capacity.',
  },
  aurora: {
    summary: 'A cloud-native SQL database compatible with MySQL and PostgreSQL.',
    use: 'When ordinary RDS cannot take the load but you still want SQL.',
    trade: 'It costs more than RDS in this game, so use it only when you really need it.',
  },
  dynamodb: {
    summary: 'A NoSQL key-value database that takes very high load.',
    use: 'Data accessed by key, such as sessions, shopping carts or status.',
    trade: 'It is not SQL. You design the data around how you will read it, and there are no joins.',
  },
  elasticache: {
    summary: 'An in-memory cache that keeps answers to questions asked again and again.',
    use: 'Put it in front of a database when data is read much more than it is written.',
    trade: 'Cached data can be older than the real data, and it is one more part to run.',
  },
  s3: {
    summary: 'Object file storage with almost unlimited space.',
    use: 'Photos, video, backups and static sites. Often used together with CloudFront.',
    trade: 'It is not a file system, you cannot edit part of a file like a disk, and it does not suit databases.',
  },
  efs: {
    summary: 'A file system that several machines can mount and share.',
    use: 'When several EC2 machines must see the same files as ordinary folders.',
    trade: 'Much more expensive per unit than S3 and it takes less load.',
  },
  api_gateway: {
    summary: 'The front door of an API. It handles requests before passing them to the backend.',
    use: 'In front of Lambda or internal services, to control access, limit rates and version the API.',
    trade: 'It adds a layer and a cost per request, and it has its own ceiling.',
  },
  sqs: {
    summary: 'A message queue that holds work for a worker to pick up later.',
    use: 'Separate the front from the back. When a burst of work arrives, defer it for later.',
    trade: 'Results are not instant. Work is deferred (nothing is lost in this game) and the other end needs a worker.',
  },
  sns: {
    summary: 'Announces one message and sends a copy to every subscriber (fan-out).',
    use: 'When one event must notify several systems, such as email, a queue and Lambda.',
    trade: 'Every destination gets the full amount of work, so a small destination may not keep up.',
  },
  waf: {
    summary: 'A Web Application Firewall that filters harmful requests such as bots, scripts and junk requests.',
    use: 'In front of an ALB, CloudFront or API Gateway, when requests look normal but are an attack.',
    trade: 'It costs by rule and by request, and rules that are too strict can block real users (not simulated in this game). It stops only part of a flood.',
  },
  shield: {
    summary: 'AWS Shield protects against network-level DDoS attacks that flood you with traffic.',
    use: 'At the very front of a system at risk of being flooded, such as a well-known public site.',
    trade: 'Good against floods but weak against requests that look normal, so pair it with WAF. In this game it is priced like Advanced, higher than the others.',
  },
  cognito: {
    summary: 'A user and sign-in service. It drops requests with no identity before they reach the backend.',
    use: 'In front of an API or an app that needs a login, so anonymous requests do not use up the backend.',
    trade: 'It filters only requests that fail authentication, and it has its own limit.',
  },
  kms: {
    summary: 'Manages the encryption keys for S3, RDS, DynamoDB and more.',
    use: 'When a rule or a customer requires stored data to be encrypted, with controlled access to the keys.',
    trade: 'Every encrypt or decrypt is a KMS call with a per-second quota. It is cheap, but do not call it more often than needed.',
  },
  secrets_manager: {
    summary: 'Stores database passwords and API keys, encrypted, and can rotate them automatically.',
    use: 'Instead of hard-coding secrets in code or config files. Lambda and EC2 fetch them at run time.',
    trade: 'It costs per secret and per call and has a quota, so cache the secret instead of calling on every request.',
  },
}

/** One short English line per service, shown in the palette. */
export const SERVICE_BLURB_EN: Record<ServiceType, string> = {
  route53: 'DNS that points your site name at the system',
  cloudfront: 'CDN: keeps copies near users, lowers origin load',
  alb: 'Spreads requests over several machines',
  ec2_micro: 'A small server',
  ec2_small: 'A medium server',
  ec2_large: 'A large server',
  lambda: 'Runs code per request (has a cold start)',
  rds_single: 'A database in one AZ',
  rds_multi: 'A database in 2 AZs with automatic standby',
  dynamodb: 'A NoSQL database for high load',
  elasticache: 'In-memory cache that takes load off the database',
  nlb: 'TCP-level load balancer for very high load',
  api_gateway: 'The front door of an API, handles requests before the backend',
  s3: 'Stores files and images; high load, low price',
  efs: 'A file system shared by several machines',
  aurora: 'A cloud SQL database that takes more load than RDS',
  sqs: 'A queue: defers part of a burst, nothing is lost',
  sns: 'Announce once, send a copy to every destination',
  waf: 'Web firewall that filters junk requests and bots',
  shield: 'Protects against DDoS floods of traffic',
  cognito: 'Checks user identity, drops requests with no login',
  kms: 'Manages encryption keys for your data',
  secrets_manager: 'Stores passwords and secrets instead of putting them in code',
}

const TIER_LABEL_EN: Partial<Record<Tier, string>> = { guard: 'Security (filters traffic)' }

export const guideOf = (type: ServiceType, lang: Lang): ServiceGuide => (lang === 'th' ? SERVICE_GUIDE[type] : SERVICE_GUIDE_EN[type])
export const blurbOf = (type: ServiceType, lang: Lang): string => (lang === 'th' ? SERVICE_BLURB[type] : SERVICE_BLURB_EN[type])
export const tierLabel = (tier: Tier, lang: Lang): string => (lang === 'th' ? TIER_LABEL[tier] : (TIER_LABEL_EN[tier] ?? TIER_LABEL[tier]))
