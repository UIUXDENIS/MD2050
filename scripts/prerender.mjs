// După `vite build`: scrie conținutul fiecărei limbi direct în HTML.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
const out = path.resolve('node_modules/.ssr')
await build({ configFile: false, base: process.env.VITE_BASE || '/', plugins: [react()], logLevel: 'error', publicDir: false, build: { ssr: 'src/entry-server.tsx', outDir: out, assetsDir: 'assets', emptyOutDir: true, rollupOptions: { output: { entryFileNames: 'entry.mjs', assetFileNames: 'assets/[name]-[hash][extname]' } } } })
const { render } = await import(path.join(out, 'entry.mjs'))
const files = fs.readdirSync('dist/assets')
for (const l of ['ro', 'en', 'ru']) {
  const f = `dist/${l === 'ro' ? '' : l + '/'}index.html`; let html = await render(l)
  const miss = [...html.matchAll(/\/assets\/([\w.-]+)/g)].map((m) => m[1]).filter((x) => !files.includes(x)); if (miss.length) throw new Error(`Resurse lipsă la pre-randare: ${[...new Set(miss)].slice(0, 5)}`)
  html = html.replace(/<link rel="preload"[^>]*>/g, '')
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)); console.log(f, Math.round(html.length / 1024) + ' kB de conținut')
}
