import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const calm = (p: Page) => p.emulateMedia({ reducedMotion: 'reduce' })
/** Derulează până la capitol și așteaptă încărcarea codului lui. */
async function open(page: Page, id: string, ready: string) { for (let i = 0; i < 25; i++) { await page.evaluate((x) => document.getElementById(x)?.scrollIntoView({ behavior: 'instant' }), id); await page.waitForTimeout(200); const r = await page.evaluate((s) => { const e = document.querySelector(s); return !!e && Object.keys(e).some((k) => k.startsWith('__reactProps')) }, ready); if (r && i > 3) return } throw new Error(`Capitolul ${id} nu a devenit activ`) }

test('introducerea: mesaj vizibil imediat, sărire, reluare, derulare liberă', async ({ page }) => {
  await page.goto('/'); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); await expect(page.getByRole('link', { name: 'Explorează viitorul' })).toBeVisible()
  const skip = page.getByRole('button', { name: 'Sari peste introducere' }); await expect(skip).toBeVisible()
  await page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' })); expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300); await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await skip.click(); const replay = page.getByRole('button', { name: 'Reia introducerea' }); await expect(replay).toBeVisible(); await replay.click(); await expect(skip).toBeVisible(); await skip.click()
  await page.reload(); await expect(replay).toBeVisible(); await expect(skip).toHaveCount(0)
})
test('cuprinsul duce la capitole, iar Escape îl închide', async ({ page }) => {
  await calm(page); await page.goto('/'); const b = page.locator('.burger'); await b.click(); await expect(page.locator('#nav a')).toHaveCount(17); await page.keyboard.press('Escape'); await expect(page.locator('#nav')).toBeHidden(); await expect(b).toBeFocused()
  for (const [n, id] of [['Portalul temporal', 'portal'], ['Capsula timpului', 'capsule'], ['Sănătate', 'health']]) { await b.click(); await page.locator('#nav').getByRole('link', { name: n }).click(); await expect.poll(() => page.evaluate((x) => Math.abs(document.getElementById(x)!.getBoundingClientRect().top), id), { timeout: 15000 }).toBeLessThan(140) }
})
test('linkuri directe către limbă și secțiune', async ({ page }) => {
  await calm(page); await page.goto('/ru/#energy'); await expect(page.locator('html')).toHaveAttribute('lang', 'ru'); await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('energy')!.getBoundingClientRect().top)), { timeout: 15000 }).toBeLessThan(140)
})
test('schimbarea limbii actualizează și capitolele neîncărcate, fără a pierde scenariul', async ({ page }) => {
  await calm(page); await page.goto('/?s=20-20-20-20-5-5-5-5-0'); const L = (n: string) => page.locator('.langs').getByRole('button', { name: n }).click()
  await page.waitForTimeout(600); await L('EN'); await expect(page).toHaveURL(/\/en\/\?s=20-20/); await expect(page.locator('#sim-t')).toHaveText('Build your Moldova.'); await expect(page.locator('#man-t')).toContainText('It begins today'); await expect(page.locator('#s-edu')).toHaveValue('20')
  await L('RU'); await expect(page.locator('#cap-t')).toContainText('Молдове 2050'); await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
})
test('portalul temporal: an, loc, tastatură și redare', async ({ page }) => {
  await calm(page); await page.goto('/#portal'); await open(page, 'portal', '.prange input'); const r = page.locator('.prange input'), y = page.locator('.pyear')
  await page.locator('.ticks').getByRole('button', { name: '2035' }).click(); await expect(y).toHaveText('2035'); await expect(page.locator('.ptext')).toContainText('Blocurile din spate')
  await r.focus(); await page.keyboard.press('ArrowRight'); await expect(y).toHaveText('2036'); await page.keyboard.press('End'); await expect(y).toHaveText('2050')
  await page.locator('#portal').getByRole('button', { name: 'Un sat moldovenesc' }).click(); await expect(page.locator('.ptext')).toContainText('lumini în toate casele'); await expect(page.locator('.pstage')).toHaveClass(/live/, { timeout: 20000 })
  await page.getByRole('button', { name: 'Pornește timpul' }).click(); await expect(y).toHaveText('2030', { timeout: 8000 }); await page.getByRole('button', { name: 'Oprește timpul' }).click()
})
test('comparatorul: mouse sau atingere, tastatură, opt locuri', async ({ page }) => {
  await calm(page); await page.goto('/#compare'); await open(page, 'compare', '.ba input'); const p = () => page.locator('.ba').evaluate((e) => parseFloat((e as HTMLElement).style.getPropertyValue('--p'))), i = page.locator('.ba input')
  await page.locator('.ba').scrollIntoViewIfNeeded(); const b = (await page.locator('.ba').boundingBox())!, vy = Math.max(b.y + 90, 120); await page.mouse.click(b.x + b.width * 0.25, vy); expect(await p()).toBeLessThan(35); await page.mouse.click(b.x + b.width * 0.8, vy); expect(await p()).toBeGreaterThan(65)
  await i.focus(); const a = await p(); await page.keyboard.press('ArrowLeft'); expect(await p()).not.toBe(a)
  const names = page.locator('.banav button'); await expect(names).toHaveCount(8); for (let k = 0; k < 8; k++) { await names.nth(k).click(); await expect.poll(() => page.locator('.ba img').evaluateAll((x) => x.every((e) => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth > 0))).toBe(true) }
})
test('experiențele din capitole răspund', async ({ page }) => {
  await calm(page); await page.goto('/#cities'); await open(page, 'cities', '.citytabs button'); await page.getByRole('tab', { name: 'Comrat' }).click(); await expect(page.locator('.citytxt')).toContainText('19,1 mii'); await page.keyboard.press('ArrowRight'); await expect(page.getByRole('tab', { name: 'Chișinău' })).toBeFocused()
  await open(page, 'mobility', '.lane'); const cap = page.locator('.capa strong'), c0 = await cap.textContent(); await page.locator('.lane').nth(1).click(); await expect(cap).not.toHaveText(c0!)
  await open(page, 'energy', '.enctl input'); const o = page.locator('.enout strong'), e0 = await o.textContent(); await page.locator('.enctl input').nth(1).fill('2000'); await expect(o).not.toHaveText(e0!)
  await open(page, 'edu', '.week li button'); for (const k of [3, 4, 5]) await page.locator('.week li button').nth(k).click(); await page.locator('.week li button').nth(6).click(); await expect(page.locator('.week .msg')).toContainText('Săptămâna e plină')
  await open(page, 'agri', '.plots button'); await page.getByRole('button', { name: 'Câmp amestecat' }).click(); await page.getByRole('button', { name: 'An secetos' }).click(); await expect(page.locator('.fout div.on')).toContainText('303')
  await open(page, 'economy', '.chain button'); await page.locator('.chain button').nth(2).click(); await expect(page.locator('.stay')).toContainText('35 lei')
  await open(page, 'health', '.hmap svg'); await page.locator('.hmap svg').scrollIntoViewIfNeeded(); await page.locator('#health').getByRole('button', { name: 'Cahul' }).click(); await expect(page.locator('.hub')).toHaveCount(1); await page.locator('#health').getByRole('button', { name: 'Arată o așezare' }).click(); await expect(page.locator('.hub')).toHaveCount(5)
  await open(page, 'culture', '.quarter button'); const q = page.locator('.quarter button').nth(1); await page.locator('.inks button').nth(4).click(); await q.scrollIntoViewIfNeeded(); await q.click(); await expect(q).toHaveAttribute('aria-label', /Carbon/)
})
test('harta: orașe, straturi, tur tematic, 2D, legătura din capitolul Orașe', async ({ page }) => {
  await calm(page); await page.goto('/#map'); await open(page, 'map', '.picks button'); const m = page.locator('#map'), h = page.locator('.city h3')
  await m.locator('.picks').getByRole('button', { name: 'Soroca' }).click(); await expect(h).toHaveText('Soroca'); await expect(page.locator('.city > img')).toBeVisible(); await page.getByRole('button', { name: 'Orașul următor' }).click(); await expect(h).toHaveText('Ungheni')
  await page.getByRole('button', { name: 'Toată țara' }).click(); await m.locator('.picks').getByRole('button', { name: 'Energie', exact: true }).click(); await expect(m.locator('.legend .real')).toHaveCount(2); await expect(m.locator('.legend .concept')).toHaveCount(3)
  await m.locator('.tours').getByRole('button', { name: 'Calea ferată' }).click(); await expect(h).toHaveText('Bălți'); await expect(h).toHaveText('Orhei', { timeout: 15000 }); await page.getByRole('button', { name: 'Oprește turul' }).click()
  await m.getByRole('button', { name: '2D', exact: true }).click(); const g = page.locator('.flatmap').getByRole('button', { name: 'Cahul' }); await g.focus(); await page.keyboard.press('Enter'); await expect(h).toHaveText('Cahul')
})
test('pierderea contextului WebGL: mesaj, apoi revenire', async ({ page }) => {
  await calm(page); await page.goto('/#map'); await open(page, 'map', '.picks button'); await expect(page.locator('.labels button').first()).toBeVisible({ timeout: 20000 }); await page.waitForTimeout(600)
  const px = () => page.evaluate(() => new Promise<number>((ok) => { requestAnimationFrame(() => { const c = document.querySelector<HTMLCanvasElement>('.stage canvas')!, t = document.createElement('canvas'); t.width = t.height = 40; const x = t.getContext('2d')!; dispatchEvent(new Event('resize')); requestAnimationFrame(() => { x.drawImage(c, 0, 0, 40, 40); ok(new Set(x.getImageData(0, 0, 40, 40).data).size) }) }) }))
  void px
  await page.evaluate(() => { const g = document.querySelector<HTMLCanvasElement>('.stage canvas')!.getContext('webgl2')!, x = g.getExtension('WEBGL_lose_context')!; (window as never as { x: unknown }).x = x; x.loseContext() }); await expect(page.locator('.lostmsg')).toBeVisible()
  await page.evaluate(() => (window as never as { x: { restoreContext(): void } }).x.restoreContext()); await expect(page.locator('.lostmsg')).toHaveCount(0); await page.waitForTimeout(900)
  const shot = await page.locator('.stage').screenshot(); expect(shot.length).toBeGreaterThan(60_000) // o scenă goală are doar câțiva kB
})
test('simulatorul: buget, scenarii multiple, comparație, link, PNG și SVG', async ({ page }) => {
  await calm(page); await page.goto('/#sim'); await open(page, 'sim', '#s-edu')
  await page.getByRole('button', { name: 'Golește covorul' }).click(); await page.locator('#s-edu').fill('60'); await page.locator('#s-health').fill('60'); await expect(page.locator('#s-health')).toHaveValue('40'); await expect(page.getByText('Bugetul e epuizat')).toBeVisible()
  await page.getByLabel('Numele scenariului').fill('Oameni întâi'); await page.getByRole('button', { name: 'Salvează pe dispozitiv' }).click(); await page.locator('.ctrl .presets').getByRole('button', { name: 'Moldova verde' }).click(); await page.getByRole('button', { name: 'Salvează pe dispozitiv' }).click()
  const l = page.locator('.savelist li'); await expect(l).toHaveCount(2); await expect(l.first()).toContainText('Oameni întâi'); await expect(l.first().locator('time')).not.toBeEmpty(); await l.first().getByRole('button', { name: /Deschide/ }).click(); await expect(page.locator('#s-edu')).toHaveValue('60')
  await page.locator('.cmpw').getByRole('button', { name: 'Oameni întâi' }).click(); await page.locator('.cmpw').getByRole('button', { name: 'Moldova digitală' }).click(); await expect(page.locator('.scores thead th')).toHaveCount(5); await page.locator('.cmpw').getByRole('button', { name: 'Moldova conectată' }).click(); await expect(page.locator('.scores thead th')).toHaveCount(5)
  await page.waitForTimeout(500); expect(page.url()).toContain('s=60-40-0'); await page.reload(); await open(page, 'sim', '#s-edu'); await expect(page.locator('#s-edu')).toHaveValue('60'); await expect(l).toHaveCount(2); await l.nth(1).getByRole('button', { name: /Șterge/ }).click(); await expect(l).toHaveCount(1)
  for (const [f, ext] of [['Descarcă PNG', 'png'], ['Descarcă SVG', 'svg']]) { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: f }).click()]); expect(d.suggestedFilename()).toBe(`MD2050-post-ro.${ext}`) }
})
test('povestea: alegerile schimbă textul și recapitularea', async ({ page }) => {
  await calm(page); await page.goto('/#day'); await open(page, 'day', '.dhead nav button'); await expect(page.locator('.recap')).toHaveCount(0); await page.getByRole('button', { name: 'Urcă pe navetă' }).click(); await expect(page.locator('#ora-1 .res')).toContainText('bunicul lui Mihai'); await page.getByRole('button', { name: 'Ia microbuzul' }).click(); await expect(page.locator('#ora-1 .res')).toContainText('Ajunge prima'); await expect(page.locator('.recap li')).toHaveText(['A ajuns devreme și a avut un moment al ei.'])
})
test('capsula: mod local declarat, validare, nod, card, ștergere', async ({ page }) => {
  await calm(page); await page.goto('/#capsule'); await open(page, 'capsule', '#cap-msg'); await expect(page.getByText('Mod local')).toBeVisible(); await expect(page.locator('.kn')).toHaveCount(0); const s = page.getByRole('button', { name: 'Țese mesajul' })
  await page.locator('#cap-msg').fill('Sună-mă la 069 123 456'); await s.click(); await expect(page.locator('#cap-e')).toContainText('telefon'); await page.locator('#cap-msg').fill('O bancă la umbră, lângă gară.'); await s.click(); await expect(page.locator('.kn')).toHaveCount(1)
  await page.reload(); await open(page, 'capsule', '#cap-msg'); const k = page.locator('.kn'); await expect(k).toHaveCount(1); await k.focus(); await page.keyboard.press('Enter'); const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Descarcă cardul' }).click()]); expect(d.suggestedFilename()).toContain('.png'); await page.getByRole('button', { name: 'Scoate nodul' }).click(); await expect(k).toHaveCount(0)
})
test('fără WebGL: imagini, hartă 2D și portal utilizabil', async ({ page }) => {
  await page.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return /webgl/.test(t) ? null : (o as (...x: unknown[]) => unknown).call(this, t, ...a) } as never })
  await page.goto('/#map'); await open(page, 'map', '.picks button'); await expect(page.locator('.flatmap')).toBeVisible(); await expect(page.getByText('nu poate afișa harta 3D')).toBeVisible(); await open(page, 'portal', '.prange input'); await page.locator('.ticks').getByRole('button', { name: '2050' }).click(); await expect(page.locator('.pstill .then')).toHaveCSS('opacity', '1')
})
test('fără JavaScript, conținutul editorial este în pagină', async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto('http://localhost:4173/en/'); for (const s of ['Before 2050', 'Seven towns', 'Move time', 'Out of 100 students, 44', 'Ana is ten years old today', 'It begins today']) await expect(p.getByText(s).first()).toBeAttached(); expect((await p.locator('main').innerText()).length).toBeGreaterThan(12_000); await c.close()
})
for (const path of ['/', '/en/', '/ru/']) test(`accesibilitate ${path}`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); await calm(page); await page.goto(path)
  for (const [id, r] of [['today', '.people button'], ['cities', '.citytabs button'], ['portal', '.prange input'], ['mobility', '.lane'], ['compare', '.ba input'], ['energy', '.enctl input'], ['edu', '.week li button'], ['agri', '.plots button'], ['economy', '.chain button'], ['health', '.hmap svg'], ['culture', '.quarter button'], ['map', '.picks button'], ['sim', '#s-edu'], ['day', '.dhead nav button'], ['capsule', '#cap-msg']]) await open(page, id, r)
  const a = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze(); expect(a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.target} ${n.any[0]?.message ?? n.all[0]?.message ?? ''}`).join(' | ')}`)).toEqual([]); expect(errors).toEqual([])
})
