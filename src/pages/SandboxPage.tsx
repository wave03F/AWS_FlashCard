import { useEffect } from 'react'
import { SandboxBricks } from '../components/sandbox/SandboxBricks'
import { LanguageToggle } from '../components/ui/LanguageToggle'
import { useLang } from '../i18n/LanguageContext'
import { SandboxShell } from '../components/sandbox/SandboxShell'
import { IconBrick } from '../components/ui/Icons'
import '../components/sandbox/sandbox.css'

/**
 * Architecture Sandbox: the learner builds an AWS architecture, then the simulator shows where
 * traffic breaks it. This page is loaded on demand (see App.tsx and main.tsx), so none of it
 * weighs on the rest of the site. It uses the site's own look: sky background, Prompt font,
 * white cards and the purple Exam Prepper banner.
 */
export default function SandboxPage() {
  const { tr } = useLang()
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Architecture Sandbox · CLOUD JUNIOR'
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="sandbox-root">
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* A plain link: the sandbox can be opened on its own, without the site's router. */}
          <a
            href="/"
            className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm ring-2 ring-sky-300 hover:bg-sky-50"
          >
            ← {tr('Back to home', 'กลับหน้าหลัก')}
          </a>
          <LanguageToggle />
        </div>

        <header className="prepper-glow relative mb-5 mt-4 overflow-hidden rounded-2xl p-6 text-white shadow-lg sm:p-8">
          {/* Toy bricks in the corner: the "sandbox" you build in. Smaller on phones. */}
          <SandboxBricks className="pointer-events-none absolute -bottom-1 right-2 h-20 w-auto opacity-90 sm:right-6 sm:h-28 lg:h-40" />
          <p className="relative flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white">
            <IconBrick className="h-5 w-5" /> CLOUD JUNIOR · Lab
          </p>
          <h1 className="relative mt-2 text-3xl font-black tracking-tight sm:text-4xl">Architecture Sandbox</h1>
          <p className="relative mt-2 max-w-2xl pr-24 text-base font-semibold text-white sm:pr-40 lg:pr-0">
            {tr(
              'Build an AWS architecture yourself, then see where incoming traffic breaks it. Watching a system fail is the lesson, so nothing stops you from running.',
              'ประกอบ AWS architecture เอง แล้วดูว่า traffic ที่เข้ามาทำให้มันพังตรงไหน การได้เห็นระบบพังคือบทเรียน จึงไม่มีอะไรห้ามคุณรัน',
            )}
          </p>
        </header>

        <SandboxShell />
      </main>
    </div>
  )
}
