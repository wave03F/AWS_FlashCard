import { useEffect, useMemo, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { HeroScene } from '../components/hero/HeroScene'
import { LanguageToggle } from '../components/ui/LanguageToggle'
import { COURSE_LOGOS } from '../courses/courseLogos'
import type { CourseConfig, CourseId } from '../courses/courses'
import { AIF_COURSE, CLF_COURSE } from '../courses/courses'
import { loadLastCourse } from '../courses/lastCourse'
import { useLang } from '../i18n/LanguageContext'
import { loadProgress } from '../utils/storage'

interface Bilingual {
  en: string
  th: string
}

interface CourseCardCopy {
  course: CourseConfig
  button: string
  blurb: Bilingual
  /** Exam domains with their weight, as published in the exam guide. */
  domains: readonly string[]
  /** Study modes available in this course. */
  modes: Bilingual
}

const CARDS: readonly CourseCardCopy[] = [
  {
    course: CLF_COURSE,
    button: 'bg-orange-500 hover:bg-orange-600',
    blurb: {
      en: 'Cloud basics and core AWS services: compute, storage, network, security, pricing and support',
      th: 'พื้นฐานคลาวด์และบริการหลักของ AWS: compute, storage, network, security, ราคาและ support',
    },
    domains: [
      'Cloud Concepts 24%',
      'Security & Compliance 30%',
      'Cloud Technology & Services 34%',
      'Billing, Pricing & Support 12%',
    ],
    modes: {
      en: 'Learn · Flash Cards · Match Game · Quiz · WAF · CAF · Pricing · Support · Leaderboard',
      th: 'เรียนรู้ · Flash Cards · เกมจับคู่ · ควิซ · WAF · CAF · Pricing · Support · อันดับออนไลน์',
    },
  },
  {
    course: AIF_COURSE,
    button: 'bg-fuchsia-600 hover:bg-fuchsia-700',
    blurb: {
      en: 'AI, ML and Generative AI on AWS: Bedrock, SageMaker AI, AI services, agents and responsible AI',
      th: 'AI, ML และ Generative AI บน AWS: Bedrock, SageMaker AI, AI services, agent และ responsible AI',
    },
    domains: [
      'Fundamentals of AI and ML 20%',
      'Fundamentals of GenAI 24%',
      'Applications of Foundation Models 28%',
      'Guidelines for Responsible AI 14%',
      'Security, Compliance & Governance 14%',
    ],
    modes: {
      en: 'Learn · Flash Cards · Match Game · Quiz · ML · GenAI · Customization · Responsible AI · Security · Custom Match',
      th: 'เรียนรู้ · Flash Cards · เกมจับคู่ · ควิซ · ML · GenAI · Customization · Responsible AI · Security · จับคู่กำหนดเอง',
    },
  },
]

/** Reads the stored progress of one course without mounting its provider. */
function masteredCountOf(course: CourseConfig): number {
  const progress = loadProgress(course.trackedIds, course.storageKey)
  return progress.flashCards.mastered.filter((id) => course.serviceIds.has(id)).length
}

/** Landing screen: a hero with the logo, then the course picker below it. */
export function PortalPage() {
  const { lang, tr } = useLang()
  const lastCourse = useMemo<CourseId | null>(() => loadLastCourse(), [])
  const mastered = useMemo(
    () => new Map(CARDS.map(({ course }) => [course.id, masteredCountOf(course)])),
    [],
  )

  const coursesRef = useRef<HTMLDivElement>(null)
  const { hash } = useLocation()

  /** Scrolls to the picker without a page load; skips the animation for reduced motion. */
  const scrollToCourses = (animate: boolean) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    coursesRef.current?.scrollIntoView({ behavior: animate && !reduce ? 'smooth' : 'auto' })
  }

  // "Change course" links to /#courses: land straight on the picker, skipping the hero.
  useEffect(() => {
    if (hash === '#courses') scrollToCourses(false)
  }, [hash])

  return (
    <div className="relative min-h-screen">
      <div className="fixed right-4 top-4 z-30">
        <LanguageToggle />
      </div>

      <main>
        {/* Hero: big logo and a start button that scrolls down to the course picker. */}
        <section
          aria-label="CLOUD JUNIOR"
          className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pb-[10vh] text-center"
        >
          <HeroScene />
          <div className="relative z-10 flex flex-col items-center gap-[clamp(1rem,4vh,2.25rem)]">
            <div className="relative">
              {/* Soft light behind the logo so it stands out from the sky. */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 -z-10 h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'radial-gradient(closest-side, rgba(255,255,255,0.8), rgba(255,255,255,0))',
                }}
              />
              <h1
                className="title-pop animate-bob leading-[0.95]"
                style={{ fontSize: 'clamp(4.5rem, min(14vw, 26vh), 18rem)' }}
                aria-label="CLOUD JUNIOR"
              >
                Cloud
                <br />
                Junior
              </h1>
            </div>
            <p className="badge-pop text-sm sm:text-base">
              {tr('AWS Certification exam prep', 'เตรียมสอบ AWS Certification')}
            </p>
            <button
              type="button"
              onClick={() => scrollToCourses(true)}
              className="rounded-full bg-orange-500 px-10 py-4 text-xl font-extrabold text-white hover:bg-orange-600 sm:text-2xl"
            >
              {tr("Let's go", 'เริ่มเลย')} <span aria-hidden="true">▾</span>
            </button>
          </div>
        </section>

        <div
          id="courses"
          ref={coursesRef}
          className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center gap-8 px-4 py-10 sm:py-16"
        >
          <header className="text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {tr('Which course today?', 'วันนี้ติวคอร์สไหน?')}
            </h2>
            <p className="mx-auto mt-2 max-w-xl rounded-2xl bg-white/70 px-4 py-2 font-medium text-slate-700">
              {tr(
                'Pick the exam to prepare for. Each course keeps its own services, progress and game stats. Switch any time with the “Change course” button at the top right.',
                'เลือกข้อสอบที่จะเตรียมตัว แต่ละคอร์สมีชุดบริการ ความก้าวหน้า และสถิติเกมแยกกัน สลับคอร์สได้ทุกเมื่อจากปุ่ม “เปลี่ยนคอร์ส” มุมขวาบน',
              )}
            </p>
          </header>

          <section aria-label={tr('Choose a course', 'เลือกคอร์ส')} className="grid gap-5 md:grid-cols-2">
            {CARDS.map(({ course, button, blurb, domains, modes }) => {
              const total = course.serviceIds.size
              const done = mastered.get(course.id) ?? 0
              const percent = total === 0 ? 0 : Math.round((done / total) * 100)

              return (
                <article
                  key={course.id}
                  className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-lg ring-4 ring-white transition-transform hover:-translate-y-1"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={COURSE_LOGOS[course.id]}
                      alt={`${tr('Badge:', 'ตรา')} ${course.name}`}
                      width={96}
                      height={96}
                      className="h-24 w-24 shrink-0 drop-shadow-[0_4px_0_rgba(22,80,140,0.25)]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold tracking-wide text-slate-500">{course.code}</p>
                      <h3 className="text-xl font-bold leading-tight text-slate-900">{course.name}</h3>
                    </div>
                    {lastCourse === course.id && (
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                        {tr('Last studied', 'ติวล่าสุด')}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600">{lang === 'th' ? blurb.th : blurb.en}</p>

                  <dl className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-50 px-2 py-2 ring-1 ring-slate-200">
                      <dt className="text-[11px] text-slate-500">{tr('Services', 'บริการ')}</dt>
                      <dd className="text-lg font-bold tabular-nums text-slate-800">{total}</dd>
                    </div>
                    <div className="rounded-lg bg-slate-50 px-2 py-2 ring-1 ring-slate-200">
                      <dt className="text-[11px] text-slate-500">{tr('Categories', 'หมวด')}</dt>
                      <dd className="text-lg font-bold tabular-nums text-slate-800">
                        {course.categories.length}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-indigo-50 px-2 py-2 ring-1 ring-indigo-100">
                      <dt className="text-[11px] text-indigo-700">{tr('Mastered', 'จำได้แล้ว')}</dt>
                      <dd className="text-lg font-bold tabular-nums text-indigo-800">{percent}%</dd>
                    </div>
                  </dl>

                  <div>
                    <h4 className="text-xs font-bold text-slate-700">
                      {tr('Exam domains', 'Domain ในข้อสอบ')}
                    </h4>
                    <ul className="mt-1 flex flex-col gap-0.5 text-xs text-slate-500">
                      {domains.map((domain) => (
                        <li key={domain}>• {domain}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {tr('Available modes:', 'โหมดที่มี:')}
                    </span>{' '}
                    {lang === 'th' ? modes.th : modes.en}
                  </p>

                  <Link
                    to={course.basePath}
                    aria-label={`${tr('Start studying', 'เริ่มติว')} ${course.name} (${course.code})`}
                    className={`mt-auto rounded-full px-4 py-3 text-center text-base font-extrabold text-white ${button}`}
                  >
                    {tr('Study', 'ติว')} {course.code} →
                  </Link>
                </article>
              )
            })}
          </section>

          <p className="mx-auto rounded-full bg-white/70 px-4 py-2 text-center text-xs font-medium text-slate-600">
            {tr(
              'Each course keeps its progress separately in this browser',
              'ความก้าวหน้าของแต่ละคอร์สเก็บไว้ในเบราว์เซอร์นี้ แยกกันคนละชุด',
            )}
          </p>
        </div>
      </main>
    </div>
  )
}
