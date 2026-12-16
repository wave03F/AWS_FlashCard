import { IconStop } from '../components/ui/Icons'
import { useLang } from '../i18n/LanguageContext'
import { useFocusAidsSetting } from './feedback'
import type { BrakeReason } from './focusAidsLogic'

/** Turns the pre-answer checklist and the fast-answer brake on or off. */
export function FocusAidsToggle() {
  const { tr } = useLang()
  const [on, setOn] = useFocusAidsSetting()
  return (
    <button
      type="button"
      onClick={() => setOn(!on)}
      aria-pressed={on}
      title={tr(
        'A checklist of the question conditions before you answer, and a second look if you answer very fast.',
        'มีเช็กลิสต์เงื่อนไขของโจทย์ก่อนตอบ และเตือนให้ดูอีกรอบถ้าตอบเร็วมาก',
      )}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-2 transition-colors print:hidden ${
        on ? 'bg-violet-50 text-violet-800 ring-violet-300' : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8.5 12.5l2.5 2.5 4.5-5" />
      </svg>
      {on ? tr('Focus aids on', 'ตัวช่วยโฟกัส: เปิด') : tr('Focus aids', 'ตัวช่วยโฟกัส')}
    </button>
  )
}

/** Tick each condition of the question before answering. Built from the question only, so it gives nothing away. */
export function ConditionChecklist({
  items,
  checked,
  onToggle,
}: {
  items: readonly string[]
  checked: readonly number[]
  onToggle: (index: number) => void
}) {
  const { tr } = useLang()
  if (items.length === 0) return null
  const done = checked.length >= items.length
  return (
    <section
      aria-label={tr('Conditions to check before answering', 'เงื่อนไขที่ต้องเช็กก่อนตอบ')}
      className={`rounded-xl p-4 ring-2 ${done ? 'bg-green-50 ring-green-200' : 'bg-violet-50 ring-violet-200'}`}
    >
      <h3 className="text-[11px] font-bold uppercase tracking-wide text-violet-700">
        {tr('Does your answer meet every condition?', 'คำตอบของคุณตรงทุกเงื่อนไขไหม?')}{' '}
        <span className="tabular-nums">
          {Math.min(checked.length, items.length)}/{items.length}
        </span>
      </h3>
      <ul className="mt-2 flex flex-col gap-1.5">
        {items.map((item, index) => {
          const on = checked.includes(index)
          return (
            <li key={index}>
              <label className="flex cursor-pointer items-start gap-2 text-sm font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => onToggle(index)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-violet-600"
                />
                <span className={on ? 'text-slate-500 line-through' : ''}>{item}</span>
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** "Wait, read it again?" shown instead of submitting straight away. */
export function BrakeNotice({
  reasons,
  missing,
  onReadAgain,
  onSubmitAnyway,
}: {
  reasons: readonly BrakeReason[]
  missing: number
  onReadAgain: () => void
  onSubmitAnyway: () => void
}) {
  const { tr } = useLang()
  return (
    <section role="alertdialog" aria-live="assertive" className="rounded-xl bg-amber-50 p-4 ring-2 ring-amber-300">
      <p className="font-bold text-amber-900"><IconStop className="mr-1 h-5 w-5" /> {tr('Quick check before you submit', 'เช็กอีกนิดก่อนส่ง')}</p>
      <ul className="mt-1 list-disc pl-5 text-sm text-amber-900">
        {reasons.includes('fast') && (
          <li>{tr('You answered very fast. Did you read every condition?', 'ตอบเร็วมาก อ่านเงื่อนไขครบทุกข้อหรือยัง?')}</li>
        )}
        {reasons.includes('checklist') && (
          <li>
            {tr(
              `${missing} condition${missing === 1 ? '' : 's'} not ticked yet.`,
              `ยังไม่ได้ติ๊กอีก ${missing} เงื่อนไข`,
            )}
          </li>
        )}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onReadAgain}
          autoFocus
          className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-2 ring-amber-300 hover:bg-amber-100"
        >
          {tr('Read again', 'อ่านอีกรอบ')}
        </button>
        <button
          type="button"
          onClick={onSubmitAnyway}
          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600"
        >
          {tr('Submit anyway', 'ส่งเลย')}
        </button>
      </div>
    </section>
  )
}
