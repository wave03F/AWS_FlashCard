import { useEffect, useMemo, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { HeroScene } from '../components/hero/HeroScene'
import { SandboxBricks } from '../components/sandbox/SandboxBricks'
import { LanguageToggle } from '../components/ui/LanguageToggle'
import { COURSE_LOGOS } from '../courses/courseLogos'
import type { CourseConfig, CourseId } from '../courses/courses'
import { AIF_COURSE, CLF_COURSE, DEA_COURSE, DVA_COURSE, SAA_COURSE, SOA_COURSE } from '../courses/courses'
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
  ...(
    [
      {
        course: SAA_COURSE,
        en: 'Design secure, resilient, high-performing and cost-optimized architectures on AWS',
        th: 'ออกแบบสถาปัตยกรรมบน AWS ให้ปลอดภัย ทนทาน ประสิทธิภาพสูง และคุ้มค่า',
      },
      {
        course: DVA_COURSE,
        en: 'Build, secure, deploy and debug applications with AWS services such as Lambda, API Gateway and DynamoDB',
        th: 'สร้าง ป้องกัน deploy และแก้บั๊กแอปด้วยบริการ AWS เช่น Lambda, API Gateway และ DynamoDB',
      },
      {
        course: SOA_COURSE,
        en: 'Run workloads on AWS: monitoring, reliability, automation, security and networking (formerly SysOps Administrator)',
        th: 'ดูแลระบบบน AWS: มอนิเตอร์ ความเสถียร automation ความปลอดภัย และเครือข่าย (เดิมชื่อ SysOps Administrator)',
      },
      {
        course: DEA_COURSE,
        en: 'Ingest, transform, store, operate and govern data pipelines on AWS',
        th: 'นำเข้า แปลง จัดเก็บ ดูแล และกำกับดูแล data pipeline บน AWS',
      },
    ] as const
  ).map(({ course, en, th }) => ({
    course,
    button: 'bg-blue-600 hover:bg-blue-700',
    blurb: { en: `${en}. Exam prep only for now.`, th: `${th} ตอนนี้มีเฉพาะส่วนเตรียมสอบ` },
    domains: (course.examDomains ?? []).map((domain) => `${domain.en} ${domain.weight}%`),
    modes: { en: 'Exam Prepper · Mock exam · Study mode', th: 'Exam Prepper · สอบจำลอง · โหมดทบทวน' },
  })),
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
          className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center gap-8 px-4 py-10 sm:py-16"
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

          {[
            // Every card has the same width (4 per row on large screens); a short row is centered.
            { id: 'foundational', label: tr('Foundational', 'ระดับ Foundational'), cards: CARDS.filter((c) => !c.course.examOnly), compact: true },
            // Associate group switched off for now (empty question banks); uncomment to show it again.
            // { id: 'associate', label: tr('Associate', 'ระดับ Associate'), cards: CARDS.filter((c) => c.course.examOnly), compact: true },
          ].map((group) => (
          <section key={group.id} aria-labelledby={`level-${group.id}`} className="flex w-full flex-col gap-4">
            <h3 id={`level-${group.id}`} className="self-start rounded-full bg-white/80 px-4 py-1.5 text-sm font-black uppercase tracking-wide text-slate-700 shadow-sm">
              {group.label}
            </h3>
          <div className="flex flex-wrap justify-center gap-5">
            {group.cards.map(({ course, button, blurb, domains, modes }) => {
              const total = course.serviceIds.size
              const done = mastered.get(course.id) ?? 0
              const percent = total === 0 ? 0 : Math.round((done / total) * 100)
              const compact = group.compact

              return (
                <article
                  key={course.id}
                  className={`flex w-full flex-col rounded-3xl bg-white shadow-lg ring-4 ring-white transition-transform hover:-translate-y-1 sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)] ${
                    compact ? 'gap-3 p-5' : 'gap-4 p-6'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={COURSE_LOGOS[course.id]}
                      alt={`${tr('Badge:', 'ตรา')} ${course.name}`}
                      width={compact ? 64 : 96}
                      height={compact ? 64 : 96}
                      className={`${compact ? 'h-16 w-16' : 'h-24 w-24'} shrink-0 drop-shadow-[0_4px_0_rgba(22,80,140,0.25)]`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold tracking-wide text-slate-500">{course.code}</p>
                      <h4 className={`font-bold leading-tight text-slate-900 ${compact ? 'text-base' : 'text-xl'}`}>{course.name}</h4>
                    </div>
                    {lastCourse === course.id && (
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                        {tr('Last studied', 'ติวล่าสุด')}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600">{lang === 'th' ? blurb.th : blurb.en}</p>

                  {course.examOnly ? (
                    <dl className="grid grid-cols-3 gap-2 text-center">
                      {[
                        { label: tr('Questions', 'จำนวนข้อ'), value: String(course.mockExam.questions) },
                        { label: tr('Minutes', 'นาที'), value: String(course.mockExam.minutes) },
                        { label: tr('Pass mark', 'คะแนนผ่าน'), value: String(course.mockExam.passScore) },
                      ].map((item) => (
                        <div key={item.label} className="rounded-lg bg-blue-50 px-2 py-2 ring-1 ring-blue-100">
                          <dt className="text-[11px] text-blue-700">{item.label}</dt>
                          <dd className="text-lg font-bold tabular-nums text-blue-900">{item.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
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
                  )}

                  <div>
                    <h5 className="text-xs font-bold text-slate-700">
                      {tr('Exam domains', 'Domain ในข้อสอบ')}
                    </h5>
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
                    to={course.examOnly ? `${course.basePath}/exam-prepper` : course.basePath}
                    aria-label={`${tr('Start studying', 'เริ่มติว')} ${course.name} (${course.code})`}
                    className={`mt-auto rounded-full px-4 py-3 text-center text-base font-extrabold text-white ${button}`}
                  >
                    {tr('Study', 'ติว')} {course.code} →
                  </Link>
                </article>
              )
            })}
          </div>
          </section>
          ))}

          {/* Architecture Sandbox entry: a big game-style card with a hand-drawn arrow pointing at it. */}
          <section aria-labelledby="sandbox-cta" className="relative mx-auto mt-6 w-full max-w-3xl">
            <div aria-hidden="true" className="pointer-events-none absolute -top-12 left-2 flex items-start gap-1 sm:-left-6 sm:-top-14">
              <span className="-rotate-6 rounded-full bg-sunny-400 px-3 py-1 text-sm font-black text-slate-900 shadow-[inset_0_-3px_0_rgba(0,0,0,0.16),0_2px_0_rgba(22,80,140,0.25)]">
                {tr('Try it!', 'ลองเล่นเลย!')}
              </span>
              <svg viewBox="0 0 64 56" className="animate-bob h-12 w-14 text-slate-800" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8 C 30 4, 50 16, 50 44" />
                <path d="M40 36 L 50 46 L 58 34" />
              </svg>
            </div>

            <Link
              to="/sandbox"
              className="prepper-glow group relative flex items-center gap-4 overflow-hidden rounded-3xl p-4 pr-5 text-left text-white shadow-lg sm:gap-5 sm:p-5"
            >
              <SandboxBricks className="pointer-events-none h-16 w-auto shrink-0 sm:h-20" />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span id="sandbox-cta" className="text-xl font-black tracking-tight sm:text-2xl">
                    Architecture Sandbox
                  </span>
                  <span className="rounded-full bg-sunny-400 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-slate-900">
                    {tr('New', 'ใหม่')}
                  </span>
                </span>
                <span id="sandbox-cta-desc" className="mt-1 block text-sm font-semibold text-white sm:text-base">
                  {tr(
                    'Build an AWS system yourself, then watch traffic find where it breaks.',
                    'ต่อระบบ AWS เอง แล้วดูว่า traffic ทำให้มันพังตรงไหน',
                  )}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-2xl font-black text-fuchsia-700 shadow-[0_3px_0_rgba(0,0,0,0.2)] transition-transform duration-200 group-hover:translate-x-1 sm:h-14 sm:w-14"
              >
                →
              </span>
            </Link>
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
