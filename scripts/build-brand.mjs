// Exportă identitatea ca SVG-uri de sine stătătoare. Rulează: npm run brand
import { build } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
const tmp = path.resolve('node_modules/.brand')
await build({ logLevel: 'error', configFile: false, publicDir: false, build: { outDir: tmp, lib: { entry: { logo: 'src/brand/logo.ts', icons: 'src/brand/icons.ts' }, formats: ['es'] } } })
const { wordmark: w, mark } = await import(path.join(tmp, 'logo.js'))
const { iconRows, rowsToPath } = await import(path.join(tmp, 'icons.js'))
fs.mkdirSync('public/brand/icons', { recursive: true })
const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" shape-rendering="crispEdges">${body}</svg>\n`
const word = (ink, dot) => svg(`0 0 ${w.w} 9`, `<title>MD.2050</title><path fill="${ink}" d="${w.d}"/><path fill="${dot}" transform="translate(${w.dotX} ${w.dotY})" d="${w.dot}"/>`)
fs.writeFileSync('public/brand/md2050-wordmark-carbon.svg', word('#101410', '#34634B'))
fs.writeFileSync('public/brand/md2050-wordmark-ivory.svg', word('#F3F3E9', '#D4FA52'))
fs.writeFileSync('public/brand/md2050-mark.svg', svg('0 0 13 13', `<title>MD.2050</title><path fill="#34634B" d="${mark}"/>`))
fs.writeFileSync('public/favicon.svg', svg('-1.5 -1.5 16 16', `<rect x="-1.5" y="-1.5" width="16" height="16" fill="#34634B"/><path fill="#D4FA52" d="${mark}"/>`))
for (const id of ['edu', 'health', 'infra', 'energy', 'agri', 'digital', 'research', 'culture', 'env'])
  fs.writeFileSync(`public/brand/icons/${id}.svg`, svg('0 0 11 11', `<path fill="#101410" d="${rowsToPath(iconRows(id))}"/>`))
