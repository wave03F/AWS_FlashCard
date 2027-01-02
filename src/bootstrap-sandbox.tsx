import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SkyBackground } from './components/layout/SkyBackground'
import { LanguageProvider } from './i18n/LanguageProvider'
import SandboxPage from './pages/SandboxPage'

/**
 * Mounts only the Architecture Sandbox. It does not need the router or any
 * course data (only the small language provider, so it follows the site's EN/TH choice), so opening
 * /sandbox directly never downloads the rest of the site. The sky (sun and
 * clouds) is the same as on every other page.
 */
export function mountSandbox(container: HTMLElement): void {
  createRoot(container).render(
    <StrictMode>
      <LanguageProvider>
        <SkyBackground />
        <SandboxPage />
      </LanguageProvider>
    </StrictMode>,
  )
}
