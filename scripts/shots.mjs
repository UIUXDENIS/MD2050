// Capturi pentru verificare: node scripts/shots.mjs <folder> [url]
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const out = process.argv[2] ?? 'docs/captures', url = process.argv[3] ?? 'http://localhost:4173/'
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const run = async (name, vp, path = '', mobile = false) => {
  const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1, reducedMotion: 'reduce', hasTouch: mobile })
  p.on('pageerror', (e) => console.log(name, 'PAGEERROR', e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(name, m.text().slice(0, 300)))
  await p.goto(url + path); await p.waitForTimeout(2500)
  await p.screenshot({ path: `${out}/${name}-1-hero.png` })
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log(name, 'OVERFLOW', over)
  for (const [i, s] of [[2, '#today'], [3, '.migr'], [4, '.power'], [5, '.life'], [6, '.ledger'], [7, '.agri'], [8, '#map'], [9, '#sim'], [10, '.results'], [11, '.poster'], [12, '#manifest'], [13, '.ask'], [14, '#sources']]) {
    await p.evaluate((q) => scrollTo(0, document.querySelector(q).getBoundingClientRect().top + scrollY - (q[0] === '#' ? 0 : 70)), s); await p.waitForTimeout(s === '#map' ? 2500 : 700)
    await p.screenshot({ path: `${out}/${name}-${i}-${s.slice(1)}.png` })
  }
  await p.close()
}
await run('d', { width: 1440, height: 900 }); await run('m', { width: 390, height: 844 }, 'ru/', true)
await b.close()
