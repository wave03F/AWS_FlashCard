/** English text for CLF-C02 services: Compute, Storage, Database, Analytics and the first Networking entries. */
export interface ServiceEn {
  description: string
  answer: string
  hint: string
  examTips?: string
}

export const SERVICES_EN_1: Record<string, ServiceEn> = {
  ec2: {
    description: 'Virtual servers (virtual machines) you can start and stop on demand',
    answer:
      'A virtual server in the cloud. You choose the instance type, OS and size, pay as you go, and scale with Auto Scaling.',
    hint: 'If the question says "must control the OS" or "lift-and-shift an existing server to the cloud", think EC2.',
    examTips:
      'Know the pricing models: On-Demand (most flexible), Reserved (1-3 year commitment, up to 72% cheaper), Spot (up to 90% cheaper but can be reclaimed), Dedicated Host (for licences tied to hardware).',
  },
  lambda: {
    description: 'Runs your code in response to events with no servers to manage. You pay per invocation and run time.',
    answer:
      'A serverless compute service that runs a function when a trigger fires (S3, API Gateway, EventBridge). There are no servers to manage, it scales automatically, and you pay nothing when it is not invoked.',
    hint: 'Think of short tasks that react to an event, such as resizing an image the moment it is uploaded to S3.',
    examTips:
      'Maximum timeout is 15 minutes. If a question describes a job that runs longer, the answer is EC2, ECS or Fargate, not Lambda.',
  },
  ecs: {
    description: "AWS's own container management service, not based on Kubernetes",
    answer:
      'A container orchestrator built by AWS for running Docker containers as tasks and services. You can pick the EC2 launch type (you manage the machines) or Fargate (you do not).',
    hint: 'Want to run Docker but do not want to learn Kubernetes? Choose ECS.',
    examTips: 'Exam questions often compare ECS (AWS proprietary) with EKS (standard Kubernetes).',
  },
  eks: {
    description: 'Managed Kubernetes that follows the open-source standard',
    answer:
      'A managed Kubernetes control plane where AWS handles upgrades and high availability. You can use standard Kubernetes manifests and tooling directly.',
    hint: 'If the question says "the team already uses Kubernetes" or "migrating on-premises Kubernetes", answer EKS.',
    examTips: 'Choose EKS when the question stresses portability across clouds, because it is standard Kubernetes.',
  },
  fargate: {
    description: 'Runs containers serverlessly, with no EC2 machines to manage',
    answer:
      'A serverless compute engine for containers, used with ECS or EKS. AWS provisions and patches the machines for you, and you pay for the vCPU and memory each task uses.',
    hint: 'Fargate is not an orchestrator. It is the "engine" underneath ECS/EKS.',
    examTips:
      'The clue in the question is "do not want to manage servers" + "containers". The answer is Fargate, not the EC2 launch type.',
  },
  'elastic-beanstalk': {
    description: 'A PaaS: upload your code and it builds the whole infrastructure for you',
    answer:
      'A Platform as a Service that takes your code (Java, .NET, Node.js, Python, PHP, Ruby, Go, Docker) and automatically sets up EC2, a load balancer, Auto Scaling and monitoring.',
    hint: 'Developers who want to focus on code and not set up infrastructure: Beanstalk fits.',
    examTips:
      'The service itself is free and you only pay for the resources it creates. You can still SSH into the underlying EC2 instances (unlike Lambda).',
  },
  lightsail: {
    description: 'Ready-made servers at a fixed monthly price, good for small projects and beginners',
    answer:
      'A simple VPS service that bundles compute, storage and networking into a predictable monthly price, with ready blueprints such as WordPress and LAMP.',
    hint: 'The clues are "simplest" + "predictable price" + "user has no cloud experience".',
    examTips: 'Do not confuse it with EC2. Lightsail is about simplicity and fixed pricing, not maximum flexibility.',
  },
  'aws-batch': {
    description: 'Queues and runs large batch processing jobs, provisioning the machines for you',
    answer:
      'A service that runs thousands of batch computing jobs by managing the job queue and automatically choosing the right compute environment size. It can use Spot Instances to cut cost.',
    hint: 'Research, film rendering, or overnight data processing that does not need an immediate response.',
    examTips: 'Unlike Lambda with its 15-minute limit, Batch supports jobs that run for many hours.',
  },
  outposts: {
    description: "Puts AWS hardware racks in the customer's own data center",
    answer:
      'A hybrid service where AWS ships a rack with services such as EC2 and EBS to the customer site. It uses the same APIs as the cloud and supports workloads needing low latency or data residency.',
    hint: 'The data must stay in our building by law, but we still want to use the AWS API.',
    examTips: 'Clues: "on-premises" + "must use the same AWS services" + "needs very low latency".',
  },
  wavelength: {
    description: "Places AWS services inside mobile carriers' 5G networks",
    answer:
      'Wavelength Zones embed AWS compute and storage at the edge of 5G networks, giving mobile apps single-digit-millisecond latency.',
    hint: 'Mobile AR/VR games, or connected cars that must respond very fast.',
    examTips:
      'Remember the pairs: Outposts = inside the customer data center, Wavelength = inside the 5G network, Local Zones = close to big cities.',
  },
  ecr: {
    description: 'A private Docker/container image store that AWS runs for you',
    answer:
      'A managed container registry to store, manage and share container images. Images are encrypted automatically, can be scanned for vulnerabilities (with Inspector), and can be pulled straight into ECS, EKS or Fargate.',
    hint: 'ECR is the "warehouse for images", while ECS/EKS are the "people who take the image and run it".',
    examTips: 'If the question asks "where do you store container images?", answer ECR, not S3 or ECS.',
  },

  s3: {
    description: 'Unlimited object storage for files, accessed over HTTP',
    answer:
      'Object storage that keeps data as objects in buckets, with 99.999999999% (11 nines) durability. It supports versioning, lifecycle policies, encryption and static website hosting.',
    hint: 'Image files, videos, backups or a data lake: always think S3 first.',
    examTips:
      'Know the storage classes: Standard, Intelligent-Tiering (unknown access pattern), Standard-IA, One Zone-IA, Glacier, Glacier Deep Archive (cheapest, slowest to retrieve).',
  },
  ebs: {
    description: 'A virtual block hard drive attached to one EC2 instance in a single AZ',
    answer:
      'A block storage volume attached to an EC2 instance, used as a system disk or database disk. Data persists when the instance is stopped, and snapshots are stored in S3.',
    hint: 'Like a hard drive plugged into one machine, not a file store shared by many machines.',
    examTips:
      'EBS is tied to a single Availability Zone. If the question needs a shared file system for many machines, answer EFS.',
  },
  efs: {
    description: 'A shared NFS file system that many instances can mount at once, across AZs',
    answer:
      'Managed NFS file storage for Linux that many EC2 instances can mount at the same time across Availability Zones, and it grows automatically.',
    hint: 'The clues are "shared file system" or "several machines must read and write the same files".',
    examTips: 'EFS = Linux/NFS, FSx for Windows File Server = Windows/SMB.',
  },
  's3-glacier': {
    description: 'Very cheap long-term storage for data that is almost never read',
    answer:
      'Storage classes for long-term archive. They have the lowest price per GB in the S3 family, in exchange for retrieval times from milliseconds to many hours.',
    hint: 'Documents the law says to keep for 7 years but almost nobody opens.',
    examTips:
      'Glacier Instant Retrieval (milliseconds), Flexible Retrieval (minutes to hours), Deep Archive (12-48 hours, cheapest).',
  },
  'storage-gateway': {
    description: 'A bridge that connects on-premises storage to storage on AWS',
    answer:
      'A hybrid storage service that installs an appliance on-site so existing systems see AWS as a file share (File Gateway), a tape library (Tape Gateway) or an iSCSI volume (Volume Gateway).',
    hint: 'You want to stop using backup tapes, but the existing backup software cannot be changed.',
    examTips: 'The clue is "hybrid" + "existing systems in the data center must use cloud storage without changing the app".',
  },
  'snow-family': {
    description: 'Hardware devices shipped to the customer to copy data on, then sent back to AWS',
    answer:
      'Offline data transfer devices: Snowcone (small, about 8-14 TB), Snowball Edge (tens of TB up to about 80 TB, with compute), Snowmobile (a truck-sized container at 100 PB scale).',
    hint: 'When data is so big that sending it over the internet takes months, shipping physical devices is faster.',
    examTips:
      'If the question says bandwidth is limited or there is no internet at the site, answer Snow Family, not Direct Connect.',
  },
  fsx: {
    description: 'Managed file systems for Windows, Lustre, NetApp and OpenZFS',
    answer:
      'A file system service with several flavours: FSx for Windows File Server (SMB, Active Directory), FSx for Lustre (high-performance HPC), FSx for NetApp ONTAP and FSx for OpenZFS.',
    hint: 'You need an SMB share for Windows apps, or a very fast file system for HPC work.',
    examTips: 'FSx for Lustre = machine learning / HPC, FSx for Windows = SMB + AD integration.',
  },
  'aws-backup': {
    description: 'Set backup policies from one place, covering many AWS services',
    answer:
      'A centralised backup service that creates backup plans (schedule + retention) for EBS, EC2, RDS, DynamoDB, EFS, FSx, S3 and Storage Gateway in one place. It supports cross-account and cross-region backups.',
    hint: 'Instead of setting up snapshots service by service, let AWS Backup control everything with one policy.',
    examTips: 'The clue is "centralize and automate backups across AWS services". The answer is AWS Backup.',
  },
  'elastic-disaster-recovery': {
    description: 'Continuously replicates servers to AWS so you can recover in minutes',
    answer:
      'A disaster recovery service that does block-level replication of servers (on-premises or another cloud) into a low-cost staging area on AWS, then launches them as EC2 instances right away when disaster strikes. It gives an RPO of seconds and an RTO of minutes.',
    hint: 'Formerly CloudEndure Disaster Recovery. It uses the same technology as Application Migration Service.',
    examTips:
      'If the question needs "low RPO/RTO" and "recover on-premises servers on AWS", answer Elastic Disaster Recovery.',
  },

  rds: {
    description: 'A managed relational database where AWS handles patching and backups',
    answer:
      'A managed relational database supporting MySQL, PostgreSQL, MariaDB, Oracle, SQL Server and Aurora. It has automated backups, Multi-AZ for high availability and Read Replicas to spread read load.',
    hint: 'You need SQL and table schemas but do not want to run the database server yourself.',
    examTips:
      'The exam likes to separate Multi-AZ (for availability, synchronous, not used for reads) from Read Replicas (for performance, asynchronous).',
  },
  aurora: {
    description: 'An AWS relational database compatible with MySQL and PostgreSQL',
    answer:
      'A cloud-native relational database up to 5x faster than standard MySQL and 3x faster than PostgreSQL. It keeps 6 copies of data across 3 AZs and has an Aurora Serverless mode that adjusts capacity automatically.',
    hint: 'You want higher performance and durability than regular RDS but still use your existing MySQL/PostgreSQL.',
    examTips: 'Aurora Serverless suits workloads with unpredictable or occasional traffic.',
  },
  dynamodb: {
    description: 'A key-value NoSQL database with millisecond responses and no servers',
    answer:
      'A serverless NoSQL key-value and document database that scales without limit with single-digit millisecond latency. It has Global Tables for multi-region and DAX for microsecond caching.',
    hint: 'The clues are "NoSQL", "key-value", "serverless database" or "must handle huge traffic spikes".',
    examTips:
      'DynamoDB is already serverless and multi-AZ with no setup, unlike RDS where you must choose Multi-AZ.',
  },
  elasticache: {
    description: 'Managed in-memory cache for Redis and Memcached',
    answer:
      'An in-memory cache that reduces database load and latency. It supports Redis (with persistence, replication, pub/sub) and Memcached (simple, scales horizontally).',
    hint: 'If the database is read repeatedly with the same query, keep the result in a cache.',
    examTips: 'Questions that mention a "session store" or "reduce latency of repeated reads" usually answer ElastiCache.',
  },
  redshift: {
    description: 'A data warehouse for analysing large datasets with SQL',
    answer:
      'A petabyte-scale data warehouse that stores data in columns and processes it in parallel (MPP). It suits OLAP, business intelligence and reporting.',
    hint: 'The clues are "data warehouse", "analytics", "BI" or "reports from many years of historical data".',
    examTips:
      'Redshift = OLAP (analysis), RDS/Aurora = OLTP (day-to-day transactions). The exam likes to make you tell these apart.',
  },
  neptune: {
    description: 'A graph database for data where the relationships between things matter',
    answer:
      'A managed graph database supporting Gremlin, openCypher and SPARQL. It suits social networks, recommendation engines, knowledge graphs and fraud detection from relationship networks.',
    hint: 'If the question mentions "complex relationships" or "graph", answer Neptune.',
    examTips: 'Remember the pair: graph database = Neptune.',
  },
  documentdb: {
    description: 'A document database compatible with MongoDB',
    answer:
      'A managed document database that supports the MongoDB API and existing drivers, stores data as JSON documents, and separates compute from storage so each scales independently.',
    hint: 'The team already uses MongoDB and wants to stop running the servers.',
    examTips: 'Remember the pair: MongoDB-compatible = DocumentDB.',
  },
  qldb: {
    description: 'A ledger database that records every change and cannot be altered afterwards',
    answer:
      'A ledger database that keeps an immutable journal and can be verified with cryptographic hashes. It suits financial audit trails and the history of data changes.',
    hint: 'The clues are "immutable", "verifiable history", "history that cannot be edited", with a single owner of the system.',
    examTips: 'QLDB has one central authority, unlike Managed Blockchain where several parties take part.',
  },

  athena: {
    description: 'Query files in S3 with SQL straight away, with no servers to set up',
    answer:
      'A serverless interactive query service that runs SQL directly on data in S3 (CSV, JSON, Parquet) without loading it into a database first. You pay for the amount of data scanned.',
    hint: 'You have a pile of logs or files in S3 and want to ask SQL questions right now? Use Athena.',
    examTips: 'The clue is "serverless" + "SQL" + "S3". Athena is not a data warehouse like Redshift.',
  },
  emr: {
    description: 'Ready-made big data clusters for Hadoop and Spark',
    answer:
      'A managed big data platform that runs open-source frameworks such as Apache Spark, Hadoop, Hive and Presto on EC2 clusters (or EMR Serverless) to process large datasets.',
    hint: 'Formerly Elastic MapReduce. If the question mentions Hadoop or Spark, think EMR.',
    examTips: 'Remember the pairs: Hadoop/Spark = EMR, SQL on S3 = Athena, serverless ETL = Glue.',
  },
  glue: {
    description: 'A serverless ETL service with a central Data Catalog',
    answer:
      'A serverless data integration service that discovers data (crawlers), stores schemas in the Glue Data Catalog, and runs ETL jobs to transform and move data into a data lake or data warehouse.',
    hint: 'Glue is the "glue" that pulls data from many sources, transforms it and joins it together.',
    examTips: 'The clue is "ETL (extract, transform, load)" or "data catalog". The answer is Glue.',
  },
  opensearch: {
    description: 'Text search and real-time log analytics (successor to Elasticsearch)',
    answer:
      'A managed service for OpenSearch (and legacy Elasticsearch) used for full-text search, log analytics and observability, with OpenSearch Dashboards.',
    hint: 'Formerly Amazon Elasticsearch Service. Think a product search box on a website, or real-time log analysis.',
    examTips: 'The clue is "search", "log analytics" or "Elasticsearch". The answer is OpenSearch Service.',
  },
  quicksight: {
    description: 'A BI tool that builds dashboards and charts from data',
    answer:
      'A serverless business intelligence service that builds interactive dashboards and reports. It pulls from S3, Athena, Redshift, RDS and other sources, lets you ask questions in natural language, and charges per user.',
    hint: 'An executive wants to see a sales chart. The data is in Redshift, and the picture shown comes from QuickSight.',
    examTips:
      'The clue is "visualization", "dashboard" or "BI". The answer is QuickSight (the latest exam guide calls it Amazon Quick).',
  },

  vpc: {
    description: 'Our own private network in AWS, where we choose the IP range and subnets',
    answer:
      'A logically isolated virtual network where you define the CIDR block, public/private subnets, route tables, Internet Gateway and security controls yourself.',
    hint: 'A VPC belongs to one Region, and a subnet can live in only one AZ.',
    examTips: 'A VPC itself is free, but NAT Gateway, VPN and data transfer cost money.',
  },
  'security-groups': {
    description: 'An instance-level firewall that remembers connection state (stateful)',
    answer:
      'A virtual firewall attached to an instance ENI. It only has allow rules and is stateful: once inbound traffic is allowed, the reply goes out automatically.',
    hint: 'A Security Group is the "bodyguard of one machine", while a NACL is the "guard at the entrance of the subnet".',
    examTips:
      'Security Groups only have allow rules and no deny. If the question needs to block a specific IP, use a Network ACL.',
  },
  nacls: {
    description: 'A subnet-level firewall that is stateless and can deny traffic',
    answer:
      'A traffic control layer attached to a subnet. It supports both allow and deny, evaluates rules in numbered order, and is stateless, so inbound and outbound rules must be written separately.',
    hint: 'To block an attacking IP for the whole subnet, use a NACL.',
    examTips:
      'Know this cold: SG = stateful, instance-level, allow only / NACL = stateless, subnet-level, allow + deny.',
  },
  'route-53': {
    description: 'DNS and domain registration, with traffic routing policies and health checks',
    answer:
      'Managed DNS that translates domain names to IPs. It supports many routing policies (simple, weighted, latency, failover, geolocation, multivalue), domain registration and health checks.',
    hint: 'The name 53 comes from the DNS port, which is port 53.',
    examTips:
      'Disaster recovery questions that need an automatic switch to a backup region usually answer Route 53 failover routing.',
  },
  cloudfront: {
    description: 'A CDN that caches content at edge locations worldwide to reduce latency',
    answer:
      'A Content Delivery Network that delivers files and content through more than 400 edge locations, reducing latency for end users. It supports HTTPS, Origin Access Control and integrates with AWS Shield/WAF.',
    hint: 'Users are worldwide but the origin is in one region: put CloudFront in front to cache close to users.',
    examTips:
      'CloudFront reduces data transfer cost from the origin and gives first-layer DDoS protection together with Shield Standard.',
  },
  elb: {
    description: 'Spreads traffic across targets in several AZs and checks target health',
    answer:
      'A load balancing service with 4 types: Application Load Balancer (HTTP/HTTPS, layer 7), Network Load Balancer (TCP/UDP layer 4, high performance), Gateway Load Balancer (for appliances) and Classic Load Balancer (legacy).',
    hint: 'ALB for web and path-based routing; NLB when you need a static IP or very high throughput.',
    examTips: 'ELB runs health checks and spreads load across AZs, so it is a key part of high availability.',
  },
  'api-gateway': {
    description: 'The front door for APIs, handling auth, throttling and caching',
    answer:
      'A managed service to create and publish REST, HTTP and WebSocket APIs. It supports authorization, request throttling, caching, versioning and connects directly to Lambda.',
    hint: 'The typical serverless architecture is API Gateway + Lambda + DynamoDB.',
    examTips: 'The clue is "expose an API serverlessly" or "must limit the call rate (throttle)".',
  },
  'direct-connect': {
    description: 'A dedicated line from a data center to AWS that does not use the internet',
    answer:
      'A dedicated private network connection between on-premises and AWS. It gives steady bandwidth and consistent latency and does not travel over the public internet.',
    hint: 'The clue is "consistent network performance" or "needs high, stable bandwidth in the long term".',
    examTips:
      'Direct Connect takes weeks to months to set up. If the question needs it today, answer Site-to-Site VPN.',
  },
  'site-to-site-vpn': {
    description: "An encrypted tunnel over the internet linking a company network to a VPC",
    answer:
      'An IPsec VPN tunnel that connects the on-premises network to a VPC over the internet. It can be set up in minutes and costs little, but performance depends on the internet.',
    hint: 'A quick, cheaper alternative to Direct Connect, or a backup for Direct Connect.',
    examTips: 'If the question needs hybrid connectivity "quickly and cheaply", answer VPN, not Direct Connect.',
  },
}
