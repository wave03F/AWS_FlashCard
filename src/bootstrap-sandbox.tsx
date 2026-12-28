import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SkyBackground } from './components/layout/SkyBackground'
import SandboxPage from './pages/SandboxPage'

/**
 * Mounts only the Architecture Sandbox. It does not need the router, the language provider or any
 * course data, so opening /sandbox directly never downloads the rest of the site. The sky (sun and
 * clouds) is the same as on every other page.
 */
export function mountSandbox(container: HTMLElement): void {
  createRoot(container).render(
    <StrictMode>
      <SkyBackground />
      <SandboxPage />
    </StrictMode>,
  )
}
