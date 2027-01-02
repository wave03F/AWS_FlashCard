import type { Lang } from '../../i18n/LanguageContext'

export type { Lang }

/**
 * English or Thai text. The pure engine functions take a `lang` that defaults to Thai, which is the
 * language the sandbox was first written in; the screens pass the visitor's language.
 */
export const pick = (lang: Lang, en: string, th: string): string => (lang === 'th' ? th : en)
