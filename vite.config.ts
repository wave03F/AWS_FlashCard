import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite config: client-only SPA served on the default port 5173.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
  },
  // Every page is a lazy chunk and main.tsx imports almost nothing, so the dev server would only find
  // these libraries when a page first asks for them, re-bundle and reload mid-navigation ("Failed to
  // fetch dynamically imported module"). Listing them makes the dev server bundle them at start.
  optimizeDeps: {
    include: ['react', 'react/jsx-dev-runtime', 'react-dom', 'react-dom/client', 'react-router', 'react-router-dom', '@xyflow/react'],
  },
  build: {
    // Keep the AWS service icons as separate files so the 128 SVGs are fetched
    // on demand instead of being base64-inlined into the main bundle.
    assetsInlineLimit: (filePath) => (/[\\/]aws-icons[\\/]/.test(filePath) ? false : undefined),
  },
})
