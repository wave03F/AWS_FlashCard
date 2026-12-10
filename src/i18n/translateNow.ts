import { LANG_STORAGE_KEY } from './LanguageContext'
import type { Lang } from './LanguageContext'

/** In-memory copy of the active language, so non-React code never re-reads localStorage. */
let active: Lang | null = null

function readStoredLang(): Lang {
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY) === 'th' ? 'th' : 'en'
  } catch {
    return 'en'
  }
}

/** The language currently in use. Safe to call from utils and from data getters. */
export function currentLang(): Lang {
  if (active === null) active = readStoredLang()
  return active
}

/** Called by LanguageProvider whenever the user switches language. */
export function setCurrentLang(lang: Lang): void {
  active = lang
}

/** Picks the English or Thai text for the current language. */
export function trNow(en: string, th: string): string {
  return currentLang() === 'th' ? th : en
}
