import { wordmark } from '../../brand/logo'
import { COLS, drawCarpet, ROWS, weave } from './carpet'
import type { Allocation, IndicatorId, Scores } from './model'
import { INDICATORS } from './model'

export interface PosterText { title: string; name: string; indicators: Record<IndicatorId, string>; note: string; sign: string; font: string }
export const POSTER = { w: 1080, h: 1350 }

/** Poster 4:5 (Instagram, Facebook, LinkedIn). Covorul ocupă toată lățimea; fiecare rând e un nod de buget. */
export async function drawPoster(canvas: HTMLCanvasElement, a: Allocation, s: Scores, t: PosterText) {
  await Promise.all([document.fonts.load(`700 100px "${t.font}"`, t.title), document.fonts.load('600 20px "Manrope Variable"', t.note + Object.values(t.indicators).join(''))])
  canvas.width = POSTER.w; canvas.height = POSTER.h
  const c = canvas.getContext('2d')!, top = 306
  c.fillStyle = '#F3F3E9'; c.fillRect(0, 0, POSTER.w, POSTER.h)
  c.fillStyle = '#101410'; c.textBaseline = 'alphabetic'
  let size = 122; const lines = t.title.split('\n')
  const setF = () => { c.font = `700 ${size}px "${t.font}"`; c.letterSpacing = `${-size * 0.045}px` }
  setF(); while (Math.max(...lines.map((l) => c.measureText(l).width)) > 1000 && size > 50) { size -= 2; setF() }
  lines.forEach((l, i) => c.fillText(l, 36, 136 + i * size * 0.94))
  if (t.name) { c.letterSpacing = '0px'; c.font = '700 30px "Manrope Variable"'; c.textAlign = 'right'; c.fillText(t.name, 1044, 60); c.textAlign = 'left' }
  const h = POSTER.h - top - 172, rows = weave(a), tile = document.createElement('canvas')
  tile.width = COLS * 10; tile.height = ROWS * 10
  drawCarpet(tile.getContext('2d')!, rows, 0, 0, 10, '#10141040')
  c.imageSmoothingQuality = 'high'; c.drawImage(tile, 0, top, POSTER.w, h)
  const y = POSTER.h - 172
  c.fillStyle = '#101410'; c.letterSpacing = '0px'
  INDICATORS.forEach((id, i) => {
    const x = 36 + (i % 4) * 254, yy = y + 42 + Math.floor(i / 4) * 42
    c.font = '700 32px "Manrope Variable"'; c.fillText(String(Math.round(s[id])), x, yy)
    c.font = '600 20px "Manrope Variable"'; c.fillText(t.indicators[id], x + 48, yy - 2, 200)
  })
  c.font = '500 19px "Manrope Variable"'; c.fillText(t.note, 36, POSTER.h - 24, 780)
  c.save(); const lw = 200, ls = lw / wordmark.w; c.translate(POSTER.w - 36 - lw, POSTER.h - 24 - 9 * ls + 2); c.scale(ls, ls)
  c.fill(new Path2D(wordmark.d)); c.translate(wordmark.dotX, wordmark.dotY); c.fillStyle = '#34634B'; c.fill(new Path2D(wordmark.dot)); c.restore()
}
