import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { MODE_META } from '../components/match/matchLabels'
import { useOnline } from '../hooks/OnlineProvider'
import { formatSeconds } from '../hooks/useMatchGame'
import { useProgress } from '../hooks/useProgress'
import { useLang } from '../i18n/LanguageContext'
import { MATCH_MODES } from '../types'
import type { MatchMode } from '../types'
import { OnlineApiError, fetchBoards } from '../utils/onlineApi'
import type { OnlineBoards } from '../utils/onlineApi'
import { IconMedal } from '../components/ui/Icons'

type BoardTab = MatchMode | 'quiz' | 'mastered' | 'bonus'

type Translate = (en: string, th: string) => string

const TABS: { id: BoardTab; en: string; th: string }[] = [
  ...MATCH_MODES.map((mode) => ({
    id: mode as BoardTab,
    en: `Match: ${MODE_META[mode].label}`,
    th: `จับคู่: ${MODE_META[mode].labelTh}`,
  })),
  { id: 'quiz', en: 'Quiz', th: 'ควิซ' },
  { id: 'mastered', en: 'Most mastered', th: 'จำได้มากสุด' },
  { id: 'bonus', en: 'Bonus Time', th: 'Bonus Time' },
]


interface Column {
  header: string
  align?: 'right'
}

interface Row {
  publicId: string
  name: string
  cells: ReactNode[]
}

/** Converts the selected board into generic table columns and rows. */
function tableFor(boards: OnlineBoards, tab: BoardTab, tr: Translate): { columns: Column[]; rows: Row[] } {
  if (tab === 'quiz') {
    return {
      columns: [
        { header: tr('Best score', 'คะแนนสูงสุด'), align: 'right' },
        { header: tr('Overall accuracy', 'ความแม่นยำรวม'), align: 'right' },
        { header: tr('Taken', 'ทำไป'), align: 'right' },
      ],
      rows: boards.quiz.map((r) => ({
        ...r,
        cells: [`${r.bestPercent}%`, `${r.accuracy}%`, tr(`${r.quizzesTaken} quizzes`, `${r.quizzesTaken} ชุด`)],
      })),
    }
  }
  if (tab === 'mastered') {
    return {
      columns: [{ header: tr('Know it well', 'จำได้ดี'), align: 'right' }, { header: 'Streak', align: 'right' }],
      rows: boards.mastered.map((r) => ({
        ...r,
        cells: [tr(`${r.masteredCount} services`, `${r.masteredCount} บริการ`), tr(`${r.streak} days`, `${r.streak} วัน`)],
      })),
    }
  }
  if (tab === 'bonus') {
    return {
      columns: [{ header: tr('Score', 'คะแนน'), align: 'right' }],
      rows: boards.bonus.map((r) => ({ ...r, cells: [r.score] })),
    }
  }
  return {
    columns: [{ header: tr('Time', 'เวลา'), align: 'right' }, { header: tr('Guesses', 'ทาย'), align: 'right' }],
    rows: (boards.match[tab] ?? []).map((r) => ({
      ...r,
      cells: [formatSeconds(r.seconds), r.attempts ?? '—'],
    })),
  }
}

/** Opt-in form and sync status for this browser. */
function JoinPanel({ onChanged }: { onChanged: () => void }) {
  const { playerName } = useProgress()
  const { settings, status, error, join, syncNow, leave } = useOnline()
  const { lang, tr } = useLang()
  const [name, setName] = useState(playerName)
  const busy = status === 'syncing'

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (await join(name)) onChanged()
  }

  const handleLeave = async () => {
    if (
      !window.confirm(
        tr(
          'Remove your stats from the online leaderboard? (Stats on this device stay.)',
          'ลบสถิติของคุณออกจากกระดานออนไลน์? (สถิติในเครื่องนี้ยังอยู่)',
        ),
      )
    )
      return
    if (await leave()) onChanged()
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          {tr('Nickname shown on the board', 'ชื่อเล่นที่จะแสดงบนกระดาน')}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={20}
            required
            className="w-56 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          {settings.enabled
            ? tr('Save name and upload stats', 'บันทึกชื่อและอัปโหลดสถิติ')
            : tr('Join the online leaderboard', 'เข้าร่วมกระดานออนไลน์')}
        </button>
        {settings.enabled && (
          <>
            <button
              type="button"
              onClick={() => void syncNow().then((ok) => ok && onChanged())}
              disabled={busy}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-50"
            >
              {tr('Sync now', 'ซิงก์ตอนนี้')}
            </button>
            <button
              type="button"
              onClick={() => void handleLeave()}
              disabled={busy}
              className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200 hover:bg-red-50 disabled:opacity-50"
            >
              {tr('Remove my data', 'ลบข้อมูลของฉันออก')}
            </button>
          </>
        )}
      </form>

      <p className="mt-3 text-sm text-slate-600" role="status" aria-live="polite">
        {busy && tr('Syncing…', 'กำลังซิงก์…')}
        {!busy && settings.enabled && status !== 'error' &&
          `${tr('Sharing your stats · auto-syncs when your stats change', 'แชร์สถิติอยู่ · ซิงก์อัตโนมัติเมื่อสถิติเปลี่ยน')}${settings.lastSyncedAt ? ` · ${tr('last', 'ล่าสุด')} ${new Date(settings.lastSyncedAt).toLocaleString(lang === 'th' ? 'th-TH' : 'en-GB')}` : ''}`}
        {!busy && !settings.enabled && status !== 'error' &&
          tr(
            'Not sharing yet. Only your nickname and stat numbers are sent. No sign-up needed.',
            'ยังไม่ได้แชร์ ข้อมูลที่ส่งมีแค่ชื่อเล่นกับตัวเลขสถิติ ไม่ต้องสมัครสมาชิก',
          )}
      </p>
      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <p className="mt-2 text-xs text-slate-400">
        {tr(
          'Your identity is tied to this browser. If you clear browser data or switch devices you become a new player.',
          'ตัวตนของคุณผูกกับเบราว์เซอร์นี้ ถ้าล้างข้อมูลเบราว์เซอร์หรือเปลี่ยนเครื่อง จะกลายเป็นผู้เล่นคนใหม่',
        )}
      </p>
    </section>
  )
}

/** Shared online leaderboard across every player. */
export function LeaderboardPage() {
  const { settings } = useOnline()
  const { tr } = useLang()
  const [boards, setBoards] = useState<OnlineBoards | null>(null)
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<BoardTab>('meaning')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setBoards(await fetchBoards())
      setLoadError('')
    } catch (caught) {
      setLoadError(
        caught instanceof OnlineApiError ? caught.message : tr('Could not load the leaderboard', 'โหลดกระดานไม่สำเร็จ'),
      )
    } finally {
      setLoading(false)
    }
  }, [tr])

  useEffect(() => {
    void load()
  }, [load])

  const table = boards === null ? null : tableFor(boards, tab, tr)

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{tr('Online Leaderboard', 'กระดานผู้นำออนไลน์')}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {tr('Compare your stats with everyone who has joined', 'เทียบสถิติกับเพื่อนทุกคนที่เข้าร่วม')}
          {boards !== null && ` · ${tr(`${boards.totalPlayers} players in total`, `ผู้เล่นทั้งหมด ${boards.totalPlayers} คน`)}`}
        </p>
      </div>

      <JoinPanel onChanged={() => void load()} />

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="mb-4 flex flex-wrap items-center gap-2" role="tablist" aria-label={tr('Board type', 'ประเภทกระดาน')}>
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={[
                'rounded-full px-3 py-1.5 text-sm font-medium ring-1',
                tab === item.id
                  ? 'bg-orange-500 text-white ring-orange-500'
                  : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50',
              ].join(' ')}
            >
              {tr(item.en, item.th)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="ml-auto rounded-lg px-3 py-1.5 text-sm text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? tr('Loading…', 'กำลังโหลด…') : tr('Refresh', 'รีเฟรช')}
          </button>
        </div>

        {loadError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {loadError}
          </p>
        )}

        {table !== null && table.rows.length === 0 && (
          <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            {tr('Nobody has stats in this category yet', 'ยังไม่มีใครมีสถิติในหมวดนี้')}
          </p>
        )}

        {table !== null && table.rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">
                {(() => {
                  const current = TABS.find((item) => item.id === tab)
                  return current === undefined ? '' : tr(current.en, current.th)
                })()}
              </caption>
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th scope="col" className="w-14 px-2 py-2 font-semibold">{tr('Rank', 'อันดับ')}</th>
                  <th scope="col" className="px-2 py-2 font-semibold">{tr('Player', 'ชื่อผู้เล่น')}</th>
                  {table.columns.map((column) => (
                    <th key={column.header} scope="col" className={`px-2 py-2 font-semibold ${column.align === 'right' ? 'text-right' : ''}`}>
                      {column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, index) => {
                  const isMe = settings.publicId !== '' && row.publicId === settings.publicId
                  return (
                    <tr
                      key={row.publicId}
                      className={[
                        'border-b border-slate-100 last:border-0',
                        isMe ? 'bg-orange-50 font-semibold' : 'hover:bg-slate-50',
                      ].join(' ')}
                    >
                      <td className="px-2 py-2.5 tabular-nums">
                        <span className="inline-flex" aria-label={`${tr('Rank', 'อันดับ')} ${index + 1}`}>
                          {index < 3 ? <IconMedal rank={(index + 1) as 1 | 2 | 3} className="h-7 w-7" /> : index + 1}
                        </span>
                      </td>
                      <td className="max-w-[12rem] truncate px-2 py-2.5 text-slate-800">
                        {row.name}
                        {isMe && (
                          <span className="ml-2 rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-bold text-white">
                            {tr('You', 'คุณ')}
                          </span>
                        )}
                      </td>
                      {row.cells.map((cell, cellIndex) => (
                        <td
                          key={table.columns[cellIndex].header}
                          className={`px-2 py-2.5 tabular-nums text-slate-700 ${table.columns[cellIndex].align === 'right' ? 'text-right' : ''}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
