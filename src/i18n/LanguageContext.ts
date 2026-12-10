import { createContext, useContext } from 'react'

export type Lang = 'en' | 'th'

export interface LangValue {
  lang: Lang
  setLang: (lang: Lang) => void
  /** Picks the English or Thai text for the current language. */
  tr: (en: string, th: string) => string
}

/** localStorage key holding the chosen language. */
export const LANG_STORAGE_KEY = 'cloud-junior-lang'

/** English is the default; the context also works without a provider (tests). */
export const LanguageContext = createContext<LangValue>({
  lang: 'en',
  setLang: () => undefined,
  tr: (en) => en,
})

export function useLang(): LangValue {
  return useContext(LanguageContext)
}
