import { Kit, PAL, type Knot, type Opt, type View } from './kit'

const { K, I, T, L, F, G, S, W, B, A, R, D, E, Y } = PAL
export const SCENE_IDS = ['gates', 'boulevard', 'orhei', 'soroca', 'village', 'station', 'school', 'farm', 'balti', 'cahul', 'comrat'] as const
export type SceneId = (typeof SCENE_IDS)[number]
export interface SceneDef { build: () => Knot[]; view: View }
const cars = ['#8a9490', '#b8bcb0', '#5d6b73', '#c9c7b6', '#74593f']
const until = (t1: number): Opt => ({ t1 }), from = (t0: number): Opt => ({ t0 })

function cathedral(k: Kit, x: number, z: number, s = 1) {
  k.with({ tag: 'building' }, () => {
    k.box(x, 0, z, 2.6 * s, 1.5 * s, 2.6 * s, I).box(x, 1.5 * s, z, 2.8 * s, 0.14 * s, 2.8 * s, T).box(x, 1.64 * s, z, 1.35 * s, 0.6 * s, 1.35 * s, I)
    k.dome(x, 2.24 * s, z, 1.4 * s, '#8f9a98')
    for (let i = 0; i < 6; i++) k.box(x - 1 * s + i * 0.4 * s, 0, z + 1.5 * s, 0.14 * s, 1.15 * s, 0.14 * s, I)
    k.box(x, 1.15 * s, z + 1.45 * s, 2.4 * s, 0.24 * s, 0.4 * s, T).box(x, 1.39 * s, z + 1.45 * s, 1.5 * s, 0.16 * s, 0.4 * s, T).box(x, 0, z + 1.31 * s, 0.5 * s, 0.9 * s, 0.05, F)
  })
}
function arch(k: Kit, x: number, z: number, s = 1) {
  k.with({ tag: 'building' }, () => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(x + a * 0.6 * s, 0, z + b * 0.38 * s, 0.5 * s, 1.5 * s, 0.4 * s, I)
    for (const b of [-1, 1]) k.box(x, 1.18 * s, z + b * 0.38 * s, 0.75 * s, 0.32 * s, 0.4 * s, T)
    k.box(x, 1.5 * s, z, 1.9 * s, 0.16 * s, 1.3 * s, T).box(x, 1.66 * s, z, 1.6 * s, 0.5 * s, 1.05 * s, I).box(x, 2.16 * s, z, 1.75 * s, 0.12 * s, 1.2 * s, T).box(x, 1.74 * s, z + 0.54 * s, 0.36 * s, 0.36 * s, 0.04, K)
  })
}
function gatesPair(k: Kit, renew?: number, z = 0, gap = 2.3) {
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const fl = 13 - i * 2, x = s * (gap + 0.55 + i * 1.02), h = fl * 0.42
    k.with({ tag: 'building' }, () => {
      k.box(x, 0, z, 1, h, 1.7, i % 2 ? T : I).box(x, h, z, 1.04, 0.1, 1.74, A, { t1: renew })
      for (let f = 0; f < fl; f++) for (const b of [-0.24, 0.24]) k.box(x + b, 0.14 + f * 0.42, z + 0.86, 0.28, 0.2, 0.05, (f + i) % 3 ? '#52707f' : '#7f9aa6', { lit: (f * 3 + i) % 4 === 0 }).box(x, 0.02 + f * 0.42, z + 0.93, 0.96, 0.07, 0.16, E)
    })
    if (renew) { k.box(x, h, z, 1.04, 0.16, 1.74, i % 2 ? G : L, { t0: renew + i, tag: 'green' }); if (i) k.tree(x, z + 0.3, 0.55, { t0: renew + i + 1 }).k.slice(-4).forEach((b) => { b.y += h + 0.1 }); for (let f = 1; f < fl; f += 3) k.box(x, 0.09 + f * 0.42, z + 0.98, 0.9, 0.12, 0.14, G, { t0: renew + i + 2, tag: 'green' }) }
  }
}

function gates(): Knot[] {
  const k = new Kit().base(17, 13, '#86a886')
  gatesPair(k, 2033, -3.2)
  k.flat(0, 0, 4.2, 13, A).flat(-3, 1.6, 1.2, 9, E).flat(3, 1.6, 1.2, 9, E)
  for (let i = 0; i < 9; i++) for (const x of [-0.7, 0.7]) k.flat(x, -6 + i * 1.5, 0.07, 0.7, I, until(2037), 0.03)
  const c: [number, number][] = [[-1.4, 4.6], [-1.4, 2.4], [-0.1, 5.2], [-0.1, 3.1], [1.4, 3.8], [1.4, 1.4], [-1.4, 0], [0.1, 0.6], [1.4, 5.8]]
  c.forEach(([x, z], i) => k.car(x, z, cars[i % 5], until(2031 + (i % 6) * 2), 'z'))
  k.with({ tag: 'space' }, () => k.flat(0, 0, 1.7, 13, G, from(2036), 0.03).flat(-1.75, 0, 0.7, 13, '#c98f63', from(2032), 0.03))
  for (const x of [-0.45, 0.45]) k.flat(x, 0, 0.07, 13, K, { t0: 2036, tag: 'transport' }, 0.06)
  k.tram(0, 2.2, { t0: 2038, mv: [2, 2.6, 0.35] }, 'z').bus(1.5, 4.2, '#d9dccf', { t0: 2032, mv: [2, 1.2, 0.5] }, 2.2, 'z')
  for (let i = 0; i < 6; i++) { k.tree(-3, -1 + i * 1.3, 0.85 + (i % 3) * 0.15, from(2029 + i)).tree(3, -0.4 + i * 1.3, 0.8 + (i % 2) * 0.2, from(2030 + i)); k.bike(-1.75, 5 - i * 1.7, i % 2 ? L : I, { t0: 2034 + i, mv: [2, 0.8, 0.6 + i * 0.1] }) }
  for (let i = 0; i < 5; i++) k.lamp(2.25, -1 + i * 1.6).person(-2.6 - (i % 2) * 0.7, 0.2 + i * 1.2, [F, W, K, R, L][i]).person(3.4, 5 - i * 1.1, [I, F, L, W, K][i], from(2034 + i))
  k.house(-6.6, 3.4, 1.8, 1.4).house(6.6, 2.4, 1.8, 1.4, T, F).tree(-5.4, 5, 1.1).tree(5.6, 5, 1).tree(-7.2, 5.4, 0.9).tree(7.3, 4.6, 1.1).tree(-7.4, 0.6, 1)
  k.with({ tag: 'space', t0: 2040 }, () => { k.flat(-5, 1, 2.6, 1.8, Y).bench(-5, 1).bench(-4.4, 1.6) })
  return k.k
}
function boulevard(): Knot[] {
  const k = new Kit().base(19, 13, '#86a886')
  k.flat(0, -3.1, 19, 4.4, '#8fb18f').flat(0, -2.4, 1.6, 5, E)
  cathedral(k, 0, -4.2, 0.92); arch(k, 0, -0.6, 0.86)
  k.with({ tag: 'building' }, () => { k.box(-2.6, 0, -3.4, 0.9, 2.3, 0.9, I).box(-2.6, 2.3, -3.4, 1, 0.12, 1, T).box(-2.6, 2.42, -3.4, 0.6, 0.5, 0.6, I); k.dome(-2.6, 2.92, -3.4, 0.6, '#8f9a98') })
  k.flat(0, 2.4, 19, 3.4, A).flat(0, 0.45, 19, 0.6, E).flat(0, 4.7, 19, 1.3, E)
  for (let i = 0; i < 12; i++) k.flat(-8.8 + i * 1.6, 2.4, 0.8, 0.07, I, until(2036), 0.03)
  ;[[-7, 1.4], [-4.6, 1.4], [3.4, 1.4], [6.2, 1.4], [-6, 3.4], [-2.4, 3.4], [1.2, 3.4], [7.6, 3.4], [-8.4, 3.4]].forEach(([x, z], i) => k.car(x, z, cars[i % 5], until(2030 + (i % 5) * 2)))
  k.bus(-0.6, 1.5, '#b7502c', { t1: 2037, mv: [0, 1.4, 0.35] }).box(-0.6, 0.8, 1.5, 0.05, 1, 0.05, K, { t1: 2037, tag: 'transport', mv: [0, 1.4, 0.35] })
  k.with({ tag: 'transport', t1: 2038 }, () => k.box(0, 1.85, 1.42, 19, 0.025, 0.025, K).box(0, 1.85, 1.6, 19, 0.025, 0.025, K))
  k.with({ tag: 'space' }, () => { k.flat(0, 2.4, 19, 3.4, T, from(2038), 0.02).flat(0, 1.45, 19, 1, G, from(2039), 0.05).flat(0, 3.9, 19, 0.36, W, from(2042), 0.05).flat(-5.5, 2.9, 2.2, 0.8, Y, from(2041), 0.05) })
  for (const z of [1.2, 1.7]) k.flat(0, z, 19, 0.06, K, { t0: 2039, tag: 'transport' }, 0.09)
  k.tram(-3.5, 1.45, { t0: 2040, mv: [0, 3, 0.25] })
  for (let i = 0; i < 9; i++) { k.tree(-8.4 + i * 2.1, 4.8, 0.9 + (i % 3) * 0.12, i % 2 ? {} : from(2028 + i)); if (Math.abs(i - 4) > 0) k.tree(-8.4 + i * 2.1, 0.3, 0.95 + (i % 2) * 0.15); k.tree(-8.2 + i * 2, -5.4, 1.1 + (i % 3) * 0.16) }
  for (let i = 0; i < 6; i++) k.tree(-7.6 + i * 0.9 + (i > 2 ? 9 : 0), -2.6 - (i % 2) * 1.3, 1.1).tree(-7.4 + i * 2.8, 2.9, 0.62, from(2041 + (i % 3)))
  k.with({ tag: 'space', t0: 2040 }, () => { for (let i = 0; i < 6; i++) k.bench(-7.8 + i * 3, 3.4) })
  for (let i = 0; i < 7; i++) k.lamp(-8 + i * 2.7, 4.2).person(-7.6 + i * 2.3, 4.5 + (i % 2) * 0.4, [F, W, K, R, I, F, W][i]).person(-6.9 + i * 2.1, 2.5 + (i % 3) * 0.4, [L, I, F, R, W, L, K][i], from(2038 + i)).bike(-7.2 + i * 2.4, 2.15, i % 2 ? L : F, { t0: 2036 + i, mv: [0, 1.6, 0.4 + i * 0.07] })
  k.with({ tag: 'tech' }, () => { for (const x of [-4.4, 4.6]) k.box(x, 0, 4.4, 0.24, 0.95, 0.14, F, from(2034)).box(x, 0.4, 4.48, 0.18, 0.42, 0.02, L, { t0: 2034, lit: true }) })
  k.with({ tag: 'energy', t0: 2043 }, () => { for (const x of [5.6, 7.2]) { k.box(x, 0, 2.9, 0.08, 1.05, 0.08, K); for (let i = 0; i < 3; i++) k.box(x - 0.44 + i * 0.44, 1.05, 2.9, 0.4, 0.05, 1.2, '#29495c') } })
  k.block(-8, -4.2, 5, 5, 1.4, E, 2035).block(8, -4.2, 5, 6, 1.4, T, 2034)
  return k.k
}
function orhei(): Knot[] {
  const k = new Kit().base(18, 13, '#93b089')
  const hs = [0.8, 1.3, 2, 2.6, 3, 3.2, 3.2, 3.1, 2.9, 2.6, 2.2, 1.6, 1]
  hs.forEach((h, i) => { const x = -7.4 + i * 1.22; k.box(x, 0, -3.6 + Math.sin(i * 0.8) * 0.3, 1.24, h, 2.2, i % 2 ? T : '#e3dfcc', { tag: 'building' }).box(x, h, -3.6 + Math.sin(i * 0.8) * 0.3, 1.24, 0.14, 2.2, G).box(x + 0.2, 0, -2.3 + Math.sin(i * 0.8) * 0.3, 0.9, h * 0.5, 0.7, i % 2 ? '#cfcab4' : T) })
  k.with({ tag: 'building' }, () => { k.box(-1.3, 3.3, -3.5, 0.66, 1.5, 0.66, I).box(-1.3, 4.8, -3.5, 0.72, 0.1, 0.72, T); k.dome(-1.3, 4.9, -3.5, 0.6, '#6f7d79'); k.box(2.6, 3, -3.6, 1.1, 0.9, 1, I); k.dome(2.6, 3.9, -3.6, 0.8, '#6f7d79'); for (let i = 0; i < 5; i++) k.box(-2.6 + i * 0.75, 1.75, -2.38, 0.24, 0.4, 0.1, K, { lit: i % 2 === 0 }) })
  for (let i = 0; i < 26; i++) { const t = i / 25, x = -8.6 + t * 17.2, z = 0.1 + Math.sin(t * Math.PI * 1.6) * 1.5; k.box(x, -0.02, z, 0.78, 0.06, 1.15, i % 3 ? W : S); if (i % 3 === 0) k.shrub(x, z + 0.85).shrub(x + 0.3, z - 0.8, from(2030 + (i % 7))) }
  k.house(-5.6, 3.6, 1.7, 1.2, I, F).house(-2.9, 4.2, 1.6, 1.2, '#cfe0e8', B).house(5.8, 3.9, 1.7, 1.2, I, B).house(3.2, 4.6, 1.5, 1.1, T, F)
  k.flat(0.4, 3.2, 1.1, 6, '#c9bd98')
  ;[[-0.8, 3], [-0.8, 4], [-0.8, 5], [1.7, 3.4], [1.7, 4.4]].forEach(([x, z], i) => k.car(x, z, cars[i], until(2031 + i)))
  k.flat(-0.8, 4, 1.4, 3, '#b0a688', until(2035)).flat(-0.8, 4, 1.5, 3, G, { t0: 2036, tag: 'green' }, 0.02)
  for (let i = 0; i < 4; i++) k.tree(-0.9 + (i % 2) * 0.6, 3 + i * 0.7, 0.7, from(2036 + i)).tree(-7.8 + i * 0.9, 5.4 - (i % 2) * 0.8, 0.95).tree(7.4 - (i % 2), 5.4 - i * 0.8, 0.9)
  k.bus(0.4, 4.6, L, { t0: 2033, mv: [2, 0.8, 0.4] }, 1.5, 'z')
  for (let i = 0; i < 7; i++) k.box(5.6 - i * 0.62, 0.28 + i * 0.36, -1.75 - (i % 2) * 0.05, 0.7, 0.07, 0.5, B, { t0: 2034 + (i % 3), tag: 'space' }).person(-4.4 + i * 1.5, 2.6 + (i % 2) * 0.5, [F, I, L, W, K, R, I][i], i % 2 ? from(2032 + i) : {})
  k.solarRoof(-5.6, 3.95, 1.4, 0.34, 1.14, from(2031)).solarRoof(5.8, 4.25, 1.4, 0.34, 1.14, from(2032))
  k.with({ t0: 2037, tag: 'building' }, () => k.box(-3.9, 0, 1.9, 2.1, 0.5, 0.8, '#d8d2bb').box(-3.9, 0.5, 1.9, 2.2, 0.1, 0.9, G).box(-3.9, 0.12, 2.31, 1.6, 0.28, 0.04, '#6f8fa0', { lit: true }))
  return k.k
}
function fortress(k: Kit, x: number, z: number, s = 1) {
  k.with({ tag: 'building' }, () => {
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; k.box(x + Math.cos(a) * 1.9 * s, 0, z + Math.sin(a) * 1.9 * s, 0.46 * s, 1.7 * s, 0.34 * s, i % 2 ? T : '#e6e2d0', { r: -a + Math.PI / 2 }); if (i % 2) k.box(x + Math.cos(a) * 1.9 * s, 1.7 * s, z + Math.sin(a) * 1.9 * s, 0.3 * s, 0.18 * s, 0.34 * s, T, { r: -a + Math.PI / 2 }) }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + Math.PI / 2, tx = x + Math.cos(a) * 2.15 * s, tz = z + Math.sin(a) * 2.15 * s; k.box(tx, 0, tz, 1.05 * s, 2.2 * s, 1.05 * s, i ? I : '#ece8d6', { r: -a }).box(tx, 2.2 * s, tz, 1.16 * s, 0.12 * s, 1.16 * s, T, { r: -a }); [0.95, 0.7, 0.44, 0.18].forEach((w, j) => k.box(tx, (2.32 + j * 0.24) * s, tz, w * s, 0.24 * s, w * s, '#7a4a33', { r: -a })); k.box(tx + Math.cos(a) * 0.53 * s, 1.2 * s, tz + Math.sin(a) * 0.53 * s, 0.05, 0.36 * s, 0.14 * s, K, { r: -a, lit: true }) }
  })
}
function soroca(): Knot[] {
  const k = new Kit().base(18, 13, '#8fb18a')
  k.flat(0, -4.6, 18, 3.6, W).flat(0, -2.65, 18, 0.4, '#c6bd9d')
  for (let i = 0; i < 9; i++) k.flat(-8 + i * 2, -4.2 - (i % 3) * 0.7, 1.1, 0.1, S, {}, 0.04)
  fortress(k, 0, 0.6, 1.05)
  k.flat(0, 4.9, 18, 1.5, A)
  ;[[-6.6, 4.6], [-3.4, 4.6], [1.4, 5.2], [4.6, 4.6], [7.2, 5.2]].forEach(([x, z], i) => k.car(x, z, cars[i], until(2032 + i)))
  k.with({ tag: 'space' }, () => { k.flat(0, 4.9, 18, 1.5, T, from(2038), 0.02).flat(0, -2.4, 18, 0.9, B, from(2034), 0.03); for (let i = 0; i < 4; i++) k.box(4.9 + i * 0.5, 0, -0.6, 0.5, 0.16 + i * 0.17, 2.6, i % 2 ? T : E, from(2036 + (i % 2))); k.box(3.9, 0, -0.6, 0.9, 0.18, 1.8, B, from(2036)) })
  for (let i = 0; i < 7; i++) k.tree(-8 + i * 0.95, 2.8 - (i % 3) * 1.5, 0.9 + (i % 2) * 0.2, i % 2 ? from(2029 + i) : {}).tree(-7.8 + i * 2.6, 3.7, 0.8, from(2033 + (i % 4))).person(-6 + i * 2, -2.4, [F, L, I, R, W, K, F][i], from(2034 + i)).lamp(-7.5 + i * 2.5, -2.9, from(2035))
  k.house(-7, 1, 1.6, 1.2, I, F).house(7.6, 2.4, 1.6, 1.2, T, B)
  k.with({ tag: 'transport' }, () => { k.box(-5, 0.04, -4.6, 2.2, 0.26, 0.8, I, { t0: 2036, mv: [0, 2.2, 0.2] }).box(-5, 0.3, -4.6, 1.5, 0.3, 0.6, '#6f8fa0', { t0: 2036, mv: [0, 2.2, 0.2] }).box(-5, 0.6, -4.6, 1.7, 0.06, 0.7, L, { t0: 2036, mv: [0, 2.2, 0.2] }) })
  for (let i = 0; i < 4; i++) k.person(4.2 + (i % 2) * 0.4, -1.1 + i * 0.35, [L, I, F, R][i], from(2037)).person(5.4 + (i % 3) * 0.5, -1.4 + i * 0.5, [K, W, I, F][i], from(2038)).bike(-6 + i * 3.4, 4.9, i % 2 ? L : I, { t0: 2038 + i, mv: [0, 1.2, 0.4] })
  k.k.filter((b) => b.t0 >= 2037 && b.x > 4.8 && b.w < 0.2 && b.z > -1.9 && b.z < 0.8).forEach((b) => { b.y += 0.16 + Math.floor((b.x - 4.65) / 0.5) * 0.17 })
  return k.k
}
function village(): Knot[] {
  const k = new Kit().base(18, 13, '#93b57f')
  k.flat(0, 1.6, 18, 1.5, '#c2b48d').flat(0, 1.6, 18, 1.1, '#d6d2bf', { t0: 2033, tag: 'space' }, 0.02)
  k.house(-6.8, -0.6, 1.9, 1.4, '#cfe0e8', F).house(-3.4, -0.8, 1.9, 1.4, I, B).house(3.4, -0.6, 2, 1.4, I, R).house(6.9, -0.8, 1.9, 1.4, '#dfe8c9', F).house(-5, 4.6, 1.8, 1.3, I, F).house(5.2, 4.6, 1.8, 1.3, '#cfe0e8', B)
  // casa părăsită, reparată în 2030
  k.with({ tag: 'building' }, () => { k.box(0, 0, -0.9, 1.9, 0.7, 1.4, '#a49b83', until(2031)).box(-0.4, 0.7, -0.9, 1.1, 0.16, 1.5, '#6d6350', until(2031)).box(0.4, 0, -0.18, 0.3, 0.5, 0.05, K, until(2031)) })
  k.house(0, -0.9, 1.9, 1.4, I, F, from(2031))
  ;[-6.8, -3.4, 0, 3.4, 6.9].forEach((x, i) => k.solarRoof(x, (i % 2 ? -0.8 : -0.6) + 0.42, 1.5, 0.32, 1.13, from(2030 + i * 2)))
  k.with({ tag: 'building' }, () => { k.box(-1.6, 0, 3.1, 0.7, 0.42, 0.7, '#d8d2bb').box(-1.6, 0.05, 3.1, 0.5, 0.4, 0.5, W); for (const a of [-1, 1]) k.box(-1.6 + a * 0.42, 0, 3.1, 0.09, 1.2, 0.09, F); for (let i = 0; i < 3; i++) k.box(-1.6, 1.2 + i * 0.13, 3.1, 1.25 - i * 0.36, 0.13, 0.95 - i * 0.24, i % 2 ? L : F) })
  k.with({ tag: 'building' }, () => { k.box(7, 0, -4.6, 1.3, 1.5, 1.9, I).box(7, 1.5, -4.6, 1.4, 0.12, 2, T); k.dome(7, 1.62, -4.6, 0.9, F); k.box(7, 0, -3.3, 0.8, 2.3, 0.8, I); k.dome(7, 2.3, -3.3, 0.66, F) })
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) k.box(-7.8 + i * 0.95, 0, -5.8 + r * 0.72, 0.5, 0.4, 0.16, r % 2 ? G : F, { tag: 'green' }).box(-7.8 + i * 0.95, 0, -5.8 + r * 0.72, 0.05, 0.56, 0.05, D)
  for (let i = 0; i < 5; i++) k.pole(-8 + i * 4, 2.6, { t1: 2036, tag: 'energy' }).tree(1.6 + i * 0.95, -5.6 + (i % 2) * 1.2, 1).tree(-8 + i * 4, 2.75, 0.85, from(2032 + i)).tree(-8.2 + i * 4.2, 5.7, 0.95)
  k.with({ tag: 'energy', t1: 2036 }, () => k.box(0, 1.8, 2.35, 18, 0.025, 0.025, K).box(0, 1.8, 2.85, 18, 0.025, 0.025, K))
  k.car(-2.6, 1.7, cars[0], until(2034)).car(5.4, 1.5, cars[4], until(2036)).bus(2.4, 1.6, L, { t0: 2034, mv: [0, 1.6, 0.3] }, 1.7)
  k.with({ t0: 2038, tag: 'building' }, () => { k.box(1.2, 0, 4.6, 2.6, 0.95, 1.6, B); for (let i = 0; i < 3; i++) k.box(1.2, 0.95 + i * 0.16, 4.6, 2.9, 0.16, 1.9 - i * 0.55, G); for (let i = 0; i < 5; i++) k.box(0.2 + i * 0.5, 0.18, 5.42, 0.36, 0.62, 0.05, i % 2 ? L : R, { lit: i % 2 === 0 }) })
  for (let i = 0; i < 6; i++) k.box(-3.4 + (i % 3) * 0.4, 0, 4 + Math.floor(i / 3) * 0.5, 0.2, 0.17, 0.12, I).person(-6 + i * 2.5, 2.35 - (i % 2) * 1.4, [F, R, W, K, L, I][i], i > 2 ? from(2031 + i) : {})
  k.with({ tag: 'tech' }, () => k.box(-7.9, 0, 0.9, 0.08, 2.6, 0.08, I, from(2029)).box(-7.9, 2.4, 0.9, 0.3, 0.3, 0.3, L, from(2029)))
  return k.k
}
function station(): Knot[] {
  const k = new Kit().base(19, 13, '#8fa98c')
  k.with({ tag: 'building' }, () => {
    k.box(0, 0, -2.4, 7, 1.7, 1.7, '#e6d9ae').box(0, 1.7, -2.4, 7.2, 0.14, 1.9, I).box(0, 0, -2.3, 1.9, 2.4, 2.1, '#ecdfb4').box(0, 2.4, -2.3, 2.1, 0.14, 2.3, I)
    for (let i = 0; i < 3; i++) k.box(0, 2.54 + i * 0.18, -2.3, 1.8 - i * 0.5, 0.18, 1.9 - i * 0.4, F)
    for (let i = 0; i < 12; i++) if (Math.abs(i - 5.5) > 1.6) k.box(-3.1 + i * 0.564, 0.5, -1.54, 0.28, 0.72, 0.05, '#52707f', { lit: i % 2 === 0 })
    k.box(0, 0, -1.23, 0.6, 1.1, 0.06, F).box(0, 1.5, -1.23, 0.5, 0.5, 0.05, I).box(0, 1.72, -1.2, 0.05, 0.2, 0.03, K)
  })
  k.box(0, 0, -0.5, 19, 0.2, 1.3, E).box(0, 0, 3.7, 19, 0.2, 0.9, E, { t0: 2033, tag: 'space' })
  for (const z of [1.1, 2.5]) { k.flat(0, z, 19, 1.1, '#9a927c'); for (let i = 0; i < 38; i++) k.box(-9.2 + i * 0.5, 0.03, z, 0.16, 0.05, 0.9, D); for (const r of [-0.28, 0.28]) k.box(0, 0.08, z + r, 19, 0.06, 0.06, K) }
  const old: Opt = { t1: 2034, tag: 'transport' }
  k.box(-3.4, 0.2, 1.1, 3.4, 0.9, 0.7, '#5c7f5a', old).box(-3.4, 0.66, 1.1, 3.3, 0.2, 0.74, K, old).box(0.4, 0.2, 1.1, 3.6, 0.8, 0.7, '#4c6b88', old).box(0.4, 0.6, 1.1, 3.4, 0.2, 0.74, Y, old).box(4.3, 0.2, 1.1, 3.6, 0.8, 0.7, '#4c6b88', old).box(4.3, 0.6, 1.1, 3.4, 0.2, 0.74, Y, old)
  const nu: Opt = { t0: 2036, tag: 'transport', mv: [0, 2.4, 0.18] }
  for (let i = 0; i < 4; i++) k.box(-5.2 + i * 3.4, 0.2, 1.1, 3.3, 0.4, 0.72, i === 0 || i === 3 ? L : I, nu).box(-5.2 + i * 3.4, 0.6, 1.1, 3.2, 0.3, 0.74, K, nu).box(-5.2 + i * 3.4, 0.9, 1.1, 3.3, 0.16, 0.7, I, nu)
  k.with({ t0: 2035, tag: 'energy' }, () => { for (let i = 0; i < 6; i++) k.box(-8.4 + i * 3.36, 0, 1.8, 0.09, 2.5, 0.09, K).box(-8.4 + i * 3.36, 2.3, 1.8, 0.06, 0.06, 1.7, K); k.box(0, 2.1, 1.1, 19, 0.025, 0.025, K).box(0, 2.1, 2.5, 19, 0.025, 0.025, K) })
  k.with({ t0: 2037, tag: 'space' }, () => { for (let i = 0; i < 5; i++) k.box(-6 + i * 3, 0.2, 3.7, 0.1, 1.3, 0.1, F); k.box(0, 1.5, 3.7, 13.4, 0.1, 1.2, B) })
  k.with({ t0: 2039, tag: 'energy' }, () => { for (let i = 0; i < 28; i++) k.box(-6.4 + i * 0.47, 1.6, 3.7, 0.42, 0.05, 1, '#29495c') })
  // podul peste Prut, în fundal
  k.flat(0, -5.3, 19, 1.9, W).box(0, 0.75, -5.3, 14, 0.12, 0.7, K, { tag: 'building' })
  for (let i = 0; i < 15; i++) for (const z of [-5.62, -4.98]) k.box(-7 + i, 0.87, z, 0.08, 0.95, 0.08, '#8b938d', { tag: 'building' })
  for (const z of [-5.62, -4.98]) k.box(0, 1.82, z, 14.1, 0.1, 0.1, '#8b938d', { tag: 'building' })
  for (const x of [-4.6, 0, 4.6]) k.box(x, 0, -5.3, 0.6, 0.75, 0.95, T)
  for (let i = 0; i < 6; i++) k.person(-5 + i * 1.9, -0.5 + (i % 2) * 0.3, [F, K, R, W, I, F][i]).person(-4.4 + i * 1.8, 3.6 + (i % 2) * 0.24, [L, I, W, K, F, R][i], from(2037 + (i % 3))).tree(-8.6 + (i % 3) * 1.25 + (i > 2 ? 14 : 0), -3.4 + (i % 2) * 0.9, 1).tree(-8 + i * 3.2, 5.4, 0.85, from(2032 + i)).bike(4.5 + i * 0.55, 4.9, I, from(2034 + i))
  k.k.filter((b) => b.w <= 0.15 && b.d <= 0.11 && ((b.z > -0.6 && b.z < -0.1) || (b.z > 3.5 && b.z < 4)) && b.h < 0.35).forEach((b) => { b.y += 0.2 })
  return k.k
}
function school(): Knot[] {
  const k = new Kit().base(18, 13, '#93b57f')
  k.with({ tag: 'building' }, () => {
    k.box(-0.6, 0, -3.4, 11, 2.4, 1.9, '#e9e2c6').box(-0.6, 2.4, -3.4, 11.2, 0.14, 2.1, A, until(2032)).box(5.6, 0, -1.6, 2, 2.4, 3.6, '#e9e2c6').box(5.6, 2.4, -1.6, 2.2, 0.14, 3.8, A, until(2032))
    for (let f = 0; f < 2; f++) for (let i = 0; i < 13; i++) k.box(-5.6 + i * 0.77, 0.35 + f * 1.15, -2.43, 0.5, 0.66, 0.06, '#5d7f90', { lit: (i + f) % 2 === 0 }).box(-5.6 + i * 0.77, 0.2 + f * 1.15, -2.42, 0.6, 0.1, 0.12, f ? L : G, { t0: 2031 + (i % 4), tag: 'green' })
    k.box(-0.6, 0, -2.2, 1.6, 1.3, 0.6, I).box(-0.6, 0, -1.9, 0.7, 0.95, 0.05, F).box(-0.6, 1.3, -2.1, 1.8, 0.12, 0.9, T)
  })
  k.box(-0.6, 2.4, -3.4, 11.1, 0.16, 2, G, { t0: 2032, tag: 'green' }).box(5.6, 2.4, -1.6, 2.1, 0.16, 3.7, G, { t0: 2032, tag: 'green' }).solarRoof(-0.6, -3.4, 9.6, 1.1, 2.6, from(2033))
  k.flat(-1, 1.6, 12, 6, A).flat(-1, 1.6, 12, 6, '#d9cfa9', { t0: 2034, tag: 'space' }, 0.02)
  for (let i = 0; i < 4; i++) k.flat(-4 + i * 0.5, 1.4, 0.06, 3, I, until(2034), 0.03)
  for (let i = 0; i < 24; i++) k.box(-8.6 + i * 0.75, 0, 5.4, 0.07, 0.85, 0.07, K, { t1: 2033, tag: 'space' }); k.box(0, 0.7, 5.4, 17.4, 0.06, 0.05, K, { t1: 2033, tag: 'space' })
  k.car(6.6, 3.4, cars[1], until(2034)).car(6.6, 4.3, cars[3], until(2035)).car(3.6, 4.4, cars[2], until(2033))
  k.with({ t0: 2035, tag: 'space' }, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) k.box(-6 + i * 1.15, 0, 3 + j * 1.1, 0.95, 0.24, 0.7, B).box(-6 + i * 1.15, 0.24, 3 + j * 1.1, 0.8, 0.2, 0.55, (i + j) % 2 ? G : L); for (let i = 0; i < 3; i++) k.box(2.6, 0, 0.6 + i * 0.6, 3.2 - i * 0.7, 0.18 + (2 - i) * 0.18, 0.6, i % 2 ? T : E) })
  k.tree(-2.2, 0.8, 1.7, from(2030)).tree(0.4, 3.6, 1.2, from(2034)).tree(-7.6, 1, 1.2).tree(-7.6, -1, 1.1).tree(7.8, -4.4, 1.2).tree(8, 1.4, 1).tree(-7.4, -4, 1.3).tree(4.6, 4.8, 0.95, from(2036))
  k.box(0.2, 0, -1.4, 1.8, 0.12, 0.8, T, { t0: 2030, tag: 'space' }).box(1.6, 0, -1.4, 1.2, 0.06, 0.8, T, { t0: 2030, tag: 'space' })
  for (let i = 0; i < 10; i++) k.person(-5 + i * 0.95, 0.2 + ((i * 7) % 5) * 0.55, [F, R, W, L, I, K, F, R, L, W][i], i > 4 ? from(2033 + i) : {}, 0.8)
  k.with({ t0: 2040, tag: 'building' }, () => k.box(6, 0, 3.6, 2.4, 0.9, 1.7, B).box(6, 0.9, 3.6, 2.6, 0.12, 1.9, G).box(6, 0.2, 4.47, 2, 0.5, 0.04, '#6f8fa0', { lit: true }))
  return k.k
}
function farm(): Knot[] {
  const k = new Kit().base(19, 14, '#a9b977')
  for (let r = 0; r < 14; r++) { k.flat(-2.6, -6.1 + r * 0.62, 12.6, 0.3, r % 2 ? '#b9a259' : '#c9b46a', until(2034), 0.02); k.box(-2.6, 0, -6.1 + r * 0.62, 12.6, 0.24, 0.18, Y, { t1: 2034, tag: 'green' }) }
  for (let r = 0; r < 14; r++) { const t = 2034 + (r % 4); if (r % 5 === 2) for (let i = 0; i < 8; i++) k.tree(-8.2 + i * 1.6, -6.1 + r * 0.62, 0.78 + (i % 3) * 0.1, from(t)); else k.box(-2.6, 0, -6.1 + r * 0.62, 12.6, 0.16 + (r % 3) * 0.07, 0.3, [Y, G, L, F][r % 4], { t0: t, tag: 'green' }) }
  k.with({ tag: 'building' }, () => { k.box(6.6, 0, -3.6, 2.8, 1.5, 3.4, '#a9562f', until(2036)).box(6.6, 0, -3.6, 2.8, 1.5, 3.4, B, from(2036)); for (let i = 0; i < 4; i++) k.box(6.6, 1.5 + i * 0.2, -3.6, 3.1 - i * 0.7, 0.2, 3.7, A); k.box(6.6, 0, -1.88, 1.1, 1.1, 0.06, K); k.box(4.7, 0, -5.4, 0.9, 2.2, 0.9, '#c6ccc4').box(4.7, 2.2, -5.4, 0.6, 0.2, 0.6, A) })
  k.house(6.8, 3.9, 1.9, 1.4, I, F).solarRoof(6.8, 4.3, 1.5, 0.34, 1.14, from(2029))
  const tr: Opt = { t1: 2038, tag: 'transport', mv: [0, 1.6, 0.2] }
  k.box(1.6, 0.25, 1.2, 1.1, 0.4, 0.55, '#a9562f', tr).box(1.3, 0.65, 1.2, 0.5, 0.45, 0.5, K, tr); for (const a of [-1, 1]) k.box(1.2, 0, 1.2 + a * 0.38, 0.62, 0.62, 0.16, K, tr).box(2, 0, 1.2 + a * 0.34, 0.36, 0.36, 0.14, K, tr)
  for (let i = 0; i < 3; i++) k.box(-5 + i * 3.4, 0.1, -3.7 + i * 1.86, 0.5, 0.2, 0.36, L, { t0: 2039, tag: 'tech', mv: [0, 1.5, 0.3 + i * 0.1] }).box(-5 + i * 3.4, 0.3, -3.7 + i * 1.86, 0.12, 0.3, 0.12, K, { t0: 2039, tag: 'tech', mv: [0, 1.5, 0.3 + i * 0.1] })
  k.with({ t0: 2037, tag: 'energy' }, () => { for (let i = 0; i < 6; i++) { k.box(-7.8 + i * 1.7, 0, 4.4, 0.08, 1.2, 0.08, K); for (let j = 0; j < 3; j++) k.box(-7.8 + i * 1.7 + (j - 1) * 0.5, 1.2, 4.4, 0.45, 0.05, 1.5, '#29495c') } })
  for (let i = 0; i < 9; i++) k.box(-8.2 + i * 1.15, 0, 4.2 + (i % 2) * 0.6, 0.32, 0.26, 0.2, I, { t0: 2038 }).box(-8.02 + i * 1.15, 0.12, 4.2 + (i % 2) * 0.6, 0.12, 0.14, 0.12, K, { t0: 2038 })
  k.flat(3.4, 4.6, 2.6, 1.9, W, { t0: 2035, tag: 'green' }, 0.02); for (let i = 0; i < 6; i++) k.shrub(2 + i * 0.56, 5.75, from(2035)).tree(-8.6 + i * 3.4, 6.2, 0.9, from(2031 + i))
  k.person(4.6, 2.2, R).person(5.1, 2.4, F).person(4.2, 2.6, L, from(2034)).tree(8.6, 1.6, 1.2).tree(8.4, 5.8, 1.1)
  return k.k
}
function balti(): Knot[] {
  const k = new Kit().base(18, 13, '#8fa98c')
  k.flat(0, 1.2, 18, 1.5, A)
  for (let i = 0; i < 5; i++) { const x = -6.4 + i * 2.1; k.with({ tag: 'building' }, () => { k.box(x, 0, -2.6, 2.06, 1.5, 4, i % 2 ? '#d8cfb2' : '#e2dabf'); for (let j = 0; j < 4; j++) k.box(x - 0.75 + j * 0.25, 1.5, -2.6, 0.26, 0.24 + j * 0.2, 4, j === 3 ? '#6f8fa0' : T); k.box(x, 0.3, -0.58, 1.3, 0.8, 0.05, '#5d7f90', { lit: i % 2 === 0, t1: 2035 }).box(x, 0, -0.58, 1.4, 1.2, 0.08, i % 2 ? L : F, from(2035)) }); k.box(x + 0.5, 1.5, -2.6, 0.9, 0.16, 3.9, G, { t0: 2032 + i, tag: 'green' }) }
  k.with({ tag: 'building' }, () => { k.box(5.4, 0, -4.4, 0.8, 5, 0.8, '#b9684a').box(5.4, 5, -4.4, 0.95, 0.16, 0.95, I); for (let i = 0; i < 3; i++) k.box(5.4, 1.2 + i * 1.4, -4.4, 0.84, 0.2, 0.84, I) })
  for (let i = 0; i < 4; i++) k.box(5.6 + i * 0.5, 5.5 + i * 0.5, -4.4, 0.7 + i * 0.25, 0.5, 0.7 + i * 0.2, '#c3c8c4', { t1: 2033 + (i % 2), tag: 'energy' })
  k.box(5.4, 5.2, -4.4, 0.5, 0.5, 0.5, L, { t0: 2036, tag: 'energy', lit: true })
  k.block(-6.2, 4.6, 7, 6, 1.3, E, 2032).block(-2, 4.8, 6, 8, 1.3, T, 2034).block(6, 4.6, 7, 6, 1.3, E, 2036)
  k.with({ t0: 2037, tag: 'energy' }, () => { k.box(-0.4, 0.1, 2.35, 14.4, 0.2, 0.24, L); for (let i = 0; i < 6; i++) k.box(-7 + i * 2.7, 0, 2.35, 0.14, 0.12, 0.4, K) })
  ;[[-7, 0.9], [-4, 1.6], [0.6, 0.9], [4.6, 1.6], [7.6, 0.9]].forEach(([x, z], i) => k.car(x, z, cars[i], until(2032 + i * 2)))
  k.bus(-2, 1.4, L, { t0: 2033, mv: [0, 3, 0.25] }, 2.6)
  for (let i = 0; i < 7; i++) k.tree(-7.8 + i * 2.4, 0.15, 0.8, from(2031 + i)).person(-7 + i * 2.2, -0.05 + (i % 2) * 0.2, [F, K, L, W, R, I, F][i], i % 2 ? from(2035) : {}).person(-6.4 + i * 2.1, 2.9, [L, I, F, R, W, K, L][i], from(2036 + (i % 3)))
  k.with({ t0: 2039, tag: 'building' }, () => k.box(2.2, 0, 4.4, 2.6, 0.8, 1.8, B).box(2.2, 0.8, 4.4, 2.8, 0.12, 2, G).box(2.2, 0.15, 3.48, 2.2, 0.5, 0.04, '#6f8fa0'))
  return k.k
}
function cahul(): Knot[] {
  const k = new Kit().base(18, 13, '#93b57f')
  k.with({ tag: 'building' }, () => { k.box(-4.6, 0, -3.4, 5.6, 3.2, 1.7, I).box(-4.6, 3.2, -3.4, 5.7, 0.12, 1.8, A, until(2032)); for (let f = 0; f < 7; f++) for (let i = 0; i < 10; i++) k.box(-7.1 + i * 0.555, 0.16 + f * 0.44, -2.53, 0.32, 0.24, 0.05, '#5d7f90', { lit: (f + i * 2) % 3 === 0 }).box(-7.1 + i * 0.555, 0.06 + f * 0.44, -2.44, 0.5, 0.06, 0.22, i % 2 ? T : S) })
  k.box(-4.6, 3.2, -3.4, 5.7, 0.16, 1.8, L, { t0: 2032, tag: 'green' }).solarRoof(-4.6, -3.4, 4.6, 1, 3.4, from(2034))
  k.box(0.6, 0, 1.6, 7.4, 0.16, 4.4, E).box(0.6, 0.08, 1.6, 6.4, 0.1, 3.4, '#8a9a90', until(2030)).box(0.6, 0.08, 1.6, 6.4, 0.1, 3.4, W, { t0: 2030, tag: 'space' })
  for (let i = 0; i < 14; i++) k.box(-2.2 + (i * 0.83) % 5.6, 0.2 + (i % 4) * 0.35, 0.4 + ((i * 1.7) % 2.6), 0.34, 0.2, 0.34, '#f8f8f2', { t0: 2031 + (i % 3), tag: 'energy' })
  k.with({ t0: 2036, tag: 'building' }, () => { for (let i = 0; i < 5; i++) k.box(4.6 + i * 0.02, 0, -4.8 + i * 0.95, 4.6, 0.7, 0.8, '#c4d9e0').box(4.6, 0.7, -4.8 + i * 0.95, 4.6, 0.2, 0.44, '#d9e6ea').box(4.6, 0.02, -4.8 + i * 0.95, 4.3, 0.3, 0.5, G) })
  k.flat(4.6, -2.9, 5, 4.8, '#b3a77f', until(2035))
  k.with({ t0: 2038, tag: 'building' }, () => { k.box(-6.4, 0, 2.6, 2.8, 1.3, 3.2, T).box(-6.4, 1.3, 2.6, 3, 0.14, 3.4, G); for (let i = 0; i < 4; i++) k.box(-4.98, 0.3, 1.5 + i * 0.7, 0.05, 0.7, 0.4, '#5d7f90', { lit: true }) })
  k.house(-6.6, 2.8, 1.8, 1.4, '#b7ae97', D, until(2038))
  for (let i = 0; i < 8; i++) k.person(-1.8 + i * 0.75, 0.6 + (i % 3) * 0.8, [B, R, B, F, B, L, B, W][i], from(2030 + i), 0.85).tree(-8 + i * 2.2, 5.6, 0.95, i % 2 ? from(2030 + i) : {}).bench(-2.6 + i * 1, 4.2, i % 2 ? from(2031) : { t0: 9000 })
  k.car(6.6, 2, cars[0], until(2033)).car(6.6, 3, cars[2], until(2035)).car(7.8, 2.5, cars[3], until(2034)).tree(6.4, 2, 1, from(2035)).tree(7.6, 3.2, 1.2, from(2036)).bus(6.6, 4.4, L, from(2034), 1.8)
  return k.k
}
function comrat(): Knot[] {
  const k = new Kit().base(19, 13, '#b7bd7c')
  k.with({ tag: 'building' }, () => { const c = '#ecd98f'; k.box(0, 0, -1.4, 2.6, 1.8, 3, c).box(0, 1.8, -1.4, 2.8, 0.14, 3.2, I); k.box(0, 1.94, -1.6, 1.3, 0.7, 1.3, c); k.dome(0, 2.64, -1.6, 1.4, '#7f8d88'); for (const a of [-1, 1]) { k.box(a * 0.95, 1.94, -0.3, 0.6, 1.1, 0.6, c); k.dome(a * 0.95, 3.04, -0.3, 0.6, '#7f8d88') } k.box(0, 0, 0.12, 0.6, 1.1, 0.06, F); for (const a of [-1, 1]) k.box(a * 0.8, 0.6, 0.12, 0.26, 0.7, 0.05, '#52707f', { lit: true }) })
  k.flat(0, 2.2, 6, 3.4, E).flat(0, 5, 19, 1.4, A)
  k.house(-5, 2.6, 1.8, 1.3, I, F).house(5, 2.6, 1.8, 1.3, '#cfe0e8', B).house(-7.6, 2.4, 1.6, 1.3, T, B).house(7.6, 2.4, 1.6, 1.3, I, F)
  ;[-7.6, -5, 5, 7.6].forEach((x, i) => k.solarRoof(x, 2.95, 1.3, 0.32, 1.13, from(2030 + i)))
  k.turbine(-7.4, -4.6, 4.2, from(2032)).turbine(-3.6, -5.4, 4.8, from(2035)).turbine(3.8, -5.3, 4.5, from(2034)).turbine(7.8, -4.4, 5, from(2038))
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) k.box(3.4 + i * 1.5, 0.45, -3.6 + r * 1.1, 1.3, 0.06, 0.7, '#29495c', { t0: 2036 + r, tag: 'energy' }).box(3.4 + i * 1.5, 0, -3.6 + r * 1.1, 0.08, 0.46, 0.08, K, { t0: 2036 + r, tag: 'energy' }).box(3 + i * 1.5, 0, -3.1 + r * 1.1, 0.3, 0.24, 0.18, I).box(3.17 + i * 1.5, 0.1, -3.1 + r * 1.1, 0.1, 0.14, 0.12, K)
  for (let i = 0; i < 8; i++) k.box(-8.4 + (i % 4) * 1.4, 0, -3.4 + Math.floor(i / 4) * 1.3, 1.2, 0.18, 1.1, i % 2 ? Y : '#c9b46a', { tag: 'green' }).tree(-8.4 + i * 2.4, 5.95, 0.85, from(2029 + i)).person(-2.4 + i * 0.7, 1.6 + (i % 3) * 0.6, [F, L, R, I, W, K, L, F][i], i % 2 ? from(2032 + i) : {})
  ;[[-6, 4.8], [-2, 5.2], [3, 4.8], [7, 5.2]].forEach(([x, z], i) => k.car(x, z, cars[i], until(2033 + i))); k.bus(1, 5, L, { t0: 2034, mv: [0, 3, 0.25] }, 2.2)
  k.with({ t0: 2037, tag: 'building' }, () => k.box(-3.1, 0, -0.4, 2, 1.1, 1.6, I).box(-3.1, 1.1, -0.4, 2.2, 0.14, 1.8, L).box(-3.1, 0.25, 0.42, 1.6, 0.6, 0.04, '#6f8fa0', { lit: true }))
  for (let i = 0; i < 3; i++) k.tree(-1.9 + i * 1.9, 3.5, 0.75, from(2033 + i)).bench(-1.4 + i * 1.4, 2.9, from(2033))
  return k.k
}
const v = (dist: number, polar = 1.08, az = -0.5, at: View['at'] = [0, 0.8, -0.4], fov = 30): View => ({ at, dist, polar, az, fov })
export const SCENES: Record<SceneId, SceneDef> = {
  gates: { build: gates, view: v(27, 1.2, 0.34, [0, 1.6, -0.6]) }, boulevard: { build: boulevard, view: v(27, 1.13, -0.42, [0, 0.8, 0]) }, orhei: { build: orhei, view: v(27, 1.15, -0.4, [0, 1.2, -0.4]) },
  soroca: { build: soroca, view: v(25, 1.05, 0.5) }, village: { build: village, view: v(25, 1.05, -0.45, [0, 0.4, 0.2]) }, station: { build: station, view: v(26, 1.05, 0.46, [0, 0.6, -0.2]) }, school: { build: school, view: v(25, 1.02, -0.48, [0, 0.6, 0]) },
  farm: { build: farm, view: v(27, 0.98, -0.6, [0, 0.4, -0.2]) }, balti: { build: balti, view: v(27, 1.02, 0.55, [0, 1, 0]) }, cahul: { build: cahul, view: v(25, 1.02, 0.5, [0, 0.8, 0]) }, comrat: { build: comrat, view: v(28, 1.12, -0.4, [0, 1.4, -0.4]) },
}
/** Silueta Chișinăului pentru deschidere: Porțile Orașului, Arcul de Triumf și Catedrala, apropiate într-o singură imagine. */
export function skyline(): Knot[] {
  const k = new Kit(); k.box(0, -0.6, 0.6, 17, 0.6, 12, G)
  gatesPair(k, 2026, -2.6); k.flat(0, 1.4, 1.6, 10, A).flat(0, 1.4, 0.7, 10, G, {}, 0.03).tram(0, 2.6, { mv: [2, 1.4, 0.3] }, 'z')
  cathedral(k, -5, 3.6, 0.95); arch(k, 4.4, 3.2, 1); for (let i = 0; i < 7; i++) k.tree(-2.2, -0.6 + i * 1, 0.9).tree(2.2, -0.6 + i * 1, 0.9).tree(6.6 - (i % 2) * 0.6, 0.6 + i * 0.85, 1).tree(-7.4 + (i % 2) * 0.5, 0.4 + i * 0.9, 1)
  return k.k.filter((b) => b.t1 > 2050)
}
