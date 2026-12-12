import { useEffect, useState } from 'react'
import type { CourseId } from '../../courses/courses'
import type { ExamQuestion } from '../types'

/**
 * Exam Prepper question banks, loaded per course on first use. Each bank is a
 * separate chunk, so the main bundle does not grow with every course added.
 */
const LOADERS: Record<CourseId, () => Promise<readonly ExamQuestion[]>> = {
  clf: () => import('./clf').then((module) => module.CLF_EXAM_QUESTIONS),
  aif: () => import('./aif').then((module) => module.AIF_EXAM_QUESTIONS),
  saa: () => import('./saa').then((module) => module.SAA_EXAM_QUESTIONS),
  dva: () => import('./dva').then((module) => module.DVA_EXAM_QUESTIONS),
  soa: () => import('./soa').then((module) => module.SOA_EXAM_QUESTIONS),
  dea: () => import('./dea').then((module) => module.DEA_EXAM_QUESTIONS),
}

const loaded = new Map<CourseId, readonly ExamQuestion[]>()
const pending = new Map<CourseId, Promise<readonly ExamQuestion[]>>()

/** Loads (once) and returns a course's question bank. */
export function loadExamBank(course: CourseId): Promise<readonly ExamQuestion[]> {
  const ready = loaded.get(course)
  if (ready !== undefined) return Promise.resolve(ready)
  let request = pending.get(course)
  if (request === undefined) {
    request = LOADERS[course]().then((bank) => {
      loaded.set(course, bank)
      pending.delete(course)
      return bank
    })
    request.catch(() => pending.delete(course))
    pending.set(course, request)
  }
  return request
}

export type ExamBankState =
  | { status: 'loading'; bank: readonly ExamQuestion[] }
  | { status: 'ready'; bank: readonly ExamQuestion[] }
  | { status: 'error'; bank: readonly ExamQuestion[] }

const EMPTY: readonly ExamQuestion[] = []

/** The course's question bank; `bank` is empty until it has loaded. */
export function useExamBank(course: CourseId): ExamBankState {
  const [state, setState] = useState<ExamBankState>(() => {
    const ready = loaded.get(course)
    return ready === undefined ? { status: 'loading', bank: EMPTY } : { status: 'ready', bank: ready }
  })

  useEffect(() => {
    const ready = loaded.get(course)
    if (ready !== undefined) {
      setState({ status: 'ready', bank: ready })
      return
    }
    let active = true
    setState({ status: 'loading', bank: EMPTY })
    loadExamBank(course).then(
      (bank) => active && setState({ status: 'ready', bank }),
      () => active && setState({ status: 'error', bank: EMPTY }),
    )
    return () => {
      active = false
    }
  }, [course])

  return state
}
