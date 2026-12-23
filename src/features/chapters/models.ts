import { CELLS, project, type Cell } from '../map/geo'
import { HOURS_YEAR, last, POWER } from '../../data/indicators'

/* ---- Mobilitate: capacitatea unei benzi de circa 3 m, oameni/oră (NACTO, Transit Street Design Guide) ---- */
export const LANE = { car: [600, 1600], bus: [4000, 8000], tram: [10000, 25000], bike: [7500, 7500], walk: [9000, 9000], tree: [0, 0] } as const
export type Mode = keyof typeof LANE
export const MODES_ORDER = Object.keys(LANE) as Mode[]
export const STREET_NOW: Mode[] = ['walk', 'car', 'car', 'car', 'car', 'car', 'car', 'walk']
export const STREET_THEN: Mode[] = ['walk', 'tree', 'bike', 'tram', 'tram', 'car', 'tree', 'walk']
export const capacity = (s: Mode[]) => s.reduce<[number, number]>(([a, b], m) => [a + LANE[m][0], b + LANE[m][1]], [0, 0])

/* ---- Energie: 24 de ore, MW ---- */
export const MEAN_MW = last(POWER).used / HOURS_YEAR
const SHAPE = [0.76, 0.71, 0.69, 0.68, 0.7, 0.78, 0.92, 1.05, 1.1, 1.08, 1.06, 1.05, 1.04, 1.02, 1.01, 1.03, 1.1, 1.2, 1.28, 1.3, 1.24, 1.13, 1.0, 0.86], SUM = SHAPE.reduce((a, b) => a + b, 0) / 24
const SUN = (h: number) => (h > 6 && h < 18 ? 0.72 * Math.sin(((h - 6) / 12) * Math.PI) ** 1.3 : 0)
const WIND = (h: number) => 0.32 + 0.1 * Math.cos(((h - 21) / 24) * Math.PI * 2)
export interface EnergyIn { solar: number; wind: number; store: number; flex: number; cloud: boolean; calm: boolean }
export function energyDay(q: EnergyIn) {
  let need = SHAPE.map((s) => (s / SUM) * MEAN_MW)
  const eve = [17, 18, 19, 20, 21], noon = [10, 11, 12, 13, 14], moved = eve.reduce((s, h) => s + need[h] * q.flex, 0)
  need = need.map((v, h) => (eve.includes(h) ? v * (1 - q.flex) : noon.includes(h) ? v + moved / 5 : v))
  const sun = need.map((_, h) => q.solar * SUN(h) * (q.cloud ? 0.25 : 1)), wind = need.map((_, h) => q.wind * WIND(h) * (q.calm ? 0.12 : 1))
  let level = 0, batt = need.map(() => 0), waste = 0
  for (let day = 0; day < 3; day++) { waste = 0; batt = need.map((n, h) => { const d = sun[h] + wind[h] - n; if (d >= 0) { const c = Math.min(d, (q.store - level) / 0.9); level += c * 0.9; waste += d - c; return 0 } const o = Math.min(-d, level); level -= o; return o }) }
  const cover = need.map((n, h) => Math.min(n, sun[h] + wind[h] + batt[h])), gap = need.map((n, h) => n - cover[h]), worst = gap.indexOf(Math.max(...gap))
  return { need, sun: sun.map((s, h) => Math.min(s, need[h])), wind: wind.map((w, h) => Math.min(w, Math.max(0, need[h] - sun[h]))), batt, cover, waste, worst, gap: gap[worst], share: cover.reduce((a, b) => a + b, 0) / need.reduce((a, b) => a + b, 0) }
}

/* ---- Agricultură: câmp 10 × 6 ---- */
export type Crop = 'grain' | 'legume' | 'tree' | 'water'
export const CROPS: Crop[] = ['grain', 'legume', 'tree', 'water']
export const F_COLS = 10, F_ROWS = 6
const YIELD: Record<Crop, [number, number]> = { grain: [10, 3], legume: [6, 4], tree: [4, 4], water: [0, 0] }
export function plotYield(f: Crop[], i: number, dry: boolean) {
  const c = i % F_COLS, r = Math.floor(i / F_COLS), n = [c > 0 && i - 1, c < F_COLS - 1 && i + 1, r > 0 && i - F_COLS, r < F_ROWS - 1 && i + F_COLS].filter((x): x is number => x !== false).map((x) => f[x])
  let v = YIELD[f[i]][dry ? 1 : 0]
  if (f[i] === 'grain' || f[i] === 'legume') { if (dry) v += Math.min(4, (n.includes('tree') ? 2 : 0) + (n.includes('water') ? 2 : 0)); if (f[i] === 'grain' && n.includes('legume')) v += 1 }
  return v
}
export const fieldYield = (f: Crop[], dry: boolean) => f.reduce((s, _, i) => s + plotYield(f, i, dry), 0)
export const MONO: Crop[] = Array.from({ length: F_COLS * F_ROWS }, () => 'grain')
export const MIXED: Crop[] = MONO.map((_, i) => { const c = i % F_COLS, r = Math.floor(i / F_COLS); return r === 3 && (c === 2 || c === 7) ? 'water' : c % 4 === 1 ? 'tree' : (r + c) % 3 === 0 ? 'legume' : 'grain' })

/* ---- Economie: 100 de lei, împărțiți ipotetic pe etape ---- */
export const STEPS = [15, 20, 15, 12, 8, 20, 10]

/* ---- Sănătate: acoperire pe celulele reale ale hărții ---- */
export const RADIUS_KM = 40
const near = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z) * 10 <= RADIUS_KM
export const covered = (hubs: { x: number; z: number }[]) => CELLS.map((c) => hubs.some((h) => near(c, h)))
export const coverage = (hubs: { x: number; z: number }[]) => covered(hubs).filter(Boolean).length / CELLS.length
export function greedy(n: number): Cell[] {
  const left = new Set(CELLS), out: Cell[] = [], cand = CELLS.filter((c) => c.c % 3 === 0 && c.r % 3 === 0)
  for (let i = 0; i < n; i++) { let best = cand[0], b = -1; for (const c of cand) { let k = 0; for (const x of left) if (near(c, x)) k++; if (k > b) { b = k; best = c } } out.push(best); for (const x of [...left]) if (near(best, x)) left.delete(x) }
  return out
}
export const at = (p: [number, number]) => { const [x, z] = project(p); return { x, z } }
