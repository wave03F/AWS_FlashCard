import { createContext, useCallback, useContext } from 'react'
import type { CourseConfig } from './courses'
import { CLF_COURSE } from './courses'

/**
 * The course whose pages are on screen. Defaults to Cloud Practitioner so that
 * components rendered outside a course layout (tests, the portal) still work.
 */
export const CourseContext = createContext<CourseConfig>(CLF_COURSE)

export function useCourse(): CourseConfig {
  return useContext(CourseContext)
}

/** Returns a function that prefixes a course-relative path with the course base. */
export function useCoursePath(): (path?: string) => string {
  const { basePath } = useCourse()
  return useCallback((path = '') => `${basePath}${path}`, [basePath])
}
