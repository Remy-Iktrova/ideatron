import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// O `vite preview` usa os mesmos cabeçalhos de segurança do site publicado
// (vercel.json), para dar para testar a CSP localmente antes de publicar.
type Regra = { source: string; headers: { key: string; value: string }[] }
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf-8')) as { headers: Regra[] }
const cabecalhos = Object.fromEntries(
  (vercel.headers.find((r) => r.source === '/(.*)')?.headers ?? []).map((h) => [h.key, h.value]),
)

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  preview: { headers: cabecalhos },
})
