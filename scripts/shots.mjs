// Capturi: node scripts/shots.mjs <folder> <lățime> <înălțime> [limbă] [selectori]
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const [out = 'docs/captures', w = '1440', h = '900', lang = '', only = ''] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce', hasTouch: +w < 800 })
p.on('pageerror', (e) => console.log('PAGEERROR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 300)))
await p.goto(`http://localhost:4173/${lang}`); await p.waitForTimeout(2500)
const list = only ? only.split(',') : ['#top', '#today', '#cities', '.citytabs', '#portal', '#mobility', '.street', '#compare', '#energy', '.enimg', '#edu', '.week', '#agri', '.fieldw', '#economy', '.ecsplit', '#health', '#culture', '#map', '#sim', '.savelist', '.results', '.rel', '.poster', '#day', '#ora-1', '#capsule', '.capg', '#manifest', '#sources']
let i = 0
for (const s of list) {
  await p.evaluate((q) => { const e = document.querySelector(q); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - (q[0] === '#' && q !== '#ora-1' ? 0 : 75), behavior: 'instant' }) }, s); await p.waitForTimeout(1100)
  await p.evaluate((q) => { const e = document.querySelector(q); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - (q[0] === '#' && q !== '#ora-1' ? 0 : 75), behavior: 'instant' }) }, s); await p.waitForTimeout(/top|portal|map/.test(s) ? 2200 : 500)
  await p.screenshot({ path: `${out}/${String(i++).padStart(2, '0')}-${s.slice(1)}.png` })
}
console.log('overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await b.close()
