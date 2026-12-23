import { describe, expect, it } from 'vitest'
import { advise, BUDGET, clampTo, decode, DOMAINS, EMPTY, encode, INDICATORS, PRESET_IDS, PRESETS, simulate, used, WEIGHTS } from '../../src/features/simulator/model'
import { COLS, ROWS, weave } from '../../src/features/simulator/carpet'

describe('modelul simulatorului', () => {
  it('ponderile fiecărui indicator însumează 1', () => { for (const i of INDICATORS) expect(Object.values(WEIGHTS[i]).reduce((a, b) => a + b, 0)).toBeCloseTo(1) })
  it('scenariile prestabilite folosesc exact bugetul', () => { for (const p of PRESET_IDS) expect(used(PRESETS[p]), p).toBe(BUDGET) })
  it('scorurile rămân în 0–100, inclusiv la extreme', () => {
    for (const a of [EMPTY, ...DOMAINS.map((d) => ({ ...EMPTY, [d]: 60 })), ...Object.values(PRESETS)]) for (const v of Object.values(simulate(a).scores)) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100) }
  })
  it('fără investiții, toate scorurile sunt 0', () => expect(simulate(EMPTY).mean).toBe(0))
  it('există compromisuri: infrastructura fără mediu scade sustenabilitatea', () => {
    const a = { ...PRESETS.green, env: 5 }
    expect(simulate({ ...a, infra: 40 }).lost['infra>sustain']).toBeGreaterThan(simulate({ ...a, infra: 5 }).lost['infra>sustain'])
  })
  it('există dependențe: digitalizarea valorează mai mult cu educație', () => {
    const g = (edu: number) => simulate({ ...EMPTY, edu, digital: 20 }).scores.innovation - simulate({ ...EMPTY, edu }).scores.innovation
    expect(g(30)).toBeGreaterThan(g(0))
  })
  it('niciun scenariu prestabilit nu câștigă la toți indicatorii', () => {
    for (const p of PRESET_IDS) { const s = simulate(PRESETS[p]).scores; expect(PRESET_IDS.some((q) => q !== p && INDICATORS.some((i) => simulate(PRESETS[q]).scores[i] > s[i])), p).toBe(true) }
  })
  it('alocarea este limitată la bugetul rămas', () => {
    expect(clampTo({ ...EMPTY, edu: 60, health: 30 }, 'infra', 50)).toBe(10); expect(clampTo(EMPTY, 'edu', 999)).toBe(60); expect(clampTo(EMPTY, 'edu', -4)).toBe(0)
  })
  it('recomandarea chiar crește media cu valoarea anunțată', () => {
    const a = PRESETS.digital, r = advise(a)[0]; expect(r.kind).toBe('shift')
    expect(simulate({ ...a, [r.from!]: a[r.from!] - 5, [r.to!]: a[r.to!] + 5 }).mean - simulate(a).mean).toBeCloseTo(r.gain!)
  })
  it('linkul se decodează identic și respinge valori invalide', () => {
    expect(decode(encode(PRESETS.green))).toEqual(PRESETS.green)
    for (const bad of ['', '1-2', '99-0-0-0-0-0-0-0-0', '50-51-0-0-0-0-0-0-0', 'a-0-0-0-0-0-0-0-0', '1.5-0-0-0-0-0-0-0-0']) expect(decode(bad)).toBeNull()
  })
})
describe('covorul', () => {
  it('are un rând pentru fiecare nod și este simetric', () => {
    const r = weave(PRESETS.balanced); expect(r).toHaveLength(ROWS)
    for (const row of r) { expect(row).toHaveLength(COLS); expect([...row].reverse()).toEqual(row) }
  })
  it('lasă urzeala goală pentru bugetul nealocat', () => expect(weave({ ...EMPTY, edu: 30 }).filter((r) => r[0] === null)).toHaveLength(70))
})
