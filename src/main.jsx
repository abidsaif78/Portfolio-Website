import { createElement, lazy, Suspense, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import './premium.css'
import './effects.js'
import './parallax.js'
import App from './App.jsx'
import {LanguageProvider} from './context/LanguageContext'
import {demos} from './data/prototypes'

// React renders its own description; drop the build-time copy so there is only one.
document.querySelector('meta[name="description"][data-seo]')?.remove()

const launcher = lazy(() => import('./components/demos/Launcher'))
const params = new URLSearchParams(location.search)
const app = Object.keys(demos).find(key => params.has(key))
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      {app || params.has('apps')
        ? <LanguageProvider><Suspense fallback="Loading…">{createElement(launcher,{app})}</Suspense></LanguageProvider>
        : <App />}
    </HelmetProvider>
  </StrictMode>,
)
