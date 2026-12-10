import { live } from '../../i18n/localize'
import { currentLang, trNow } from '../../i18n/translateNow'
import type { MatchDeck, MatchGroup, MatchPair } from '../../types'
import { AIF_CATEGORIES } from '../../types'
import { CATEGORY_LABELS_TH } from '../awsServices'
import type { MatchPreset } from '../matchDecks'
import { topicMatchGroups } from '../topics/topicTypes'
import { aifServices } from './aifServices'
import { AIF_TOPICS } from './topics'

/**
 * Custom Match decks for AIF-C01: one deck of AIF services split by category,
 * then one deck per topic page. Text follows the language toggle.
 */

function withText<T extends object>(base: T, texts: Record<string, () => string>): T {
  const out = { ...base }
  for (const [key, read] of Object.entries(texts)) {
    Object.defineProperty(out, key, { configurable: true, enumerable: true, get: read })
  }
  return out
}

/** One group per AIF category: service name ↔ description. */
function serviceGroups(): MatchGroup[] {
  return AIF_CATEGORIES.map((category) => {
    const pairs: MatchPair[] = aifServices
      .filter((service) => service.category === category)
      .map((service) =>
        live(() => ({
          pairId: `aif-svc-${service.id}`,
          term: service.name,
          termSubtitle: service.fullName !== service.name ? service.fullName : undefined,
          meaning: service.description,
        })),
      )
    return withText({ id: `aif-services-${category}`, pairs } as MatchGroup, {
      label: () => (currentLang() === 'th' ? `${CATEGORY_LABELS_TH[category]} — ${category}` : category),
      hint: () => trNow('Service name ↔ what it does', 'ชื่อบริการ ↔ หน้าที่'),
    })
  }).filter((group) => group.pairs.length > 0)
}

const topicDecks: MatchDeck[] = AIF_TOPICS.map((topic) =>
  withText({ id: `aif-topic-${topic.id}`, groups: topicMatchGroups(topic) } as MatchDeck, {
    label: () => topic.title,
    description: () => (currentLang() === 'th' ? topic.domain.th : topic.domain.en),
  }),
)

export const aifMatchDecks: MatchDeck[] = [
  withText({ id: 'aif-services', groups: serviceGroups() } as MatchDeck, {
    label: () => 'AI Services',
    description: () =>
      trNow(
        'Match AIF-C01 service names to what they do. Pick one category or several at once.',
        'จับคู่ชื่อบริการของ AIF-C01 กับหน้าที่ เลือกได้ทีละหมวดหรือหลายหมวดพร้อมกัน',
      ),
  }),
  ...topicDecks,
]

/** Every AIF group by id, for the builder's selection labels and presets. */
export const aifMatchGroupById: Map<string, MatchGroup> = new Map(
  aifMatchDecks.flatMap((deck) => deck.groups.map((group) => [group.id, group] as const)),
)

function preset(id: string, label: () => string, blurb: () => string, groupIds: string[], pairCount: number): MatchPreset {
  return withText({ id, groupIds, pairCount } as MatchPreset, { label, blurb })
}

const topicGroupIds = (topicId: string): string[] =>
  aifMatchDecks.find((deck) => deck.id === `aif-topic-${topicId}`)?.groups.map((group) => group.id) ?? []

export const AIF_MATCH_PRESETS: MatchPreset[] = [
  preset(
    'aif-preset-genai-services',
    () => trNow('Generative AI services', 'บริการ Generative AI'),
    () => trNow('Bedrock, Amazon Q and their features', 'Bedrock, Amazon Q และฟีเจอร์ของทั้งสองตัว'),
    ['aif-services-Generative AI'],
    8,
  ),
  ...AIF_TOPICS.map((topic) =>
    preset(
      `aif-preset-${topic.id}`,
      () => topic.title,
      () => (currentLang() === 'th' ? topic.domain.th : topic.domain.en),
      topicGroupIds(topic.id),
      8,
    ),
  ),
  preset(
    'aif-preset-mixed',
    () => trNow('All AIF topics mixed', 'รวมทุกหัวข้อ AIF'),
    () => trNow('Every topic page on one board', 'ทุกหน้าหัวข้อในกระดานเดียว'),
    AIF_TOPICS.flatMap((topic) => topicGroupIds(topic.id)),
    10,
  ),
]
