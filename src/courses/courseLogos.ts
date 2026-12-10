import aifBadge from '../assets/certifications/aif-c01.png'
import clfBadge from '../assets/certifications/clf-c02.png'
import type { CourseId } from './courses'

/** Official certification badge for each course. */
export const COURSE_LOGOS: Readonly<Record<CourseId, string>> = {
  clf: clfBadge,
  aif: aifBadge,
}
