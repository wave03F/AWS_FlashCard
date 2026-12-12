import aifBadge from '../assets/certifications/aif-c01.png'
import clfBadge from '../assets/certifications/clf-c02.png'
import deaBadge from '../assets/certifications/DEA-C01.png'
import dvaBadge from '../assets/certifications/DVA-C02.png'
import saaBadge from '../assets/certifications/SAA-C03.png'
import soaBadge from '../assets/certifications/SOA-C03.png'
import type { CourseId } from './courses'

/** Official certification badge for each course. */
export const COURSE_LOGOS: Readonly<Record<CourseId, string>> = {
  clf: clfBadge,
  aif: aifBadge,
  saa: saaBadge,
  dva: dvaBadge,
  soa: soaBadge,
  dea: deaBadge,
}
