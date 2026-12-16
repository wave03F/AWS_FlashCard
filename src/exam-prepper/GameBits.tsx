import { IconFire } from '../components/ui/Icons'
import { useLang } from '../i18n/LanguageContext'
import { useHighlightSetting, useSoundSetting } from './feedback'
import { useMusicSetting } from './music'
import { usePracticeStats } from './practiceStore'

/** "🔥 3 in a row!" after two or more right answers in a row. Re-pops on every step. */
export function ComboBadge({ combo }: { combo: number }) {
  const { tr } = useLang()
  if (combo < 2) return null
  const big = combo >= 5
  return (
    <p
      key={combo}
      role="status"
      className={`combo-pop inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-black text-white shadow-md ${
        big ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-lg' : 'bg-orange-500 text-sm'
      }`}
    >
      <IconFire className={big ? 'h-6 w-6' : 'h-5 w-5'} />
      {tr(`${combo} in a row!`, `ถูกติดกัน ${combo} ข้อ!`)}
    </p>
  )
}

/** Shown once when the daily goal is reached. */
export function GoalReached() {
  const { tr } = useLang()
  const stats = usePracticeStats()
  return (
    <p role="status" className="combo-pop inline-flex items-center gap-1.5 rounded-full bg-green-500 px-4 py-1.5 text-sm font-black text-white shadow-md">
      <IconFire className="h-5 w-5" />
      {tr(`Daily goal done! ${stats.streak}-day streak`, `ครบเป้าวันนี้แล้ว! ต่อเนื่อง ${stats.streak} วัน`)}
    </p>
  )
}

/** Speaker button that turns answer sounds on or off. */
export function SoundToggle() {
  const { tr } = useLang()
  const [on, setOn] = useSoundSetting()
  const label = on ? tr('Sound on', 'เปิดเสียง') : tr('Sound off', 'ปิดเสียง')
  return (
    <button
      type="button"
      onClick={() => setOn(!on)}
      aria-pressed={on}
      title={label}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-2 transition-colors print:hidden ${
        on ? 'bg-sky-50 text-sky-700 ring-sky-300' : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none" />
        {on ? <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
      </svg>
      {label}
    </button>
  )
}

/** Button (and a volume slider while on) for the lo-fi background music. */
export function MusicToggle() {
  const { tr } = useLang()
  const { on, volume, setOn, setVolume } = useMusicSetting()
  const label = on ? tr('Music on', 'เปิดเพลง') : tr('Music off', 'ปิดเพลง')
  return (
    <span className="inline-flex items-center gap-2 print:hidden">
      <button
        type="button"
        onClick={() => setOn(!on)}
        aria-pressed={on}
        title={tr('Calm lo-fi background music', 'เพลง lo-fi เบา ๆ เป็นพื้นหลัง')}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-2 transition-colors ${
          on ? 'bg-violet-50 text-violet-700 ring-violet-300' : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
        }`}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <path d="M9 3v11.3A3.5 3.5 0 107 17.5V8h8V3z" transform="translate(1 1) scale(0.9)" />
        </svg>
        {label}
      </button>
      {on && (
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          aria-label={tr('Music volume', 'ระดับเสียงเพลง')}
          className="h-1.5 w-20 accent-violet-500"
        />
      )}
    </span>
  )
}

/** Marker button that turns keyword highlighting on or off during an exam. */
export function HighlightToggle() {
  const { tr } = useLang()
  const [on, setOn] = useHighlightSetting()
  const label = on ? tr('Highlight on', 'ไฮไลท์คีย์เวิร์ด: เปิด') : tr('Highlight keywords', 'ไฮไลท์คีย์เวิร์ด')
  return (
    <button
      type="button"
      onClick={() => setOn(!on)}
      aria-pressed={on}
      title={tr(
        'Marks the key phrases in the question. Hints about the answer appear only after you submit.',
        'ทำเครื่องหมายวลีสำคัญในโจทย์ คำใบ้เกี่ยวกับคำตอบจะขึ้นหลังส่งคำตอบเท่านั้น',
      )}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-2 transition-colors print:hidden ${
        on ? 'bg-amber-50 text-amber-800 ring-amber-300' : 'bg-white text-slate-500 ring-slate-200 hover:bg-slate-50'
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M15.2 3.3l5.5 5.5-8.9 8.9H6.3v-5.5zM4 19.5h16V21H4z" />
      </svg>
      {label}
    </button>
  )
}

/** Header badge: practice streak and a ring for today's goal. */
export function PracticeBadge() {
  const { tr } = useLang()
  const { streak, today, goal, goalMet } = usePracticeStats()
  const progress = Math.min(today / goal, 1)
  const circumference = 2 * Math.PI * 9
  const label = tr(
    `Exam Prepper practice: ${streak}-day streak, ${Math.min(today, goal)} of ${goal} questions today`,
    `ฝึก Exam Prepper: ต่อเนื่อง ${streak} วัน วันนี้ทำแล้ว ${Math.min(today, goal)} จาก ${goal} ข้อ`,
  )
  return (
    <p
      title={label}
      aria-label={label}
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold shadow-[inset_0_-3px_0_rgba(0,0,0,0.08)] ring-2 ${
        streak > 0 ? 'bg-orange-50 text-orange-700 ring-orange-200' : 'bg-white text-slate-500 ring-slate-200'
      }`}
    >
      <span className="inline-flex items-center gap-0.5">
        <IconFire className={`h-5 w-5 ${streak > 0 ? '' : 'opacity-40 grayscale'}`} />
        <span className="tabular-nums">{streak}</span>
      </span>
      <span className="relative grid h-6 w-6 place-items-center" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="absolute inset-0 h-6 w-6 -rotate-90">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#fed7aa" strokeWidth="3" />
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke={goalMet ? '#22c55e' : '#f97316'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-500"
          />
        </svg>
        <span className="text-[9px] font-black tabular-nums">{goalMet ? '✓' : today}</span>
      </span>
    </p>
  )
}
