import { useLang } from '../../i18n/LanguageContext'
import { WarningIcon } from './SandboxIcons'

/** Always visible (never a tooltip): the numbers in the sandbox are made up for teaching. */
export function Disclaimer() {
  const { tr } = useLang()
  return (
    <aside className="sb-disclaimer" aria-label={tr('Please note', 'ข้อควรทราบ')}>
      <p style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
        <span style={{ color: 'var(--warm)', marginTop: '0.2rem' }}>
          <WarningIcon className="h-5 w-5" />
        </span>
        <span>
          {tr('Capacity and price numbers are made-up, scaled-down values for learning.', 'ตัวเลข capacity และราคาเป็นค่าสมมติที่ย่อส่วนเพื่อการเรียนรู้')}
          <br />
          {tr('Real values depend on the workload, the region and the settings.', 'ของจริงขึ้นกับลักษณะ workload, region และการตั้งค่า')}
          <br />
          {tr('Do not use these numbers to answer exam questions or to size a real system.', 'อย่านำตัวเลขเหล่านี้ไปใช้ตอบข้อสอบหรือประเมินระบบจริง')}
        </span>
      </p>
    </aside>
  )
}
