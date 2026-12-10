import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConceptDrill } from '../components/learn/ConceptDrill'
import { DeckMatchGame } from '../components/match/DeckMatchGame'
import { useCoursePath } from '../courses/CourseContext'
import type { Topic, TopicSection } from '../data/topics/topicTypes'
import { topicDrillItems, topicDrillOptions, topicMatchGroups } from '../data/topics/topicTypes'
import type { Bi } from '../i18n/bilingual'
import { useLang } from '../i18n/LanguageContext'

type TopicTab = 'learn' | 'drill' | 'match'

const TABS: { id: TopicTab; label: Bi; blurb: Bi }[] = [
  {
    id: 'learn',
    label: { en: 'Learn', th: 'เรียนรู้' },
    blurb: { en: 'Summary, comparison tables and exam traps', th: 'สรุป ตารางเทียบ และกับดักในข้อสอบ' },
  },
  {
    id: 'drill',
    label: { en: 'Quick drill', th: 'ทายเร็ว' },
    blurb: { en: 'Read a scenario and pick the right answer', th: 'อ่านสถานการณ์แล้วเลือกคำตอบที่ถูก' },
  },
  {
    id: 'match',
    label: { en: 'Match', th: 'จับคู่' },
    blurb: { en: 'A match game for the terms on this page', th: 'เกมจับคู่ศัพท์ในหน้านี้' },
  },
]

const PANEL = 'rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200'

function SectionHeader({ title, blurb }: { title: Bi; blurb?: Bi }) {
  const { tr } = useLang()
  return (
    <>
      <h2 className="text-lg font-bold text-slate-900">{tr(title.en, title.th)}</h2>
      {blurb !== undefined && <p className="mt-1 text-sm text-slate-600">{tr(blurb.en, blurb.th)}</p>}
    </>
  )
}

/** Renders one Learn-tab section by kind. */
function Section({ section }: { section: TopicSection }) {
  const { tr } = useLang()

  if (section.kind === 'cards') {
    const cols = section.columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
    return (
      <section className={PANEL}>
        <SectionHeader title={section.title} blurb={section.blurb} />
        <dl className={`mt-4 grid gap-3 ${cols}`}>
          {section.items.map((item) => (
            <div key={item.term} className="rounded-lg bg-slate-50 p-4">
              <dt className="text-sm font-bold text-slate-900">{item.term}</dt>
              {item.tag !== undefined && (
                <dd className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  {tr(item.tag.en, item.tag.th)}
                </dd>
              )}
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-700">{tr(item.detail.en, item.detail.th)}</dd>
            </div>
          ))}
        </dl>
      </section>
    )
  }

  if (section.kind === 'table') {
    return (
      <section className={PANEL}>
        <SectionHeader title={section.title} blurb={section.blurb} />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <caption className="sr-only">{tr(section.title.en, section.title.th)}</caption>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {section.headers.map((head) => (
                  <th
                    key={head.en}
                    scope="col"
                    className="px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wide text-slate-500"
                  >
                    {tr(head.en, head.th)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows.map((row) => (
                <tr key={row.head} className="border-b border-slate-100 align-top last:border-0">
                  <th scope="row" className="px-3 py-2.5 text-left text-sm font-bold text-slate-800">
                    {row.head}
                  </th>
                  {row.cells.map((cell, index) => (
                    <td key={index} className="px-3 py-2.5 text-sm leading-relaxed text-slate-700">
                      {tr(cell.en, cell.th)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  if (section.kind === 'steps') {
    return (
      <section className={PANEL}>
        <SectionHeader title={section.title} blurb={section.blurb} />
        <ol className="mt-4 flex flex-col gap-2">
          {section.items.map((item, index) => (
            <li key={item.term} className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
              <span
                aria-hidden="true"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-600 text-sm font-bold text-white"
              >
                {index + 1}
              </span>
              <span>
                <span className="block text-sm font-bold text-slate-900">{item.term}</span>
                <span className="block text-sm leading-relaxed text-slate-700">{tr(item.detail.en, item.detail.th)}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    )
  }

  return (
    <section className="rounded-xl bg-amber-50 p-5 ring-1 ring-amber-200">
      <h2 className="text-base font-bold text-amber-900">{tr(section.title.en, section.title.th)}</h2>
      <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-amber-900">
        {section.items.map((item) => (
          <li key={item.en}>{tr(item.en, item.th)}</li>
        ))}
      </ul>
    </section>
  )
}

/** A data-driven study page: Learn sections, a recall drill and a match game. */
export function TopicPage({ topic }: { topic: Topic }) {
  const { tr } = useLang()
  const coursePath = useCoursePath()
  const [tab, setTab] = useState<TopicTab>('learn')
  const activeTab = TABS.find((item) => item.id === tab)

  const drillOptions = useMemo(() => topicDrillOptions(topic), [topic])
  const drillItems = useMemo(() => topicDrillItems(topic), [topic])
  const matchGroups = useMemo(() => topicMatchGroups(topic), [topic])

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">{tr(topic.domain.en, topic.domain.th)}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{topic.title}</h1>
        <p className="mt-1 text-sm text-slate-600">{tr(topic.intro.en, topic.intro.th)}</p>
      </div>

      <div
        role="tablist"
        aria-label={tr(`${topic.title} study modes`, `โหมดการเรียน ${topic.title}`)}
        className="flex flex-wrap gap-2 rounded-xl bg-white p-3 shadow-md ring-1 ring-slate-200"
      >
        {TABS.map((item) => {
          const isActive = item.id === tab
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(item.id)}
              className={[
                'rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
                isActive ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100',
              ].join(' ')}
            >
              {tr(item.label.en, item.label.th)}
            </button>
          )
        })}
        {activeTab !== undefined && (
          <p className="w-full px-1 text-xs text-slate-500">{tr(activeTab.blurb.en, activeTab.blurb.th)}</p>
        )}
      </div>

      {tab === 'learn' && (
        <div className="flex flex-col gap-5">
          {topic.sections.map((section) => (
            <Section key={section.title.en} section={section} />
          ))}
          {topic.sources.length > 0 && (
            <p className="text-xs text-slate-400">
              {tr('Sources:', 'ที่มา:')}{' '}
              {topic.sources.map((source, index) => (
                <span key={source.url}>
                  {index > 0 && ' · '}
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline decoration-dotted hover:text-slate-600"
                  >
                    {source.label}
                  </a>
                </span>
              ))}
            </p>
          )}
        </div>
      )}

      {tab === 'drill' && (
        <ConceptDrill
          key={topic.id}
          title={tr(topic.drill.title.en, topic.drill.title.th)}
          blurb={tr(topic.drill.blurb.en, topic.drill.blurb.th)}
          options={drillOptions}
          items={drillItems}
        />
      )}

      {tab === 'match' && (
        <DeckMatchGame
          key={topic.id}
          groups={matchGroups}
          defaultPairCount={6}
          title={tr(`${topic.title} Match Game`, `เกมจับคู่ ${topic.title}`)}
        />
      )}

      <div className="rounded-xl bg-white p-5 text-center shadow-md ring-1 ring-slate-200">
        <p className="text-sm font-medium text-slate-700">
          {tr('Ready to test yourself across every domain?', 'พร้อมทดสอบตัวเองครบทุกหมวดแล้วหรือยัง')}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Link
            to={coursePath('/quiz')}
            className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 transition-colors hover:bg-indigo-50"
          >
            {tr('Take the quiz', 'ไปทำควิซ')}
          </Link>
          <Link
            to={coursePath('/custom-match')}
            className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-rose-700 ring-1 ring-rose-200 transition-colors hover:bg-rose-50"
          >
            {tr('Custom Match', 'จับคู่กำหนดเอง')}
          </Link>
          <Link
            to={coursePath('/learn')}
            className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200 transition-colors hover:bg-emerald-50"
          >
            {tr('Review services', 'ทบทวนบริการ')}
          </Link>
        </div>
      </div>
    </div>
  )
}
