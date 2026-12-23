// Măsoară LCP, CLS și timpul blocat, cu procesor încetinit de 4× și rețea „Fast 4G".
import { chromium } from '@playwright/test'
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const [n, w, h, seen] of [['desktop, prima vizită', 1440, 900, 0], ['desktop, revenire', 1440, 900, 1], ['mobil, prima vizită', 390, 844, 0], ['mobil, revenire', 390, 844, 1]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }), c = await p.context().newCDPSession(p)
  await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 1.1e6, uploadThroughput: 4e5 })
  if (w < 500) await c.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  if (seen) await p.addInitScript(() => sessionStorage.setItem('md2050:intro', '1'))
  await p.addInitScript(() => { window.__m = { lcp: 0, cls: 0, el: '' }; new PerformanceObserver((l) => l.getEntries().forEach((e) => { __m.lcp = e.startTime; __m.el = e.element?.tagName })).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) __m.cls += e.value })).observe({ type: 'layout-shift', buffered: true }) })
  await p.goto('http://localhost:4173/'); await p.waitForTimeout(12000)
  console.log(n, await p.evaluate(() => ({ ...__m, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, kb: Math.round(performance.getEntriesByType('resource').reduce((s, r) => s + r.encodedBodySize, 0) / 1024) })))
  await p.close()
}
await b.close()
