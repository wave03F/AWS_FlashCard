import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import type { CourseConfig, CourseId } from '../courses/courses'
import { AIF_COURSE, CLF_COURSE } from '../courses/courses'
import { loadLastCourse } from '../courses/lastCourse'
import { loadProgress } from '../utils/storage'

interface CourseCardCopy {
  course: CourseConfig
  icon: string
  accent: string
  button: string
  blurb: string
  /** Exam domains with their weight, as published in the exam guide. */
  domains: readonly string[]
  /** Study modes available in this course. */
  modes: string
}

const CARDS: readonly CourseCardCopy[] = [
  {
    course: CLF_COURSE,
    icon: '☁️',
    accent: 'bg-orange-500',
    button: 'bg-orange-500 hover:bg-orange-600',
    blurb: 'พื้นฐานคลาวด์และบริการหลักของ AWS: compute, storage, network, security, ราคาและ support',
    domains: [
      'Cloud Concepts 24%',
      'Security & Compliance 30%',
      'Cloud Technology & Services 34%',
      'Billing, Pricing & Support 12%',
    ],
    modes: 'เรียนรู้ · Flash Cards · เกมจับคู่ · ควิซ · WAF · CAF · Pricing · Support · อันดับออนไลน์',
  },
  {
    course: AIF_COURSE,
    icon: '🤖',
    accent: 'bg-fuchsia-600',
    button: 'bg-fuchsia-600 hover:bg-fuchsia-700',
    blurb: 'AI, ML และ Generative AI บน AWS: Bedrock, SageMaker AI, AI services, agent และ responsible AI',
    domains: [
      'Fundamentals of AI and ML 20%',
      'Fundamentals of GenAI 24%',
      'Applications of Foundation Models 28%',
      'Guidelines for Responsible AI 14%',
      'Security, Compliance & Governance 14%',
    ],
    modes: 'เรียนรู้ · Flash Cards · เกมจับคู่',
  },
]

/** Reads the stored progress of one course without mounting its provider. */
function masteredCountOf(course: CourseConfig): number {
  const progress = loadProgress(course.trackedIds, course.storageKey)
  return progress.flashCards.mastered.filter((id) => course.serviceIds.has(id)).length
}

/** Landing screen: pick which exam to study today. */
export function PortalPage() {
  const lastCourse = useMemo<CourseId | null>(() => loadLastCourse(), [])
  const mastered = useMemo(
    () => new Map(CARDS.map(({ course }) => [course.id, masteredCountOf(course)])),
    [],
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:py-16">
        <header className="text-center">
          <p className="text-sm font-semibold text-orange-600">AWS Flash Cards</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            วันนี้ติวคอร์สไหน?
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-slate-600">
            เลือกข้อสอบที่จะเตรียมตัว แต่ละคอร์สมีชุดบริการ ความก้าวหน้า และสถิติเกมแยกกัน
            สลับคอร์สได้ทุกเมื่อจากปุ่ม “เปลี่ยนคอร์ส” มุมขวาบน
          </p>
        </header>

        <section aria-label="เลือกคอร์ส" className="grid gap-5 md:grid-cols-2">
          {CARDS.map(({ course, icon, accent, button, blurb, domains, modes }) => {
            const total = course.serviceIds.size
            const done = mastered.get(course.id) ?? 0
            const percent = total === 0 ? 0 : Math.round((done / total) * 100)

            return (
              <article
                key={course.id}
                className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-md ring-1 ring-slate-200"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl ${accent}`}
                  >
                    {icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold tracking-wide text-slate-500">{course.code}</p>
                    <h2 className="text-xl font-bold leading-tight text-slate-900">{course.name}</h2>
                  </div>
                  {lastCourse === course.id && (
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                      ติวล่าสุด
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-600">{blurb}</p>

                <dl className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-slate-50 px-2 py-2 ring-1 ring-slate-200">
                    <dt className="text-[11px] text-slate-500">บริการ</dt>
                    <dd className="text-lg font-bold tabular-nums text-slate-800">{total}</dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2 py-2 ring-1 ring-slate-200">
                    <dt className="text-[11px] text-slate-500">หมวด</dt>
                    <dd className="text-lg font-bold tabular-nums text-slate-800">
                      {course.categories.length}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-indigo-50 px-2 py-2 ring-1 ring-indigo-100">
                    <dt className="text-[11px] text-indigo-700">จำได้แล้ว</dt>
                    <dd className="text-lg font-bold tabular-nums text-indigo-800">{percent}%</dd>
                  </div>
                </dl>

                <div>
                  <h3 className="text-xs font-bold text-slate-700">Domain ในข้อสอบ</h3>
                  <ul className="mt-1 flex flex-col gap-0.5 text-xs text-slate-500">
                    {domains.map((domain) => (
                      <li key={domain}>• {domain}</li>
                    ))}
                  </ul>
                </div>

                <p className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">โหมดที่มี:</span> {modes}
                </p>

                <Link
                  to={course.basePath}
                  aria-label={`เริ่มติว ${course.name} (${course.code})`}
                  className={`mt-auto rounded-lg px-4 py-2.5 text-center text-sm font-bold text-white transition-colors ${button}`}
                >
                  ติว {course.code} →
                </Link>
              </article>
            )
          })}
        </section>

        <p className="text-center text-xs text-slate-400">
          ความก้าวหน้าของแต่ละคอร์สเก็บไว้ในเบราว์เซอร์นี้ แยกกันคนละชุด
        </p>
      </main>
    </div>
  )
}
