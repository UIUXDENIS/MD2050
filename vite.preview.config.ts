// Un singur fișier HTML, pentru previzualizare prin dublu-clic, fără server.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { seo } from './vite.config'
export default defineConfig({ plugins: [react(), seo(''), viteSingleFile()], publicDir: false, build: { outDir: 'preview', target: 'es2022', assetsInlineLimit: 1e8 } })
