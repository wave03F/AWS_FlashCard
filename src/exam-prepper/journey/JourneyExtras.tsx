import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { IconBolt, IconLock } from '../../components/ui/Icons'
import { serviceById } from '../../data/awsServices'
import { useCourse, useCoursePath } from '../../courses/CourseContext'
import { useLang } from '../../i18n/LanguageContext'
import { EXAM_PREPPER_PATH } from '../ExamPrepperDialog'
import { DEFAULT_EXAM_SETTINGS, RUSH_SEARCH, examSearch } from '../examSettings'
import { RUSH_KEY, parseRush } from '../rushLogic'
import { ALBUM_SIZE, useAlbum } from './cardsStore'
import { Mascot } from '../mascot/Mascot'
import { FRAMES, SKINS, THEMES, frameUnlocked, skinUnlocked, themeUnlocked } from './cosmetics'
import { useCosmetics } from './cosmeticsStore'
import { levelForXp, weekSummary } from './journeyLogic'
import type { JourneyData } from './journeyLogic'
import { journeyToday } from './journeyStore'
import { badgeById } from './JourneyUI'
import { bossKey, stageProgress } from './stages'
import type { Stage } from './stages'

/** Rush mode entry: the best score and a start button. */
export function RushCard() {
  const course = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()
  const best = useMemo(() => {
    try {
      return parseRush(window.localStorage.getItem(RUSH_KEY))[course.id] ?? 0
    } catch {
      return 0
    }
  }, [course.id])
  return (
    <section className="flex flex-col justify-between gap-3 rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Rush · {tr('60 seconds', '60 วินาที')}</h2>
        <p className="mt-2 text-sm text-slate-700">
          {tr('Answer as many questions as you can in one minute.', 'ตอบให้ได้มากที่สุดภายใน 1 นาที')}
        </p>
        <p className="mt-3 inline-block rounded-xl bg-violet-50 px-4 py-2 ring-2 ring-violet-100">
          <span className="block text-xs font-bold text-violet-700">{tr('Your best', 'สถิติของคุณ')}</span>
          <span className="text-2xl font-black tabular-nums text-violet-900">{best}</span>
        </p>
      </div>
      <Link to={`${coursePath(EXAM_PREPPER_PATH)}${RUSH_SEARCH}`} className="self-start rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700">
        <span className="inline-flex items-center gap-1.5">
          <IconBolt className="h-4 w-4" />
          {tr('Start Rush', 'เริ่ม Rush')}
        </span>
      </Link>
    </section>
  )
}

/** Last 7 days of XP and answers, with the weakest and strongest stage. */
export function WeeklySummary({ stages, journey }: { stages: readonly Stage[]; journey: JourneyData }) {
  const course = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()
  const week = weekSummary(journey, journeyToday())
  const maxXp = Math.max(...week.days.map((day) => day.xp), 1)

  // Needs at least 5 answered questions in a stage before it counts as weak or strong.
  const rated = stages
    .map((stage) => ({ stage, progress: stageProgress(stage, journey, bossKey(course.id, stage.id)) }))
    .filter(({ progress }) => progress.attempted >= 5)
    .sort((a, b) => a.progress.accuracy - b.progress.accuracy)
  const weakest = rated[0]
  const strongest = rated.length > 1 ? rated[rated.length - 1] : undefined

  return (
    <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
      <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{tr('This week', 'สรุปสัปดาห์นี้')}</h2>
      <div className="mt-3 grid gap-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div>
          <div className="flex h-28 items-end gap-2" role="img" aria-label={tr(`XP per day: ${week.days.map((d) => d.xp).join(', ')}`, `XP รายวัน: ${week.days.map((d) => d.xp).join(', ')}`)}>
            {week.days.map((day) => (
              <div key={day.date} className="flex h-full flex-1 flex-col justify-end gap-1 text-center">
                <span className="text-[10px] font-bold tabular-nums text-slate-500">{day.xp > 0 ? day.xp : ''}</span>
                <div
                  className={`rounded-t-md ${day.xp > 0 ? 'bg-gradient-to-t from-violet-600 to-fuchsia-400' : 'bg-slate-100'}`}
                  style={{ height: `${Math.max((day.xp / maxXp) * 100 * 0.7, 6)}%` }}
                />
                <span className="text-[10px] text-slate-400">{day.date.slice(8)}</span>
              </div>
            ))}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-2 self-start">
          {[
            { label: 'XP', value: week.xp },
            { label: tr('Answered', 'ตอบแล้ว'), value: week.answered },
            { label: tr('Right', 'ถูก'), value: `${week.accuracy}%` },
            { label: tr('Days active', 'วันที่ฝึก'), value: `${week.activeDays}/7` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
              <dt className="text-[11px] font-semibold text-slate-500">{item.label}</dt>
              <dd className="text-xl font-black tabular-nums text-slate-900">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-sm">
        {weakest === undefined ? (
          <p className="text-slate-500">{tr('Answer at least 5 questions in a stage to see your weak and strong areas.', 'ตอบอย่างน้อย 5 ข้อในด่านใดด่านหนึ่งเพื่อดูจุดอ่อนและจุดแข็ง')}</p>
        ) : (
          <>
            <p className="rounded-lg bg-orange-50 px-3 py-2 font-semibold text-orange-800 ring-1 ring-orange-200">
              {tr('Weakest', 'อ่อนสุด')}: {tr(weakest.stage.en, weakest.stage.th)} · <span className="tabular-nums">{weakest.progress.accuracy}%</span>{' '}
              <Link
                to={`${coursePath(EXAM_PREPPER_PATH)}${examSearch('exam', { ...DEFAULT_EXAM_SETTINGS, count: 10 })}&stage=${weakest.stage.id}`}
                className="ml-1 underline"
              >
                {tr('Practise', 'ฝึก')}
              </Link>
            </p>
            {strongest !== undefined && (
              <p className="rounded-lg bg-green-50 px-3 py-2 font-semibold text-green-800 ring-1 ring-green-200">
                {tr('Strongest', 'แข็งสุด')}: {tr(strongest.stage.en, strongest.stage.th)} · <span className="tabular-nums">{strongest.progress.accuracy}%</span>
              </p>
            )}
          </>
        )}
      </div>
    </section>
  )
}

/** Pick a banner theme (unlocked by level) and an avatar frame (unlocked by badges). */
export function CosmeticsPanel({ journey }: { journey: JourneyData }) {
  const { tr } = useLang()
  const { theme, frame, skin, choose } = useCosmetics()
  const level = levelForXp(journey.xp)
  return (
    <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
      <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{tr('Look', 'หน้าตา')}</h2>
      <p className="mt-3 text-xs font-bold text-slate-500">{tr('Cloud skin (by level or badge)', 'สกินก้อนเมฆ (ปลดล็อกตามเลเวลหรือ badge)')}</p>
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {SKINS.map((item) => {
          const open = skinUnlocked(item.id, level, journey.badges)
          const need = item.badge === null ? undefined : badgeById(item.badge)
          const hint = open
            ? tr(item.en, item.th)
            : need !== undefined
              ? tr(`Earn the badge: ${need.en}`, `ต้องได้ badge: ${need.th}`)
              : tr(`Reach level ${item.minLevel}`, `ถึงเลเวล ${item.minLevel}`)
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={!open}
                aria-pressed={skin === item.id}
                onClick={() => choose({ skin: item.id })}
                title={hint}
                className={`flex w-full flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-bold ring-2 transition-colors ${
                  skin === item.id ? 'bg-sky-50 text-sky-800 ring-sky-400' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                } disabled:cursor-not-allowed`}
              >
                <span className={open ? '' : 'opacity-40 grayscale'}>
                  <Mascot mood="happy" skin={item.id} className="h-16 w-20" />
                </span>
                <span className="inline-flex items-center gap-1">
                  {open ? (
                    tr(item.en, item.th)
                  ) : (
                    <>
                      <IconLock className="h-3.5 w-3.5" /> {need !== undefined ? tr(need.en, need.th) : `Lv ${item.minLevel}`}
                    </>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mt-4 text-xs font-bold text-slate-500">{tr('Banner theme (by level)', 'ธีมสีแบนเนอร์ (ปลดล็อกตามเลเวล)')}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {THEMES.map((item) => {
          const open = themeUnlocked(item.id, level)
          return (
            <button
              key={item.id}
              type="button"
              disabled={!open}
              aria-pressed={theme === item.id}
              onClick={() => choose({ theme: item.id })}
              title={open ? tr(item.en, item.th) : tr(`Reach level ${item.minLevel}`, `ถึงเลเวล ${item.minLevel}`)}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-2 transition-colors ${
                theme === item.id ? 'bg-sky-50 text-sky-800 ring-sky-400' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <span className={`h-4 w-4 rounded-full bg-gradient-to-br ${item.swatch}`} aria-hidden="true" />
              {open ? (
                tr(item.en, item.th)
              ) : (
                <>
                  <IconLock className="h-3.5 w-3.5" /> Lv {item.minLevel}
                </>
              )}
            </button>
          )
        })}
      </div>
      <p className="mt-4 text-xs font-bold text-slate-500">{tr('Avatar frame (by badge)', 'กรอบอวาตาร์ (ปลดล็อกด้วย badge)')}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {FRAMES.map((item) => {
          const open = frameUnlocked(item.id, journey.badges)
          const need = item.badge === null ? undefined : badgeById(item.badge)
          return (
            <button
              key={item.id}
              type="button"
              disabled={!open}
              aria-pressed={frame === item.id}
              onClick={() => choose({ frame: item.id })}
              title={open || need === undefined ? tr(item.en, item.th) : tr(`Earn the badge: ${need.en}`, `ต้องได้ badge: ${need.th}`)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ring-2 transition-colors ${
                frame === item.id ? 'bg-sky-50 text-sky-800 ring-sky-400' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {open ? (
                tr(item.en, item.th)
              ) : (
                <>
                  <IconLock className="h-3.5 w-3.5" /> {need === undefined ? '' : tr(need.en, need.th)}
                </>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}

/** Cards earned by finishing the daily missions. */
export function CardAlbum() {
  const { tr } = useLang()
  const album = useAlbum()
  const entries = Object.entries(album.owned).sort((a, b) => b[1].localeCompare(a[1]))
  return (
    <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
      <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
        {tr('Card album', 'สมุดสะสมการ์ด')} <span className="tabular-nums">{entries.length}/{ALBUM_SIZE}</span>
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        {tr('Finish all three daily missions to get one random AWS service card.', 'ทำครบ 3 ภารกิจรายวันเพื่อรับการ์ดบริการ AWS แบบสุ่ม 1 ใบ')}
      </p>
      {entries.length === 0 ? (
        <p className="mt-4 rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500">{tr('No cards yet. Your first one is waiting.', 'ยังไม่มีการ์ด ใบแรกรออยู่')}</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map(([id, date]) => {
            const service = serviceById.get(id)
            if (service === undefined) return null
            return (
              <li key={id} className="rounded-xl bg-gradient-to-br from-sky-50 to-violet-50 p-4 ring-2 ring-sky-200">
                <p className="text-lg font-black text-slate-900">{service.name}</p>
                <p className="text-xs font-semibold text-violet-700">{service.fullName}</p>
                <p className="mt-2 text-sm leading-snug text-slate-700">{service.description}</p>
                <p className="mt-2 text-[11px] text-slate-400">{date}</p>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
