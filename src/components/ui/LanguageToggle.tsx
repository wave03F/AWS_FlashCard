import { useLang } from '../../i18n/LanguageContext'
import type { Lang } from '../../i18n/LanguageContext'

const OPTIONS: ReadonlyArray<{ lang: Lang; label: string; name: string }> = [
  { lang: 'en', label: 'EN', name: 'English' },
  { lang: 'th', label: 'TH', name: 'ไทย' },
]

/** Two-option pill that switches the whole app between English and Thai. */
export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLang()

  return (
    <div
      role="group"
      aria-label="Language / ภาษา"
      className={`inline-flex rounded-full bg-white p-1 shadow-md ring-2 ring-sky-300 ${className}`}
    >
      {OPTIONS.map((option) => {
        const active = option.lang === lang
        return (
          <button
            key={option.lang}
            type="button"
            lang={option.lang}
            aria-pressed={active}
            aria-label={option.name}
            onClick={() => setLang(option.lang)}
            className={[
              'rounded-full px-3 py-1 text-xs font-extrabold transition-colors',
              active ? 'bg-orange-500 !text-white' : 'text-slate-700 hover:bg-sky-100',
            ].join(' ')}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
