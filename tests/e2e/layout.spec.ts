import { expect, test } from '@playwright/test'
/** Lățimile cerute, în trei limbi, plus telefon în landscape: fără depășiri, fără text tăiat. */
test.beforeEach(({ page }, i) => { void page; test.skip(i.project.name !== 'desktop', 'rulează o singură dată') })
for (const [w, h] of [[360, 760], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080], [844, 390]]) test(`${w}×${h}`, async ({ page }) => {
  test.setTimeout(120_000); await page.setViewportSize({ width: w, height: h }); await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const l of ['', 'en/', 'ru/']) {
    await page.goto(`/${l}`); await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 1.6) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 90)) } }); await page.waitForTimeout(500)
    const r = await page.evaluate(() => { const vis = (e: Element) => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && getComputedStyle(e).visibility !== 'hidden' }
      return { over: document.documentElement.scrollWidth - innerWidth, out: [...document.querySelectorAll('main h1,main h2,main h3,main p,main strong,main button,main dd,main label')].filter((e) => vis(e) && !e.closest('.scroll,.labels,.pyear,.cityname,.dstage,.sr,.cubg')).filter((e) => { const b = e.getBoundingClientRect(); return b.right > innerWidth + 1 || b.left < -1 || (e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).display !== 'inline') }).map((e) => `${e.closest('section')?.id}: ${e.textContent!.slice(0, 40)}`) } })
    expect(r, l || 'ro').toEqual({ over: 0, out: [] })
  }
})
