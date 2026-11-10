import type { CourseId } from './courses'

/** localStorage key remembering which course the learner opened last. */
export const LAST_COURSE_KEY = 'aws-flashcards-last-course'

export function loadLastCourse(): CourseId | null {
  try {
    const value = window.localStorage.getItem(LAST_COURSE_KEY)
    return value === 'clf' || value === 'aif' ? value : null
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
