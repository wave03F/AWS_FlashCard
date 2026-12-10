import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CategoryFilter } from '../components/flashcard/CategoryFilter'
import { ServiceArticle } from '../components/learn/ServiceArticle'
import { useCourse, useCoursePath } from '../courses/CourseContext'
import { SERVICE_SCOPE_META } from '../data/aif/aifServices'
import { CATEGORY_STYLES } from '../data/awsServices'
import { useProgress } from '../hooks/useProgress'
import { useLang } from '../i18n/LanguageContext'
import { categoryLabel } from '../i18n/labels'
import type { AWSService, Category, CategoryFilterValue, ServiceScope } from '../types'

/** Case-insensitive substring search across every readable field. */
function matchesQuery(service: AWSService, query: string): boolean {
  if (query === '') return true
  const haystack = [
    service.name,
    service.fullName,
    service.category,
    service.description,
    service.answer,
    service.hint,
    service.examTips ?? '',
  ]
    .join(' ')
    .toLowerCase()

  return haystack.includes(query)
}

/** Reading mode: the whole dataset as study notes, grouped by category. */
export function LearnPage() {
  const { progress } = useProgress()
  const { lang, tr } = useLang()
  const course = useCourse()
  const { services, categories, categoryCounts } = course
  const coursePath = useCoursePath()

  const [category, setCategory] = useState<CategoryFilterValue>('all')
  const [query, setQuery] = useState('')

  const masteredSet = useMemo(
    () => new Set(progress.flashCards.mastered),
    [progress.flashCards.mastered],
  )
  const reviewingSet = useMemo(
    () => new Set(progress.flashCards.reviewing),
    [progress.flashCards.reviewing],
  )
  const learningSet = useMemo(
    () => new Set(progress.flashCards.learning),
    [progress.flashCards.learning],
  )

  const normalizedQuery = query.trim().toLowerCase()

  const visible = useMemo(
    () =>
      services.filter(
        (service) =>
          (category === 'all' || service.category === category) &&
          matchesQuery(service, normalizedQuery),
      ),
    [services, category, normalizedQuery],
  )

  // Group into the categories that actually have results, keeping the canonical order.
  const groups = useMemo(() => {
    const byCategory = new Map<Category, AWSService[]>()
    for (const service of visible) {
      const list = byCategory.get(service.category)
      if (list === undefined) {
        byCategory.set(service.category, [service])
      } else {
        list.push(service)
      }
    }
    return categories.filter((item) => byCategory.has(item)).map((item) => ({
      category: item,
      services: byCategory.get(item) ?? [],
    }))
  }, [visible, categories])

  // How many entries come from each exam-guide source (AIF-C01 only).
  const scopeCounts = useMemo(() => {
    const counts: Partial<Record<ServiceScope, number>> = {}
    for (const service of services) {
      if (service.scope !== undefined) counts[service.scope] = (counts[service.scope] ?? 0) + 1
    }
    return counts
  }, [services])

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{tr('Learn', 'เรียนรู้')}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {tr(
            `Review all ${categoryCounts.all} AWS Services on the ${course.code} exam, grouped by category. Each one has what it does, a memory tip and what is often tested.`,
            `อ่านทบทวน AWS Services ทั้ง ${categoryCounts.all} ตัวที่ออกสอบ ${course.code} แยกตามหมวด แต่ละตัวมีหน้าที่หลัก เคล็ดลับจำ และจุดที่มักออกสอบ`,
          )}
        </p>
        {course.id === 'aif' && (
          <div className="mt-2 flex flex-col gap-2 text-sm text-slate-600">
            <p>
              {tr(
                'This list is compiled from the AWS AIF-C01 exam guide version 1.2 (29 October 2026). The badge on each service shows where it comes from:',
                'รายการนี้รวบรวมจาก exam guide AIF-C01 version 1.2 (29 ตุลาคม 2026) ของ AWS ป้ายบนแต่ละบริการบอกที่มา:',
              )}
            </p>
            <ul className="flex flex-wrap gap-2">
              {(Object.keys(SERVICE_SCOPE_META) as ServiceScope[]).map((scope) => (
                <li
                  key={scope}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${SERVICE_SCOPE_META[scope].className}`}
                  title={SERVICE_SCOPE_META[scope].description}
                >
                  {SERVICE_SCOPE_META[scope].label} · {scopeCounts[scope] ?? 0}
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500">
              {tr(
                'In-scope = on the official In-Scope AWS Services list · Named in the exam guide = a feature a task statement mentions · Seen in practice exams = part of an in-scope service that the guide does not name but practice exams often use. Source:',
                'In-scope = อยู่ในรายการ In-Scope AWS Services ทางการ · ระบุใน exam guide = ฟีเจอร์ที่ task statement เอ่ยชื่อ · เจอในข้อสอบฝึก = ส่วนหนึ่งของบริการ in-scope ที่ guide ไม่ได้เอ่ยชื่อ แต่พบบ่อยในข้อสอบฝึก ดูที่มา',
              )}{' '}
              <a
                href="https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/aif-01-in-scope-services.html"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-indigo-700 underline decoration-dotted"
              >
                In-Scope AWS Services (AIF-C01)
              </a>
            </p>
          </div>
        )}
        {course.id === 'clf' && (
        <p className="mt-2 text-sm text-slate-600">
          {tr('Topics that are not services have their own pages:', 'หัวข้อที่ไม่ใช่ตัวบริการแยกไว้เป็นหน้าเฉพาะ:')}{' '}
          <Link
            to={coursePath('/well-architected')}
            className="font-semibold text-purple-700 underline decoration-dotted hover:text-purple-800"
          >
            Well-Architected Framework
          </Link>{' '}
          {tr('(6 pillars and design principles),', '(6 pillar กับ design principles),')}{' '}
          <Link
            to={coursePath('/caf')}
            className="font-semibold text-indigo-700 underline decoration-dotted hover:text-indigo-800"
          >
            Cloud Adoption Framework
          </Link>{' '}
          {tr('(6 perspectives, 4 phases, 4 domains),', '(6 perspectives, 4 phases, 4 domains),')}{' '}
          <Link
            to={coursePath('/pricing')}
            className="font-semibold text-emerald-700 underline decoration-dotted hover:text-emerald-800"
          >
            Pricing &amp; Billing
          </Link>{' '}
          {tr('(pricing models, numbers and a match game),', '(รูปแบบราคา ตัวเลข และเกมจับคู่),')}{' '}
          <Link
            to={coursePath('/support')}
            className="font-semibold text-amber-700 underline decoration-dotted hover:text-amber-800"
          >
            AWS Support Plans
          </Link>{' '}
          {tr('(comparison table of all 5 plans) and', '(ตารางเทียบทั้ง 5 แผน) และ')}{' '}
          <Link
            to={coursePath('/responsibility')}
            className="font-semibold text-sky-700 underline decoration-dotted hover:text-sky-800"
          >
            Shared Responsibility Model
          </Link>{' '}
          {tr('(what AWS manages and what you manage)', '(AWS ดูแลอะไร ลูกค้าดูแลอะไร)')}
        </p>
        )}
      </div>

      <div className="flex flex-col gap-4 rounded-xl bg-white p-5 shadow-md ring-1 ring-slate-200">
        <label className="block">
          <span className="sr-only">{tr('Search services', 'ค้นหาบริการ')}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr(
              'Search by service name, description, or words like serverless, DDoS, migration…',
              'ค้นหาชื่อบริการ คำอธิบาย หรือคำว่า serverless, DDoS, ย้ายข้อมูล…',
            )}
            aria-label={tr('Search AWS services by name or description', 'ค้นหาบริการ AWS จากชื่อหรือคำอธิบาย')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400"
          />
        </label>

        <CategoryFilter counts={categoryCounts} selected={category} onSelect={setCategory} />

        <p className="text-sm text-slate-500" role="status">
          {tr('Showing', 'แสดง')} <strong className="tabular-nums text-slate-700">{visible.length}</strong>{' '}
          {tr('services', 'บริการ')}
          {normalizedQuery !== '' && (
            <>
              {' '}
              {tr('for', 'จากคำค้น')} “{query.trim()}”
            </>
          )}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-md ring-1 ring-slate-200">
          <p className="text-lg font-semibold text-slate-800">{tr('No services match your search', 'ไม่พบบริการที่ตรงกับคำค้น')}</p>
          <p className="mt-1 text-sm text-slate-500">
            {tr('Try a shorter word, or clear the category filter to see everything', 'ลองใช้คำที่สั้นลง หรือล้างตัวกรองหมวดเพื่อดูทั้งหมด')}
          </p>
          <button
            type="button"
            aria-label={tr('Clear the search and category filter', 'ล้างคำค้นและตัวกรองหมวด')}
            onClick={() => {
              setQuery('')
              setCategory('all')
            }}
            className="mt-5 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
          >
            {tr('Clear filters', 'ล้างตัวกรอง')}
          </button>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.category} className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <span
                aria-hidden="true"
                className={`h-3 w-3 rounded-full ${CATEGORY_STYLES[group.category].dot}`}
              />
              {categoryLabel(lang, group.category)}
              <span className="text-sm font-normal text-slate-500">
                {lang === 'th' ? `${group.category} · ` : ''}
                {group.services.length} {tr('services', 'บริการ')}
              </span>
            </h2>

            <div className="grid gap-3 lg:grid-cols-2">
              {group.services.map((service) => (
                <ServiceArticle
                  key={service.id}
                  service={service}
                  status={
                    masteredSet.has(service.id)
                      ? 'mastered'
                      : learningSet.has(service.id)
                        ? 'learning'
                        : reviewingSet.has(service.id)
                          ? 'reviewing'
                          : 'untouched'
                  }
                />
              ))}
            </div>
          </section>
        ))
      )}

      <div className="rounded-xl bg-indigo-50 p-5 text-center ring-1 ring-indigo-100">
        <p className="text-sm font-medium text-indigo-900">{tr('Finished reading? Test yourself', 'อ่านจบแล้ว ลองวัดความแม่นดู')}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Link
            to={coursePath('/flashcards')}
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-orange-600"
          >
            {tr('Go to Flash Cards', 'ไปทำ Flash Cards')}
          </Link>
          <Link
            to={coursePath('/match')}
            className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 transition-colors hover:bg-indigo-100"
          >
            {tr('Play the Match Game', 'เล่นเกมจับคู่')}
          </Link>
          {course.id === 'clf' && (
            <>
              <Link
                to={coursePath('/well-architected')}
                className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-purple-700 ring-1 ring-purple-200 transition-colors hover:bg-purple-50"
              >
                {tr('Drill the 6 pillars', 'ฝึกจับ 6 pillar')}
              </Link>
              <Link
                to={coursePath('/support')}
                className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-amber-700 ring-1 ring-amber-200 transition-colors hover:bg-amber-50"
              >
                {tr('Read the Support Plans summary', 'อ่านสรุป Support Plans')}
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
