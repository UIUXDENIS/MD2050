import fs from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const LANGS = ['ro', 'en', 'ru'] as const
/** Meta, Open Graph, hreflang și sitemap. Adresele absolute apar doar dacă VITE_SITE_URL este setat, ca să nu publicăm un domeniu inventat. */
export function seo(site: string): Plugin {
  const at = (l: string) => `${site}/${l === 'ro' ? '' : l + '/'}`
  return {
    name: 'md2050-seo',
    transformIndexHtml: { order: 'pre', handler(html, ctx) {
      const l = LANGS.find((x) => x !== 'ro' && ctx.path.includes(`/${x}/`)) ?? 'ro'
      const m = JSON.parse(fs.readFileSync(`src/locales/${l}.json`, 'utf8')).meta
      const abs = site ? `<link rel="canonical" href="${at(l)}" />${LANGS.map((x) => `<link rel="alternate" hreflang="${x}" href="${at(x)}" />`).join('')}<link rel="alternate" hreflang="x-default" href="${at('ro')}" /><meta property="og:url" content="${at(l)}" /><meta property="og:image" content="${site}/og/md2050-${l}.png" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: 'MD.2050', description: m.desc, inLanguage: l, url: at(l), creator: { '@type': 'Organization', name: 'DEN Studio' } })}</script>` : ''
      return html.replace('<!--seo-->', `<title>${m.title}</title><meta name="description" content="${m.desc}" /><meta name="theme-color" content="#A8C9DC" /><link rel="icon" href="/favicon.svg" type="image/svg+xml" /><meta property="og:type" content="website" /><meta property="og:title" content="${m.title}" /><meta property="og:description" content="${m.desc}" /><meta name="twitter:card" content="summary_large_image" />${abs}`)
    } },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}` })
      if (site) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + LANGS.map((l) => `<url><loc>${at(l)}</loc></url>`).join('') + '</urlset>\n' })
    },
  }
}
export default defineConfig(({ mode }) => ({
  plugins: [react(), seo((loadEnv(mode, process.cwd()).VITE_SITE_URL ?? '').replace(/\/$/, ''))],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 700, rollupOptions: { input: { ro: 'index.html', en: 'en/index.html', ru: 'ru/index.html' } } },
}))
