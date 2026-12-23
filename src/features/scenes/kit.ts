/** Trusă de construcție: tot ce apare în scene e făcut din cutii, ca nodurile unui covor. 1 unitate ≈ 4 m. */
export const PAL = { K: '#1d231e', I: '#F3F3E9', T: '#DAD6C0', L: '#D4FA52', F: '#34634B', G: '#5E9A6F', S: '#A8C9DC', W: '#7FB0CB', B: '#b9a884', A: '#6d736c', R: '#a9562f', D: '#8d8468', E: '#c9c7b6', Y: '#e6cf8a' }
export type Tag = 'building' | 'transport' | 'green' | 'energy' | 'space' | 'tech'
export interface Opt { r?: number; t0?: number; t1?: number; tag?: Tag; lit?: boolean; mv?: [number, number, number] }
export interface Knot { x: number; y: number; z: number; w: number; h: number; d: number; c: string; r: number; t0: number; t1: number; tag?: Tag; lit: boolean; mv?: [number, number, number] }
export interface View { at: [number, number, number]; dist: number; polar: number; az: number; fov?: number }

export class Kit {
  k: Knot[] = []
  private ctx: Opt = {}
  /** Aplică opțiuni comune (perioadă, categorie) unui grup de obiecte. */
  with(o: Opt, f: () => void) { const p = this.ctx; this.ctx = { ...p, ...o }; f(); this.ctx = p; return this }
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: string, o: Opt = {}) {
    const m = { ...this.ctx, ...o }
    this.k.push({ x, y, z, w, h, d, c, r: m.r ?? 0, t0: m.t0 ?? 0, t1: m.t1 ?? 9999, tag: m.tag, lit: !!m.lit, mv: m.mv }); return this
  }
  /** Placa scenei, cu ciucuri de covor pe două laturi. */
  base(w: number, d: number, c = PAL.G, soil = PAL.D) {
    this.box(0, -0.5, 0, w, 0.5, d, soil).box(0, -0.12, 0, w, 0.12, d, c)
    for (let i = 0; i < w / 0.4; i++) for (const s of [-1, 1]) this.box(-w / 2 + 0.2 + i * 0.4, -0.5, s * (d / 2 + 0.28), 0.12, 0.12, 0.56, i % 2 ? PAL.I : PAL.F)
    return this
  }
  flat(x: number, z: number, w: number, d: number, c: string, o: Opt = {}, y = 0) { return this.box(x, y, z, w, 0.04, d, c, o) }
  tree(x: number, z: number, s = 1, o: Opt = {}) {
    const q = { tag: 'green' as Tag, ...o }
    return this.box(x, 0, z, 0.14 * s, 0.7 * s, 0.14 * s, PAL.D, q).box(x, 0.55 * s, z, 0.95 * s, 0.5 * s, 0.95 * s, PAL.F, q).box(x, 1 * s, z, 0.7 * s, 0.4 * s, 0.7 * s, PAL.G, q).box(x, 1.38 * s, z, 0.36 * s, 0.22 * s, 0.36 * s, '#7fb487', q)
  }
  shrub(x: number, z: number, o: Opt = {}) { return this.box(x, 0, z, 0.4, 0.26, 0.4, PAL.G, { tag: 'green', ...o }) }
  person(x: number, z: number, c = PAL.F, o: Opt = {}, s = 1) { return this.box(x, 0, z, 0.15 * s, 0.32 * s, 0.11 * s, c, o).box(x, 0.32 * s, z, 0.1 * s, 0.11 * s, 0.1 * s, PAL.B, o) }
  car(x: number, z: number, c: string, o: Opt = {}, along: 'x' | 'z' = 'x') {
    const q = { tag: 'transport' as Tag, ...o }, [a, b] = along === 'x' ? [1.05, 0.46] : [0.46, 1.05]
    this.box(x, 0.1, z, a, 0.2, b, c, q).box(x, 0.3, z, a * 0.55, 0.17, b * 0.86, PAL.K, q)
    for (const i of [-1, 1]) this.box(x + (along === 'x' ? i * 0.32 : 0), 0.02, z + (along === 'z' ? i * 0.32 : 0), along === 'x' ? 0.2 : 0.5, 0.17, along === 'x' ? 0.5 : 0.2, PAL.K, q)
    return this
  }
  bus(x: number, z: number, c: string, o: Opt = {}, len = 2.6, along: 'x' | 'z' = 'x') {
    const q = { tag: 'transport' as Tag, ...o }, sz = (l: number, w: number): [number, number] => (along === 'x' ? [l, w] : [w, l])
    const [a, b] = sz(len, 0.62), [e, f] = sz(len * 0.94, 0.64), [g, h] = sz(len * 0.98, 0.58)
    return this.box(x, 0.12, z, a, 0.3, b, c, q).box(x, 0.42, z, e, 0.26, f, PAL.K, q).box(x, 0.68, z, g, 0.1, h, c, q)
  }
  tram(x: number, z: number, o: Opt = {}, along: 'x' | 'z' = 'x') { for (const i of [-1, 0, 1]) this.bus(x + (along === 'x' ? i * 1.75 : 0), z + (along === 'z' ? i * 1.75 : 0), i ? PAL.L : PAL.I, o, 1.66, along); return this }
  house(x: number, z: number, w = 1.7, d = 1.3, wall = PAL.I, roof = PAL.R, o: Opt = {}) {
    const q = { tag: 'building' as Tag, ...o }
    this.box(x, 0, z, w, 0.8, d, wall, q)
    for (let i = 0; i < 4; i++) this.box(x, 0.8 + i * 0.15, z, w + 0.2, 0.15, d + 0.24 - i * 0.36, roof, q)
    for (const i of [-1, 1]) this.box(x + i * w * 0.28, 0.28, z + d / 2, 0.26, 0.32, 0.05, i < 0 ? PAL.F : PAL.S, { ...q, lit: i > 0 })
    return this.box(x, 0, z + d / 2, 0.24, 0.52, 0.06, PAL.F, q)
  }
  solarRoof(x: number, z: number, w: number, d: number, y: number, o: Opt = {}) { for (let i = 0; i < Math.floor(w / 0.42); i++) this.box(x - w / 2 + 0.24 + i * 0.42, y, z, 0.37, 0.05, d, '#29495c', { tag: 'energy', ...o }); return this }
  /** Bloc de locuințe: etaje × travee. `renew` = anul renovării: fațadă caldă, balcoane verzi, panouri. */
  block(x: number, z: number, bays: number, floors: number, d = 1.3, c = PAL.E, renew?: number, o: Opt = {}) {
    const w = bays * 0.46, h = floors * 0.4, q = { tag: 'building' as Tag, ...o }
    this.box(x, 0, z, w, h, d, c, q).box(x, h, z, w + 0.06, 0.08, d + 0.06, PAL.A, { ...q, t1: renew })
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
      const bx = x - w / 2 + 0.23 + b * 0.46, by = 0.12 + f * 0.4, on = (f * 7 + b * 3) % 5 < 2
      this.box(bx, by, z + d / 2 + 0.01, 0.24, 0.2, 0.05, on ? '#6f8fa0' : '#4d6470', { ...q, lit: on })
      if (renew && b % 2 === f % 2) this.box(bx, by - 0.08, z + d / 2 + 0.1, 0.4, 0.1, 0.2, f % 3 ? PAL.G : PAL.L, { tag: 'green', t0: renew + (f % 4) })
    }
    if (renew) { this.box(x, h, z, w + 0.1, 0.1, d + 0.1, PAL.G, { tag: 'green', t0: renew }); this.solarRoof(x, z, w * 0.8, d * 0.5, h + 0.12, { t0: renew + 1 }) }
    return this
  }
  turbine(x: number, z: number, h: number, o: Opt = {}) {
    const q = { tag: 'energy' as Tag, ...o }
    this.box(x, 0, z, 0.13, h, 0.13, PAL.I, q).box(x, h - 0.06, z, 0.2, 0.16, 0.36, PAL.I, q)
    for (let i = 0; i < 7; i++) this.box(x, h - 0.02 + i * 0.22, z + 0.2, 0.09, 0.22, 0.04, PAL.I, q).box(x - 0.2 - i * 0.19, h - 0.16 - i * 0.11, z + 0.2, 0.2, 0.1, 0.04, PAL.I, q).box(x + 0.2 + i * 0.19, h - 0.16 - i * 0.11, z + 0.2, 0.2, 0.1, 0.04, PAL.I, q)
    return this
  }
  lamp(x: number, z: number, o: Opt = {}) { return this.box(x, 0, z, 0.06, 1.15, 0.06, PAL.K, o).box(x, 1.15, z, 0.2, 0.09, 0.2, PAL.Y, { ...o, lit: true }) }
  bench(x: number, z: number, o: Opt = {}) { return this.box(x, 0.1, z, 0.6, 0.06, 0.2, PAL.B, { tag: 'space', ...o }).box(x, 0, z, 0.44, 0.1, 0.1, PAL.K, { tag: 'space', ...o }) }
  pole(x: number, z: number, o: Opt = {}) { return this.box(x, 0, z, 0.08, 2, 0.08, PAL.D, o).box(x, 1.8, z, 0.05, 0.05, 0.7, PAL.D, o) }
  dome(x: number, y: number, z: number, s: number, c: string, o: Opt = {}) { [[1, 0.24], [0.92, 0.2], [0.72, 0.18], [0.44, 0.16], [0.14, 0.4]].reduce((yy, [r, h]) => { this.box(x, yy, z, s * r, h * s, s * r, r < 0.2 ? PAL.L : c, o); return yy + h * s }, y); return this }
  bike(x: number, z: number, c = PAL.L, o: Opt = {}) { return this.box(x, 0.05, z, 0.42, 0.14, 0.05, PAL.K, { tag: 'transport', ...o }).box(x, 0.19, z, 0.13, 0.3, 0.1, c, { tag: 'transport', ...o }).box(x, 0.49, z, 0.1, 0.1, 0.1, PAL.B, { tag: 'transport', ...o }) }
}
