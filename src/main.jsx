import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import { MotionConfig } from 'motion/react'
import { PrefsProvider } from './lib/prefs'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <PrefsProvider>
        <MotionConfig reducedMotion="user"><App /></MotionConfig>
      </PrefsProvider>
    </HashRouter>
  </StrictMode>
)
