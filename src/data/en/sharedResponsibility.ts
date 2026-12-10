/** English text for the Shared Responsibility data. Lists keep the order of the Thai originals. */

export const CUSTOMER_LABEL_EN = 'Customer'
export const SHARED_LABEL_EN = 'Shared'

export const SRM_SIDES_EN: { title: string; points: string[] }[] = [
  {
    title: 'AWS is responsible for “Security OF the cloud”',
    points: [
      'Physical security of the data centers: fences, guards, cameras, building access',
      'The hardware, servers, storage and network devices behind the services',
      'Global infrastructure: Regions, Availability Zones and edge locations',
      'Low-level software: the host OS and the hypervisor (virtualization layer)',
      'Destroying disks that reach end of life (media decommissioning)',
      'Power, cooling, and fire and flood protection (environmental controls)',
    ],
  },
  {
    title: 'The customer is responsible for “Security IN the cloud”',
    points: [
      'All of the customer’s own data, including classifying it and choosing encryption',
      'IAM: users, groups, roles, permissions, MFA and access key rotation',
      'The guest OS on EC2: patches, updates and any extra software installed',
      'The code and applications you run',
      'Network and firewall configuration: security groups, network ACLs, route tables',
      'Client-side, server-side and in-transit (TLS) data encryption',
    ],
  },
]

export const SRM_CONTROL_TYPES_EN: { detail: string }[] = [
  {
    detail:
      'The customer takes these over from AWS without doing anything, for example the physical and environmental controls of the data center',
  },
  {
    detail:
      'Both sides do the same kind of work, each in a different layer: Patch management, Configuration management and Awareness & training',
  },
  {
    detail:
      'The customer does these alone, depending on the apps and services used, for example routing and separating data zones (zone security) inside your own system',
  },
]

export const SHARED_CONTROLS_EN: { aws: string; customer: string }[] = [
  {
    aws: 'Patches infrastructure vulnerabilities in the host OS and hypervisor',
    customer: 'Patches its own guest OS and applications',
  },
  {
    aws: 'Maintains the configuration of infrastructure devices',
    customer: 'Configures its own guest OS, databases and applications',
  },
  {
    aws: 'Trains AWS employees',
    customer: 'Trains its own employees',
  },
]

export const SERVICE_MODEL_ROWS_EN: string[] = [
  'Data center, hardware and hypervisor',
  'OS patches on the machines running the service',
  'Database engine / runtime patches',
  'Code and applications',
  'Access permissions (IAM, policies)',
  'Data and the choice of encryption',
]

export const RESPONSIBILITY_ITEMS_EN: Record<string, { task: string; why: string }> = {
  'srm-physical': {
    task: 'Keep the data center physically secure',
    why: 'Customers cannot enter AWS data centers anyway. This is part of security OF the cloud and is an inherited control.',
  },
  'srm-hardware': {
    task: 'Maintain and replace failed server hardware',
    why: 'The hardware behind every service belongs to AWS. Customers never touch the physical machines.',
  },
  'srm-hypervisor': {
    task: 'Patch the hypervisor that runs EC2',
    why: 'The hypervisor sits below the customer’s instance. It is the virtualization layer that AWS maintains.',
  },
  'srm-global-infra': {
    task: 'Operate the network between Regions and Availability Zones',
    why: 'All of the global infrastructure is AWS’s responsibility.',
  },
  'srm-decommission': {
    task: 'Securely destroy old disks that are retired',
    why: 'Media decommissioning happens inside AWS data centers and follows AWS standards.',
  },
  'srm-rds-patch': {
    task: 'Patch the database engine and OS of Amazon RDS',
    why: 'RDS is a managed service. AWS applies the patches and the customer only picks a maintenance window.',
  },
  'srm-lambda-runtime': {
    task: 'Patch the OS and runtime that Lambda uses to run code',
    why: 'Lambda is an abstracted service. Customers never see the servers.',
  },
  'srm-environment': {
    task: 'Backup power and cooling for the data center',
    why: 'Environmental controls are inherited controls that the customer takes over from AWS.',
  },
  'srm-guest-os': {
    task: 'Patch the guest OS on an EC2 instance',
    why: 'EC2 is IaaS, so everything from the guest OS upward belongs to the customer. AWS does not log in to your instance.',
  },
  'srm-sg': {
    task: 'Configure security groups and network ACLs',
    why: 'AWS provides the tools, but opening and closing ports is the customer’s own configuration.',
  },
  'srm-iam': {
    task: 'Create IAM users, assign permissions and enforce MFA',
    why: 'Managing identities and permissions in the account is entirely the customer’s job.',
  },
  'srm-data': {
    task: 'Classify the data stored in S3',
    why: 'Data always belongs to the customer, whichever service is used.',
  },
  'srm-bucket-policy': {
    task: 'Stop an S3 bucket from being public',
    why: 'Bucket policies and Block Public Access are settings the customer must manage.',
  },
  'srm-encrypt': {
    task: 'Choose to turn on encryption for data stored in EBS or RDS',
    why: 'AWS offers KMS, but deciding to encrypt and managing who can use the key is the customer’s job.',
  },
  'srm-tls': {
    task: 'Encrypt data in transit with TLS in your own app',
    why: 'Network traffic protection on the application side belongs to the customer.',
  },
  'srm-app-code': {
    task: 'Fix vulnerabilities in your Lambda function code',
    why: 'Even though Lambda is serverless, the code you upload is still yours.',
  },
  'srm-access-keys': {
    task: 'Rotate the access keys of an IAM user',
    why: 'Credentials in the account are the customer’s responsibility.',
  },
  'srm-antivirus': {
    task: 'Install and update antivirus on EC2',
    why: 'Software installed on the guest OS belongs to the customer.',
  },
  'srm-patch-mgmt': {
    task: 'Patch management (looking at the whole stack from hypervisor to app)',
    why: 'Shared control: AWS patches the infrastructure, and the customer patches the guest OS and its own apps.',
  },
  'srm-config-mgmt': {
    task: 'Configuration management',
    why: 'Shared control: AWS configures infrastructure devices, and the customer configures the OS, databases and apps.',
  },
  'srm-training': {
    task: 'Security awareness & training',
    why: 'Shared control: AWS trains AWS staff, and the customer trains its own staff.',
  },
}

export const SRM_EXAM_TIPS_EN: string[] = [
  '“OF the cloud” = AWS and “IN the cloud” = the customer. Exams like to swap these two phrases.',
  'The more managed a service is, the more AWS takes on: on EC2 you patch the OS yourself, but AWS patches RDS and Lambda for you.',
  'Data, IAM and permission settings always belong to the customer, for every service, with no exception.',
  'Remember the 3 shared controls: Patch management, Configuration management, Awareness & training.',
  'If the question asks for evidence that AWS has done its own part, such as SOC/ISO reports, answer AWS Artifact.',
]

export const SRM_CONCEPT_PAIRS_EN: Record<string, { meaning: string }> = {
  'srm-c-of': { meaning: 'AWS’s part: data centers, hardware, hypervisor and global infrastructure' },
  'srm-c-in': { meaning: 'The customer’s part: data, IAM, guest OS, apps and network configuration' },
  'srm-c-inherited': {
    meaning: 'Fully taken over by the customer from AWS, such as physical and environmental controls',
  },
  'srm-c-shared': {
    meaning: 'Both sides do the same work in different layers. There are 3: patch, configuration, training',
  },
  'srm-c-customer-specific': {
    meaning: 'Done by the customer alone, such as separating zones and routing data inside your own system',
  },
  'srm-c-patch': { meaning: 'AWS patches the infrastructure. The customer patches the guest OS and apps' },
  'srm-c-config': {
    meaning: 'AWS configures infrastructure devices. The customer configures the OS, databases and apps',
  },
  'srm-c-training': { meaning: 'Each side trains its own employees' },
  'srm-c-artifact': {
    meaning: 'Where you download compliance reports (SOC, ISO) that prove AWS has done its own part',
  },
}

export const SRM_SERVICE_PAIRS_EN: Record<string, { meaning: string }> = {
  'srm-s-ec2': {
    meaning: 'The customer patches the guest OS, installs software and sets up security groups',
  },
  'srm-s-rds': {
    meaning: 'AWS patches the OS and database engine. The customer manages data, DB user permissions and encryption',
  },
  'srm-s-lambda': {
    meaning: 'AWS manages the servers and runtime. The customer manages the code and the execution role',
  },
  'srm-s-s3': {
    meaning: 'AWS manages storage durability. The customer manages the bucket policy and public access',
  },
  'srm-s-dynamodb': {
    meaning: 'There are no servers to patch. The customer manages only the table data and IAM policies',
  },
  'srm-s-beanstalk': {
    meaning: 'AWS can manage and update the platform. The customer manages the uploaded app code',
  },
}
