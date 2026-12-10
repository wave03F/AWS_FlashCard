import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MODE_META } from '../components/match/matchLabels'
import { Leaderboard } from '../components/ui/Leaderboard'
import { ProgressBar } from '../components/ui/ProgressBar'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import { ExamPrepperBanner } from '../exam-prepper/ExamPrepperButton'
import { formatSeconds } from '../hooks/useMatchGame'
import { useProgress } from '../hooks/useProgress'
import { useLang } from '../i18n/LanguageContext'
import type { MatchMode } from '../types'
import { MATCH_PAIR_COUNT } from '../types'
import { IconBolt, IconBook, IconBrain, IconCards, IconCoins, IconColumns, IconCompass, IconLifebuoy, IconShieldSplit, IconSliders, IconStar, IconTarget, IconTrophy } from '../components/ui/Icons'

interface Bilingual {
  en: string
  th: string
}

interface HomeCard {
  to: string
  ariaLabel: Bilingual
  icon: ReactNode
  title: Bilingual
  blurb: Bilingual
}

/** MVP: the three core study modes, shown as large cards. */
const MVP_CARDS: (HomeCard & { iconBg: string; hover: string })[] = [
  {
    to: '/learn',
    ariaLabel: { en: 'Open Learn mode', th: 'เข้าโหมดเรียนรู้' },
    icon: <IconBook className="h-7 w-7" />,
    iconBg: 'bg-emerald-100',
    hover: 'group-hover:text-emerald-600',
    title: { en: 'Learn', th: 'เรียนรู้' },
    blurb: {
      en: 'Read every service by category, with what it does, a memory tip and what is often tested. Searchable.',
      th: 'อ่านทบทวนทุกบริการแยกตามหมวด พร้อมหน้าที่หลัก เคล็ดลับจำ และจุดที่มักออกสอบ ค้นหาได้',
    },
  },
  {
    to: '/flashcards',
    ariaLabel: { en: 'Open Flash Cards mode', th: 'เข้าโหมด Flash Cards' },
    icon: <IconCards className="h-7 w-7" />,
    iconBg: 'bg-orange-100',
    hover: 'group-hover:text-orange-600',
    title: { en: 'Flash Cards', th: 'Flash Cards' },
    blurb: {
      en: 'Flip a card to see the answer, mark it known or unsure, filter by category and use keyboard shortcuts.',
      th: 'พลิกการ์ดดูคำตอบ ทำเครื่องหมายว่าจำได้หรือยังไม่แม่น กรองตามหมวด และใช้คีย์ลัดได้',
    },
  },
  {
    to: '/match',
    ariaLabel: { en: 'Open Match Game mode', th: 'เข้าโหมดเกมจับคู่' },
    icon: <IconTarget className="h-7 w-7" />,
    iconBg: 'bg-indigo-100',
    hover: 'group-hover:text-indigo-600',
    title: { en: 'Match Game', th: 'เกมจับคู่' },
    blurb: {
      en: 'Match a service to its meaning or exam keywords, or play the CAF / Well-Architected modes. Star the words you want to focus on.',
      th: 'จับคู่ service กับความหมายหรือคีย์เวิร์ดที่ออกสอบ หรือเล่นโหมด CAF / Well-Architected ติดดาวคำที่อยากเน้นได้',
    },
  },
]

/** Extra study pages, shown as a compact list under the MVP cards. */
const MORE_CARDS: HomeCard[] = [
  {
    to: '/quiz',
    ariaLabel: { en: 'Open the scenario quiz', th: 'เข้าโหมดควิซตามสถานการณ์' },
    icon: <IconBrain className="h-6 w-6" />,
    title: { en: 'Scenario Quiz', th: 'ควิซสถานการณ์' },
    blurb: { en: 'CLF-C02 style questions with explanations', th: 'โจทย์สไตล์ข้อสอบ CLF-C02 พร้อมคำอธิบาย' },
  },
  {
    to: '/well-architected',
    ariaLabel: { en: 'See the AWS Well-Architected Framework summary', th: 'ดูสรุป AWS Well-Architected Framework' },
    icon: <IconColumns className="h-6 w-6" />,
    title: { en: 'Well-Architected', th: 'Well-Architected' },
    blurb: { en: '6 pillars, design principles and a pillar drill', th: '6 pillar, design principles และแบบฝึกจับ pillar' },
  },
  {
    to: '/caf',
    ariaLabel: { en: 'See the AWS Cloud Adoption Framework summary', th: 'ดูสรุป AWS Cloud Adoption Framework' },
    icon: <IconCompass className="h-6 w-6" />,
    title: { en: 'CAF', th: 'CAF' },
    blurb: {
      en: '6 perspectives, 4 phases, 4 domains and a WAF comparison table',
      th: '6 perspectives, 4 phases, 4 domains และตารางเทียบกับ WAF',
    },
  },
  {
    to: '/pricing',
    ariaLabel: { en: 'Open the pricing and billing study page', th: 'เข้าหน้าเรียนรู้เรื่องราคาและค่าใช้จ่าย' },
    icon: <IconCoins className="h-6 w-6" />,
    title: { en: 'Pricing', th: 'Pricing' },
    blurb: { en: 'Pricing models, numbers to remember and drills', th: 'รูปแบบราคา ตัวเลขที่ต้องจำ และแบบฝึก' },
  },
  {
    to: '/support',
    ariaLabel: { en: 'See the AWS Support plans summary', th: 'ดูสรุปแผน AWS Support' },
    icon: <IconLifebuoy className="h-6 w-6" />,
    title: { en: 'Support Plans', th: 'Support Plans' },
    blurb: { en: 'Compare all 5 support tiers, plus a table memory game', th: 'เทียบแผน support ทั้ง 5 ระดับ พร้อมเกมจำตาราง' },
  },
  {
    to: '/responsibility',
    ariaLabel: { en: 'See the AWS Shared Responsibility Model summary', th: 'ดูสรุป AWS Shared Responsibility Model' },
    icon: <IconShieldSplit className="h-6 w-6" />,
    title: { en: 'Shared Responsibility', th: 'Shared Responsibility' },
    blurb: { en: 'What AWS manages, what you manage, plus a memory game', th: 'AWS ดูแลอะไร ลูกค้าดูแลอะไร พร้อมเกมจำ' },
  },
  {
    to: '/custom-match',
    ariaLabel: { en: 'Build a custom match game', th: 'สร้างเกมจับคู่แบบกำหนดเอง' },
    icon: <IconSliders className="h-6 w-6" />,
    title: { en: 'Custom Match', th: 'จับคู่กำหนดเอง' },
    blurb: {
      en: 'Choose your own content and number of pairs, mixing categories',
      th: 'เลือกเนื้อหาและจำนวนคู่เอง ผสมข้ามหมวดได้',
    },
  },
]

/** AIF-C01 extra pages: the quiz, one page per exam-guide topic, and Custom Match. */
const AIF_MORE_CARDS: HomeCard[] = [
  {
    to: '/quiz',
    ariaLabel: { en: 'Open the scenario quiz', th: 'เข้าโหมดควิซตามสถานการณ์' },
    icon: <IconBrain className="h-6 w-6" />,
    title: { en: 'Scenario Quiz', th: 'ควิซสถานการณ์' },
    blurb: { en: 'AIF-C01 style questions across all 5 domains', th: 'โจทย์สไตล์ AIF-C01 ครบทั้ง 5 domain' },
  },
  {
    to: '/ml-lifecycle',
    ariaLabel: { en: 'Open ML Fundamentals & Lifecycle', th: 'เข้าหน้า ML Fundamentals & Lifecycle' },
    icon: <IconCompass className="h-6 w-6" />,
    title: { en: 'ML Fundamentals & Lifecycle', th: 'ML Fundamentals & Lifecycle' },
    blurb: { en: 'Learning types, the ML pipeline and metrics', th: 'ชนิดการเรียนรู้ ML pipeline และ metric' },
  },
  {
    to: '/genai-concepts',
    ariaLabel: { en: 'Open GenAI Concepts', th: 'เข้าหน้า GenAI Concepts' },
    icon: <IconBolt className="h-6 w-6" />,
    title: { en: 'GenAI Concepts', th: 'GenAI Concepts' },
    blurb: { en: 'Tokens, embeddings, inference parameters, prompting', th: 'Token, embedding, inference parameter และการเขียน prompt' },
  },
  {
    to: '/model-customization',
    ariaLabel: { en: 'Open Model Customization', th: 'เข้าหน้า Model Customization' },
    icon: <IconColumns className="h-6 w-6" />,
    title: { en: 'Model Customization', th: 'Model Customization' },
    blurb: { en: 'Prompting vs RAG vs fine-tuning, Bedrock pricing, evaluation', th: 'Prompt, RAG หรือ fine-tuning ราคา Bedrock และการประเมิน' },
  },
  {
    to: '/responsible-ai',
    ariaLabel: { en: 'Open Responsible AI', th: 'เข้าหน้า Responsible AI' },
    icon: <IconStar className="h-6 w-6" />,
    title: { en: 'Responsible AI', th: 'Responsible AI' },
    blurb: { en: 'Fairness, explainability, Clarify, Guardrails, A2I', th: 'Fairness, explainability, Clarify, Guardrails และ A2I' },
  },
  {
    to: '/ai-security',
    ariaLabel: { en: 'Open AI Security & Governance', th: 'เข้าหน้า AI Security & Governance' },
    icon: <IconShieldSplit className="h-6 w-6" />,
    title: { en: 'AI Security & Governance', th: 'AI Security & Governance' },
    blurb: { en: 'Shared responsibility for AI, security and compliance services', th: 'Shared responsibility ของ AI และบริการด้านความปลอดภัยและ compliance' },
  },
  {
    to: '/custom-match',
    ariaLabel: { en: 'Build a custom match game', th: 'สร้างเกมจับคู่แบบกำหนดเอง' },
    icon: <IconSliders className="h-6 w-6" />,
    title: { en: 'Custom Match', th: 'จับคู่กำหนดเอง' },
    blurb: { en: 'Mix AI services and topics on one board', th: 'ผสมบริการ AI และหัวข้อต่าง ๆ ในกระดานเดียว' },
  },
]

/** AIF-C01 wording for MVP cards whose CLF copy mentions CLF-only modes. */
const AIF_CARD_OVERRIDES: Record<string, (typeof MVP_CARDS)[number]> = {
  '/match': {
    ...MVP_CARDS[2],
    blurb: {
      en: 'Match a service to its meaning or the keywords AIF-C01 questions like to use. Star the words you want to focus on.',
      th: 'จับคู่ service กับความหมายหรือคีย์เวิร์ดที่โจทย์ AIF-C01 ชอบใช้ ติดดาวคำที่อยากเน้นได้',
    },
  },
}

/** Landing screen: mode picker, overall stats, and a quick resume shortcut. */
export function HomePage() {
  const { summary, bestTimeFor, bestScoreFor, resetProgress, leaderboardFor, clearLeaderboard } =
    useProgress()
  const course = useCourse()
  const coursePath = useCoursePath()
  const { tr } = useLang()
  const isClf = course.id === 'clf'
  const mvpCards = isClf ? MVP_CARDS : MVP_CARDS.map((card) => AIF_CARD_OVERRIDES[card.to] ?? card)
  const moreCards = isClf ? MORE_CARDS : AIF_MORE_CARDS

  const [boardMode, setBoardMode] = useState<MatchMode>('meaning')
  const boardEntries = leaderboardFor(boardMode)
  const totalRuns = course.matchModes.reduce((sum, mode) => sum + leaderboardFor(mode).length, 0)

  const handleReset = () => {
    if (
      window.confirm(
        tr(
          'Clear all progress? This cannot be undone.',
          'ต้องการล้างความก้าวหน้าทั้งหมดหรือไม่ การกระทำนี้ย้อนกลับไม่ได้',
        ),
      )
    ) {
      resetProgress()
    }
  }

  const handleClearBoard = () => {
    if (
      window.confirm(
        tr(
          'Clear the whole leaderboard? Your study progress stays.',
          'ต้องการล้างกระดานผู้นำทั้งหมดหรือไม่ ความก้าวหน้าการเรียนจะยังอยู่',
        ),
      )
    ) {
      clearLeaderboard()
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200 sm:p-8">
        <p className="text-sm font-semibold text-orange-600">{course.name}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {tr(
            `Memorise AWS Services and get ready for ${course.code}`,
            `ฝึกจำ AWS Services ให้พร้อมสอบ ${course.code}`,
          )}
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          {tr(
            `${summary.totalServices} services in ${course.categories.length} categories, with descriptions, memory tips and what is often tested. Your progress is stored in this browser only.`,
            `รวม ${summary.totalServices} บริการใน ${course.categories.length} หมวด พร้อมคำอธิบาย เคล็ดลับจำ และจุดที่มักออกสอบ ความก้าวหน้าของคุณถูกเก็บไว้ในเบราว์เซอร์นี้เท่านั้น`,
          )}
        </p>

        <div className="mt-6 max-w-xl">
          <ProgressBar
            value={summary.masteredCount}
            total={summary.totalServices}
            label={tr('Services mastered', 'บริการที่จำได้แล้ว')}
          />
        </div>
      </section>

      <ExamPrepperBanner />

      <section aria-label={tr('Main modes', 'โหมดหลัก')} className="grid gap-4 sm:grid-cols-3">
        {mvpCards.map((card) => (
          <Link
            key={card.to}
            to={coursePath(card.to)}
            aria-label={tr(card.ariaLabel.en, card.ariaLabel.th)}
            className="group rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200 transition-shadow hover:shadow-lg"
          >
            <span
              aria-hidden="true"
              className={`grid h-11 w-11 place-items-center rounded-lg ${card.iconBg}`}
            >
              {card.icon}
            </span>
            <h2 className={`mt-3 text-xl font-bold text-slate-900 ${card.hover}`}>
              {tr(card.title.en, card.title.th)}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{tr(card.blurb.en, card.blurb.th)}</p>
          </Link>
        ))}
      </section>

      {moreCards.length > 0 && (
        <section
          aria-labelledby="more-topics"
          className="rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200"
        >
          <h2 id="more-topics" className="text-base font-bold text-slate-900">
            {tr('More topics', 'เนื้อหาเพิ่มเติม')}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {tr(
              'Topic summaries, drills and the quiz. Also open from the “More” menu above.',
              'สรุปเฉพาะเรื่อง แบบฝึก และควิซ เปิดได้จากเมนู “เพิ่มเติม” ด้านบนด้วย',
            )}
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {moreCards.map((card) => (
              <li key={card.to}>
                <Link
                  to={coursePath(card.to)}
                  aria-label={tr(card.ariaLabel.en, card.ariaLabel.th)}
                  className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-slate-50"
                >
                  <span aria-hidden="true" className="leading-6">
                    {card.icon}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      {tr(card.title.en, card.title.th)}
                    </span>
                    <span className="block text-xs text-slate-500">{tr(card.blurb.en, card.blurb.th)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            <IconTrophy className="mr-1.5 h-6 w-6" />
            {tr('Leaderboard', 'กระดานผู้นำ')}
            <span className="ml-2 text-sm font-normal text-slate-500">
              {tr('Fastest Match Game times', 'เร็วที่สุดของเกมจับคู่')}
            </span>
          </h2>
          {totalRuns > 0 && (
            <button
              type="button"
              aria-label={tr('Clear the whole leaderboard', 'ล้างกระดานผู้นำทั้งหมด')}
              onClick={handleClearBoard}
              className="text-xs font-semibold text-slate-400 underline decoration-dotted hover:text-red-600"
            >
              {tr('Clear board', 'ล้างกระดาน')}
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label={tr('Choose a leaderboard mode', 'เลือกโหมดของกระดานผู้นำ')}
          className="mt-4 flex flex-wrap gap-2"
        >
          {course.matchModes.map((mode) => {
            const isActive = mode === boardMode
            const count = leaderboardFor(mode).length
            const modeName = tr(MODE_META[mode].label, MODE_META[mode].labelTh)

            return (
              <button
                key={mode}
                type="button"
                aria-pressed={isActive}
                aria-label={tr(
                  `Show the ${modeName} board, ${count} records`,
                  `ดูกระดานโหมด${modeName} มี ${count} สถิติ`,
                )}
                onClick={() => setBoardMode(mode)}
                className={[
                  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-orange-500 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100',
                ].join(' ')}
              >
                {tr('Mode:', 'โหมด')} {modeName}{' '}
                <span className="tabular-nums opacity-80">({count})</span>
              </button>
            )
          })}
        </div>

        <p className="mt-3 text-xs text-slate-400">
          {tr(
            `Every mode uses ${MATCH_PAIR_COUNT} pairs · sorted by fastest time, ties broken by fewer guesses · stats are stored in this browser only`,
            `ทุกโหมด ${MATCH_PAIR_COUNT} คู่ · เรียงจากเวลาน้อยที่สุด ถ้าเวลาเท่ากันคนที่ทายน้อยครั้งกว่าอยู่บน · เก็บสถิติไว้ในเบราว์เซอร์นี้เท่านั้น`,
          )}
        </p>

        <div className="mt-4">
          <Leaderboard entries={boardEntries} mode={boardMode} />
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-md ring-1 ring-slate-200">
        <h2 className="text-lg font-bold text-slate-900">{tr('Your stats', 'สถิติของคุณ')}</h2>

        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-indigo-50 px-4 py-3">
            <dt className="text-xs font-medium text-indigo-700">{tr('Know it well', 'จำได้ดี')}</dt>
            <dd className="mt-0.5 text-2xl font-bold tabular-nums text-indigo-800">
              {summary.masteredCount}
              <span className="text-sm font-medium text-indigo-500">
                /{summary.totalServices}
              </span>
            </dd>
          </div>
          <div className="rounded-xl bg-amber-50 px-4 py-3">
            <dt className="text-xs font-medium text-amber-700">{tr('Know it a bit', 'จำได้กลาง')}</dt>
            <dd className="mt-0.5 text-2xl font-bold tabular-nums text-amber-800">
              {summary.learningCount}
            </dd>
          </div>
          <div className="rounded-xl bg-red-50 px-4 py-3">
            <dt className="text-xs font-medium text-red-700">{tr("Don't know it", 'จำไม่ได้')}</dt>
            <dd className="mt-0.5 text-2xl font-bold tabular-nums text-red-800">
              {summary.reviewingCount}
            </dd>
          </div>
          <div className="rounded-xl bg-yellow-50 px-4 py-3">
            <dt className="text-xs font-medium text-yellow-700">{tr('Starred', 'ติดดาว')} <IconStar className="h-3.5 w-3.5" /></dt>
            <dd className="mt-0.5 text-2xl font-bold tabular-nums text-yellow-800">
              {summary.starredCount}
            </dd>
          </div>
          <div className="rounded-xl bg-orange-50 px-4 py-3">
            <dt className="text-xs font-medium text-orange-700">{tr('Study streak', 'เรียนต่อกัน')}</dt>
            <dd className="mt-0.5 text-2xl font-bold tabular-nums text-orange-800">
              {summary.streak}
              <span className="text-sm font-medium text-orange-500"> {tr('days', 'วัน')}</span>
            </dd>
          </div>
          <div className="rounded-xl bg-slate-100 px-4 py-3">
            <dt className="text-xs font-medium text-slate-600">{tr('Games played', 'เล่นเกมไปแล้ว')}</dt>
            <dd className="mt-0.5 text-2xl font-bold tabular-nums text-slate-800">
              {summary.gamesPlayed}
              <span className="text-sm font-medium text-slate-500"> {tr('games', 'เกม')}</span>
            </dd>
          </div>
        </dl>

        <h3 className="mt-6 text-sm font-bold text-slate-700">
          {tr('Best Match Game records', 'สถิติเกมจับคู่ที่ดีที่สุด')}
        </h3>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {course.matchModes.map((mode) => {
            const time = bestTimeFor(mode)
            const attempts = bestScoreFor(mode)

            return (
              <li key={mode} className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200">
                <p className="text-sm font-semibold text-slate-700">
                  {tr('Mode:', 'โหมด')} {tr(MODE_META[mode].label, MODE_META[mode].labelTh)}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {tr('Time', 'เวลา')}{' '}
                  <strong className="tabular-nums text-emerald-700">
                    {time === null ? '—' : formatSeconds(time)}
                  </strong>
                  {' · '}
                  {tr('Guesses', 'ทาย')}{' '}
                  <strong className="tabular-nums text-emerald-700">
                    {attempts === null ? '—' : tr(`${attempts}`, `${attempts} ครั้ง`)}
                  </strong>
                </p>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {summary.hasFlashCardProgress ? (
            <Link
              to={coursePath('/flashcards?mode=review')}
              aria-label={tr(
                'Pick up where you left off with the cards you are unsure about',
                'ฝึกต่อจากคราวที่แล้วด้วยการ์ดที่ยังไม่แม่น',
              )}
              className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-600"
            >
              {tr('Continue from last time', 'ฝึกต่อจากคราวที่แล้ว')}
            </Link>
          ) : (
            <Link
              to={coursePath('/flashcards')}
              aria-label={tr('Start reviewing the first card', 'เริ่มทบทวนการ์ดใบแรก')}
              className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-600"
            >
              {tr('Start reviewing', 'เริ่มทบทวนเลย')}
            </Link>
          )}

          {summary.hasFlashCardProgress && (
            <button
              type="button"
              aria-label={tr('Clear all progress', 'ล้างความก้าวหน้าทั้งหมด')}
              onClick={handleReset}
              className="rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-100"
            >
              {tr('Clear progress', 'ล้างความก้าวหน้า')}
            </button>
          )}

          {summary.lastStudyDate !== '' && (
            <p className="text-sm text-slate-500">
              {tr('Last studied:', 'ทบทวนล่าสุด:')} <span className="tabular-nums">{summary.lastStudyDate}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
