import raw from '../../data/geo.json'

export const geo = raw as {
  cellKm: number; cols: number; rows: number; x0: number; y0: number; lon0: number; lat0: number; kx: number; ky: number
  cells: number[]; outline: number[][]; rivers: Record<string, number[][]>
}
/** 1 unitate de scenă = 10 km. X spre est, Z spre sud. */
export const U = 0.1
export const CELL = geo.cellKm * U
export const project = ([lon, lat]: readonly [number, number]): [number, number] => [(lon - geo.lon0) * geo.kx * U, -(lat - geo.lat0) * geo.ky * U]

export interface Cell { c: number; r: number; h: number; edge: boolean; river: boolean; x: number; z: number }
export const CELLS: Cell[] = []
const index = new Map<number, Cell>()
for (let i = 0; i < geo.cells.length; i += 5) {
  const [c, r, h, e, rv] = geo.cells.slice(i, i + 5)
  const cell = { c, r, h, edge: !!e, river: !!rv, x: (geo.x0 + (c + 0.5) * geo.cellKm) * U, z: (geo.y0 + (r + 0.5) * geo.cellKm) * U }
  CELLS.push(cell); index.set(r * 1000 + c, cell)
}
/** Exagerare verticală: 429 m devin 2,3 unități (≈ 54×), altfel relieful ar fi invizibil la scara țării. */
export const heightOf = (m: number) => 0.16 + (m / 429) * 2.3
export function groundAt(x: number, z: number): number {
  const c = Math.floor((x / U - geo.x0) / geo.cellKm), r = Math.floor((z / U - geo.y0) / geo.cellKm)
  for (let d = 0; d < 4; d++) for (const [a, b] of [[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]]) {
    const hit = index.get((r + b) * 1000 + c + a)
    if (hit) return heightOf(hit.h)
  }
  return 0.2
}
export const CENTER: [number, number] = [(geo.x0 + (geo.cols * geo.cellKm) / 2) * U, (geo.y0 + (geo.rows * geo.cellKm) / 2) * U]

/** Nuanța din covor: 0 fond, 1 motiv, 2 inimă de romb, 3 margine, 4 apă. */
export function weaveTone(cell: Cell): 0 | 1 | 2 | 3 | 4 {
  if (cell.river) return 4
  if (cell.edge) return 3
  const px = Math.abs(((cell.c + 200) % 18) - 9), py = Math.abs(((cell.r + 200) % 18) - 9), d = px + py
  return d === 9 || d === 8 ? 1 : d <= 2 ? 2 : 0
}
