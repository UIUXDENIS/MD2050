// Randează imaginile conceptuale în src/assets/scenes/*.webp. node scripts/render-scenes.mjs [filtru] [lumini] [scară]
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
const [f = '', n = '40', k = '1', out = 'src/assets/scenes'] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const s = await createServer({ configFile: false, server: { port: 5199 }, logLevel: 'error' }); await s.listen()
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage()
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)))
await p.goto('http://localhost:5199/tools/render.html'); await p.waitForFunction(() => window.shoot)
for (const id of (await p.evaluate(() => window.shots)).filter((x) => new RegExp(f).test(x))) {
  const t = Date.now(), u = await p.evaluate(([i, a, c]) => window.shoot(i, a, c), [id, +n, +k]), tmp = `/tmp/${id}.png`
  fs.writeFileSync(tmp, Buffer.from(u.split(',')[1], 'base64')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-c:v', 'libwebp', '-quality', '80', `${out}/${id}.webp`]); console.log(id, ((Date.now() - t) / 1000).toFixed(1) + 's', Math.round(fs.statSync(`${out}/${id}.webp`).size / 1024) + 'kB')
}
await b.close(); await s.close()
