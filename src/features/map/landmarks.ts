import type { CityId } from '../../data/cities'

/** Cutie locală: centru x,z; bază y; lățime, înălțime, adâncime; culoare; rotație. Unități: 1 ≈ lățimea unui sector de oraș. */
export type Box = [x: number, y: number, z: number, w: number, h: number, d: number, color: string, rot?: number]
const I = '#F3F3E9', L = '#D4FA52', F = '#34634B', S = '#A8C9DC', K = '#101410', G = '#5E9A6F', T = '#DAD9C6'

const tree = (x: number, z: number, s = 1, y = 0): Box[] => [[x, y, z, 0.14 * s, 0.2 * s, 0.14 * s, F], [x, y + 0.1 * s, z, 0.1 * s, 0.24 * s, 0.1 * s, G]]
const turbine = (x: number, z: number, h: number): Box[] => [[x, 0, z, 0.06, h, 0.06, I], [x, h - 0.03, z + 0.05, 0.9, 0.05, 0.03, I], [x, h - 0.45, z + 0.05, 0.05, 0.9, 0.03, I]]

function chisinau(): Box[] {
  const b: Box[] = []
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { // Porțile Orașului, cu terase-livadă
    const h = 2.5 - i * 0.32, x = s * (0.42 + i * 0.25)
    b.push([x, 0, 0, 0.24, h, 0.42, i % 2 ? T : I], [x, h, 0, 0.24, 0.06, 0.42, i % 2 ? G : L])
    for (let f = 0; f < Math.floor(h / 0.32); f++) b.push([x, 0.14 + f * 0.32, 0.215, 0.14, 0.1, 0.02, F])
  }
  b.push([0, 0, 0.7, 0.34, 0.03, 3.2, K], [0, 0.03, 0.9, 0.05, 0.08, 0.5, L], [0, 0.03, 1.8, 0.05, 0.08, 0.5, L])
  for (let i = 0; i < 9; i++) b.push([-1.9 + i * 0.47, 0, -1.15, 0.36, 0.5 + ((i * 37) % 5) * 0.16, 0.36, i % 3 ? I : T], [-1.9 + i * 0.47, 0.5 + ((i * 37) % 5) * 0.16, -1.15, 0.36, 0.05, 0.36, i % 2 ? G : L])
  // catedrala și clopotnița
  b.push([-1.35, 0, 1.25, 0.6, 0.4, 0.6, I], [-1.35, 0.4, 1.25, 0.36, 0.18, 0.36, T], [-1.35, 0.58, 1.25, 0.24, 0.14, 0.24, K], [-0.8, 0, 1.25, 0.16, 0.85, 0.16, I], [-0.8, 0.85, 1.25, 0.1, 0.12, 0.1, K])
  for (let i = 0; i < 8; i++) b.push(...tree(0.75 + (i % 4) * 0.34, 1 + Math.floor(i / 4) * 0.42, 1.2))
  return b
}
function balti(): Box[] {
  const b: Box[] = []
  for (let i = 0; i < 4; i++) b.push([-0.9 + i * 0.6, 0, 0, 0.55, 0.42, 0.9, T], [-1.05 + i * 0.6, 0.42, 0, 0.25, 0.2, 0.9, S], [-0.78 + i * 0.6, 0.42, 0, 0.25, 0.08, 0.9, L])
  b.push([1.3, 0, -0.5, 0.2, 1.5, 0.2, I], [1.3, 1.5, -0.5, 0.2, 0.08, 0.2, L], [-1, 0, -1, 0.5, 1.1, 0.3, I], [-0.3, 0, -1, 0.5, 0.85, 0.3, T], [0.4, 0, -1, 0.5, 1.25, 0.3, I])
  for (let i = 0; i < 6; i++) b.push(...tree(-1.1 + i * 0.42, 0.9))
  return b
}
function orhei(): Box[] {
  const b: Box[] = [] // creasta de calcar cu clopotnița deasupra peșterii
  for (let i = 0; i < 9; i++) { const h = [0.3, 0.5, 0.75, 0.95, 1.05, 1.05, 0.9, 0.6, 0.35][i]; b.push([-1.2 + i * 0.3, 0, -0.3 + (i % 2) * 0.06, 0.3, h, 0.7, i % 2 ? T : I], [-1.2 + i * 0.3, h, -0.3, 0.3, 0.05, 0.7, G]) }
  b.push([0, 1.1, -0.3, 0.2, 0.55, 0.2, I], [0, 1.65, -0.3, 0.12, 0.16, 0.12, K], [0.45, 1.05, -0.3, 0.3, 0.25, 0.25, I])
  for (let i = 0; i < 4; i++) b.push([-0.7 + i * 0.4, 0.35, 0.07, 0.1, 0.16, 0.02, K])
  for (let i = 0; i < 12; i++) { const a = Math.PI * (i / 11); b.push([Math.cos(a) * 1.4, 0, 0.45 + Math.sin(a) * 0.8, 0.3, 0.05, 0.22, S]) }
  return b
}
function cahul(): Box[] {
  const b: Box[] = [[0, 0, 0, 1.5, 0.12, 1.1, I], [0, 0.12, 0, 1.2, 0.03, 0.8, S], [-1.15, 0, -0.2, 0.5, 0.9, 1.1, I], [-1.15, 0.9, -0.2, 0.5, 0.06, 1.1, L]]
  for (let i = 0; i < 4; i++) b.push([-0.3 + i * 0.4, 0, -0.95, 0.36, 0.3, 0.5, S], [-0.3 + i * 0.4, 0.3, -0.95, 0.2, 0.1, 0.5, I])
  for (let i = 0; i < 5; i++) b.push([-0.4 + i * 0.2, 0.3 + (i % 3) * 0.28, 0.1 - (i % 2) * 0.2, 0.07, 0.1, 0.07, I])
  for (let i = 0; i < 6; i++) b.push(...tree(-0.9 + i * 0.4, 0.95))
  return b
}
function soroca(): Box[] {
  const b: Box[] = []
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; b.push([Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8, 0.27, 0.7, 0.14, i % 2 ? T : I, -a + Math.PI / 2]) }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; b.push([Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9, 0.42, 1.05, 0.42, I, -a], [Math.cos(a) * 0.9, 1.05, Math.sin(a) * 0.9, 0.3, 0.16, 0.3, K, -a], [Math.cos(a) * 0.9, 1.21, Math.sin(a) * 0.9, 0.14, 0.12, 0.14, L, -a]) }
  b.push([0, 0, 0, 0.6, 0.08, 0.6, L])
  for (let i = 0; i < 6; i++) b.push(...tree(-1.3 + i * 0.5, 1.35))
  return b
}
function ungheni(): Box[] {
  const b: Box[] = [[0, 0, 0, 3.2, 0.04, 0.9, S], [0, 0.5, -0.1, 3.4, 0.07, 0.3, K]]
  for (let i = 0; i < 9; i++) for (const z of [-0.25, 0.05]) b.push([-1.6 + i * 0.4, 0.57, z, 0.05, 0.42, 0.04, I])
  for (const z of [-0.25, 0.05]) b.push([0, 0.99, z, 3.3, 0.06, 0.05, I])
  for (const x of [-0.8, 0.8]) b.push([x, 0, -0.1, 0.24, 0.5, 0.42, T])
  b.push([-0.5, 0.58, -0.1, 0.5, 0.26, 0.2, L], [0.05, 0.58, -0.1, 0.5, 0.26, 0.2, L], [0, 0.26, 0.5, 3.4, 0.05, 0.18, L])
  for (let i = 0; i < 4; i++) b.push(...tree(-1.9, -0.7 + i * 0.4), ...tree(1.9, -0.7 + i * 0.4))
  return b
}
function comrat(): Box[] {
  const b: Box[] = [[0, 0, 0, 0.7, 0.42, 0.5, '#E9E6B8'], [0, 0.42, 0, 0.32, 0.2, 0.32, '#E9E6B8'], [0, 0.62, 0, 0.24, 0.16, 0.24, F], [-0.45, 0, 0, 0.18, 0.85, 0.18, '#E9E6B8'], [-0.45, 0.85, 0, 0.12, 0.14, 0.12, F]]
  b.push(...turbine(-1.3, -0.8, 1.7), ...turbine(0.4, -1.2, 2), ...turbine(1.5, -0.6, 1.6))
  for (let i = 0; i < 6; i++) b.push([-0.9 + (i % 3) * 0.6, 0.14, 0.8 + Math.floor(i / 3) * 0.4, 0.5, 0.04, 0.24, S], [-0.9 + (i % 3) * 0.6, 0, 0.8 + Math.floor(i / 3) * 0.4, 0.05, 0.14, 0.05, K])
  return b
}
export const LANDMARKS: Record<CityId, () => Box[]> = { chisinau, balti, orhei, cahul, soroca, ungheni, comrat }
export const LANDMARK_SCALE: Record<CityId, number> = { chisinau: 0.78, balti: 0.62, orhei: 0.62, cahul: 0.62, soroca: 0.62, ungheni: 0.58, comrat: 0.62 }
