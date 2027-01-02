import type { Lang } from './lang'
import type { Scenario } from './types'

/** The words of a scenario. The Thai ones live in scenarios.ts, next to the numbers. */
export interface ScenarioText {
  title: string
  story: string
  acceptableDowntime: string
  concepts: string[]
  lesson: string
  hint: string
}

/** English text for every scenario id. `scenarioText.test` checks that none is missing. */
export const SCENARIO_EN: Record<string, ScenarioText> = {
  hello: {
    title: 'My first website',
    story:
      'You open a small second-hand clothes shop online. A few dozen customers visit a day. All you need is a site that opens and stores product data, for as little money as possible.',
    acceptableDowntime: 'Some downtime is fine (a personal site)',
    concepts: ['DNS', 'Server', 'Database', 'Request path'],
    lesson:
      'Every request travels from DNS to a server and then to a database. A small system does not need to be complicated. Some warnings are acceptable when the brief does not need the fix.',
    hint: 'Connect Route 53 → a small EC2 → RDS. Try the fancy version and see how far over budget it goes.',
  },
  'scale-out': {
    title: 'Payday sale',
    story:
      'Your shop is getting popular. Every end of the month there is a sale and thousands of people arrive at once. A single server is starting to struggle.',
    acceptableDowntime: 'Must not go down during the sale',
    concepts: ['Load balancer', 'Auto Scaling', 'Scale out vs scale up'],
    lesson:
      'When one machine is not enough there are two ways: a bigger machine (scale up), or more machines behind an ALB with Auto Scaling (scale out). Scaling out is sturdier because if one machine fails the others are still there.',
    hint: 'Put an ALB in front of EC2 and turn on ASG (min 2, max 6). Compare it with a single m6i.large and look at the Resilience score.',
  },
  'high-availability': {
    title: 'Hospital appointment system',
    story:
      'A hospital lets patients book appointments online. Traffic is not high, but if the system goes down patients cannot book. No single part may be able to take the whole system down.',
    acceptableDowntime: 'No downtime: no single point of failure allowed',
    concepts: ['High availability', 'Single point of failure', 'RDS Multi-AZ'],
    lesson:
      'A system that can take the load can still be fragile if one failure takes everything down. Every layer needs a backup: several servers behind an ALB, and a Multi-AZ database.',
    hint: 'One server can handle 700 req/s, but the level is still not passed. Look at the score page to see which part is a single point of failure.',
  },
  'flash-sale': {
    title: 'Online store flash sale',
    story:
      'Your online store is about to run an 11.11 campaign. On normal days there are not many users, but when the campaign opens thousands arrive at once. Design a system that survives without paying more than needed.',
    acceptableDowntime: 'No more than 0.1% of the time (about 43 minutes a month)',
    concepts: ['Peak traffic', 'Capacity planning', 'Budget'],
    lesson:
      'Design for the peak, but pay only for the minimum you really use. Auto Scaling bills for the minimum number of machines and grows up to the maximum when many people come.',
    hint: 'The peak is twice the previous levels. Work out how many t3.small machines are enough, and check you are not over budget.',
  },
  cache: {
    title: 'Gold price app',
    story:
      'An app shows gold prices in real time. Thousands of users check the same price again and again every few seconds. The servers cope, but the database is asked the same question so often that it cannot keep up.',
    acceptableDowntime: 'Must not go down while the market is open',
    concepts: ['Cache', 'ElastiCache', 'Database bottleneck'],
    lesson:
      'When the same data is read over and over, keep the answer in a cache (ElastiCache). It answers most requests instead of the database, so the database sees far less load.',
    hint: 'Put ElastiCache between EC2 and RDS, then watch the RDS load go down.',
  },
  serverless: {
    title: 'Parcel tracking API',
    story:
      'Your startup builds an API that sends parcel status alerts. The budget is very small and traffic rises and falls with the delivery rounds. You do not want to manage servers.',
    acceptableDowntime: 'Should handle every delivery round',
    concepts: ['Serverless', 'Lambda', 'DynamoDB', 'Cold start'],
    lesson:
      'Lambda runs code only when a request arrives, with no servers to manage. DynamoDB takes very high load. The trade-off is the cold start on the first request and a data model that differs from SQL.',
    hint: 'EC2 + ALB is over this budget. Try Lambda, then find which database can take 8,000 req/s.',
  },
  cdn: {
    title: 'The review site that went viral overnight',
    story:
      'A restaurant review on your site was shared across the country. Tens of thousands of people open the same page every second, so many that even the load balancer cannot keep up.',
    acceptableDowntime: 'Must not go down while it is trending',
    concepts: ['CDN', 'CloudFront', 'Edge', 'Load balancer limits'],
    lesson:
      'A CDN (CloudFront) keeps a copy of the page close to users and answers most requests instead of the origin. Every service has a limit. Even an ALB needs CloudFront in front of it when traffic is very high.',
    hint: 'Put CloudFront behind Route 53 and in front of the ALB, then see how far the ALB load drops.',
  },
  concert: {
    title: 'Concert ticket sales (boss level)',
    story:
      'A world-famous artist opens ticket sales. Tens of thousands of people click in the same second, everyone refreshing the same page again and again, and the system must not go down during the sale. Use everything you have learned.',
    acceptableDowntime: 'No downtime: no single point of failure allowed',
    concepts: ['Everything together', 'CDN', 'Auto Scaling', 'Cache', 'Multi-AZ'],
    lesson:
      'Real systems use several layers together: the CDN absorbs load at the edge, ALB + Auto Scaling spread the work, a cache lowers the database load, and Multi-AZ guards against failure. Each layer costs money, so choose just enough for the brief.',
    hint: 'Start from level 7, then think about how the database will survive and which part is still a single point of failure.',
  },
  'tour-edge': {
    title: 'Tour 1: the entrance of a system',
    story:
      'A company opens a website and a chat app. It needs a domain name, a CDN and two kinds of load balancer: an ALB for the website (HTTP) and an NLB for the chat app (TCP). Connect them all and make traffic flow through every one.',
    acceptableDowntime: 'Should not go down',
    concepts: ['Route 53', 'CloudFront', 'ALB', 'NLB'],
    lesson:
      'An ALB understands HTTP and can route by content. An NLB works at the TCP level, is fast and takes very high load, which suits apps that are not websites. CloudFront lowers the load on the origin.',
    hint: 'Route 53 splits into two paths: CloudFront → ALB → EC2, and NLB → EC2. Remember to turn on ASG for the EC2 machines.',
  },
  'tour-compute': {
    title: 'Tour 2: choosing the size of compute',
    story:
      'A team runs several kinds of work: the main website, light internal jobs, heavy jobs that need a big machine, and short functions on demand. Use all four kinds of compute, each for the job that suits it.',
    acceptableDowntime: 'Should not go down',
    concepts: ['t3.micro', 't3.small', 'm6i.large', 'Lambda'],
    lesson:
      'A bigger machine takes more work but costs more. Several small machines behind an ASG are more flexible. Lambda needs no machines to manage, but has a cold start on the first request.',
    hint: 'Use Route 53 to split between an ALB (connected to all three EC2 sizes) and Lambda directly. Turn on ASG for the t3.small.',
  },
  'tour-database': {
    title: 'Tour 3: four kinds of database',
    story:
      'One system stores different kinds of data: core data that must not be lost, data that grows fast, data with very high load, and test data. Connect all four kinds of database and compare their capacity and price.',
    acceptableDowntime: 'Should not go down',
    concepts: ['RDS Single-AZ', 'RDS Multi-AZ', 'Aurora', 'DynamoDB'],
    lesson:
      'RDS suits ordinary SQL work. Multi-AZ trades price for resilience. Aurora takes more load but costs more. DynamoDB is a NoSQL database that takes very high load at a modest price.',
    hint: 'Connect EC2 (ASG) to all four databases. Traffic is split evenly, so check which one can take its own share.',
  },
  'tour-storage': {
    title: 'Tour 4: storage and cache',
    story:
      'A website needs to store product photos, share files between machines and speed things up with a cache. Use S3, EFS and ElastiCache together.',
    acceptableDowntime: 'Should not go down',
    concepts: ['S3', 'EFS', 'ElastiCache', 'Object vs file storage'],
    lesson:
      'S3 stores files as objects, cheaply and under very high load. EFS is a file system that several machines mount together, with less capacity per unit and a much higher price. A cache lowers the database work.',
    hint: 'EC2 connects to S3, EFS and ElastiCache, and ElastiCache connects on to a database.',
  },
  'tour-integration': {
    title: 'Tour 5: APIs and messages',
    story:
      'An app takes orders through an API. When an order arrives it must notify both email and a background processing queue. Connect API Gateway, SNS and SQS.',
    acceptableDowntime: 'Should not go down',
    concepts: ['API Gateway', 'SNS', 'SQS', 'Decoupling'],
    lesson:
      'API Gateway is the front door of an API. SNS sends one message to many destinations at once (fan-out). SQS holds work to be done later, so the front and back parts are not tied together.',
    hint: 'API Gateway → Lambda → SNS, then split to SQS and another Lambda. From SQS connect a Lambda to DynamoDB.',
  },
  'tour-all': {
    title: 'Tour 6: every service (final level)',
    story:
      'The last level of the tour: build a system that uses all 18 core services in one diagram and make traffic reach every one. This is practice for knowing each piece, not a design to use in real life.',
    acceptableDowntime: 'Should not go down',
    concepts: ['Every service', 'Choosing what fits'],
    lesson:
      'A real system should not use every service just to have them all. Pick only what the brief needs. This level is a tour so you can see what each piece does and how a request travels.',
    hint: 'Split into several branches from Route 53: CDN → S3/ALB, NLB, and API Gateway → Lambda → SNS → SQS/Lambda.',
  },
  'ref-static': {
    title: 'Static website on S3 + CloudFront',
    story:
      'A product showcase site is just HTML and images, with no servers. When big news breaks, hundreds of thousands of requests per second arrive, and keeping the files only in S3 cannot take it.',
    acceptableDowntime: 'Should not go down',
    concepts: ['Static website', 'S3', 'CloudFront', 'Origin'],
    lesson:
      'The cheapest and most resilient static site on AWS uses S3 as the origin with CloudFront in front, keeping copies close to users. There are no servers to manage and it scales on its own.',
    hint: 'Route 53 → CloudFront → S3. Try removing CloudFront and see whether S3 can take 150,000 req/s.',
  },
  'ref-three-tier': {
    title: 'Three-tier web app',
    story:
      'A room booking system has a web front end, a logic layer and a database, split into clear tiers. It must handle the long holidays and no part may be a single point of failure.',
    acceptableDowntime: 'No downtime: no single point of failure allowed',
    concepts: ['Three-tier', 'ALB + ASG', 'RDS Multi-AZ', 'No SPOF'],
    lesson:
      'The most basic web app pattern: a load balancer, several instances in an Auto Scaling Group, and a Multi-AZ database. Each tier can grow and be backed up on its own.',
    hint: 'Route 53 → ALB → t3.small (ASG 2–6) → RDS Multi-AZ',
  },
  'ref-serverless-api': {
    title: 'Serverless REST API',
    story:
      'A mobile app calls an API to check order status. Volume rises and falls a lot, the team is three people, and nobody wants to manage servers. You must pay only for real usage.',
    acceptableDowntime: 'Should not go down',
    concepts: ['API Gateway', 'Lambda', 'DynamoDB', 'Serverless API'],
    lesson:
      'API Gateway + Lambda + DynamoDB is the most common serverless pattern. There are no machines to manage, but each piece still has limits, and the database must take the rate Lambda passes on, which is why DynamoDB is used instead of RDS.',
    hint: 'Route 53 → API Gateway → Lambda → DynamoDB. Try swapping the end for RDS to see what happens.',
  },
  'ref-queue-buffer': {
    title: 'A queue in front of the database (queue-based load leveling)',
    story:
      'An order system writes to a single RDS database. During a campaign orders arrive in waves and the database cannot keep up, even though some of the work can wait.',
    acceptableDowntime: 'Should not go down',
    concepts: ['SQS', 'Load leveling', 'Decoupling', 'RDS'],
    lesson:
      'A queue (SQS) between the part that takes orders and the part that writes data gives the database a smoother load during waves (in this game the queue defers half the work and loses nothing). The price is that results are not instant.',
    hint: 'Route 53 → API Gateway → Lambda → SQS → Lambda (writer) → RDS. Try removing SQS and look at RDS.',
  },
  'ref-fanout': {
    title: 'Fan-out notifications',
    story:
      'When a new order arrives, the system must send an email, save history to S3 and put a job in a processing queue at the same time, without the order-taking part knowing about these destinations.',
    acceptableDowntime: 'Should not go down',
    concepts: ['SNS', 'Fan-out', 'SQS', 'Event-driven'],
    lesson:
      'SNS sends a copy of one message to every destination, so each destination must take the full load. A destination that is too small (such as a single server) goes down first, which is why Lambda or a queue usually receives it.',
    hint: 'API Gateway → Lambda → SNS, then split into SQS → Lambda → DynamoDB, a Lambda (email) and S3.',
  },
  'ref-photo': {
    title: 'Photo sharing site',
    story:
      'A photo sharing app has thousands of users opening their feed at once. Photos are stored as files, user data sits in a database that is asked the same things often, and the system must not go down.',
    acceptableDowntime: 'No downtime: no single point of failure allowed',
    concepts: ['CDN + S3', 'Cache-aside', 'ASG', 'Multi-AZ'],
    lesson:
      'A real-world web pattern: CloudFront absorbs load at the edge, S3 stores photos, web servers run behind an ALB, ElastiCache lowers the database work, and RDS Multi-AZ guards against failure.',
    hint: 'Route 53 → CloudFront → ALB → EC2 (ASG), then branch to S3 and to ElastiCache → RDS Multi-AZ',
  },
  'ref-shared-files': {
    title: 'CMS with shared files across servers',
    story:
      'A news site runs on several servers that must all see the same uploaded files as an ordinary folder (not objects), and no machine may be a single point of failure.',
    acceptableDowntime: 'No downtime: no single point of failure allowed',
    concepts: ['EFS', 'Shared file system', 'ASG', 'RDS Multi-AZ'],
    lesson:
      'When several instances need to read and write the same files, mount EFS on all of them (S3 is an object store, not a file system). The cost per unit is much higher than S3, so use it only when needed.',
    hint: 'Route 53 → ALB → m6i.large (ASG 2–4), then connect to EFS and RDS Multi-AZ',
  },
  'ref-ingest': {
    title: 'Ingesting data from many devices',
    story:
      'Tens of thousands of sensors send data over TCP at the same time. The system must keep up, hold the data in a queue, then write it to a database and keep the raw files in S3.',
    acceptableDowntime: 'Should not go down',
    concepts: ['NLB', 'Ingestion', 'SQS', 'DynamoDB + S3'],
    lesson:
      'High-volume ingestion usually starts with an NLB (TCP, very high load) feeding compute that can grow, then holds work in a queue before writing to storage. The intake and the storage can then grow separately.',
    hint: 'Route 53 → NLB → m6i.large (ASG 2–20) → SQS → Lambda → DynamoDB and S3',
  },
  'sec-ddos': {
    title: 'The site is under a DDoS attack',
    story:
      'Your site has become the target of a group flooding it with traffic. 95% of all requests are attacks, and the real users are only a few thousand. Fighting it by adding machines alone would blow the budget.',
    acceptableDowntime: 'Should not go down',
    concepts: ['DDoS', 'Shield', 'Volumetric attack', 'CloudFront'],
    lesson:
      'A volumetric attack should be filtered at the very front by Shield before it reaches the system, not absorbed and then met with more machines, which costs far more and the ALB has its own limit. Uptime counts real users only.',
    hint: 'Route 53 → Shield → CloudFront → ALB → t3.small (ASG 2–8) → RDS. Try removing Shield and see whether the ALB survives.',
  },
  'sec-waf': {
    title: 'Bots sending junk requests',
    story:
      'The site is hit by bots and scripts sending requests that look like real users. 95% of the traffic is not human. Shield does not help much because this is not a plain flood.',
    acceptableDowntime: 'Should not go down',
    concepts: ['WAF', 'Application attack', 'Bots', 'Layer 7'],
    lesson:
      'WAF filters application-level (layer 7) requests better than Shield. Put it in front of the load balancer so the ALB and servers see only requests that passed. It costs less than scaling up to take the junk.',
    hint: 'Route 53 → WAF → ALB → t3.small (ASG 2–20) → RDS Multi-AZ',
  },
  'sec-auth': {
    title: 'An API that needs a login',
    story:
      'A banking app API must only be called by users who have logged in, but scripts with no identity at all send 90% of the traffic. API Gateway can only take tens of thousands.',
    acceptableDowntime: 'Should not go down',
    concepts: ['Cognito', 'Authentication', 'API Gateway', 'Unauthenticated requests'],
    lesson:
      'Checking identity before the backend with Cognito drops anonymous requests at the front, so they never use up API Gateway, Lambda or the database (in this game Cognito stops 80% of requests with no identity).',
    hint: 'Route 53 → Cognito → API Gateway → Lambda → DynamoDB',
  },
  'sec-encrypt': {
    title: 'Encrypt customer data with KMS',
    story:
      'The system stores customer data and ID card documents. A rule says stored data must be encrypted with keys whose access can be controlled, and no single point of failure is allowed.',
    acceptableDowntime: 'No downtime: no single point of failure allowed',
    concepts: ['KMS', 'Encryption at rest', 'S3', 'RDS Multi-AZ'],
    lesson:
      'KMS keeps and controls the keys that S3 and RDS use to encrypt stored data. Every encrypt or decrypt is a call to KMS, which has a quota per second, so it counts as part of your traffic (in this game KMS receives the requests the app sends it, like any other service).',
    hint: 'Route 53 → ALB → t3.small (ASG 2–6), then connect to RDS Multi-AZ, S3 and KMS',
  },
  'sec-secrets': {
    title: 'Keep database passwords in Secrets Manager',
    story:
      'The team once hard-coded a database password in Lambda code and it leaked to GitHub. Now it must move to Secrets Manager and Lambda must fetch it at run time.',
    acceptableDowntime: 'Should not go down',
    concepts: ['Secrets Manager', 'Credentials', 'Aurora', 'Least privilege'],
    lesson:
      'Never hard-code secrets. Keep them in Secrets Manager and fetch them at run time. Calls have a quota and a cost, so cache the secret inside Lambda instead of calling on every request.',
    hint: 'Route 53 → API Gateway → Lambda, then connect to Secrets Manager and Aurora',
  },
  'sec-layered': {
    title: 'Defense in depth',
    story:
      'A ticket system is under attack: 90% of traffic is junk requests. You must filter at the edge, use a CDN to lower the load, separate the tiers, encrypt data and allow no single point of failure. Use everything you have learned.',
    acceptableDowntime: 'No downtime: no single point of failure allowed',
    concepts: ['Defense in depth', 'Shield + WAF', 'KMS', 'Multi-AZ'],
    lesson:
      'Security does not come from one piece but from layers stacked together: Shield and WAF filter at the edge, CloudFront lowers the load, ALB and ASG spread the work, Multi-AZ guards against failure, and KMS encrypts stored data.',
    hint: 'Route 53 → Shield → WAF → CloudFront → ALB → t3.small (ASG 2–6) → RDS Multi-AZ and KMS',
  },
}

/** The scenario with its words in the chosen language. Numbers and rules are untouched. */
export function localizeScenario(scenario: Scenario, lang: Lang): Scenario {
  if (lang === 'th') return scenario
  const text = SCENARIO_EN[scenario.id]
  return text === undefined ? scenario : { ...scenario, ...text }
}
