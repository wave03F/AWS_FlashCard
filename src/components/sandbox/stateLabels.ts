import type { NodeState } from '../../lib/sandbox/simulate'

/** The word for each node state. Shown next to the colour so colour is never the only signal. */
export const STATE_LABEL: Record<NodeState, string> = { ok: 'ปกติ', warm: 'อุ่น', hot: 'ร้อน', dead: 'ล่ม' }
