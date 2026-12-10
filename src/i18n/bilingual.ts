import { currentLang } from './translateNow'

/**
 * Newer content (the AIF-C01 quiz and topic pages) is written with both
 * languages side by side instead of a Thai file plus an English overlay.
 */
export interface Bi {
  en: string
  th: string
}

/** Shorthand for writing bilingual text in data files. */
export function b(en: string, th: string): Bi {
  return { en, th }
}

/** The text for the language that is active right now. */
export function pick(text: Bi): string {
  return currentLang() === 'th' ? text.th : text.en
}

/**
 * Builds an object whose fields read the active language on every access, so
 * module-level data follows the language toggle without being rebuilt.
 * `fixed` holds language-neutral fields (ids, indexes).
 */
export function bilingualObject<Fixed extends object, Text extends object>(
  fixed: Fixed,
  en: Text,
  th: Text,
): Fixed & Text {
  const out = { ...fixed } as Fixed & Text
  for (const key of Object.keys(en) as (keyof Text)[]) {
    Object.defineProperty(out, key, {
      configurable: true,
      enumerable: true,
      get: () => (currentLang() === 'th' ? th[key] : en[key]),
    })
  }
  return out
}
