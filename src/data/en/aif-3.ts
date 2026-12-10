import type { ServiceEn } from './services-1'
import { AIF_SERVICES_EN_1, SCOPE_META_EN } from './aif-1'
import { AIF_SERVICES_EN_2 } from './aif-2'

export { SCOPE_META_EN }

/** English text for the last AIF-C01 services (Management and Billing), merged with the earlier parts. */
const AIF_SERVICES_EN_3: Record<string, ServiceEn> = {
  cloudtrail: {
    description: 'Records who called which API and when (audit trail)',
    answer:
      'Records every API call in the AWS account, such as who called Bedrock, who changed a guardrail or who deleted a model. Used for auditing, investigating incidents and proving compliance.',
    hint: '"Who did what, and when" = CloudTrail',
    examTips: 'CloudTrail = audit of API calls · CloudWatch = metrics and logs · Config = does the configuration follow the rules?',
  },
  cloudwatch: {
    description: 'View metrics and logs and set alarms; can store prompt and response logs',
    answer:
      'A monitoring service that collects metrics and logs, with alarms and dashboards. Use it to watch Bedrock latency and token counts, and turn on model invocation logging to keep prompts and responses in CloudWatch Logs or S3.',
    hint: 'If the question says "must log every prompt and answer" or "look at metrics", think CloudWatch.',
    examTips: 'Audit trails and logging of AI use are in task 5.1.',
  },
  config: {
    description: 'Records resource configuration and checks whether it follows the rules',
    answer:
      'Keeps the configuration history of AWS resources and checks them continuously against Config rules, for example every SageMaker endpoint must be encrypted or a bucket must not be public. It alerts you when a resource breaks a rule.',
    hint: 'If the question says "check that configuration follows policy at all times", answer Config.',
    examTips: 'The exam guide names Config as a service that helps governance and compliance in task 5.2.',
  },
  'trusted-advisor': {
    description: 'Checks the account against best practices for cost, security and performance',
    answer:
      'Checks the AWS account and gives recommendations in 5 categories: cost optimization, performance, security, fault tolerance and service limits, such as unused resources or security groups that are too open.',
    hint: 'If the question says "want best-practice advice for the whole account", answer Trusted Advisor.',
    examTips: 'Trusted Advisor checks the whole account automatically · Well-Architected Tool reviews one workload at a time by answering questions.',
  },
  'well-architected-tool': {
    description: 'Reviews a workload against the Well-Architected Framework, including the ML Lens and GenAI Lens',
    answer:
      'A console tool that reviews a workload with questions across the 6 pillars of the Well-Architected Framework. You can use specialised lenses such as the Machine Learning Lens and the Generative AI Lens, and get a list of risks with an improvement plan.',
    hint: 'If the question says "review a GenAI architecture against AWS best practices", answer the Well-Architected Tool.',
    examTips: 'Choosing a model that is small enough and using energy-efficient chips matches the sustainability pillar.',
  },

  budgets: {
    description: 'Set a budget and get alerts when cost or usage is close to going over',
    answer:
      'Define a budget for cost, usage or Savings Plans, then alert by email or SNS when actual or forecast values pass the threshold. A budget action can stop resources automatically.',
    hint: 'If the question says "alert when Bedrock cost goes over X dollars a month", answer Budgets.',
    examTips: 'Budgets alerts in advance · Cost Explorer looks back and forecasts.',
  },
  'cost-explorer': {
    description: 'View past cost charts and forecast future cost',
    answer:
      'A cost analysis tool that looks back up to 13 months and forecasts ahead. You can filter by service, account or tag, for example to see why Bedrock or SageMaker AI cost went up.',
    hint: 'If the question says "analyse where the cost comes from", answer Cost Explorer.',
    examTips: 'Most GenAI cost comes from the number of tokens, Provisioned Throughput and the instances hosting models.',
  },
}

/** English text for every AIF-C01 service, keyed by service id. */
export const AIF_SERVICES_EN: Readonly<Record<string, ServiceEn>> = {
  ...AIF_SERVICES_EN_1,
  ...AIF_SERVICES_EN_2,
  ...AIF_SERVICES_EN_3,
}
