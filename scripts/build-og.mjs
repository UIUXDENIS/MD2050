// Carduri de distribuire 1200×630, randate din scena reală. Cere serverul de preview pornit.
import { chromium } from '@playwright/test'
import fs from 'node:fs'
fs.mkdirSync('public/og', { recursive: true })
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const l of ['ro', 'en', 'ru']) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
  await p.goto(`http://localhost:4173/${l === 'ro' ? '' : l + '/'}`)
  await p.addStyleTag({ content: '.tools,.cur,.hero-foot,.hero .btn,.edge,.thread{display:none!important}.brand svg{height:2.2rem!important}.hero{min-height:0!important}.hero-copy{bottom:2.4rem!important;width:44vw!important}.hero-copy p{margin-bottom:0!important}.hero h1{font-size:3.9rem!important}' })
  await p.waitForTimeout(2500); await p.screenshot({ path: `public/og/md2050-${l}.png` }); await p.close()
}
await b.close()
