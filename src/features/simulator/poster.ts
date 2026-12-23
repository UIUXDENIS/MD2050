import manExt from '@fontsource-variable/manrope/files/manrope-latin-ext-wght-normal.woff2?url'
import manCyr from '@fontsource-variable/manrope/files/manrope-cyrillic-wght-normal.woff2?url'
import man from '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url'
import sgExt from '@fontsource-variable/space-grotesk/files/space-grotesk-latin-ext-wght-normal.woff2?url'
import sg from '@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?url'
import { wordmark } from '../../brand/logo'
import { COLS, ROWS, weave } from './carpet'
import { INDICATORS, type Allocation, type IndicatorId, type Scores } from './model'

export const FORMATS = { post: [1080, 1350], story: [1080, 1920], wide: [1200, 628] } as const
export type Format = keyof typeof FORMATS
export const COMPS = ['carpet', 'medal', 'threads'] as const
export type Comp = (typeof COMPS)[number]
export interface PosterText { title: string; name: string; indicators: Record<IndicatorId, string>; note: string; font: string }
type Op = { k: 'r'; x: number; y: number; w: number; h: number; f: string } | { k: 't'; x: number; y: number; s: string; z: number; f: string; w: number; b: number; ls?: number; a?: 'end'; max?: number } | { k: 'p'; d: string; x: number; y: number; z: number; f: string }

const I = '#F3F3E9', K = '#101410', F = '#34634B'
/** Desenul covorului într-o zonă dată. Toate compozițiile folosesc aceleași 100 de rânduri de buget. */
function art(a: Allocation, sc: Scores, comp: Comp, x: number, y: number, w: number, h: number): Op[] {
  const rows = weave(a), out: Op[] = [], cell = (cx: number, cy: number, cw: number, ch: number, f: string) => out.push({ k: 'r', x: cx, y: cy, w: cw, h: ch, f })
  const runs = (get: (i: number) => string | null, n: number, put: (from: number, to: number, c: string) => void) => { let s = 0; while (s < n) { const c = get(s); let e = s; while (e < n && get(e) === c) e++; if (c) put(s, e, c); s = e } }
  if (comp === 'carpet') { const cw = w / COLS, ch = h / ROWS; rows.forEach((r, j) => runs((i) => r[i], COLS, (p, q, c) => cell(x + p * cw, y + j * ch, (q - p) * cw, ch, c))) }
  if (comp === 'medal') { // romb concentric: primul domeniu în inimă, ultimul la margine
    const N = 101, m = 50, s = Math.min(w, h) / N, x0 = x + (w - N * s) / 2, y0 = y + (h - N * s) / 2, mid = (COLS - 1) / 2
    for (let j = 0; j < N; j++) runs((i) => { const d = Math.abs(i - m) + Math.abs(j - m); return d >= 50 ? null : rows[d * 2][mid + ((i - m) - (j - m) + 200) % 2 + Math.abs(Math.abs(i - m) - Math.abs(j - m))] ?? rows[d * 2][mid] }, N, (p, q, c) => cell(x0 + p * s, y0 + j * s, (q - p) * s, s, c))
  }
  if (comp === 'threads') { // covorul întors: fiecare nod de buget e un fir vertical; firele atârnă cât scorul mediu al indicatorilor
    const band = h * 0.5, cw = w / ROWS, n = 58, ch = band / n, mean = INDICATORS.map((i) => sc[i] / 100)
    for (let r = 0; r < ROWS; r++) { runs((i) => rows[r][i + 25], n, (p, q, c) => cell(x + r * cw, y + p * ch, cw, (q - p) * ch, c)); const c = rows[r][COLS >> 1]; if (c) { const g = mean[Math.min(7, Math.floor((r / ROWS) * 8))], len = (h - band) * (0.12 + 0.86 * g) * (0.9 + ((r * 7) % 10) / 100), col = rows[r].find((v) => v && v !== I) ?? F; cell(x + (r + 0.32) * cw, y + band, cw * 0.36, len, col); cell(x + (r + 0.12) * cw, y + band + len, cw * 0.76, cw * 0.9, col === '#D4FA52' ? K : col) } }
  }
  return out
}
export function compose(a: Allocation, sc: Scores, t: PosterText, fmt: Format, comp: Comp): { w: number; h: number; ops: Op[] } {
  const [w, h] = FORMATS[fmt], ops: Op[] = [{ k: 'r', x: 0, y: 0, w, h, f: comp === 'medal' ? '#A8C9DC' : I }], lines = t.title.split('\n'), wide = fmt === 'wide', cap = t.font.startsWith('Manrope') ? 0.61 : 0.585
  const fit = (max: number, top: number) => Math.min(top, ...lines.map((l) => max / (l.length * cap)))
  const stats = (x: number, y: number, cols: number, dx: number, dy: number, z: number) => INDICATORS.forEach((id, i) => { const px = x + (i % cols) * dx, py = y + Math.floor(i / cols) * dy; ops.push({ k: 't', x: px, y: py, s: String(Math.round(sc[id])), z, f: 'Manrope Variable', w: z * 1.6, b: 750 }, { k: 't', x: px + z * 1.5, y: py - 1, s: t.indicators[id], z: z * 0.66, f: 'Manrope Variable', w: 0, b: 620, max: dx - z * 1.95 }) })
  const mark = (x: number, y: number, lw: number) => { const z = lw / wordmark.w; ops.push({ k: 'p', d: wordmark.d, x, y, z, f: K }, { k: 'p', d: wordmark.dot, x: x + wordmark.dotX * z, y: y + wordmark.dotY * z, z, f: F }) }
  if (wide) {
    ops.push(...art(a, sc, comp, 620, comp === 'medal' ? 24 : 0, 580, comp === 'medal' ? 580 : h)); const z = fit(520, 92)
    lines.forEach((l, i) => ops.push({ k: 't', x: 40, y: 40 + z * 0.8 + i * z * 0.96, s: l, z, f: t.font, w: 0, b: 700, ls: -0.045 })); if (t.name) ops.push({ k: 't', x: 40, y: 70 + z * 1.9 + 20, s: t.name, z: 24, f: 'Manrope Variable', w: 0, b: 650, max: 520 })
    stats(40, 344, 2, 276, 42, 27); ops.push({ k: 't', x: 40, y: 594, s: t.note, z: 14, f: 'Manrope Variable', w: 0, b: 520, max: 360 }); mark(430, 574, 156)
  } else {
    const st = fmt === 'story', y0 = st ? 220 : 40, z = fit(1000, st ? 138 : 124), top = y0 + z * 2.05 + (st ? 50 : 24), foot = st ? 430 : 176, ah = h - top - foot
    lines.forEach((l, i) => ops.push({ k: 't', x: 36, y: y0 + z * 0.8 + i * z * 0.94, s: l, z, f: t.font, w: 0, b: 700, ls: -0.045 })); if (t.name) ops.push({ k: 't', x: 1044, y: y0 - (st ? 34 : -24), s: t.name, z: 30, f: 'Manrope Variable', w: 0, b: 700, a: 'end', max: 500 })
    ops.push(...art(a, sc, comp, 0, top, w, ah)); const by = h - foot
    if (st) { stats(36, by + 62, 2, 510, 52, 38); ops.push({ k: 't', x: 36, y: by + 290, s: t.note, z: 21, f: 'Manrope Variable', w: 0, b: 520, max: 700 }); mark(806, by + 262, 238) } else { stats(36, by + 44, 4, 254, 44, 32); ops.push({ k: 't', x: 36, y: h - 24, s: t.note, z: 19, f: 'Manrope Variable', w: 0, b: 520, max: 780 }); mark(844, h - 52, 200) }
  }
  return { w, h, ops }
}
export async function toCanvas(cv: HTMLCanvasElement, p: ReturnType<typeof compose>) {
  await Promise.all([...new Set(p.ops.flatMap((o) => (o.k === 't' ? [`${o.b} 40px "${o.f}"|${o.s}`] : [])))].map((x) => { const [f, s] = x.split('|'); return document.fonts.load(f, s) }))
  cv.width = p.w; cv.height = p.h; const c = cv.getContext('2d')!; c.textBaseline = 'alphabetic'
  for (const o of p.ops) {
    if (o.k === 'r') { c.fillStyle = o.f; const x = Math.round(o.x), y = Math.round(o.y); c.fillRect(x, y, Math.round(o.x + o.w) - x, Math.round(o.y + o.h) - y) }
    else if (o.k === 'p') { c.save(); c.translate(o.x, o.y); c.scale(o.z, o.z); c.fillStyle = o.f; c.fill(new Path2D(o.d)); c.restore() }
    else { c.fillStyle = K; c.font = `${o.b} ${o.z}px "${o.f}"`; c.letterSpacing = `${(o.ls ?? 0) * o.z}px`; c.textAlign = o.a === 'end' ? 'right' : 'left'; c.fillText(o.s, o.x, o.y, o.max) }
  }
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
/** SVG de sine stătător: dreptunghiurile sunt grupate pe culoare, iar fonturile sunt incluse în fișier. */
export async function toSvg(p: ReturnType<typeof compose>, cyr: boolean, embed = true): Promise<string> {
  const by = new Map<string, string>(); let rest = ''; const bg = p.ops[0] as Extract<Op, { k: 'r' }>, r = (v: number) => +v.toFixed(2)
  p.ops.slice(1).forEach((o) => { if (o.k === 'r') by.set(o.f, (by.get(o.f) ?? '') + `M${r(o.x)} ${r(o.y)}h${r(o.w)}v${r(o.h)}h${r(-o.w)}z`); else if (o.k === 'p') rest += `<path fill="${o.f}" transform="translate(${r(o.x)} ${r(o.y)}) scale(${o.z.toFixed(4)})" d="${o.d}"/>`; else rest += `<text x="${r(o.x)}" y="${r(o.y)}" font-family="'${o.f}', sans-serif" font-weight="${o.b}" font-size="${r(o.z)}"${o.ls ? ` letter-spacing="${r(o.ls * o.z)}"` : ''}${o.a ? ' text-anchor="end"' : ''} fill="${K}">${esc(o.s)}</text>` })
  let css = ''
  if (embed) { const b64 = async (u: string) => { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s) }
    const face = async (f: string, u: string, range: string) => `@font-face{font-family:'${f}';font-weight:200 800;src:url(data:font/woff2;base64,${await b64(u)}) format('woff2');unicode-range:${range}}`, L = 'U+0000-00FF,U+2000-206F,U+2212', E = 'U+0100-02FF,U+1E00-1EFF', C = 'U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'
    css = (await Promise.all([face('Manrope Variable', man, L), face('Manrope Variable', manExt, E), ...(cyr ? [face('Manrope Variable', manCyr, C)] : [face('Space Grotesk Variable', sg, L), face('Space Grotesk Variable', sgExt, E)])])).join('') }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}"><title>MD.2050</title>${css && `<style>${css}</style>`}<rect width="${p.w}" height="${p.h}" fill="${bg.f}"/><g shape-rendering="crispEdges">${[...by].map(([f, d]) => `<path fill="${f}" d="${d}"/>`).join('')}</g>${rest}</svg>`
}

