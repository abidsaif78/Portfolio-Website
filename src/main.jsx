import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import './premium.css'
import './effects.js'
import './parallax.js'
import App from './App.jsx'

// React renders its own description; drop the build-time copy so there is only one.
document.querySelector('meta[name="description"][data-seo]')?.remove()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)
