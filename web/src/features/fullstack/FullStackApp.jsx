'use client'

import './styles.css'
import './diagrams.css'
import './exercises.css'
import './rewards.css'
import './lab.css'
import './site-skin.css'
import App from './App.jsx'
import { StoreProvider } from './state/store.jsx'

// The course sits under the site header like every other tool; its own
// bottom tab bar stays fixed. Lessons open as a focused full-screen layer.
export default function FullStackApp() {
  return (
    <div className="fs-root relative min-h-[calc(100svh-4rem)] md:min-h-[calc(100svh-5rem)]">
      <StoreProvider>
        <App />
      </StoreProvider>
    </div>
  )
}
