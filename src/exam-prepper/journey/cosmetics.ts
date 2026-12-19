import type { BadgeId } from './journeyLogic'

/** Colour themes of the purple Exam Prepper banners, unlocked by level. */
export const THEMES = [
  { id: 'default', minLevel: 1, en: 'Violet', th: 'ม่วง', swatch: 'from-violet-600 to-pink-500' },
  { id: 'ocean', minLevel: 3, en: 'Ocean', th: 'ทะเล', swatch: 'from-sky-600 to-cyan-400' },
  { id: 'sunset', minLevel: 5, en: 'Sunset', th: 'พระอาทิตย์ตก', swatch: 'from-orange-500 to-pink-500' },
  { id: 'forest', minLevel: 8, en: 'Forest', th: 'ป่าเขียว', swatch: 'from-green-700 to-lime-500' },
  { id: 'galaxy', minLevel: 11, en: 'Galaxy', th: 'กาแล็กซี', swatch: 'from-indigo-950 to-fuchsia-700' },
  { id: 'gold', minLevel: 15, en: 'Gold', th: 'ทอง', swatch: 'from-amber-600 to-yellow-400' },
] as const

export type ThemeId = (typeof THEMES)[number]['id']

/** Avatar frames around the mascot, unlocked by badges. */
export const FRAMES = [
  { id: 'plain', badge: null, en: 'Plain', th: 'เรียบ ๆ', ring: 'ring-4 ring-white/70' },
  { id: 'flame', badge: 'week-flame', en: 'Flame', th: 'เปลวไฟ', ring: 'ring-4 ring-orange-400 shadow-[0_0_16px_#fb923c]' },
  { id: 'hero', badge: 'boss-slayer', en: 'Boss slayer', th: 'ผู้ล้มบอส', ring: 'ring-4 ring-purple-300 shadow-[0_0_16px_#c084fc]' },
  { id: 'star', badge: 'mission-week', en: 'Star', th: 'ดาว', ring: 'ring-4 ring-amber-300 shadow-[0_0_16px_#fcd34d]' },
  { id: 'gold', badge: 'flawless', en: 'Gold', th: 'ทองคำ', ring: 'ring-4 ring-yellow-300 shadow-[0_0_20px_#facc15]' },
] as const satisfies readonly { id: string; badge: BadgeId | null; en: string; th: string; ring: string }[]

export type FrameId = (typeof FRAMES)[number]['id']

/**
 * Mascot skins. Each one is unlocked either by a level or by a badge (never both),
 * except the classic cloud which is always open.
 */
export const SKINS = [
  { id: 'classic', minLevel: null, badge: null, en: 'Classic', th: 'คลาสสิก' },
  { id: 'sunny', minLevel: 2, badge: null, en: 'Sunny', th: 'แดดจ้า' },
  { id: 'sprout', minLevel: 3, badge: null, en: 'Sprout', th: 'ต้นอ่อน' },
  { id: 'storm', minLevel: 4, badge: null, en: 'Storm', th: 'พายุ' },
  { id: 'rainbow', minLevel: 7, badge: null, en: 'Rainbow', th: 'สายรุ้ง' },
  { id: 'wizard', minLevel: 10, badge: null, en: 'Wizard', th: 'พ่อมด' },
  { id: 'sakura', minLevel: null, badge: 'mission-day', en: 'Sakura', th: 'ซากุระ' },
  { id: 'night', minLevel: null, badge: 'night-owl', en: 'Night', th: 'ราตรี' },
  { id: 'ninja', minLevel: null, badge: 'boss-slayer', en: 'Ninja', th: 'นินจา' },
  { id: 'crown', minLevel: null, badge: 'flawless', en: 'Crown', th: 'มงกุฎ' },
] as const satisfies readonly { id: string; minLevel: number | null; badge: BadgeId | null; en: string; th: string }[]

export type SkinId = (typeof SKINS)[number]['id']

export interface Cosmetics {
  theme: ThemeId
  frame: FrameId
  skin: SkinId
}

export const DEFAULT_COSMETICS: Cosmetics = { theme: 'default', frame: 'plain', skin: 'classic' }
export const COSMETICS_KEY = 'cloud-junior-cosmetics'

export function themeUnlocked(id: ThemeId, level: number): boolean {
  return THEMES.some((theme) => theme.id === id && level >= theme.minLevel)
}

export function frameUnlocked(id: FrameId, badges: Readonly<Record<string, string>>): boolean {
  const frame = FRAMES.find((f) => f.id === id)
  return frame !== undefined && (frame.badge === null || badges[frame.badge] !== undefined)
}

export function skinUnlocked(id: SkinId, level: number, badges: Readonly<Record<string, string>>): boolean {
  const skin = SKINS.find((s) => s.id === id)
  if (skin === undefined) return false
  if (skin.badge !== null) return badges[skin.badge] !== undefined
  return skin.minLevel === null || level >= skin.minLevel
}

/** Reads the saved choice; unknown values fall back to the defaults. */
export function parseCosmetics(raw: string | null): Cosmetics {
  if (raw === null) return DEFAULT_COSMETICS
  try {
    const value = JSON.parse(raw) as Partial<Cosmetics> | null
    const theme = THEMES.find((t) => t.id === value?.theme)?.id ?? DEFAULT_COSMETICS.theme
    const frame = FRAMES.find((f) => f.id === value?.frame)?.id ?? DEFAULT_COSMETICS.frame
    const skin = SKINS.find((s) => s.id === value?.skin)?.id ?? DEFAULT_COSMETICS.skin
    return { theme, frame, skin }
  } catch {
    return DEFAULT_COSMETICS
  }
}

/** The choice actually shown: anything not unlocked (yet) falls back to the default. */
export function activeCosmetics(choice: Cosmetics, level: number, badges: Readonly<Record<string, string>>): Cosmetics {
  return {
    theme: themeUnlocked(choice.theme, level) ? choice.theme : DEFAULT_COSMETICS.theme,
    frame: frameUnlocked(choice.frame, badges) ? choice.frame : DEFAULT_COSMETICS.frame,
    skin: skinUnlocked(choice.skin, level, badges) ? choice.skin : DEFAULT_COSMETICS.skin,
  }
}

export function frameRing(id: FrameId): string {
  return (FRAMES.find((f) => f.id === id) ?? FRAMES[0]).ring
}
