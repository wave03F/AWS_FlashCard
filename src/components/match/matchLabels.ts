import type { MasteryLevel, MatchMode } from '../../types'

/** Copy for each Match Game mode (English default plus Thai), shared by every screen. */
export const MODE_META: Record<
  MatchMode,
  { label: string; labelTh: string; blurb: string; blurbTh: string; tone: string }
> = {
  meaning: {
    label: 'Meaning',
    labelTh: 'ความหมาย',
    blurb: 'Match each service name to its description',
    blurbTh: 'จับคู่ชื่อ service กับคำอธิบายภาษาไทย',
    tone: 'ring-indigo-300 hover:bg-indigo-50',
  },
  keyword: {
    label: 'Exam keywords',
    labelTh: 'จำไปสอบ',
    blurb: 'Match each service name to the keywords exam questions like to use',
    blurbTh: 'จับคู่ชื่อ service กับคีย์เวิร์ดที่โจทย์ข้อสอบชอบใช้',
    tone: 'ring-sky-300 hover:bg-sky-50',
  },
  caf: {
    label: 'CAF',
    labelTh: 'CAF',
    blurb: 'Cloud Adoption Framework: perspectives, phases, domains and capabilities ↔ meaning',
    blurbTh: 'Cloud Adoption Framework: perspective, phase, domain และ capability ↔ ความหมาย',
    tone: 'ring-amber-300 hover:bg-amber-50',
  },
  waf: {
    label: 'Well-Architected',
    labelTh: 'Well-Architected',
    blurb: 'Well-Architected Framework: the 6 pillars and design principles ↔ their pillar',
    blurbTh: 'Well-Architected Framework: 6 pillars และ design principle ↔ pillar ที่สังกัด',
    tone: 'ring-emerald-300 hover:bg-emerald-50',
  },
}

/** Three-level memory marks, ordered best to worst for button rows. */
export const MASTERY_LEVELS: readonly MasteryLevel[] = ['good', 'medium', 'bad'] as const

export const MASTERY_META: Record<
  MasteryLevel,
  { label: string; labelTh: string; active: string; idle: string }
> = {
  good: {
    label: 'Know it well',
    labelTh: 'จำได้ดี',
    active: 'bg-green-600 text-white ring-green-600',
    idle: 'bg-white text-green-700 ring-green-300 hover:bg-green-50',
  },
  medium: {
    label: 'Know it a bit',
    labelTh: 'จำได้กลาง',
    active: 'bg-amber-500 text-white ring-amber-500',
    idle: 'bg-white text-amber-700 ring-amber-300 hover:bg-amber-50',
  },
  bad: {
    label: "Don't know it",
    labelTh: 'จำไม่ได้',
    active: 'bg-red-600 text-white ring-red-600',
    idle: 'bg-white text-red-700 ring-red-300 hover:bg-red-50',
  },
}
