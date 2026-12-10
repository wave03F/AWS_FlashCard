import { formatSeconds } from '../../hooks/useMatchGame'
import { useLang } from '../../i18n/LanguageContext'
import type { MatchItem, LeaderboardEntry, MatchMode, StarRating } from '../../types'
import { BONUS_PAIR_COUNT } from '../../utils/matchPicker'
import { Leaderboard } from '../ui/Leaderboard'
import { BonusRules } from './BonusRound'
import { MODE_META } from './matchLabels'
import { RoundReview } from './RoundReview'
import { IconBolt, IconParty, StarRow } from '../../components/ui/Icons'

interface MatchResultProps {
  mode: MatchMode
  elapsedSeconds: number
  attempts: number
  stars: StarRating
  /** Rank earned on the leaderboard, or null when the run missed the cut. */
  rank: number | null
  leaderboard: LeaderboardEntry[]
  bestTime: number | null
  bestScore: number | null
  /** Words dealt this round, for the star / mastery review. */
  roundServices: readonly MatchItem[]
  mistakes: Readonly<Record<string, number>>
  onPlayAgain: () => void
  /** Starts the Bonus Time round for this result. */
  onBonus: () => void
  onBackHome: () => void
}

const STAR_MESSAGES: Record<StarRating, { en: string; th: string }> = {
  3: { en: 'Superb! You really know these', th: 'สุดยอด! จำได้แม่นมาก' },
  2: { en: 'Nice! One more try for three stars', th: 'ดีแล้ว อีกนิดก็เต็มสามดาว' },
  1: { en: 'Passed. Try again with fewer wrong guesses', th: 'ผ่านแล้ว ลองอีกรอบให้เปิดน้อยลง' },
}

/** Celebratory line for the rank that was just earned. */
function rankHeadline(rank: number | null): { en: string; th: string } | null {
  if (rank === null) return null
  if (rank === 1) return { en: '#1 in this mode. You own the board!', th: 'อันดับ 1 ของโหมดนี้ ครองกระดานไปเลย' }
  if (rank === 2) return { en: '#2 in this mode. So close to first!', th: 'อันดับ 2 ของโหมดนี้ เฉียดที่หนึ่งแล้ว' }
  if (rank === 3) return { en: '#3 in this mode. You made the podium!', th: 'อันดับ 3 ของโหมดนี้ ขึ้นโพเดียมสำเร็จ' }
  return { en: `You made the leaderboard at rank ${rank}`, th: `ติดกระดานผู้นำที่อันดับ ${rank}` }
}

/** End-of-game summary: time, attempts, stars, records, and the word review. */
export function MatchResult({
  mode,
  elapsedSeconds,
  attempts,
  stars,
  rank,
  leaderboard,
  bestTime,
  bestScore,
  roundServices,
  mistakes,
  onPlayAgain,
  onBonus,
  onBackHome,
}: MatchResultProps) {
  const { tr } = useLang()
  const headline = rankHeadline(rank)
  return (
    <div className="animate-fade-up rounded-xl bg-white p-8 text-center shadow-md ring-1 ring-slate-200">
      <p className="text-sm font-medium text-slate-500">
        {tr('Game over. Mode:', 'จบเกมโหมด')} {tr(MODE_META[mode].label, MODE_META[mode].labelTh)}
      </p>
      <h2 className="mt-1 text-2xl font-bold text-slate-900">{tr(STAR_MESSAGES[stars].en, STAR_MESSAGES[stars].th)}</h2>

      <p
        className="mt-4 flex justify-center"
        aria-label={tr(`${stars} out of 3 stars`, `ได้ ${stars} ดาว จาก 3 ดาว`)}
      >
        <StarRow count={stars} total={3} className="h-11 w-11" />
      </p>

      <dl className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-100 px-4 py-3">
          <dt className="text-xs font-medium text-slate-500">{tr('Time used', 'เวลาที่ใช้')}</dt>
          <dd className="mt-0.5 text-2xl font-bold tabular-nums text-slate-800">
            {formatSeconds(elapsedSeconds)}
          </dd>
        </div>
        <div className="rounded-xl bg-slate-100 px-4 py-3">
          <dt className="text-xs font-medium text-slate-500">{tr('Guesses', 'จำนวนครั้งที่ทาย')}</dt>
          <dd className="mt-0.5 text-2xl font-bold tabular-nums text-slate-800">{attempts}</dd>
        </div>
        <div className="rounded-xl bg-emerald-50 px-4 py-3">
          <dt className="text-xs font-medium text-emerald-700">{tr('Best time', 'เวลาที่ดีที่สุด')}</dt>
          <dd className="mt-0.5 text-xl font-bold tabular-nums text-emerald-800">
            {bestTime === null ? '—' : formatSeconds(bestTime)}
          </dd>
        </div>
        <div className="rounded-xl bg-emerald-50 px-4 py-3">
          <dt className="text-xs font-medium text-emerald-700">{tr('Fewest guesses', 'ทายน้อยที่สุด')}</dt>
          <dd className="mt-0.5 text-xl font-bold tabular-nums text-emerald-800">
            {bestScore === null ? '—' : bestScore}
          </dd>
        </div>
      </dl>

      <RoundReview services={roundServices} mode={mode} mistakes={mistakes} />

      <section className="mt-7 rounded-xl bg-slate-900 p-5 text-white" aria-labelledby="bonus-offer">
        <h3 id="bonus-offer" className="flex items-center gap-1.5 text-lg font-black text-amber-300">
          <IconBolt /> {tr('Bonus Time unlocked!', 'Bonus Time ปลดล็อกแล้ว!')}
        </h3>
        <p className="mt-1 text-sm text-slate-300">
          {tr(
            `Race the clock with your ${BONUS_PAIR_COUNT} hardest words`,
            `ท้าทายด้วย ${BONUS_PAIR_COUNT} คำที่ยากที่สุดของคุณ แข่งกับเวลา`,
          )}
        </p>
        <div className="mx-auto max-w-sm text-slate-200 [&_li]:text-slate-200">
          <BonusRules />
        </div>
        <button
          type="button"
          onClick={onBonus}
          className="mt-4 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-900 transition-colors hover:bg-amber-300"
        >
          {tr('Play Bonus Time', 'เล่น Bonus Time')}
        </button>
      </section>

      <div className="mt-7 border-t border-slate-200 pt-6 text-left">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            {tr('Leaderboard · Mode:', 'กระดานผู้นำ · โหมด')} {tr(MODE_META[mode].label, MODE_META[mode].labelTh)}
          </h3>
          {headline !== null ? (
            <p className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
              <IconParty /> {tr(headline.en, headline.th)}
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              {tr('Not on the board this time. Try again, faster!', 'รอบนี้ยังไม่ติดกระดาน ลองอีกครั้งให้เร็วขึ้น')}
            </p>
          )}
        </div>

        <Leaderboard
          entries={leaderboard}
          mode={mode}
          highlightId={leaderboard[(rank ?? 0) - 1]?.id}
          limit={5}
        />
      </div>

      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          aria-label={tr('Play the match game again', 'เล่นเกมจับคู่อีกครั้ง')}
          onClick={onPlayAgain}
          className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-600"
        >
          {tr('Play again', 'เล่นอีกครั้ง')}
        </button>
        <button
          type="button"
          aria-label={tr('Back to the home page', 'กลับไปหน้าแรก')}
          onClick={onBackHome}
          className="rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-100"
        >
          {tr('Back home', 'กลับหน้าแรก')}
        </button>
      </div>
    </div>
  )
}
