import type { SupportPlanTier, SupportSeverity } from '../../types'

/** English text for the AWS Support plan data. Lists keep the same order as the Thai originals. */

export const SEVERITY_EN: Record<SupportSeverity, { label: string; example: string }> = {
  'general-guidance': {
    label: 'General question',
    example: 'General guidance: asking how to use a service, or for directional advice',
  },
  'system-impaired': {
    label: 'System impaired',
    example: 'System impaired: a non-production system is partly misbehaving',
  },
  'production-impaired': {
    label: 'Production impaired',
    example: 'Production system impaired: the live system still works but performance has dropped',
  },
  'production-down': {
    label: 'Production down',
    example: 'Production system down: the live system cannot be used',
  },
  'business-critical-down': {
    label: 'Business-critical system down',
    example: 'Business-critical system down: a system the business cannot stop cannot be used',
  },
}

/** English text for one plan. `responseTimes` lists only the severities that have a value. */
export interface PlanEn {
  tagline: string
  price: string
  channels: string
  responseTimes: Partial<Record<SupportSeverity, string>>
  trustedAdvisor: string
  tam: string
  bestFor: string
  highlights: string[]
  examTips: string
}

export const PLANS_EN: Record<SupportPlanTier, PlanEn> = {
  basic: {
    tagline: 'Comes with every AWS account, free, with no technical cases',
    price: 'Free, included in every AWS account',
    channels:
      'You can open cases only about account and billing, and to request service quota increases. For technical questions use documentation, whitepapers and AWS re:Post.',
    responseTimes: {},
    trustedAdvisor: 'Core checks only (service quotas and basic security checks)',
    tam: 'None',
    bestFor: 'Trial accounts, learning, or workloads that can go down without affecting anyone',
    highlights: [
      'You get the AWS Health Dashboard, both the service overview and the view for your own account',
      'You cannot open technical cases, but you can open billing and quota cases',
      'Trusted Advisor shows only core checks',
    ],
    examTips:
      'If the question says "no extra cost" but needs technical help through a case, rule Basic out straight away, because Basic does not allow technical cases.',
  },
  developer: {
    tagline: 'You can start opening technical cases, but answers come by email during business hours only',
    price: 'Minimum 29 USD per month, or 3% of monthly spend, whichever is higher',
    channels:
      'Open cases through the web or email during business hours. One contact person (primary contact). Unlimited cases.',
    responseTimes: {
      'general-guidance': 'Within 24 business hours',
      'system-impaired': 'Within 12 business hours',
    },
    trustedAdvisor: 'Core checks only',
    tam: 'None',
    bestFor: 'Teams experimenting or developing in dev/test that are not yet in production',
    highlights: [
      'Answers during business hours only, not 24/7, with no phone or chat',
      'Architecture guidance is general guidance only',
      'Does not cover the production-down severity',
    ],
    examTips:
      'Remember the pairing: Developer = dev/test only. If the question mentions the word production, always choose Business or above.',
  },
  business: {
    tagline: 'The lowest plan AWS recommends for production, answering 24/7 on every channel',
    price:
      'Minimum 100 USD per month, or a tiered share of spend (10% of the first 10,000 USD, then 7%, 5% and 3% on later bands), whichever is higher',
    channels:
      'Phone, email and chat 24 hours a day, every day. Unlimited contacts, and you can open cases through the AWS Support API.',
    responseTimes: {
      'general-guidance': 'Within 24 hours',
      'system-impaired': 'Within 12 hours',
      'production-impaired': 'Within 4 hours',
      'production-down': 'Within 1 hour',
    },
    trustedAdvisor: 'All checks, and callable through an API',
    tam: 'None',
    bestFor: 'Ordinary production systems that need someone to answer the phone at 3 a.m. but not yet a designated advisor',
    highlights: [
      'Full Trusted Advisor checks, which is the key dividing line from Developer',
      'You may ask about using third-party software with AWS',
      'Has the AWS Support API and AWS Health API for automated data retrieval',
      'Architecture guidance is contextual guidance based on your real use',
    ],
    examTips:
      'The clues that lead to Business are "production down must be answered in 1 hour", "needs 24/7 by phone" or "needs all Trusted Advisor checks", with no mention of a designated advisor.',
  },
  'enterprise-on-ramp': {
    tagline: 'A stepping stone to Enterprise: a pooled TAM and a 30-minute answer for critical cases',
    price: 'Minimum 5,500 USD per month, or a tiered share of spend, whichever is higher',
    channels: 'Phone, email and chat 24 hours a day, every day. Unlimited contacts.',
    responseTimes: {
      'general-guidance': 'Within 24 hours',
      'system-impaired': 'Within 12 hours',
      'production-impaired': 'Within 4 hours',
      'production-down': 'Within 1 hour',
      'business-critical-down': 'Within 30 minutes',
    },
    trustedAdvisor: 'All checks',
    tam: 'Access to a pool of Technical Account Managers, not a single designated person',
    bestFor: 'Organisations that are starting to run important workloads on AWS but are not ready to pay Enterprise prices',
    highlights: [
      'Adds the business-critical system down severity, answered in 30 minutes',
      'You get a shared team of advisors (a pool), unlike Enterprise which has a designated TAM',
      'You get consultative reviews and architecture guidance for your own applications',
      'Includes Infrastructure Event Management once a year',
    ],
    examTips:
      'If the question wants a TAM but says the budget is limited, or names a 30-minute response, the answer is Enterprise On-Ramp, not Enterprise.',
  },
  enterprise: {
    tagline: 'The top tier, with a designated TAM and a 15-minute answer for critical cases',
    price: 'Minimum 15,000 USD per month, or a tiered share of spend, whichever is higher',
    channels: 'Phone, email and chat 24 hours a day, every day, with direct access to senior engineers.',
    responseTimes: {
      'general-guidance': 'Within 24 hours',
      'system-impaired': 'Within 12 hours',
      'production-impaired': 'Within 4 hours',
      'production-down': 'Within 1 hour',
      'business-critical-down': 'Within 15 minutes',
    },
    trustedAdvisor: 'All checks, with a review together with the TAM',
    tam: 'A designated Technical Account Manager for the account',
    bestFor: 'Mission-critical systems the business cannot stop, and organisations that want a designated advisor',
    highlights: [
      'A 15-minute response for critical cases, the fastest of the plans tested',
      'A designated TAM who knows the customer\'s systems and helps plan and review the architecture',
      'Infrastructure Event Management is included in the plan',
      'Includes a Concierge for account and billing questions, and entitlement to a Well-Architected review',
    ],
    examTips:
      'The two words that point straight to Enterprise are "designated TAM" and "15 minutes". If you see either, you hardly need to read the other options.',
  },
}

/** Feature table rows in the same order as the Thai list; `values` lists only the text cells (true/false stay as they are). */
export const FEATURE_ROWS_EN: { label: string; values: Partial<Record<SupportPlanTier, string>> }[] = [
  {
    label: 'Open technical cases',
    values: {
      developer: 'Unlimited cases',
      business: 'Unlimited cases',
      'enterprise-on-ramp': 'Unlimited cases',
      enterprise: 'Unlimited cases',
    },
  },
  {
    label: 'Channels and service hours',
    values: {
      basic: 'Documentation and re:Post',
      developer: 'Web and email, business hours',
      business: 'Phone, chat, email 24/7',
      'enterprise-on-ramp': 'Phone, chat, email 24/7',
      enterprise: 'Phone, chat, email 24/7',
    },
  },
  {
    label: 'Contacts who can open cases',
    values: {
      basic: '—',
      developer: '1 person',
      business: 'Unlimited',
      'enterprise-on-ramp': 'Unlimited',
      enterprise: 'Unlimited',
    },
  },
  {
    label: 'Trusted Advisor',
    values: {
      basic: 'core checks',
      developer: 'core checks',
      business: 'All checks',
      'enterprise-on-ramp': 'All checks',
      enterprise: 'All checks',
    },
  },
  {
    label: 'Architecture guidance',
    values: {
      developer: 'general guidance',
      business: 'contextual guidance',
      'enterprise-on-ramp': 'consultative review',
      enterprise: 'consultative review',
    },
  },
  {
    label: 'Technical Account Manager',
    values: {
      'enterprise-on-ramp': 'Pooled team',
      enterprise: 'Designated to the account',
    },
  },
  { label: 'Third-party software support', values: {} },
  { label: 'AWS Support API and Health API', values: {} },
  {
    label: 'Infrastructure Event Management',
    values: {
      business: 'Can be purchased',
      'enterprise-on-ramp': 'Once a year',
      enterprise: 'Included in the plan',
    },
  },
  { label: 'Concierge team for account and billing', values: {} },
]

export const SUPPORT_CUES_EN: { cue: string; answer: string }[] = [
  { cue: 'No extra cost, only documentation and re:Post', answer: 'Basic' },
  { cue: 'A dev/test system where email during business hours is enough', answer: 'Developer' },
  { cue: 'Production down must be answered within 1 hour, or all Trusted Advisor checks are needed', answer: 'Business' },
  { cue: 'Needs 24/7 phone support for a production system', answer: 'Business and above' },
  { cue: 'Needs a TAM but the budget is not at the top level, or names a 30-minute response', answer: 'Enterprise On-Ramp' },
  { cue: 'Needs a designated TAM or names a 15-minute response', answer: 'Enterprise' },
  { cue: 'Asks for a compliance report such as SOC or ISO', answer: 'AWS Artifact, unrelated to support plans' },
]

export const SUPPORT_PLAN_NOTICE_EN =
  'AWS has announced that it will retire the Developer, Business and Enterprise On-Ramp plans on 1 January 2027 and move to a new set: Business Support+, Enterprise Support and Unified Operations. Existing Enterprise On-Ramp customers will be upgraded to Enterprise Support during 2026. However, the CLF-C02 exam still refers to the original 5 plans in the tables above, so answer by the original plans in the exam room.'
