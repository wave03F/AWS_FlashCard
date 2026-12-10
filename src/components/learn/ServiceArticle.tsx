import { SERVICE_SCOPE_META } from '../../data/aif/aifServices'
import { CATEGORY_STYLES } from '../../data/awsServices'
import { useLang } from '../../i18n/LanguageContext'
import { categoryLabel } from '../../i18n/labels'
import type { AWSService } from '../../types'
import { ServiceIcon } from '../ui/ServiceIcon'
import { IconCheck } from '../../components/ui/Icons'

interface ServiceArticleProps {
  service: AWSService
  /** Study status pulled from saved progress, for a quick visual cue. */
  status: 'mastered' | 'learning' | 'reviewing' | 'untouched'
}

const STATUS_BADGE: Record<
  ServiceArticleProps['status'],
  { en: string; th: string; className: string } | null
> = {
  mastered: { en: 'Know it well', th: 'จำได้ดี', className: 'bg-green-100 text-green-700' },
  learning: { en: '~ Know it a bit', th: '~ จำได้กลาง', className: 'bg-amber-100 text-amber-700' },
  reviewing: { en: "! Don't know it", th: '! จำไม่ได้', className: 'bg-red-100 text-red-700' },
  untouched: null,
}

/** One service presented as a short readable article. */
export function ServiceArticle({ service, status }: ServiceArticleProps) {
  const style = CATEGORY_STYLES[service.category]
  const badge = STATUS_BADGE[status]
  const { lang, tr } = useLang()

  return (
    <article className="flex flex-col gap-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <header className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <ServiceIcon serviceId={service.id} size={44} />
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold leading-tight text-slate-900">{service.name}</h3>
          <p className="text-sm text-slate-500">{service.fullName}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {badge !== null && (
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${badge.className}`}>
              {status === 'mastered' && <IconCheck className="h-3.5 w-3.5" />}
              {tr(badge.en, badge.th)}
            </span>
          )}
          {service.scope !== undefined && (
            <span
              title={SERVICE_SCOPE_META[service.scope].description}
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${SERVICE_SCOPE_META[service.scope].className}`}
            >
              {SERVICE_SCOPE_META[service.scope].label}
            </span>
          )}
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>
            {categoryLabel(lang, service.category)}
          </span>
        </div>
      </header>

      <p className="border-l-4 border-slate-200 pl-3 text-[15px] font-medium leading-relaxed text-slate-700">
        {service.description}
      </p>

      <section>
        <h4 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-indigo-600">
          {tr('What it does', 'หน้าที่หลัก')}
        </h4>
        <p className="text-[15px] leading-relaxed text-slate-700">{service.answer}</p>
      </section>

      <section className="rounded-lg bg-amber-50 p-3">
        <h4 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-amber-700">
          {tr('Memory tip', 'เคล็ดลับจำ')}
        </h4>
        <p className="text-sm leading-relaxed text-amber-900">{service.hint}</p>
      </section>

      {service.examTips !== undefined && (
        <section className="rounded-lg bg-orange-50 p-3">
          <h4 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-orange-700">
            {tr('Often tested', 'จุดที่มักออกสอบ')}
          </h4>
          <p className="text-sm leading-relaxed text-orange-900">{service.examTips}</p>
        </section>
      )}
    </article>
  )
}
