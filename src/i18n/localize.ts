import { currentLang } from './translateNow'

/**
 * Content (service descriptions, quiz questions, ...) is stored in Thai in the
 * data modules. English text lives in separate overlay files under src/data/en.
 *
 * An overlay does not copy or replace the original objects. It defines getters
 * on them, so every existing consumer keeps reading `service.description` and
 * simply receives the text for the language that is active at that moment.
 * Anything without an English entry falls back to the Thai original.
 */

type Overlay<T> = { [K in keyof T]?: T[K] }

/** Makes `target[key]` return the English value while English is active. */
export function applyEnglish<T extends object>(target: T, english: Overlay<T>): void {
  for (const key of Object.keys(english) as (keyof T)[]) {
    const thai = target[key]
    const en = english[key]
    if (en === undefined) continue
    Object.defineProperty(target, key, {
      configurable: true,
      enumerable: true,
      get: () => (currentLang() === 'en' ? en : thai),
    })
  }
}

/** Applies `overlay[item.id]` to every item that has an entry. */
export function applyEnglishById<T extends { id: string }>(
  items: readonly T[],
  overlay: Readonly<Record<string, Overlay<T>>>,
): void {
  for (const item of items) {
    const english = overlay[item.id]
    if (english !== undefined) applyEnglish(item, english)
  }
}

/** Makes `items[i]` return `english[i]` while English is active (for plain string lists). */
export function applyEnglishStrings(items: string[], english: readonly string[]): void {
  english.forEach((en, index) => {
    const thai = items[index]
    if (thai === undefined) return
    Object.defineProperty(items, index, {
      configurable: true,
      enumerable: true,
      get: () => (currentLang() === 'en' ? en : thai),
    })
  })
}

/** Like applyEnglishById, for items whose key field is not called `id` (for example `pairId`). */
export function applyEnglishByKey<T extends object>(
  items: readonly T[],
  key: keyof T,
  overlay: Readonly<Record<string, Overlay<T>>>,
): void {
  for (const item of items) {
    const english = overlay[String(item[key])]
    if (english !== undefined) applyEnglish(item, english)
  }
}

/**
 * Builds an object whose fields are re-read from `build()` on every access.
 * Use it for data derived from other (already localized) data at module load,
 * so the derived copy still follows the language toggle.
 */
export function live<T extends object>(build: () => T): T {
  const out = {} as T
  for (const key of Object.keys(build()) as (keyof T)[]) {
    Object.defineProperty(out, key, {
      configurable: true,
      enumerable: true,
      get: () => build()[key],
    })
  }
  return out
}

/** Applies `overlay[index]` to the item at the same position (for lists without ids). */
export function applyEnglishByIndex<T extends object>(
  items: readonly T[],
  overlay: readonly (Overlay<T> | undefined)[],
): void {
  items.forEach((item, index) => {
    const english = overlay[index]
    if (english !== undefined) applyEnglish(item, english)
  })
}
