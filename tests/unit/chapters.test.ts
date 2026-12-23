import { describe, expect, it } from 'vitest'
import { validate, slot } from '../../src/features/capsule/api'
import { capacity, coverage, energyDay, fieldYield, greedy, MEAN_MW, MIXED, MONO, STEPS, STREET_NOW, STREET_THEN } from '../../src/features/chapters/models'
import { presence } from '../../src/features/scenes/Diorama'
import { SCENE_IDS, SCENES } from '../../src/features/scenes/scenes'
import { SHOTS } from '../../src/features/scenes/views'
import { compose, toSvg } from '../../src/features/simulator/poster'
import { INDICATORS, PRESETS, simulate } from '../../src/features/simulator/model'
import { CELLS } from '../../src/features/map/geo'
import fs from 'node:fs'
import ro from '../../src/locales/ro.json'
import en from '../../src/locales/en.json'
import ru from '../../src/locales/ru.json'

const keys = (o: object, p = ''): string[] => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [p + k]))
describe('limbi', () => {
  it('au aceleași chei, inclusiv în liste', () => { expect(keys(en)).toEqual(keys(ro)); expect(keys(ru).sort()).toEqual(keys(ro).sort()) })
  it('au aceleași variabile în fiecare text', () => { const get = (o: object, k: string) => k.split('.').reduce<unknown>((a, b) => (a as Record<string, unknown>)[b], o) as string, vars = (s: string) => (s.match(/{{\w+}}/g) ?? []).sort().join(); for (const k of keys(ro)) if (typeof get(ro, k) === 'string') { expect(vars(get(en, k)), k).toBe(vars(get(ro, k))); expect(vars(get(ru, k)), k).toBe(vars(get(ro, k))) } })
})
describe('scene', () => {
  it('fiecare scenă se schimbă între 2026 și 2050 și păstrează ceva neschimbat', () => { for (const id of SCENE_IDS) { const k = SCENES[id].build(); expect(k.filter((x) => Math.abs(presence(x, 2050) - presence(x, 2026)) > 0.5).length, id).toBeGreaterThan(20); expect(k.filter((x) => presence(x, 2026) === 1 && presence(x, 2050) === 1).length, id).toBeGreaterThan(40) } })
  it('în 2026 nu apare nimic din viitor, iar în 2050 totul e complet', () => { for (const id of SCENE_IDS) for (const k of SCENES[id].build()) { if (k.t0 > 2026) expect(presence(k, 2026)).toBe(0); if (k.t0 > 0 && k.t0 < 8000 && k.t1 > 9000) expect(presence(k, 2050), `${id} ${k.t0}`).toBeGreaterThan(0.95) } })
  it('toate imaginile există, în ambele mărimi', () => { for (const id of Object.keys(SHOTS)) for (const s of ['', '-s']) expect(fs.existsSync(`src/assets/scenes/${id}${s}.webp`), id + s).toBe(true) })
})
describe('modelele capitolelor', () => {
  it('strada din scenariu duce mai mulți oameni pe aceeași lățime', () => { expect(STREET_NOW).toHaveLength(STREET_THEN.length); expect(capacity(STREET_THEN)[0]).toBeGreaterThan(capacity(STREET_NOW)[1]) })
  it('consumul mediu este cel din datele BNS (4.111.963 MWh / 8760 h)', () => { expect(MEAN_MW).toBeCloseTo(469.4, 1); const d = energyDay({ solar: 0, wind: 0, store: 0, flex: 0, cloud: false, calm: false }); expect(d.need.reduce((a, b) => a + b) / 24).toBeCloseTo(MEAN_MW); expect(d.share).toBe(0) })
  it('energia: stocarea ajută seara, norii și lipsa vântului scad acoperirea', () => { const q = { solar: 2000, wind: 600, store: 0, flex: 0, cloud: false, calm: false }, s = energyDay(q).share; expect(energyDay({ ...q, store: 4000 }).share).toBeGreaterThan(s); expect(energyDay({ ...q, cloud: true }).share).toBeLessThan(s); expect(energyDay({ ...q, calm: true }).share).toBeLessThan(s); expect(energyDay({ solar: 3000, wind: 2000, store: 8000, flex: 0.3, cloud: false, calm: false }).share).toBeLessThanOrEqual(1) })
  it('energia: consumul mutat nu dispare', () => { const sum = (f: number) => energyDay({ solar: 0, wind: 0, store: 0, flex: f, cloud: false, calm: false }).need.reduce((a, b) => a + b); expect(sum(0.3)).toBeCloseTo(sum(0)) })
  it('câmpul amestecat pierde în anii buni și câștigă pe secetă', () => { expect(fieldYield(MIXED, false)).toBeLessThan(fieldYield(MONO, false)); expect(fieldYield(MIXED, true)).toBeGreaterThan(fieldYield(MONO, true)) })
  it('cei 100 de lei însumează 100', () => expect(STEPS.reduce((a, b) => a + b)).toBe(100))
  it('acoperirea medicală: 0 fără centre, iar așezarea propusă e mai bună decât una la întâmplare', () => { expect(coverage([])).toBe(0); expect(coverage(greedy(5))).toBeGreaterThan(coverage(CELLS.slice(0, 5))); expect(coverage(greedy(5))).toBeLessThan(1) })
})
describe('capsula', () => {
  it('respinge linkuri, date personale, spam și lungimi greșite', () => { expect(validate('scurt')).toBe('short'); expect(validate('a b '.repeat(80))).toBe('long'); expect(validate('Vezi https://exemplu.com acum')).toBe('link'); expect(validate('Sună-mă la 069 123 456 diseară')).toBe('personal'); expect(validate('Scrie-mi la ana@exemplu.md te rog')).toBe('personal'); expect(validate('aaaaaaaaaaaaaaaaaa')).toBe('spam'); expect(validate('da da da da da da da da da da da da')).toBe('spam') })
  it('acceptă mesaje normale, inclusiv cu ani', () => { expect(validate('Să pot veni acasă cu trenul, nu cu trei autobuze, în 2050.')).toBeNull(); expect(validate('Скамейка в тени у Днестра.')).toBeNull() })
  it('primele 480 de noduri nu se suprapun', () => { for (const n of [480, 896]) expect(new Set(Array.from({ length: 480 }, (_, i) => slot(i, n))).size).toBe(480) })
})
describe('posterele', () => {
  const t = { title: 'Moldova mea\nîn 2050', name: 'Ana <&>', note: 'n', font: 'Space Grotesk Variable', indicators: Object.fromEntries(INDICATORS.map((i) => [i, i])) as never }, a = PRESETS.balanced, s = simulate(a).scores
  it('toate combinațiile rămân în cadru', () => { for (const f of ['post', 'story', 'wide'] as const) for (const c of ['carpet', 'medal', 'threads'] as const) { const p = compose(a, s, t, f, c); expect(p.ops.length).toBeGreaterThan(500); for (const o of p.ops) if (o.k === 'r') { expect(o.x).toBeGreaterThanOrEqual(-0.01); expect(o.y).toBeGreaterThanOrEqual(-0.01); expect(o.x + o.w).toBeLessThanOrEqual(p.w + 0.01); expect(o.y + o.h).toBeLessThanOrEqual(p.h + 0.01) } } })
  it('SVG-ul protejează numele introdus', async () => { const x = await toSvg(compose(a, s, t, 'post', 'carpet'), false, false); expect(x).toContain('Ana &lt;&amp;&gt;'); expect(x).not.toContain('Ana <') })
})
