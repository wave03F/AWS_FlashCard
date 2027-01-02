/**
 * The six steps of the Architecture Sandbox as one state machine:
 *
 *   BRIEF → BUILD → VALIDATE → SIMULATE → POSTMORTEM → SCORE
 *             ↑                               │
 *             └──────── retry ────────────────┘
 */
export const PHASES = ['BRIEF', 'BUILD', 'VALIDATE', 'SIMULATE', 'POSTMORTEM', 'SCORE'] as const
export type Phase = (typeof PHASES)[number]

export type PhaseEvent = 'START' | 'CHECK' | 'FIX' | 'RUN' | 'FINISH' | 'SCORE' | 'RETRY' | 'RESTART'

const TRANSITIONS: Record<Phase, Partial<Record<PhaseEvent, Phase>>> = {
  BRIEF: { START: 'BUILD' },
  BUILD: { CHECK: 'VALIDATE' },
  // "Fix first" goes back to BUILD; "Run anyway" always goes on. A warning never blocks the run.
  VALIDATE: { FIX: 'BUILD', RUN: 'SIMULATE' },
  SIMULATE: { FINISH: 'POSTMORTEM' },
  POSTMORTEM: { RETRY: 'BUILD', SCORE: 'SCORE' },
  SCORE: { RETRY: 'BUILD', RESTART: 'BRIEF' },
}

/** The phase after `event`; an event that does not apply leaves the phase unchanged. */
export function nextPhase(phase: Phase, event: PhaseEvent): Phase {
  return TRANSITIONS[phase][event] ?? phase
}

export const PHASE_LABEL: Record<Phase, string> = {
  BRIEF: 'โจทย์',
  BUILD: 'ออกแบบ',
  VALIDATE: 'ตรวจ',
  SIMULATE: 'จำลอง',
  POSTMORTEM: 'ชันสูตร',
  SCORE: 'คะแนน',
}

export const PHASE_LABEL_EN: Record<Phase, string> = {
  BRIEF: 'Brief',
  BUILD: 'Design',
  VALIDATE: 'Check',
  SIMULATE: 'Simulate',
  POSTMORTEM: 'Post-mortem',
  SCORE: 'Score',
}
