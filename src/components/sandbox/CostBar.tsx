import { useLang } from '../../i18n/LanguageContext'
import { CheckIcon, CrossIcon } from './SandboxIcons'
import { useAnimatedNumber } from './motion'

/** Monthly cost, counting up or down (easeOutExpo, 500 ms) whenever the design changes. */
export function CostBar({ cost, budget }: { cost: number; budget: number }) {
  const { tr } = useLang()
  const shown = useAnimatedNumber(cost)
  const over = cost > budget
  const share = budget <= 0 ? 1 : Math.min(cost / budget, 1)
  const gap = Math.abs(budget - cost)

  return (
    <section className="sb-costbar" aria-label={tr('Cost per month', 'ค่าใช้จ่ายต่อเดือน')}>
      <div>
        <p className="sb-dim" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
          {tr('Cost/month', 'ค่าใช้จ่าย/เดือน')}
        </p>
        {/* The moving number is hidden from screen readers; the final value is read once below. */}
        <p className="sb-num sb-cost" aria-hidden="true">
          ${shown.toFixed(2)}
        </p>
        <p className="sr-only">{tr(`${cost.toFixed(2)} dollars per month`, `${cost.toFixed(2)} ดอลลาร์ต่อเดือน`)}</p>
      </div>
      <div style={{ minWidth: '10rem', flex: '1 1 10rem' }}>
        <p className="sb-dim" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
          {tr('Budget', 'งบ')} <span className="sb-num">${budget}</span>/{tr('month', 'เดือน')}
        </p>
        <div className="sb-meter" style={{ marginTop: '0.35rem' }} aria-hidden="true">
          <span style={{ width: `${share * 100}%`, background: over ? 'var(--bad)' : 'var(--ok)', transition: 'width 0.5s' }} />
        </div>
      </div>
      {/* The state is written out, never only a colour. */}
      <p role="status" className={`inline-flex items-center gap-2 font-bold ${over ? 'sb-budget-over' : 'sb-budget-ok'}`}>
        {over ? <CrossIcon /> : <CheckIcon />}
        {over ? (
          <span>
            {tr('Over budget by', 'เกินงบ')} <span className="sb-num">${gap.toFixed(2)}</span>
          </span>
        ) : (
          <span>
            {tr('Within budget', 'อยู่ในงบ')} ({tr('', 'เหลือ ')}
            <span className="sb-num">${gap.toFixed(2)}</span>
            {tr(' left', '')})
          </span>
        )}
      </p>
    </section>
  )
}
