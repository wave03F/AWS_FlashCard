import { useEffect, useId, useRef } from 'react'
import { useLang } from '../../i18n/LanguageContext'
import { CheckIcon } from './SandboxIcons'
import { stateLabel } from './stateLabels'

/** localStorage key that remembers the guide was shown once. */
export const HOWTO_KEY = 'cloud-junior-sandbox-howto-seen'

export function hasSeenHowTo(): boolean {
  try {
    return window.localStorage.getItem(HOWTO_KEY) !== null
  } catch {
    // Storage blocked: do not pop the guide open on every visit.
    return true
  }
}

export function markHowToSeen(): void {
  try {
    window.localStorage.setItem(HOWTO_KEY, '1')
  } catch {
    // Not kept; the guide can still be opened from the button.
  }
}

interface Text {
  en: string
  th: string
}
interface Step {
  title: Text
  text: Text
}

const STEPS: Step[] = [
  {
    title: { en: 'Brief', th: 'โจทย์' },
    text: {
      en: 'Pick a level from the groups above and read its goals: survive the peak, stay within budget and, in some levels, have no single point of failure or use the services it names.',
      th: 'เลือกด่านจากหมวดด้านบน แล้วอ่านเป้าหมาย: รอดถึง peak, ไม่เกินงบ และบางด่านต้องไม่มี single point of failure หรือต้องใช้ service ที่กำหนด',
    },
  },
  {
    title: { en: 'Design', th: 'ออกแบบ' },
    text: {
      en: 'Place services from the list on the left, then drag from the edge of one node to the next to say which way traffic flows. Or switch to list mode, which works fully from the keyboard.',
      th: 'วาง service จากคลังด้านซ้าย แล้วลากจุดขอบของ node ไปหา node ถัดไป เพื่อบอกว่า traffic ไหลไปทางไหน หรือสลับเป็นโหมดรายการ ซึ่งใช้แป้นพิมพ์ได้ครบ',
    },
  },
  {
    title: { en: 'Check', th: 'ตรวจ' },
    text: {
      en: 'The system warns about weak spots in the architecture but never stops you from running, because watching a weak design fail is a lesson too.',
      th: 'ระบบเตือนจุดอ่อนของ architecture แต่ไม่ห้ามรัน เพราะการเห็นระบบพังก็เป็นบทเรียน',
    },
  },
  {
    title: { en: 'Simulate', th: 'จำลอง' },
    text: {
      en: 'Traffic climbs step by step to the peak. Watch the colour of each node to see which one heats up or goes down first.',
      th: 'traffic เพิ่มทีละขั้นจนถึง peak ดูสีของแต่ละ node ว่าใครเริ่มร้อนหรือล่มก่อน',
    },
  },
  {
    title: { en: 'Post-mortem', th: 'ชันสูตร' },
    text: {
      en: 'Read what went down, at how many req/s and why, with a suggestion the engine works out from your own architecture.',
      th: 'อ่านว่าอะไรล่มที่กี่ req/s และเพราะอะไร พร้อมคำแนะนำที่ระบบคำนวณจาก architecture ของคุณ',
    },
  },
  {
    title: { en: 'Score', th: 'คะแนน' },
    text: {
      en: 'See whether the level goals were met. Resilience, Cost and Simplicity are scored separately with no total, because the three pull against each other.',
      th: 'ดูว่าผ่านเป้าหมายของด่านหรือไม่ คะแนน Resilience, Cost และ Simplicity แยกกัน ไม่มีคะแนนรวม เพราะสามอย่างนี้ดึงกันเอง',
    },
  },
]

const STATES: { state: 'ok' | 'warm' | 'hot' | 'dead'; text: Text }[] = [
  { state: 'ok', text: { en: 'Using up to 60% of its capacity', th: 'ใช้ไม่เกิน 60% ของความจุ' } },
  { state: 'warm', text: { en: '60–85%: still fine, but little room is left', th: '60–85% ยังรับไหว แต่เริ่มเหลือที่น้อย' } },
  { state: 'hot', text: { en: '85–100%: much slower even though it is not down', th: '85–100% ช้าลงมากแม้ยังไม่ล่ม' } },
  { state: 'dead', text: { en: 'Over 100%: down, and the requests passing through it are lost', th: 'เกิน 100% ล่ม request ที่ผ่านจุดนี้หายไป' } },
]

const NOTES: Text[] = [
  {
    en: 'Traffic starts at nodes with no incoming connection (normally Route 53 at the top) and is split evenly across outgoing connections.',
    th: 'traffic เริ่มจาก node ที่ไม่มีเส้นเข้า และแบ่งเท่า ๆ กันตามเส้นที่ออก ปกติคือ Route 53 ที่ต้นทาง',
  },
  {
    en: 'Auto Scaling (EC2 and Lambda): min is the number you pay for every month, max is the largest size that can take load.',
    th: 'Auto Scaling (EC2 และ Lambda): ค่า min คือจำนวนที่จ่ายเงินทุกเดือน ค่า max คือขนาดสูงสุดที่รับโหลดได้',
  },
  {
    en: 'CloudFront and ElastiCache absorb part of the traffic themselves, while SQS defers some work for later without losing it.',
    th: 'CloudFront และ ElastiCache ดูด traffic ส่วนหนึ่งไว้เอง ส่วน SQS เลื่อนงานบางส่วนไปทำทีหลังโดยไม่ทำหาย',
  },
  {
    en: 'SNS sends a full copy to every destination, so a destination that is too small can go down.',
    th: 'SNS ส่งสำเนาเต็มจำนวนไปทุกปลายทาง ปลายทางที่เล็กเกินไปจึงล่มได้',
  },
  {
    en: 'Security levels mix in attack traffic. WAF, Shield and Cognito filter only the kinds of attack each one knows, and uptime counts real users only.',
    th: 'ด่านความปลอดภัยมี traffic โจมตีปนมา WAF, Shield และ Cognito กรองได้เฉพาะชนิดที่แต่ละตัวรู้จัก และ uptime นับเฉพาะผู้ใช้จริง',
  },
  {
    en: 'Capacity and price numbers are made up for learning. Do not use them to answer exam questions or to size a real system.',
    th: 'ตัวเลข capacity และราคาเป็นค่าสมมติเพื่อการเรียนรู้ ห้ามนำไปใช้ตอบข้อสอบหรือประเมินระบบจริง',
  },
]

interface HowToPlayProps {
  open: boolean
  onClose: () => void
}

/** A short guide to the sandbox, as a modal dialog (focus trap and Esc come from the browser). */
export function HowToPlay({ open, onClose }: HowToPlayProps) {
  const { lang, tr } = useLang()
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const t = (text: Text) => (lang === 'th' ? text.th : text.en)

  useEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="sb-howto"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="sb-howto-body">
        <div className="sb-howto-head">
          <h2 id={titleId} style={{ fontSize: '1.25rem' }}>
            {tr('How to play Architecture Sandbox', 'วิธีเล่น Architecture Sandbox')}
          </h2>
          <button type="button" className="sb-btn sb-btn-small" onClick={onClose}>
            {tr('Close', 'ปิด')}
          </button>
        </div>
        <p style={{ marginTop: '0.4rem' }}>
          {tr(
            'Build an AWS architecture yourself, then watch traffic climb step by step until you see where it breaks. There is no single right answer and nothing stops you from running.',
            'ประกอบ architecture ของ AWS เอง แล้วดู traffic ไล่ขึ้นทีละขั้นจนเห็นว่าระบบพังตรงไหน ไม่มีคำตอบเดียวที่ถูก และไม่มีอะไรห้ามคุณรัน',
          )}
        </p>

        <h3 style={{ fontSize: '1rem', marginTop: '1rem' }}>{tr('The 6 steps', '6 ขั้นตอน')}</h3>
        <ol className="sb-howto-steps">
          {STEPS.map((step, i) => (
            <li key={step.title.en}>
              <span className="sb-howto-num sb-num" aria-hidden="true">
                {i + 1}
              </span>
              <span>
                <strong>{t(step.title)}</strong>
                <span style={{ display: 'block', fontSize: '0.9rem' }}>{t(step.text)}</span>
              </span>
            </li>
          ))}
        </ol>

        <h3 style={{ fontSize: '1rem', marginTop: '1rem' }}>{tr('Node colours during the simulation', 'สีของ node ตอนจำลอง')}</h3>
        <ul className="sb-howto-states">
          {STATES.map((item) => (
            <li key={item.state}>
              <span className="sb-state" data-state={item.state} style={{ minWidth: '3.5rem' }}>
                {stateLabel(item.state, lang)}
              </span>
              <span style={{ fontSize: '0.9rem' }}>{t(item.text)}</span>
            </li>
          ))}
        </ul>

        <h3 style={{ fontSize: '1rem', marginTop: '1rem' }}>{tr('Good to know', 'ข้อควรรู้')}</h3>
        <ul className="sb-howto-notes">
          {NOTES.map((note) => (
            <li key={note.en}>
              <CheckIcon className="h-4 w-4" />
              <span>{t(note)}</span>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: '1.1rem' }}>
          <button type="button" className="sb-btn sb-btn-primary" onClick={onClose}>
            {tr('Got it', 'เข้าใจแล้ว')}
          </button>
        </div>
      </div>
    </dialog>
  )
}
