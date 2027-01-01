'use client'

import './styles.css'
import './diagrams.css'
import './exercises.css'
import './rewards.css'
import './lab.css'
import './site-skin.css'
import App from './App.jsx'
import { StoreProvider } from './state/store.jsx'

// Shares the learning frame with the other courses; lessons open as a focused full-screen layer.
export default function FullStackApp() {
  return (
    <StoreProvider>
      <App />
    </StoreProvider>
  )
}
