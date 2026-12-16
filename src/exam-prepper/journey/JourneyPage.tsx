import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { IconLock, IconStar, IconSword } from '../../components/ui/Icons'
import { useCourse, useCoursePath } from '../../courses/CourseContext'
import { useLang } from '../../i18n/LanguageContext'
import { EXAM_PREPPER_PATH } from '../ExamPrepperDialog'
import { DEFAULT_EXAM_SETTINGS, DEFAULT_STUDY_SETTINGS, bossSearch, examSearch, studySearch } from '../examSettings'
import type { ExamQuestion } from '../types'
import { BADGES, MISSIONS, XP, levelProgress, missionDone, missionsFor, rankForLevel } from './journeyLogic'
import { journeyToday, useJourney } from './journeyStore'
import { Mascot } from '../mascot/Mascot'
import { frameRing } from './cosmetics'
import { useCosmetics } from './cosmeticsStore'
import { CardAlbum, CosmeticsPanel, RushCard, WeeklySummary } from './JourneyExtras'
import { BadgeMedal } from './JourneyUI'
import { STAGE_MIN_ANSWERED, bossKey, buildStages, stageProgress } from './stages'

/** Level, today's missions, the stage map with bosses, and the badge cabinet. */
export function JourneyPage({ bank }: { bank: readonly ExamQuestion[] }) {
  const course = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()
  const journey = useJourney()
  const stages = useMemo(() => buildStages(bank, course), [bank, course])
  const base = coursePath(EXAM_PREPPER_PATH)
  const { frame } = useCosmetics()

  const { level, into, span, fraction } = levelProgress(journey.xp)
  const rank = rankForLevel(level)
  const missions = missionsFor(journey, journeyToday())
  const bankIds = useMemo(() => new Set(bank.map((q) => q.id)), [bank])
  const misconceptions = journey.misconceptions.filter((id) => bankIds.has(id)).length
  const earned = BADGES.filter((badge) => journey.badges[badge.id] !== undefined).length

  return (
    <div className="flex flex-col gap-5">
      {/* Profile */}
      <section className="prepper-glow relative rounded-2xl p-6 text-white shadow-lg sm:p-8">
        <div className={`absolute right-5 top-5 hidden rounded-full bg-white p-1.5 sm:block ${frameRing(frame)}`}>
          <Mascot mood={journey.stats.answered === 0 ? 'idle' : 'happy'} className="h-16 w-20" />
        </div>
        <p className="text-sm font-bold uppercase tracking-wide text-white/85">Cloud Journey · {course.code}</p>
        <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
          <h1 className="text-4xl font-black tracking-tight">
            Lv {level} <span className="text-2xl font-extrabold text-white/90">{tr(rank.en, rank.th)}</span>
          </h1>
          <p className="text-sm font-semibold text-white/85">
            <span className="tabular-nums">{journey.xp}</span> XP · {tr(`${span - into} XP to level ${level + 1}`, `อีก ${span - into} XP ถึงเลเวล ${level + 1}`)}
          </p>
        </div>
        <div className="mt-3 h-3 max-w-xl overflow-hidden rounded-full bg-white/25" aria-hidden="true">
          <div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${Math.round(fraction * 100)}%` }} />
        </div>
        <dl className="mt-5 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: tr('Answered', 'ตอบแล้ว'), value: journey.stats.answered },
            { label: tr('Best combo', 'ถูกติดกันสูงสุด'), value: journey.stats.bestCombo },
            { label: tr('Mistakes fixed', 'แก้ข้อผิดแล้ว'), value: journey.stats.fixedTotal },
            { label: tr('Badges', 'Badge'), value: `${earned}/${BADGES.length}` },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-white/15 px-3 py-2 ring-1 ring-white/30">
              <dt className="text-xs font-semibold text-white/80">{item.label}</dt>
              <dd className="text-2xl font-black tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-white/80">
          {tr(
            `XP: +${XP.firstCorrect} first right answer (+${XP.firstCorrectTimed} in timed exams), +${XP.comeback} fixing an old mistake, +${XP.comboBonus} every 5 in a row, +${XP.missionsBonus} all daily missions. Wrong answers never cost XP.`,
            `XP: ตอบถูกครั้งแรก +${XP.firstCorrect} (สอบจับเวลา +${XP.firstCorrectTimed}), แก้ข้อที่เคยผิด +${XP.comeback}, ถูกติดกันทุก 5 ข้อ +${XP.comboBonus}, ภารกิจวันนี้ครบ +${XP.missionsBonus} ตอบผิดไม่เสีย XP`,
          )}
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* Daily missions */}
        <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{tr('Daily missions', 'ภารกิจวันนี้')}</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {missions.ids.map((id) => {
              const mission = MISSIONS[id]
              const done = missionDone(missions, id)
              const value = Math.min(missions.progress[id] ?? 0, mission.target)
              return (
                <li key={id}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className={`font-semibold ${done ? 'text-green-700' : 'text-slate-800'}`}>
                      {done ? '✓ ' : ''}
                      {tr(mission.en, mission.th)}
                    </span>
                    <span className="tabular-nums text-slate-500">
                      {value}/{mission.target}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${done ? 'bg-green-500' : 'bg-orange-400'}`} style={{ width: `${(value / mission.target) * 100}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
          <p className={`mt-4 rounded-lg p-3 text-sm font-bold ${missions.rewarded ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-800'}`}>
            {missions.rewarded
              ? tr(`All done for today. +${XP.missionsBonus} XP collected.`, `ครบแล้ววันนี้ รับ +${XP.missionsBonus} XP แล้ว`)
              : tr(`Finish all three for +${XP.missionsBonus} XP. New missions every day.`, `ทำครบ 3 ภารกิจรับ +${XP.missionsBonus} XP มีภารกิจใหม่ทุกวัน`)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to={`${base}${examSearch('exam', { ...DEFAULT_EXAM_SETTINGS, count: 10 })}`} className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-bold text-white hover:bg-orange-600">
              {tr('Practise 10 questions', 'ฝึก 10 ข้อ')}
            </Link>
            <Link to={`${base}${studySearch({ ...DEFAULT_STUDY_SETTINGS, reveal: 'try' })}`} className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-2 ring-sky-300 hover:bg-sky-50">
              {tr('Study: answer first', 'ทบทวนแบบลองตอบก่อน')}
            </Link>
          </div>
        </section>

        {/* Misconceptions and the confidence idea */}
        <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{tr('Confidence check', 'เช็กความมั่นใจ')}</h2>
          <p className="mt-2 text-sm text-slate-700">
            {tr(
              'Before you submit, tap Guessing, Not sure or Sure. Answers that were wrong while you were sure are misconceptions: you believe something that is not true. Clear them before the exam.',
              'ก่อนส่งคำตอบ ให้กดเลือก เดา / ไม่แน่ใจ / มั่นใจ ข้อที่ตอบผิดทั้งที่มั่นใจคือความเข้าใจผิด (เชื่อสิ่งที่ไม่จริง) ควรเคลียร์ให้หมดก่อนสอบ',
            )}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="rounded-xl bg-red-50 px-4 py-2 ring-2 ring-red-100">
              <span className="block text-xs font-bold text-red-700">{tr('Misconceptions', 'ความเข้าใจผิด')}</span>
              <span className="text-2xl font-black tabular-nums text-red-800">{misconceptions}</span>
            </p>
            {misconceptions > 0 && (
              <Link
                to={`${base}${studySearch({ ...DEFAULT_STUDY_SETTINGS, filter: 'misconceptions', reveal: 'try' })}`}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600"
              >
                {tr('Review misconceptions', 'ทบทวนข้อที่เข้าใจผิด')}
              </Link>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <WeeklySummary stages={stages} journey={journey} />
        <RushCard />
      </div>

      {/* Stage map */}
      <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{tr('Journey map', 'แผนที่ด่าน')}</h2>
        <p className="mt-1 text-xs text-slate-500">
          {tr(
            `★ answer ${STAGE_MIN_ANSWERED} questions · ★★ 70% right · ★★★ 85% right, nothing left wrong and the boss beaten. The boss unlocks with the first star.`,
            `★ ตอบ ${STAGE_MIN_ANSWERED} ข้อ · ★★ ถูก 70% · ★★★ ถูก 85% ไม่มีข้อผิดค้าง และชนะบอส บอสปลดล็อกเมื่อได้ดาวแรก`,
          )}
        </p>
        {stages.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{tr('No questions in this course yet.', 'คอร์สนี้ยังไม่มีข้อสอบ')}</p>
        ) : (
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {stages.map((stage) => {
              const key = bossKey(course.id, stage.id)
              const progress = stageProgress(stage, journey, key)
              return (
                <li
                  key={stage.id}
                  className={`flex flex-col gap-2 rounded-xl p-4 ring-2 ${
                    progress.stars === 3 ? 'bg-amber-50 ring-amber-300' : progress.attempted > 0 ? 'bg-sky-50 ring-sky-200' : 'bg-slate-50 ring-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-black leading-tight text-slate-900">{tr(stage.en, stage.th)}</p>
                      <p className="text-xs text-slate-500">
                        {stage.detail} · {progress.total} {tr('questions', 'ข้อ')}
                      </p>
                    </div>
                    <span className="flex shrink-0" aria-label={tr(`${progress.stars} of 3 stars`, `${progress.stars} จาก 3 ดาว`)}>
                      {[1, 2, 3].map((n) => (
                        <IconStar key={n} filled={progress.stars >= n} className="h-5 w-5" />
                      ))}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {tr('Answered', 'ตอบแล้ว')} <span className="tabular-nums">{progress.attempted}</span>/{progress.total} · {tr('right', 'ถูก')}{' '}
                    <span className="tabular-nums">{progress.accuracy}%</span>
                    {progress.wrongOpen > 0 && (
                      <>
                        {' '}
                        · <span className="text-red-600">{tr(`${progress.wrongOpen} to fix`, `ต้องแก้ ${progress.wrongOpen}`)}</span>
                      </>
                    )}
                  </p>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white">
                    <div className="h-full rounded-full bg-sky-500" style={{ width: `${(progress.attempted / Math.max(progress.total, 1)) * 100}%` }} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <Link
                      to={`${base}${examSearch('exam', { ...DEFAULT_EXAM_SETTINGS, count: 10 })}&stage=${stage.id}`}
                      className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-700 ring-2 ring-sky-300 hover:bg-sky-50"
                    >
                      {tr('Practise', 'ฝึก')}
                    </Link>
                    {progress.bossUnlocked ? (
                      <Link
                        to={`${base}${bossSearch(stage.id)}`}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white ${progress.bossPassed ? 'bg-green-600 hover:bg-green-700' : 'bg-purple-600 hover:bg-purple-700'}`}
                      >
                        {progress.bossPassed ? tr(`Boss beaten · best ${progress.bossBest}%`, `ชนะบอสแล้ว · ดีสุด ${progress.bossBest}%`) : (
                              <>
                                <IconSword className="h-4 w-4" /> {tr('Boss challenge', 'ท้าบอส')}
                              </>
                            )}
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-500">
                        <IconLock className="h-4 w-4" /> {tr('Boss', 'บอส')}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </section>

      {/* Badge cabinet */}
      <section className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
          {tr('Badge cabinet', 'ตู้ badge')} <span className="tabular-nums">{earned}/{BADGES.length}</span>
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {BADGES.map((badge) => {
            const date = journey.badges[badge.id]
            return (
              <li key={badge.id} className="flex flex-col items-center gap-1.5 text-center">
                <BadgeMedal id={badge.id} earned={date !== undefined} />
                <p className={`text-xs font-bold ${date === undefined ? 'text-slate-400' : 'text-slate-800'}`}>{tr(badge.en, badge.th)}</p>
                <p className="text-[11px] leading-tight text-slate-500">{date ?? tr(badge.how.en, badge.how.th)}</p>
              </li>
            )
          })}
        </ul>
      </section>

      <CardAlbum />
      <CosmeticsPanel journey={journey} />

      <p className="text-center text-xs text-slate-500">
        {tr('Your journey is saved in this browser only, shared by all courses.', 'ความคืบหน้านี้เก็บไว้ในเบราว์เซอร์นี้เท่านั้น ใช้ร่วมกันทุกคอร์ส')}
      </p>
    </div>
  )
}
