import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import './i18n'
import { resetManifest } from './lib/dynamicManifest'
import { captureFacebookAttribution } from './lib/facebookTracking'
import App from './App.tsx'
import { ThemeProvider } from "./components/theme-provider"

resetManifest()
captureFacebookAttribution()

// Initialize DevTools in development mode
if (import.meta.env.DEV) {
  import('./dev/DevTools').then(({ initDevTools }) => {
    initDevTools();
  });
}

const queryClient = new QueryClient()

import { ToastProvider } from "@/components/ui/toast"

// ... imports

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <ToastProvider position="top-center">
            <App />
          </ToastProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </ThemeProvider>
  </StrictMode>,
)
