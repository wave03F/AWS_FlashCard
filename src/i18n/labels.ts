import { CATEGORY_LABELS_TH } from '../data/awsServices'
import { QUIZ_DOMAIN_LABELS_TH } from '../data/quizQuestions'
import type { Category, QuizDomain } from '../types'
import type { Lang } from './LanguageContext'

/** Category name in the chosen language; English uses the category key itself. */
export function categoryLabel(lang: Lang, category: Category): string {
  return lang === 'th' ? CATEGORY_LABELS_TH[category] : category
}

/** Quiz domain name in the chosen language. */
export function quizDomainLabel(lang: Lang, domain: QuizDomain): string {
  if (lang === 'th') return QUIZ_DOMAIN_LABELS_TH[domain]
  return domain === 'Technology' ? 'Technology & Services' : domain
}
