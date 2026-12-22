import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Contagem de acessos (Vercel Web Analytics): só no site publicado, sem
// cookies e sem nada visível na página. Os números ficam no painel da
// Vercel (projeto ideatron, aba Analytics). O script é servido pelo próprio
// domínio, então a CSP do vercel.json já permite.
if (import.meta.env.PROD) {
  const s = document.createElement('script')
  s.defer = true
  s.src = '/_vercel/insights/script.js'
  document.head.appendChild(s)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
