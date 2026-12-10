import { live } from '../i18n/localize'
import { currentLang, trNow } from '../i18n/translateNow'
import type { MatchDeck, MatchGroup, MatchPair } from '../types'
import { CATEGORIES } from '../types'
import { CATEGORY_LABELS_TH, awsServices } from './awsServices'
import { cafDomains, cafPerspectives, cafPhases } from './cloudAdoptionFramework'
import { pricingModelPairs, pricingRulePairs, pricingToolPairs } from './pricingTerms'
import { srmConceptPairs, srmServicePairs } from './sharedResponsibility'
import { wellArchitectedPillars } from './wellArchitected'

/**
 * Every pair pool the custom match builder can deal from.
 *
 * A group is the smallest selectable unit; a deck is just a tab that groups
 * related groups together. Pair ids are namespaced per group so that mixing
 * groups on one board can never collide.
 *
 * Pairs, groups, decks and presets expose their text through getters, so the
 * module-level objects follow the language toggle without being rebuilt.
 */

type Text = () => string

/** Thai-only subtitles (e.g. `nameTh`) are shown only while Thai is active. */
const thaiOnly = (value: string): string | undefined => (currentLang() === 'th' ? value : undefined)

/** A pair whose term / subtitle / meaning are recomputed from the localized source data. */
const pair = (build: () => MatchPair): MatchPair => live(build)

/** Defines `label` / `hint` (or any text field) as getters on a plain object. */
function withText<T extends object, K extends string>(base: T, texts: Record<K, Text>): T & Record<K, string> {
  const out = { ...base } as T & Record<K, string>
  for (const key of Object.keys(texts) as K[]) {
    Object.defineProperty(out, key, {
      configurable: true,
      enumerable: true,
      get: () => texts[key](),
    })
  }
  return out
}

function group(id: string, label: Text, hint: Text, pairs: MatchPair[]): MatchGroup {
  return withText({ id, pairs }, { label, hint }) as MatchGroup
}

/** One group per service category: service name ↔ description. */
function serviceGroups(): MatchGroup[] {
  return CATEGORIES.map((category) => {
    const pairs: MatchPair[] = awsServices
      .filter((service) => service.category === category)
      .map((service) =>
        pair(() => ({
          pairId: `svc-${service.id}`,
          term: service.name,
          termSubtitle: service.fullName !== service.name ? service.fullName : undefined,
          meaning: service.description,
        })),
      )

    return group(
      `services-${category}`,
      () => (currentLang() === 'th' ? `${CATEGORY_LABELS_TH[category]} — ${category}` : category),
      () => trNow('Service name ↔ what it does', 'ชื่อบริการ ↔ หน้าที่'),
      pairs,
    )
  })
}

/** Pillar name ↔ what the pillar is about. */
function pillarGroup(): MatchGroup {
  return group(
    'wa-pillars',
    () => '6 pillars',
    () => trNow('Pillar name ↔ what the pillar looks at', 'ชื่อ pillar ↔ เรื่องที่ pillar นั้นดู'),
    wellArchitectedPillars.map((pillar) =>
      pair(() => ({
        pairId: `wa-pillar-${pillar.id}`,
        term: pillar.name,
        termSubtitle: thaiOnly(pillar.nameTh),
        meaning: pillar.focus,
      })),
    ),
  )
}

/** One group per pillar: design principle (English) ↔ its meaning. */
function principleGroups(): MatchGroup[] {
  return wellArchitectedPillars.map((pillar) =>
    group(
      `wa-principles-${pillar.id}`,
      () => `Design principles — ${pillar.name}`,
      () => trNow('Principle name ↔ meaning', 'ชื่อหลักการภาษาอังกฤษ ↔ ความหมาย'),
      pillar.principles.map((principle, index) =>
        pair(() => ({
          pairId: `wa-dp-${pillar.id}-${index}`,
          term: principle.en,
          termSubtitle: pillar.name,
          meaning: principle.th,
        })),
      ),
    ),
  )
}

/**
 * Design principle ↔ the pillar it belongs to. Meanings repeat across pairs, so
 * this group phrases the meaning tile per principle to keep every tile unique.
 */
function principleToPillarGroup(): MatchGroup {
  const pairs: MatchPair[] = []

  for (const pillar of wellArchitectedPillars) {
    for (const [index, principle] of pillar.principles.entries()) {
      pairs.push(
        pair(() => ({
          pairId: `wa-map-${pillar.id}-${index}`,
          term: principle.en,
          termSubtitle: undefined,
          meaning: trNow(
            `Belongs to ${pillar.name} — ${principle.th}`,
            `อยู่ใน ${pillar.name} — ${principle.th}`,
          ),
        })),
      )
    }
  }

  return group(
    'wa-principle-to-pillar',
    () => trNow('Which pillar a principle belongs to (all pillars)', 'หลักการอยู่ pillar ไหน (รวมทุก pillar)'),
    () => trNow('Principle name ↔ its pillar', 'ชื่อหลักการ ↔ pillar ที่สังกัด'),
    pairs,
  )
}

/** CAF perspective ↔ what it covers. */
function cafPerspectiveGroup(): MatchGroup {
  return group(
    'caf-perspectives',
    () => '6 perspectives',
    () => trNow('Perspective name ↔ what it covers', 'ชื่อ perspective ↔ เรื่องที่ดู'),
    cafPerspectives.map((perspective) =>
      pair(() => ({
        pairId: `caf-p-${perspective.id}`,
        term: perspective.name,
        termSubtitle: thaiOnly(perspective.nameTh),
        meaning: perspective.focus,
      })),
    ),
  )
}

/** CAF capability ↔ what it does, tagged with its perspective. */
function cafCapabilityGroup(): MatchGroup {
  const pairs: MatchPair[] = []

  for (const perspective of cafPerspectives) {
    for (const capability of perspective.capabilities) {
      pairs.push(
        pair(() => ({
          pairId: `caf-cap-${perspective.id}-${capability.name}`,
          term: capability.name,
          termSubtitle: undefined,
          meaning: `${perspective.name} — ${capability.th}`,
        })),
      )
    }
  }

  return group(
    'caf-capabilities',
    () => trNow('Which perspective a capability belongs to', 'Capabilities อยู่ perspective ไหน'),
    () => trNow('Capability name ↔ perspective and purpose', 'ชื่อ capability ↔ perspective และหน้าที่'),
    pairs,
  )
}

/** CAF phase ↔ what happens in it. */
function cafPhaseGroup(): MatchGroup {
  return group(
    'caf-phases',
    () => '4 transformation phases',
    () => trNow('Phase name ↔ what happens in it', 'ชื่อเฟส ↔ สิ่งที่ทำในเฟสนั้น'),
    cafPhases.map((phase) =>
      pair(() => ({
        pairId: `caf-phase-${phase.id}`,
        term: phase.name,
        termSubtitle: thaiOnly(phase.nameTh),
        meaning: phase.description,
      })),
    ),
  )
}

/** CAF transformation domain ↔ what it changes. */
function cafDomainGroup(): MatchGroup {
  return group(
    'caf-domains',
    () => '4 transformation domains',
    () => trNow('Domain name ↔ what it changes', 'ชื่อ domain ↔ สิ่งที่เปลี่ยน'),
    cafDomains.map((domain) =>
      pair(() => ({
        pairId: `caf-domain-${domain.id}`,
        term: domain.name,
        termSubtitle: thaiOnly(domain.nameTh),
        meaning: domain.description,
      })),
    ),
  )
}

function deck(id: string, label: Text, description: Text, groups: MatchGroup[]): MatchDeck {
  return withText({ id, groups }, { label, description }) as MatchDeck
}

/** All decks, in the order the builder shows them. */
export const matchDecks: MatchDeck[] = [
  deck(
    'services',
    () => 'AWS Services',
    () =>
      trNow(
        'Match service names to what they do. Pick one category or several at once.',
        'จับคู่ชื่อบริการกับหน้าที่ เลือกได้ทีละหมวดหรือหลายหมวดพร้อมกัน',
      ),
    serviceGroups(),
  ),
  deck(
    'well-architected',
    () => 'Well-Architected',
    () =>
      trNow(
        'All 6 pillars and design principles. Practice one pillar at a time if you like.',
        '6 pillars และ design principles ทั้งหมด เลือกฝึกทีละ pillar ได้',
      ),
    [pillarGroup(), principleToPillarGroup(), ...principleGroups()],
  ),
  deck(
    'caf',
    () => 'Cloud Adoption Framework',
    () =>
      trNow(
        '6 perspectives, 4 phases, 4 domains and the capabilities most often tested',
        '6 perspectives, 4 phases, 4 domains และ capabilities ที่ออกสอบบ่อย',
      ),
    [cafPerspectiveGroup(), cafPhaseGroup(), cafDomainGroup(), cafCapabilityGroup()],
  ),
  deck(
    'pricing',
    () => 'Pricing & Billing',
    () =>
      trNow(
        'Pricing models, cost tools and the billing rules that show up on the exam',
        'รูปแบบราคา เครื่องมือดูค่าใช้จ่าย และกฎการคิดเงินที่ออกสอบ',
      ),
    [
      group(
        'pricing-models',
        () => trNow('Purchase options and Free Tier', 'รูปแบบการซื้อและ Free Tier'),
        () => trNow('Pricing model name ↔ conditions', 'ชื่อรูปแบบราคา ↔ เงื่อนไข'),
        pricingModelPairs,
      ),
      group(
        'pricing-tools',
        () => trNow('Cost management tools', 'เครื่องมือด้านค่าใช้จ่าย'),
        () => trNow('Tool name ↔ what it does', 'ชื่อเครื่องมือ ↔ หน้าที่'),
        pricingToolPairs,
      ),
      group(
        'pricing-rules',
        () => trNow('Billing rules to remember', 'กฎการคิดเงินที่ต้องจำ'),
        () => trNow('What is charged ↔ how it is charged', 'สิ่งที่คิดเงิน ↔ วิธีคิด'),
        pricingRulePairs,
      ),
    ],
  ),
  deck(
    'responsibility',
    () => 'Shared Responsibility',
    () =>
      trNow(
        'Who is responsible for what: OF vs IN the cloud, control types and the line by service type',
        'ใครรับผิดชอบอะไร: OF vs IN the cloud, ชนิดของ control และเส้นแบ่งตามชนิดบริการ',
      ),
    [
      group(
        'srm-concepts',
        () => trNow('Concepts and control types', 'แนวคิดและชนิดของ control'),
        () => trNow('Concept name ↔ meaning', 'ชื่อแนวคิด ↔ ความหมาย'),
        srmConceptPairs,
      ),
      group(
        'srm-services',
        () => trNow('The line by service type', 'เส้นแบ่งตามชนิดบริการ'),
        () => trNow('Service name ↔ who does what', 'ชื่อบริการ ↔ ใครทำอะไร'),
        srmServicePairs,
      ),
    ],
  ),
]

/** Flat lookup of every group by id. */
export const matchGroupById: Map<string, MatchGroup> = new Map(
  matchDecks.flatMap((item) => item.groups.map((g) => [g.id, g] as const)),
)

/** Which deck a group belongs to, so the builder can label selections. */
export const deckIdByGroupId: Map<string, string> = new Map(
  matchDecks.flatMap((item) => item.groups.map((g) => [g.id, item.id] as const)),
)

/**
 * Collects the pairs of the given groups, skipping unknown ids.
 *
 * Deduplicates on both `pairId` and `term`: the same design principle appears in
 * its own pillar group and in the combined mapping group under different pair
 * ids, and two tiles showing the same term would make the board guesswork.
 */
export function pairsForGroups(groupIds: readonly string[]): MatchPair[] {
  return pairsFromGroups(
    groupIds
      .map((id) => matchGroupById.get(id))
      .filter((group): group is MatchGroup => group !== undefined),
  )
}

/** Same as `pairsForGroups`, for groups that are not in the CLF lookup (e.g. AIF decks). */
export function pairsFromGroups(groups: readonly MatchGroup[]): MatchPair[] {
  const pairs: MatchPair[] = []
  const seenIds = new Set<string>()
  const seenTerms = new Set<string>()

  for (const found of groups) {
    for (const item of found.pairs) {
      if (seenIds.has(item.pairId) || seenTerms.has(item.term)) continue
      seenIds.add(item.pairId)
      seenTerms.add(item.term)
      pairs.push(item)
    }
  }

  return pairs
}

export interface MatchPreset {
  id: string
  label: string
  blurb: string
  groupIds: string[]
  pairCount: number
}

function preset(id: string, label: Text, blurb: Text, groupIds: string[], pairCount: number): MatchPreset {
  return withText({ id, groupIds, pairCount }, { label, blurb })
}

/** Ready-made selections for the quick-start buttons. */
export const MATCH_PRESETS: MatchPreset[] = [
  preset(
    'preset-wa-pillars',
    () => 'Well-Architected: 6 pillars',
    () =>
      trNow('Match 6 pillar names to what they look at', 'จับคู่ชื่อ pillar กับเรื่องที่ดู 6 คู่'),
    ['wa-pillars'],
    6,
  ),
  preset(
    'preset-wa-principles',
    () => 'Well-Architected: design principles',
    () =>
      trNow(
        'Random principles from every pillar. Guess which pillar each belongs to.',
        'สุ่มหลักการจากทุก pillar แล้วทายว่าอยู่ pillar ไหน',
      ),
    ['wa-principle-to-pillar'],
    8,
  ),
  preset(
    'preset-caf-core',
    () => 'CAF: perspectives + phases + domains',
    () => trNow('The core CAF structure, the full 6-4-4', 'โครงสร้างหลักของ CAF ครบทั้ง 6-4-4'),
    ['caf-perspectives', 'caf-phases', 'caf-domains'],
    8,
  ),
  preset(
    'preset-caf-capabilities',
    () => 'CAF: capabilities',
    () => trNow('Guess which perspective a capability belongs to', 'ทายว่า capability อยู่ perspective ไหน'),
    ['caf-capabilities'],
    8,
  ),
  preset(
    'preset-pricing',
    () => trNow('All of Pricing', 'Pricing ทั้งชุด'),
    () =>
      trNow('Pricing models, tools and billing rules', 'รูปแบบราคา เครื่องมือ และกฎการคิดเงิน'),
    ['pricing-models', 'pricing-tools', 'pricing-rules'],
    8,
  ),
  preset(
    'preset-srm',
    () => 'Shared Responsibility',
    () =>
      trNow(
        'OF/IN the cloud concepts and where the line falls for EC2, RDS, Lambda and S3',
        'แนวคิด OF/IN the cloud และเส้นแบ่งของ EC2, RDS, Lambda, S3',
      ),
    ['srm-concepts', 'srm-services'],
    8,
  ),
  preset(
    'preset-mixed',
    () => trNow('All frameworks mixed', 'รวมทุกกรอบแนวคิด'),
    () =>
      trNow(
        'Well-Architected, CAF and Pricing mixed on one board',
        'ผสม Well-Architected, CAF และ Pricing ในกระดานเดียว',
      ),
    [
      'wa-pillars',
      'caf-perspectives',
      'caf-phases',
      'caf-domains',
      'pricing-models',
      'pricing-tools',
    ],
    10,
  ),
]

/** Pair counts offered in the builder. */
export const PAIR_COUNT_OPTIONS: readonly number[] = [4, 6, 8, 10, 12] as const
