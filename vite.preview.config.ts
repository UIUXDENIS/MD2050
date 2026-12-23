// Un singur fișier HTML, pentru previzualizare prin dublu-clic, fără server.
import fs from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { seo } from './vite.config'
const icon = { name: 'icon-inline', transformIndexHtml: (h: string) => h.replace('/favicon.svg', `data:image/svg+xml,${encodeURIComponent(fs.readFileSync('public/favicon.svg', 'utf8'))}`) }
export default defineConfig({ plugins: [react(), seo(''), icon, viteSingleFile()], publicDir: false, build: { outDir: 'preview', target: 'es2022', assetsInlineLimit: 1e8 } })
