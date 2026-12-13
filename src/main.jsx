import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { TripProvider } from './context/TripProvider'
import './index.css'

async function startApp() {
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass' })

  createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <TripProvider>
        <App />
      </TripProvider>
    </React.StrictMode>,
  )
}

startApp()
