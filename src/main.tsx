import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import { PwaBanners } from './components/PwaBanners.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <PwaBanners register={registerSW} />
  </StrictMode>,
)
