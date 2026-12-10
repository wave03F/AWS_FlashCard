import { useState } from 'react'
import { useCourse } from '../../courses/CourseContext'

import { useBonusRound } from '../../hooks/useBonusRound'
import { formatSeconds, poolForMode, useMatchGame } from '../../hooks/useMatchGame'
import { isFrameworkMode } from '../../data/frameworkMatch'
import { useProgress } from '../../hooks/useProgress'
import { useLang } from '../../i18n/LanguageContext'
import { categoryLabel } from '../../i18n/labels'
import type { MatchItem, CategoryFilterValue } from '../../types'
import { MATCH_PAIR_COUNT } from '../../types'
import { matchPool, remainingInCycle } from '../../utils/matchPicker'
import { MAX_PLAYER_NAME_LENGTH, anonymousName } from '../../utils/storage'
import { Timer } from '../ui/Timer'
import { BonusRound } from './BonusRound'
import { MatchCard } from './MatchCard'
import { MatchResult } from './MatchResult'
import { MODE_META } from './matchLabels'

interface MatchGameProps {
  services: readonly MatchItem[]
  onBackHome: () => void
}

/** Mode picker, playable board, and end-of-game summary. */
export function MatchGame({ services, onBackHome }: MatchGameProps) {
  const { categories, categoryCounts, matchModes } = useCourse()
  const { lang, tr } = useLang()
  const hasFrameworkModes = matchModes.some(isFrameworkMode)
  const {
    progress,
    bestTimeFor,
    bestScoreFor,
    playerName,
    setPlayerName,
    leaderboardFor,
    starredSet,
    summary,
  } = useProgress()
  const {
    state,
    pairCount,
    hasStarted,
    finalSeconds,
    stars,
    rank,
    notice,
    roundServices,
    cycle,
    startGame,
    selectCard,
    resetGame,
  } = useMatchGame({ services })

  const [category, setCategory] = useState<CategoryFilterValue>('all')
  const bonus = useBonusRound(services)

  // Deck progress for the chosen category, shown before the first board.
  const { pool: setupPool } = matchPool(services, MATCH_PAIR_COUNT, category)
  const setupRemaining = remainingInCycle(setupPool, progress.matchGame.recentIds)

  if (hasStarted && bonus.state.status !== 'idle') {
    return (
      <BonusRound
        bonus={bonus}
        onNextRound={() => {
          bonus.exit()
          startGame(state.mode, category)
        }}
        onChangeMode={() => {
          bonus.exit()
          resetGame()
        }}
      />
    )
  }

  if (!hasStarted) {
    return (
      <div className="flex flex-col gap-6">
        <section className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
          <h2 className="text-lg font-bold text-slate-900">{tr('1. Enter a player name', '1. ใส่ชื่อผู้เล่น')}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {tr(
              `This name appears on the leaderboard when you finish. You can leave it empty and “${anonymousName()}” will be used.`,
              `ชื่อนี้จะขึ้นบนกระดานผู้นำเมื่อเล่นจบ เว้นว่างได้ ระบบจะใช้ชื่อ “${anonymousName()}” แทน`,
            )}
          </p>

          <label className="mt-4 block">
            <span className="sr-only">{tr('Player name', 'ชื่อผู้เล่น')}</span>
            <input
              type="text"
              value={playerName}
              onChange={(event) => setPlayerName(event.target.value)}
              maxLength={MAX_PLAYER_NAME_LENGTH}
              placeholder={tr('e.g. Alex', 'เช่น ปองภัย')}
              aria-label={tr('Player name to save on the leaderboard', 'ชื่อผู้เล่นสำหรับบันทึกลงกระดานผู้นำ')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 sm:max-w-sm"
            />
          </label>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
          <h2 className="text-lg font-bold text-slate-900">{tr('2. Choose a category (optional)', '2. เลือกหมวด (ไม่บังคับ)')}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {tr(
              `If the category has fewer than ${MATCH_PAIR_COUNT} services, words are drawn from every category instead.`,
              `ถ้าหมวดที่เลือกมีไม่ถึง ${MATCH_PAIR_COUNT} บริการ ระบบจะสุ่มจากทุกหมวดให้แทน`,
            )}
            {hasFrameworkModes &&
              ` ${tr(
                '(Applies to the Meaning and Exam keywords modes. CAF and Well-Architected use their own word decks.)',
                '(ใช้กับโหมดความหมายและจำไปสอบ ส่วนโหมด CAF และ Well-Architected ใช้กองคำของตัวเอง)',
              )}`}
          </p>

          <label className="mt-4 block">
            <span className="sr-only">{tr('Choose an AWS Services category', 'เลือกหมวดของ AWS Services')}</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as CategoryFilterValue)}
              aria-label={tr('Choose an AWS Services category for the match game', 'เลือกหมวดของ AWS Services สำหรับเกมจับคู่')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 sm:max-w-sm"
            >
              <option value="all">
                {tr('All categories', 'ทุกหมวด')} ({categoryCounts.all} {tr('services', 'บริการ')})
              </option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {lang === 'th' ? `${categoryLabel(lang, item)} — ${item}` : item} ({categoryCounts[item]}{' '}
                  {tr('services', 'บริการ')})
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
          <h2 className="text-lg font-bold text-slate-900">{tr('3. Pick a mode to start', '3. เลือกโหมดเพื่อเริ่มเล่น')}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {tr(
              `${MATCH_PAIR_COUNT} pairs per board · ${MATCH_PAIR_COUNT * 2} cards. Words are drawn like a deck: a word you have played will not return until you have played every word. Starred words (${summary.starredCount}) and words you do not know are picked first.`,
              `กระดานละ ${MATCH_PAIR_COUNT} คู่ · ${MATCH_PAIR_COUNT * 2} การ์ด ระบบสุ่มแบบกองไพ่: คำที่เล่นไปแล้วจะไม่กลับมาจนกว่าจะเล่นครบทุกคำ คำที่ติดดาว (${summary.starredCount} คำ) หรือจำไม่ได้จะถูกหยิบมาก่อน`,
            )}
          </p>
          <p className="mt-2 w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {tr(
              `${setupRemaining}/${setupPool.length} words left unplayed in this deck`,
              `กองนี้เหลือ ${setupRemaining}/${setupPool.length} คำที่ยังไม่ได้เล่น`,
            )}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {matchModes.map((mode) => {
              const meta = MODE_META[mode]
              const best = bestTimeFor(mode)
              const bestAttempts = bestScoreFor(mode)
              const modePool = isFrameworkMode(mode) ? poolForMode(mode, services) : null
              const modeRemaining =
                modePool === null ? null : remainingInCycle(modePool, progress.matchGame.recentIds)

              return (
                <button
                  key={mode}
                  type="button"
                  aria-label={tr(
                    `Start ${meta.label} mode, ${MATCH_PAIR_COUNT} pairs`,
                    `เริ่มเกมโหมด${meta.labelTh} ${MATCH_PAIR_COUNT} คู่`,
                  )}
                  onClick={() => startGame(mode, category)}
                  className={`rounded-xl bg-white p-4 text-left ring-2 transition-colors ${meta.tone}`}
                >
                  <p className="text-xl font-bold text-slate-900">{tr(meta.label, meta.labelTh)}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{tr(meta.blurb, meta.blurbTh)}</p>
                  {modePool !== null && (
                    <p className="mt-2 w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                      {tr(
                        `${modeRemaining}/${modePool.length} words left unplayed`,
                        `เหลือ ${modeRemaining}/${modePool.length} คำที่ยังไม่ได้เล่น`,
                      )}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-slate-500">
                    {tr('Best record:', 'สถิติดีที่สุด:')}{' '}
                    <span className="font-semibold tabular-nums text-emerald-700">
                      {best === null ? tr('none yet', 'ยังไม่มี') : formatSeconds(best)}
                    </span>
                    {bestAttempts !== null && (
                      <>
                        {' · '}
                        <span className="font-semibold tabular-nums text-emerald-700">
                          {bestAttempts} {tr('tries', 'ครั้ง')}
                        </span>
                      </>
                    )}
                  </p>
                </button>
              )
            })}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {notice !== null && (
        <p
          role="status"
          className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200"
        >
          {notice}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-white px-5 py-3 shadow-md ring-1 ring-slate-200">
        <p className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
          {tr('Mode:', 'โหมด')} {tr(MODE_META[state.mode].label, MODE_META[state.mode].labelTh)}
        </p>
        <p className="text-sm text-slate-500">
          {tr('Time', 'เวลา')}{' '}
          <Timer
            startTime={state.startTime}
            isRunning={!state.isComplete}
            frozenSeconds={state.isComplete ? finalSeconds : null}
          />
        </p>
        <p className="text-sm text-slate-500">
          {tr('Guesses', 'ทายไปแล้ว')}{' '}
          <strong className="tabular-nums text-slate-700">{state.attempts}</strong> {tr('', 'ครั้ง')}
        </p>
        <p className="text-sm text-slate-500">
          {tr('Matched', 'จับคู่ได้')}{' '}
          <strong className="tabular-nums text-slate-700">
            {state.matchedPairs.length}/{pairCount}
          </strong>
        </p>
        {cycle !== null && (
          <p className="text-sm text-slate-500">
            {tr('Left in deck', 'เหลือในกอง')}{' '}
            <strong className="tabular-nums text-slate-700">
              {cycle.remaining}/{cycle.poolSize}
            </strong>{' '}
            {tr('words', 'คำ')}
          </p>
        )}

        <button
          type="button"
          aria-label={tr('Start over and go back to mode selection', 'เริ่มเกมใหม่และกลับไปหน้าเลือกโหมด')}
          onClick={resetGame}
          className="ml-auto rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-100"
        >
          {tr('Choose a new mode', 'เลือกโหมดใหม่')}
        </button>
      </div>

      <div
        role="group"
        aria-label={tr('Match game board', 'กระดานเกมจับคู่')}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {state.cards.map((card) => (
          <MatchCard
            key={card.id}
            card={card}
            isSelected={state.selectedIds.includes(card.id)}
            isWrong={state.wrongIds.includes(card.id)}
            isStarred={starredSet.has(card.pairId)}
            onSelect={selectCard}
          />
        ))}
      </div>

      {state.isComplete && stars !== null && (
        <MatchResult
          mode={state.mode}
          elapsedSeconds={finalSeconds ?? 0}
          attempts={state.attempts}
          stars={stars}
          rank={rank}
          leaderboard={leaderboardFor(state.mode)}
          bestTime={bestTimeFor(state.mode)}
          bestScore={bestScoreFor(state.mode)}
          roundServices={roundServices}
          mistakes={state.mistakes}
          onPlayAgain={() => startGame(state.mode, category)}
          onBonus={() => bonus.start(state.mistakes, poolForMode(state.mode, services))}
          onBackHome={onBackHome}
        />
      )}
    </div>
  )
}
