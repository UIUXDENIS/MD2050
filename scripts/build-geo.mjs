// Construiește src/data/geo.json din sursele din data-raw/.
// Conturul și râurile sunt date geografice reale. Relieful este GENERALIZAT:
// interpolare între vârfuri cu altitudine cunoscută și intervalele de altitudine
// ale unităților de relief (vezi DATA_SOURCES.md). Nu este un model SRTM.
import fs from 'node:fs'

const CELL_KM = 2.6
const LAT0 = 47.0, LON0 = 28.4
const KX = 111.32 * Math.cos((LAT0 * Math.PI) / 180), KY = 110.95
const toKm = ([lon, lat]) => [(lon - LON0) * KX, -(lat - LAT0) * KY]

const adm = JSON.parse(fs.readFileSync('data-raw/geoBoundaries-MDA-ADM0.geojson'))
const geom = adm.features[0].geometry
const polys = (geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates]).map((p) => p.map((r) => r.map(toKm)))
const main = polys.sort((a, b) => b[0].length - a[0].length)[0]
const inRing = (r, x, y) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}
const inside = (x, y) => polys.some((p) => inRing(p[0], x, y) && !p.slice(1).some((h) => inRing(h, x, y)))

const riversRaw = JSON.parse(fs.readFileSync('data-raw/rivers-natural-earth.geojson'))
const rivers = {}
for (const f of riversRaw.features) {
  const L = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates
  const pts = L.flat().filter(([a, b]) => a > 26.4 && a < 30.4 && b > 45.3 && b < 48.6).map(toKm)
  rivers[f.properties.name] = (rivers[f.properties.name] ?? []).concat(pts)
}
const segDist = (pts, x, y) => {
  let best = 1e9, t0 = 0
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i]
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy
    if (l > 900) continue // salt între segmente nelegate
    const t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0
    const d = Math.hypot(x - ax - t * dx, y - ay - t * dy)
    if (d < best) { best = d; t0 = ay + t * dy }
  }
  return [best, t0]
}

// [lon, lat, altitudine m, rază km]
const PEAKS = [ // GeoNames, Highest Mountains in Moldova (CC BY 4.0)
  [28.084, 47.218, 428, 17], [27.89, 47.49, 387, 9], [28.005, 47.536, 350, 9], [27.952, 48.241, 348, 14],
  [28.482, 47.947, 328, 12], [28.377, 47.757, 326, 11], [28.21, 47.466, 321, 10], [28.357, 47.44, 306, 9],
  [28.151, 47.454, 296, 8], [28.395, 47.751, 293, 9],
]
const UNITS = [ // Mijlocul intervalelor pe unități de relief, Georeview vol. 14 (USV)
  [27.75, 47.85, 215, 32], [27.25, 48.2, 230, 28], [28.35, 47.1, 290, 24], [28.65, 47.05, 200, 20],
  [28.3, 46.5, 260, 20], [28.4, 46.2, 190, 20], [28.65, 45.95, 125, 24], [28.95, 46.4, 170, 22],
  [29.4, 46.6, 80, 26], [29.7, 46.5, 40, 22], [28.9, 47.45, 190, 18], [29.1, 47.8, 210, 16], [27.9, 48.35, 250, 20], [29.2, 47.2, 110, 18],
]
const all = [...PEAKS, ...UNITS].map(([a, b, h, r]) => [...toKm([a, b]), h, r])
const relief = (x, y) => {
  let s = 0, w = 0
  for (const [px, py, h, r] of all) { const k = Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * r * r)); s += k * h; w += k }
  let e = w > 1e-5 ? s / w : 120
  for (const [px, py, h, r] of all.slice(0, PEAKS.length)) e = Math.max(e, h * Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (r * r * 2.6)))
  const south = Math.max(0, Math.min(1, (y + 160) / 330))
  const [dn] = segDist(rivers.Dniester, x, y), [dp] = segDist(rivers.Prut, x, y)
  const vN = 62 * (1 - south) + 3, vP = 95 * (1 - south) + 4
  const mix = (v, base, d, r) => base + (v - base) * Math.exp(-(d * d) / (2 * r * r))
  e = mix(vN, e, dn, 5.5); e = mix(vP, e, dp, 5)
  return Math.max(2, Math.min(429, e))
}

const xs = main[0].map((p) => p[0]), ys = main[0].map((p) => p[1])
const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
const cols = Math.ceil((x1 - x0) / CELL_KM), rows = Math.ceil((y1 - y0) / CELL_KM)
const cells = [], set = new Set()
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  const x = x0 + (c + 0.5) * CELL_KM, y = y0 + (r + 0.5) * CELL_KM
  if (inside(x, y)) { set.add(r * 1000 + c); cells.push([c, r, x, y]) }
}
const out = cells.map(([c, r, x, y]) => {
  const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !set.has((r + b) * 1000 + c + a)) ? 1 : 0
  const [dn] = segDist(rivers.Dniester, x, y), [dp] = segDist(rivers.Prut, x, y)
  const river = dn < CELL_KM * 0.62 ? 1 : dp < CELL_KM * 0.62 ? 2 : 0
  return [c, r, Math.round(relief(x, y)), edge, river]
})
const rnd = (v) => Math.round(v * 10) / 10
const simp = (pts, tol) => pts.filter((p, i) => i === 0 || i === pts.length - 1 || i % tol === 0).map((p) => p.map(rnd))
const clip = (pts) => simp(pts.filter(([x, y]) => x > x0 - 25 && x < x1 + 25 && y > y0 - 25 && y < y1 + 25), 3)
fs.writeFileSync('src/data/geo.json', JSON.stringify({
  cellKm: CELL_KM, cols, rows, x0: rnd(x0), y0: rnd(y0), lon0: LON0, lat0: LAT0, kx: KX, ky: KY,
  cells: out.flat(), outline: simp(main[0], 4), rivers: { nistru: clip(rivers.Dniester), prut: clip(rivers.Prut) },
}))
const hs = out.map((o) => o[2])
console.log({ cols, rows, cells: out.length, area: Math.round(out.length * CELL_KM ** 2), mean: hs.reduce((a, b) => a + b) / hs.length, max: Math.max(...hs), river: out.filter((o) => o[4]).length })
