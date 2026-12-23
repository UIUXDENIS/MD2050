import { iconRows } from '../../brand/icons'
import { BUDGET, DOMAINS, type Allocation, type DomainId } from './model'

export const COLS = 109 // impar, ca să existe un nod central
export const ROWS = BUDGET
export type Tone = 0 | 1 | 2 | 3 | 4
/** Fond, desen, accent pentru fiecare domeniu, doar din paleta proiectului. */
const C = { K: '#101410', L: '#D4FA52', I: '#F3F3E9', F: '#34634B', S: '#A8C9DC' }
export const DYE: Record<DomainId, [string, string, string]> = {
  edu: [C.F, C.I, C.L], health: [C.I, C.F, C.K], infra: [C.K, C.I, C.S], energy: [C.L, C.K, C.F], agri: [C.I, C.K, C.L],
  digital: [C.S, C.K, C.I], research: [C.K, C.L, C.I], culture: [C.F, C.L, C.I], env: [C.S, C.F, C.I],
}
const mod = (a: number, n: number) => ((a % n) + n) % n

/** 0 fond, 1 desen, 2 accent. x măsurat de la centru (simetric), y de la mijlocul benzii. */
const MOTIF: Record<DomainId, (x: number, y: number) => number> = {
  edu: (x, y) => { const d = Math.abs(mod(x + 9, 18) - 9) + Math.abs(mod(y + 9, 18) - 9); return d <= 1 ? 2 : d % 4 === 0 || d % 4 === 1 ? 1 : 0 },
  health: (x, y) => { const a = Math.abs(mod(x + 6, 12) - 6), b = Math.abs(mod(y + 6, 12) - 6); return (a <= 1 && b <= 4) || (b <= 1 && a <= 4) ? 1 : a === 6 && b >= 4 ? 2 : 0 },
  infra: (x, y) => { const v = mod(y + Math.abs(mod(x + 8, 16) - 8), 8); return v < 3 ? 1 : v === 5 ? 2 : 0 },
  energy: (x, y) => { const a = Math.abs(mod(x + 10, 20) - 10), b = Math.abs(mod(y + 10, 20) - 10); return a + b <= 3 ? 2 : (a === b && a < 8) || ((a === 0 || b === 0) && a + b < 9) || (a + b <= 6 && Math.max(a, b) <= 4) ? 1 : 0 },
  agri: (x, y) => { const a = Math.abs(mod(x + 7, 14) - 7), b = mod(y + 6, 12); return a === 0 ? 1 : a <= 5 && mod(b + a, 4) < 2 && a <= 6 - Math.abs(b - 6) * 0.4 ? 1 : a === 7 && b % 4 === 0 ? 2 : 0 },
  digital: (x, y) => { const a = mod(x + 3, 14), b = mod(y + 3, 10); return a < 7 && b < 7 ? (a > 1 && a < 5 && b > 1 && b < 5 ? 2 : 1) : b === 3 || a === 3 ? 1 : 0 },
  research: (x, y) => { const a = Math.abs(mod(x + 11, 22) - 11), b = Math.abs(mod(y + 8, 16) - 8); return a + b === 9 || a + b === 8 || (b === 3 && a >= 9) || (a === 8 && b <= 3 && b > 0) ? 1 : a + b <= 2 ? 2 : (a + b === 5 && a !== b) ? 1 : 0 },
  culture: (x, y) => { const a = Math.abs(mod(x + 13, 26) - 13), b = Math.abs(mod(y + 11, 22) - 11), d = a + b; return d <= 2 ? 2 : d === 4 || d === 5 || d === 10 || d === 11 ? 1 : (a === 7 && b <= 1) || (b === 7 && a <= 1) || (a === 12 && b < 3) ? 2 : d === 14 && (a + 2 * b) % 3 ? 2 : 0 },
  env: (x, y) => { const a = Math.abs(mod(x + 7, 14) - 7), b = mod(y + 7, 14); return b === 13 ? 2 : b < 11 ? (a <= Math.floor((b % 4) * 0.7 + Math.floor(b / 4) * 1.6) ? 1 : 0) : a === 0 ? 1 : 0 },
}

/** Țese covorul: un rând = un nod de buget. Rândurile nealocate rămân urzeală goală (null). */
export function weave(a: Allocation): (string | null)[][] {
  const rows: (string | null)[][] = [], mid = (COLS - 1) / 2
  for (const d of DOMAINS) {
    const h = a[d], [bg, ink, acc] = DYE[d], icon = h >= 15 ? iconRows(d) : null
    for (let i = 0; i < h; i++) {
      const y = i - Math.floor(h / 2), row: string[] = []
      for (let c = 0; c < COLS; c++) {
        const x = c - mid
        if (h >= 4 && (i === 0 || i === h - 1)) { row.push(mod(Math.abs(x), 4) < 2 ? ink : bg); continue }
        if (Math.abs(x) > mid - 3) { row.push(Math.abs(x) === mid - 2 ? bg : mod(i, 4) < 2 ? ink : acc); continue }
        if (icon && Math.abs(x) <= 7 && Math.abs(y) <= 7) { // iconul domeniului, în medalion
          const on = Math.abs(x) <= 5 && Math.abs(y) <= 5 && icon[y + 5][x + 5] === '#'
          row.push(on ? ink : Math.abs(x) === 7 || Math.abs(y) === 7 ? acc : bg); continue
        }
        row.push([bg, ink, acc][MOTIF[d](Math.abs(x), y)])
      }
      rows.push(row)
    }
  }
  while (rows.length < ROWS) rows.push(Array.from({ length: COLS }, () => null))
  return rows
}
export function drawCarpet(ctx: CanvasRenderingContext2D, rows: (string | null)[][], x0: number, y0: number, s: number, warp = '#10141055') {
  const h = rows.length * s
  ctx.fillStyle = warp
  for (let c = 0; c < COLS; c += 2) ctx.fillRect(x0 + c * s + s * 0.35, y0, Math.max(1, s * 0.3), h)
  rows.forEach((row, r) => {
    let c = 0
    while (c < COLS) {
      const col = row[c]; let e = c
      while (e < COLS && row[e] === col) e++
      if (col) { ctx.fillStyle = col; ctx.fillRect(Math.floor(x0 + c * s), Math.floor(y0 + r * s), Math.ceil((e - c) * s), Math.ceil(s)) }
      c = e
    }
  })
  if (s >= 6) { // textura nodului
    ctx.fillStyle = 'rgba(16,20,16,.13)'
    for (let r = 0; r < rows.length; r++) if (rows[r][0]) { ctx.fillRect(x0, y0 + (r + 1) * s - 1, COLS * s, 1); for (let c = r % 2; c < COLS; c += 2) ctx.fillRect(x0 + c * s, y0 + r * s, 1, s) }
  }
}
