import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { LANG_STORAGE_KEY, LanguageContext } from './LanguageContext'
import type { Lang, LangValue } from './LanguageContext'
import { currentLang, setCurrentLang } from './translateNow'

function loadLang(): Lang {
  const lang = currentLang()
  setCurrentLang(lang)
  return lang
}

/** Holds the current language, remembers it, and keeps <html lang> in sync. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang)

  const setLang = useCallback((next: Lang) => {
    // Update the in-memory language first so data getters already read the new one when React re-renders.
    setCurrentLang(next)
    setLangState(next)
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      // Ignore: the choice still applies for this visit.
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<LangValue>(
    () => ({ lang, setLang, tr: (en, th) => (lang === 'th' ? th : en) }),
    [lang, setLang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
