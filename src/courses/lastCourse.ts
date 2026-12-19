import { COURSES } from './courses'
import type { CourseId } from './courses'

/** localStorage key remembering which course the learner opened last. */
export const LAST_COURSE_KEY = 'aws-flashcards-last-course'

export function loadLastCourse(): CourseId | null {
  try {
    const value = window.localStorage.getItem(LAST_COURSE_KEY)
    // Only courses that are switched on, so a saved Associate course does not point at a missing page.
    return COURSES.find((course) => course.id === value)?.id ?? null
  } catch {
    return null
  }
}

export function saveLastCourse(id: CourseId): void {
  try {
    window.localStorage.setItem(LAST_COURSE_KEY, id)
  } catch {
    // Storage blocked: the portal simply shows no "last studied" badge.
  }
}
