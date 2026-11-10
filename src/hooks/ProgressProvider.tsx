import type { ReactNode } from 'react'
import { useCourse } from '../courses/CourseContext'
import { ProgressContext, useProgressState } from './useProgress'

interface ProgressProviderProps {
  children: ReactNode
}

/**
 * Instantiates the progress state of the current course and shares it with
 * every screen of that course. Re-keyed per course so switching courses
 * reloads from that course's own storage key.
 */
export function ProgressProvider({ children }: ProgressProviderProps) {
  const course = useCourse()
  return (
    <CourseProgress
      key={course.id}
      storageKey={course.storageKey}
      trackedIds={course.trackedIds}
      serviceIds={course.serviceIds}
    >
      {children}
    </CourseProgress>
  )
}

interface CourseProgressProps extends ProgressProviderProps {
  storageKey: string
  trackedIds: ReadonlySet<string>
  serviceIds: ReadonlySet<string>
}

function CourseProgress({ children, ...options }: CourseProgressProps) {
  const value = useProgressState(options)
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
