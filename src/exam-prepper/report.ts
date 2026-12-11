import type { ExamQuestion } from './types'

/**
 * Where "Report a problem" sends people: a new GitHub issue on this repo, pre-filled.
 * Override with VITE_REPORT_ISSUE_URL (e.g. another repo's /issues/new).
 */
const ISSUE_URL: string =
  (import.meta.env.VITE_REPORT_ISSUE_URL as string | undefined) ?? 'https://github.com/wave03F/AWS_FlashCard/issues/new'

const LETTERS = 'ABCDEFGH'

/** Pre-filled issue link for one question: id, current answer, a snippet and the page. */
export function reportIssueUrl(question: ExamQuestion, courseCode: string, pageUrl: string): string {
  const answer = question.correct.map((index) => LETTERS[index] ?? String(index + 1)).join(', ')
  const firstLine = question.question.split('\n')[0] ?? ''
  const snippet = firstLine.length > 160 ? `${firstLine.slice(0, 157)}...` : firstLine
  const body = [
    `**Question:** ${question.id} (${courseCode})`,
    `**Current answer:** ${answer}`,
    `**Question starts:** ${snippet}`,
    `**Page:** ${pageUrl}`,
    '',
    '**What is wrong?** (wrong answer / wrong explanation / typo / other)',
    '',
    '',
    '**What should it be, and why?** (a link to AWS docs helps)',
    '',
  ].join('\n')
  const params = new URLSearchParams({
    title: `[Exam Prepper] ${question.id}: `,
    body,
    labels: 'question-report',
  })
  return `${ISSUE_URL}?${params.toString()}`
}
