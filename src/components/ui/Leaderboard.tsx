import { formatSeconds } from '../../hooks/useMatchGame'
import { useLang } from '../../i18n/LanguageContext'
import type { LeaderboardEntry, MatchMode } from '../../types'
import { MODE_META } from '../match/matchLabels'
import { IconMedal, StarRow } from './Icons'

interface LeaderboardProps {
  entries: LeaderboardEntry[]
  mode: MatchMode
  /** Highlights the row just achieved, if it is on this board. */
  highlightId?: string
  /** Trims the table to the first N rows. */
  limit?: number
}


/** Rank badge: medal for the podium, plain number after that. */
function RankBadge({ rank }: { rank: number }) {
  const { tr } = useLang()
  if (rank === 1 || rank === 2 || rank === 3) {
    return (
      <span className="inline-flex leading-none" aria-label={`${tr('Rank', 'อันดับ')} ${rank}`}>
        <IconMedal rank={rank} className="h-7 w-7" />
      </span>
    )
  }

  return (
    <span
      className="grid h-6 w-6 place-items-center rounded-full bg-slate-200 text-xs font-bold tabular-nums text-slate-600"
      aria-label={`${tr('Rank', 'อันดับ')} ${rank}`}
    >
      {rank}
    </span>
  )
}

/** Formats an ISO timestamp as a short date in the chosen language. */
function formatPlayedAt(iso: string, locale: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(locale, { day: 'numeric', month: 'short' })
}

/** Ranking table for one mode, fastest run first. */
export function Leaderboard({ entries, mode, highlightId, limit }: LeaderboardProps) {
  const { lang, tr } = useLang()
  const rows = limit === undefined ? entries : entries.slice(0, limit)

  if (rows.length === 0) {
    return (
      <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {tr(
          'No records in this mode yet. Finish one Match Game round to be the first on the board.',
          'ยังไม่มีสถิติในโหมดนี้ ลองเล่นเกมจับคู่ให้จบหนึ่งรอบเพื่อขึ้นกระดานเป็นคนแรก',
        )}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">
          {tr(
            `Match Game leaderboard, ${MODE_META[mode].label} mode, fastest time first`,
            `ตารางอันดับเกมจับคู่โหมด${MODE_META[mode].labelTh} เรียงจากเวลาที่เร็วที่สุด`,
          )}
        </caption>
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
            <th scope="col" className="w-14 px-2 py-2 font-semibold">
              {tr('Rank', 'อันดับ')}
            </th>
            <th scope="col" className="px-2 py-2 font-semibold">
              {tr('Player', 'ชื่อผู้เล่น')}
            </th>
            <th scope="col" className="px-2 py-2 text-right font-semibold">
              {tr('Time', 'เวลา')}
            </th>
            <th scope="col" className="px-2 py-2 text-right font-semibold">
              {tr('Guesses', 'ทาย')}
            </th>
            <th scope="col" className="px-2 py-2 text-center font-semibold">
              {tr('Stars', 'ดาว')}
            </th>
            <th scope="col" className="px-2 py-2 text-right font-semibold">
              {tr('Date', 'วันที่')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((entry, index) => {
            const rank = index + 1
            const isHighlighted = entry.id === highlightId

            return (
              <tr
                key={entry.id}
                className={[
                  'border-b border-slate-100 last:border-0',
                  isHighlighted ? 'bg-orange-50 font-semibold' : 'hover:bg-slate-50',
                ].join(' ')}
              >
                <td className="px-2 py-2.5">
                  <RankBadge rank={rank} />
                </td>
                <td className="max-w-[10rem] truncate px-2 py-2.5 text-slate-800">
                  {entry.name}
                  {isHighlighted && (
                    <span className="ml-2 rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-bold text-white">
                      {tr('This run', 'รอบนี้')}
                    </span>
                  )}
                </td>
                <td className="px-2 py-2.5 text-right tabular-nums text-slate-800">
                  {formatSeconds(entry.seconds)}
                </td>
                <td className="px-2 py-2.5 text-right tabular-nums text-slate-600">
                  {entry.attempts}
                </td>
                <td className="px-2 py-2.5 text-center text-amber-500" aria-label={`${entry.stars} ${tr('stars', 'ดาว')}`}>
                  <StarRow count={entry.stars} className="h-4 w-4" />
                </td>
                <td className="px-2 py-2.5 text-right text-xs tabular-nums text-slate-400">
                  {formatPlayedAt(entry.playedAt, lang === 'th' ? 'th-TH' : 'en-GB')}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
