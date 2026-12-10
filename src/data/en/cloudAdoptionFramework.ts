/** English text for one CAF perspective. `capabilities` are the English explanations in the same order as the Thai list. */
export interface PerspectiveEn {
  focus: string
  definition: string
  stakeholders: string[]
  capabilities: string[]
  examTips: string
}

export const PERSPECTIVES_EN: Record<string, PerspectiveEn> = {
  business: {
    focus: 'Make cloud investment produce real business results',
    definition:
      'Helps cloud investment speed up digital transformation goals and business outcomes, tying business strategy and the cloud plan together.',
    stakeholders: ['CEO', 'CFO', 'COO', 'CIO', 'CTO'],
    capabilities: [
      'Set the strategy for where the cloud will help the business',
      'Prioritise projects by business value',
      'Create mechanisms that let new ideas appear faster',
      'Use data to answer business questions in time',
    ],
    examTips:
      'If the question mentions a business case, ROI or prioritising projects by business value, answer the Business perspective.',
  },
  people: {
    focus: 'Prepare people, culture and skills for working in the cloud',
    definition:
      'Bridges technology and the business, focusing on organisational culture, team structure, leadership and raising employees\' skills.',
    stakeholders: ['CIO', 'COO', 'CTO', 'Cloud director', 'Cross-functional leaders'],
    capabilities: [
      'Shift the culture so change feels normal',
      'Build cloud knowledge so everyone speaks the same language',
      'Upskill the team and adjust roles',
      'Manage change so people accept it quickly',
    ],
    examTips:
      'The words training, upskilling, culture or change management point to the People perspective almost every time.',
  },
  governance: {
    focus: 'Control risk and budget, and measure the benefits gained from the cloud',
    definition:
      'Helps orchestrate cloud initiatives to maximise benefit and minimise transformation risk, covering programme management, risk and cloud finance.',
    stakeholders: ['Chief transformation officer', 'CIO', 'CTO', 'CFO', 'CDO', 'CRO'],
    capabilities: [
      'Keep cloud spending within budget and predictable',
      'Identify and reduce the risks of moving to the cloud',
      'Measure whether the promised benefits actually happen',
      'Set the rules for caring for and using data across the organisation',
    ],
    examTips:
      'Governance controls "budget, risk and measurement". Do not confuse it with Operations, which looks at day-to-day running.',
  },
  platform: {
    focus: 'Build an enterprise-grade cloud platform and modernise existing systems',
    definition:
      'Helps build an enterprise-scale hybrid cloud platform, modernise existing workloads and create new cloud-native systems.',
    stakeholders: ['CTO', 'Technology leaders', 'Architect', 'Engineer'],
    capabilities: [
      'Design the standard platform structure for the organisation',
      'Design the data structure so it can be shared',
      'Create and manage resources automatically',
      'Develop modern apps, such as containers and serverless',
      'Set up automated build and deploy pipelines',
    ],
    examTips:
      'Platform is "building things": the architecture, provisioning and modernising. Operations is "looking after what has been built".',
  },
  security: {
    focus: 'Keep data and workloads confidential, intact and available',
    definition:
      'Helps achieve confidentiality, integrity and availability of data and workloads in the cloud, from security governance to incident response.',
    stakeholders: ['CISO', 'CCO', 'Internal audit leaders', 'Security architect'],
    capabilities: [
      'Manage identities and access permissions',
      'Detect threats and abnormal behaviour',
      'Find and close vulnerabilities systematically',
      'Classify and encrypt data to suit its sensitivity',
      'Prepare for and rehearse security incident response',
    ],
    examTips:
      'The name Security is the same as a Well-Architected pillar. Read carefully which framework the question is about. If it talks about an organisation\'s transformation, it is CAF.',
  },
  operations: {
    focus: 'Deliver cloud services at the level the business needs every day',
    definition:
      'Helps cloud services be delivered at a level that meets business needs, covering monitoring, incident management, change and availability.',
    stakeholders: ['Infrastructure and operations leaders', 'Site reliability engineer', 'IT service manager'],
    capabilities: [
      'Watch events and alert automatically',
      'Handle incidents and find the root cause',
      'Control changes and releases',
      'Keep performance and capacity sufficient',
      'Look after availability and business continuity plans',
    ],
    examTips:
      'Operations is all the day-2 work, such as monitoring, incidents, patching and change. If the question talks about running the system day to day, answer this.',
  },
}

export const PHASES_EN: Record<string, string> = {
  envision:
    'Show how the cloud can accelerate business outcomes by finding and prioritising transformation opportunities that match strategic goals, and matching them with stakeholders who can drive them.',
  align:
    'Find the capability gaps across all 6 perspectives, identify dependencies across teams, and bring stakeholder concerns out into the open.',
  launch:
    'Deliver pilot initiatives into real production to prove business value in small pieces, and learn before scaling up.',
  scale:
    'Expand the pilots and their business value to the scale you want, and make the benefits last.',
}

export const DOMAINS_EN: Record<string, string> = {
  technology: 'Migrate and modernise existing IT systems, and build new platforms in the cloud',
  process: 'Improve work processes, using data and automation to make work better',
  organization: 'Reorganise teams and ways of working to be driven by products and outcomes',
  product: 'Create new business models, new products and services, and enter new markets',
}

export const CAF_MNEMONICS_EN: { label: string; value: string; note: string }[] = [
  {
    label: '6 perspectives',
    value: 'B · P · G · P · S · O',
    note: 'Business, People, Governance, Platform, Security, Operations. Remember them in pairs: the first two are about people, the middle two are about control and building, the last two are about safety and running the work',
  },
  {
    label: '4 phases',
    value: 'Envision → Align → Launch → Scale',
    note: 'Recite it as a story: dream it up, line it up, try it for real, then scale it',
  },
  {
    label: '4 domains',
    value: 'Technology → Process → Organization → Product',
    note: 'A value chain: technology opens the way for process, process for the organisation, and the organisation for the product',
  },
  {
    label: 'Numbers to remember',
    value: '6 · 4 · 4',
    note: '6 perspectives, 4 transformation domains, 4 transformation phases',
  },
]

export const CAF_VS_WAF_EN: { aspect: string; caf: string; waf: string }[] = [
  {
    aspect: 'What question it answers',
    caf: 'How will the organisation move to the cloud and transform?',
    waf: 'Is this workload designed well yet?',
  },
  {
    aspect: 'Unit of view',
    caf: 'The organisation and its people (6 perspectives)',
    waf: 'A system or workload (6 pillars)',
  },
  {
    aspect: 'Who uses it',
    caf: 'Executives, programme leaders and transformation teams',
    waf: 'Architects and engineering teams',
  },
  {
    aspect: 'What you get out of it',
    caf: 'A transformation plan and the capability gaps to close',
    waf: 'An architectural risk report and an improvement plan',
  },
]

export const CAF_DRILL_EN: Record<string, { cue: string; why: string }> = {
  'caf-drill-training': {
    cue: 'The IT team is not yet familiar with AWS, so the organisation plans training and role changes before it starts migrating',
    why: 'Raising skills, culture and adjusting roles belong to the People perspective',
  },
  'caf-drill-budget': {
    cue: 'The CFO wants to see how cloud cost will be controlled and benefits measured before approving the project',
    why: 'Cloud financial management and benefits management belong to the Governance perspective',
  },
  'caf-drill-cicd': {
    cue: 'The engineering team sets up a CI/CD pipeline and designs a standard platform architecture for every team',
    why: 'Designing and building the platform, including CI/CD, belongs to the Platform perspective',
  },
  'caf-drill-monitoring': {
    cue: 'The organisation sets up a 24-hour event monitoring team and defines procedures for incidents and changes',
    why: 'Day-2 work such as event, incident and change management belongs to the Operations perspective',
  },
  'caf-drill-roi': {
    cue: 'Executives want to tie the cloud project to business outcomes and prioritise by ROI',
    why: 'Strategy and portfolio management for business results belong to the Business perspective',
  },
  'caf-drill-iam': {
    cue: 'The organisation sets a permission policy, threat detection and a response plan for data leaks',
    why: 'IAM, threat detection and incident response belong to the Security perspective of CAF',
  },
  'caf-drill-culture': {
    cue: 'Leaders want change to feel normal in the organisation and to reduce employee resistance',
    why: 'Culture evolution and change acceleration belong to the People perspective',
  },
  'caf-drill-modernize': {
    cue: 'The team plans to convert an existing monolith app into containers on AWS',
    why: 'Modernising existing workloads belongs to the Platform perspective',
  },
  'caf-drill-risk': {
    cue: 'Auditors ask for the risk register of the cloud migration and a mitigation plan for each risk',
    why: 'Risk management belongs to the Governance perspective',
  },
  'caf-drill-patch': {
    cue: 'The organisation sets a patching cycle and looks after the availability of systems already in production',
    why: 'Patch management and availability management belong to the Operations perspective',
  },
}
