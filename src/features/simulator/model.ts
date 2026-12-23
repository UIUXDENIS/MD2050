/**
 * Model EDUCAȚIONAL, nu economic. Toate valorile sunt ipoteze declarate, alese ca să arate
 * randamente descrescătoare, dependențe și compromisuri. Documentat în docs/SIMULATOR_MODEL.md.
 */
export const DOMAINS = ['edu', 'health', 'infra', 'energy', 'agri', 'digital', 'research', 'culture', 'env'] as const
export type DomainId = (typeof DOMAINS)[number]
export const INDICATORS = ['life', 'sustain', 'mobility', 'access', 'innovation', 'economy', 'resilience', 'inclusion'] as const
export type IndicatorId = (typeof INDICATORS)[number]
export type Allocation = Record<DomainId, number>
export type Scores = Record<IndicatorId, number>
export const BUDGET = 100
export const MAX_PER_DOMAIN = 60

export const WEIGHTS: Record<IndicatorId, Partial<Allocation>> = {
  life: { health: 0.35, env: 0.2, culture: 0.15, infra: 0.15, edu: 0.15 },
  sustain: { env: 0.4, energy: 0.4, agri: 0.1, research: 0.1 },
  mobility: { infra: 0.7, digital: 0.15, energy: 0.15 },
  access: { edu: 0.6, digital: 0.15, infra: 0.15, culture: 0.1 },
  innovation: { research: 0.45, digital: 0.3, edu: 0.25 },
  economy: { infra: 0.2, digital: 0.2, agri: 0.2, edu: 0.2, energy: 0.1, research: 0.1 },
  resilience: { energy: 0.3, agri: 0.25, health: 0.2, env: 0.25 },
  inclusion: { health: 0.3, edu: 0.3, culture: 0.2, infra: 0.2 },
}
/** `from` are nevoie de `needs`: fără el, își păstrează doar fracția `floor` din efect. */
export const SYNERGIES: { from: DomainId; needs: DomainId; floor: number }[] = [
  { from: 'digital', needs: 'edu', floor: 0.5 },
  { from: 'research', needs: 'edu', floor: 0.5 },
  { from: 'energy', needs: 'infra', floor: 0.6 },
  { from: 'agri', needs: 'env', floor: 0.6 },
  { from: 'health', needs: 'infra', floor: 0.7 },
]
/** Investiția în `cause` scade `hits`, dacă `relief` nu compensează. */
export const PRESSURES: { cause: DomainId; hits: IndicatorId; relief: DomainId; k: number }[] = [
  { cause: 'infra', hits: 'sustain', relief: 'env', k: 0.22 },
  { cause: 'agri', hits: 'sustain', relief: 'env', k: 0.18 },
  { cause: 'digital', hits: 'resilience', relief: 'energy', k: 0.14 },
  { cause: 'digital', hits: 'inclusion', relief: 'edu', k: 0.18 },
]
/** Randament descrescător: primele noduri contează cel mai mult. */
export const effect = (x: number) => 1 - Math.exp(-Math.max(0, x) / 14)

export function simulate(a: Allocation): { scores: Scores; mean: number; lost: Record<string, number> } {
  const eff = Object.fromEntries(DOMAINS.map((d) => [d, effect(a[d])])) as Allocation
  for (const s of SYNERGIES) eff[s.from] = effect(a[s.from]) * (s.floor + (1 - s.floor) * effect(a[s.needs]))
  const lost: Record<string, number> = {}
  const scores = {} as Scores
  for (const i of INDICATORS) {
    let v = Object.entries(WEIGHTS[i]).reduce((s, [d, w]) => s + w! * eff[d as DomainId], 0)
    for (const p of PRESSURES) if (p.hits === i) {
      const x = p.k * effect(a[p.cause]) * (1 - effect(a[p.relief]))
      v -= x; lost[`${p.cause}>${p.hits}`] = x * 100
    }
    scores[i] = Math.round(Math.max(0, Math.min(1, v)) * 1000) / 10
  }
  return { scores, lost, mean: INDICATORS.reduce((s, i) => s + scores[i], 0) / INDICATORS.length }
}

export const used = (a: Allocation) => DOMAINS.reduce((s, d) => s + a[d], 0)
/** Validează o valoare cerută: întreagă, în limite și în bugetul rămas. */
export function clampTo(a: Allocation, d: DomainId, want: number): number {
  const free = BUDGET - (used(a) - a[d])
  return Math.max(0, Math.min(MAX_PER_DOMAIN, free, Math.round(want)))
}

export interface Advice { kind: 'spend' | 'shift' | 'pressure' | 'limit' | 'done'; from?: DomainId; to?: DomainId; hits?: IndicatorId; gain?: number }
const STEP = 5
/** Recomandările se calculează prin simulare: ce s-ar întâmpla dacă ai muta 5 noduri. */
export function advise(a: Allocation): Advice[] {
  const now = simulate(a), out: Advice[] = [], free = BUDGET - used(a)
  if (free > 0) {
    const n = Math.min(STEP, free)
    const best = DOMAINS.filter((d) => a[d] + n <= MAX_PER_DOMAIN).map((d) => ({ d, g: simulate({ ...a, [d]: a[d] + n }).mean - now.mean })).sort((x, y) => y.g - x.g)[0]
    if (best) out.push({ kind: 'spend', to: best.d, gain: best.g })
  } else {
    let best = { f: 'edu' as DomainId, t: 'edu' as DomainId, g: 0 }
    for (const f of DOMAINS) if (a[f] >= STEP) for (const t of DOMAINS) if (t !== f && a[t] + STEP <= MAX_PER_DOMAIN) {
      const g = simulate({ ...a, [f]: a[f] - STEP, [t]: a[t] + STEP }).mean - now.mean
      if (g > best.g) best = { f, t, g }
    }
    out.push(best.g > 0.3 ? { kind: 'shift', from: best.f, to: best.t, gain: best.g } : { kind: 'done' })
  }
  const worst = PRESSURES.map((p) => ({ p, v: now.lost[`${p.cause}>${p.hits}`] })).sort((x, y) => y.v - x.v)[0]
  if (worst.v > 3) out.push({ kind: 'pressure', from: worst.p.cause, to: worst.p.relief, hits: worst.p.hits, gain: worst.v })
  const lim = SYNERGIES.map((s) => ({ s, v: effect(a[s.from]) * (1 - s.floor) * (1 - effect(a[s.needs])) })).sort((x, y) => y.v - x.v)[0]
  if (lim.v > 0.12) out.push({ kind: 'limit', from: lim.s.from, to: lim.s.needs })
  return out
}

const mk = (...v: number[]) => Object.fromEntries(DOMAINS.map((d, i) => [d, v[i]])) as Allocation
export const EMPTY = mk(0, 0, 0, 0, 0, 0, 0, 0, 0)
export const PRESETS = {
  balanced: mk(13, 13, 12, 12, 10, 9, 9, 10, 12),
  green: mk(8, 7, 8, 26, 12, 4, 7, 4, 24),
  digital: mk(18, 6, 9, 9, 4, 28, 18, 4, 4),
  connected: mk(8, 8, 34, 16, 6, 14, 3, 5, 6),
  inclusive: mk(24, 24, 13, 6, 5, 5, 3, 14, 6),
} satisfies Record<string, Allocation>
export type PresetId = keyof typeof PRESETS
export const PRESET_IDS = Object.keys(PRESETS) as PresetId[]

export const encode = (a: Allocation) => DOMAINS.map((d) => a[d]).join('-')
export function decode(s: string | null | undefined): Allocation | null {
  const v = (s ?? '').split('-').map(Number)
  if (v.length !== DOMAINS.length || v.some((n) => !Number.isInteger(n) || n < 0 || n > MAX_PER_DOMAIN) || v.reduce((x, y) => x + y, 0) > BUDGET) return null
  return mk(...v)
}
