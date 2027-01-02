import type { NodeState } from '../../lib/sandbox/simulate'

/** The word for each node state. Shown next to the colour so colour is never the only signal. */
export const STATE_LABEL: Record<NodeState, string> = { ok: 'ปกติ', warm: 'อุ่น', hot: 'ร้อน', dead: 'ล่ม' }

export const STATE_LABEL_EN: Record<NodeState, string> = { ok: 'Normal', warm: 'Warm', hot: 'Hot', dead: 'Down' }

export const stateLabel = (state: NodeState, lang: 'en' | 'th'): string => (lang === 'th' ? STATE_LABEL[state] : STATE_LABEL_EN[state])
