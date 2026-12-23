import { useMemo, useState } from 'react'
import { useLang } from '../app/i18n'
import { Balance, Concept, Shot } from '../components/Shot'
import { Source } from '../components/Source'
import { CITIES } from '../data/cities'
import { DOCTORS, last, LIFE, NOTE } from '../data/indicators'
import { at, coverage, covered, greedy } from '../features/chapters/models'
import { CELL, CELLS, geo, U } from '../features/map/geo'

const N = 5
export default function Health() {
  const { t, num, pick } = useLang(), [hubs, setHubs] = useState<{ x: number; z: number }[]>([]), on = useMemo(() => covered(hubs), [hubs]), l = last(LIFE)
  const paths = useMemo(() => { const p = ['', '']; CELLS.forEach((c, i) => { p[on[i] ? 1 : 0] += `M${(c.x - CELL / 2).toFixed(2)} ${(c.z - CELL / 2).toFixed(2)}h.24v.24h-.24z` }); return p }, [on])
  const add = (h: { x: number; z: number }) => setHubs((s) => (s.length < N ? [...s, h] : s))
  const click = (e: React.MouseEvent<SVGSVGElement>) => { const s = e.currentTarget, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM()!.inverse()); let b = CELLS[0], bd = 9; for (const c of CELLS) { const d = Math.hypot(c.x - p.x, c.z - p.y); if (d < bd) { bd = d; b = c } } if (bd < 0.6) add({ x: b.x, z: b.z }) }
  return (
    <section id="health" className="health" aria-labelledby="he-t">
      <div className="wrap hgrid">
        <div className="hmap"><svg viewBox={`${geo.x0 * U - 0.6} ${geo.y0 * U - 0.6} ${geo.cols * CELL + 1.2} ${geo.rows * CELL + 1.2}`} role="img" aria-label={`${t('health.map', { n: hubs.length })}. ${t('health.cover', { p: num(coverage(hubs) * 100) })}`} onClick={click}><path className="far" d={paths[0]} /><path className="nearp" d={paths[1]} />{hubs.map((h, i) => <g key={i} transform={`translate(${h.x} ${h.z})`}><path className="hub" d="M-.22-.66h.44v.44h.44v.44h-.44v.44h-.44v-.44h-.44v-.44h.44z" /></g>)}</svg></div>
        <div className="htxt"><h2 id="he-t">{t('health.title')}</h2><p className="lede">{t('health.now', { d: num(DOCTORS.doctors), n: num(DOCTORS.nurses), f: num(l.f, 1), m: num(l.m, 1) })}</p>
          <div className="htool"><h3>{t('health.toolTitle')}</h3><p>{t('health.toolHelp')}</p><div className="seg" role="group" aria-label={t('map.cities')}>{CITIES.map((c) => { const h = at(c.at), sel = hubs.some((x) => x.x === h.x && x.z === h.z); return <button key={c.id} aria-pressed={sel} disabled={!sel && hubs.length >= N} onClick={() => (sel ? setHubs(hubs.filter((x) => x.x !== h.x || x.z !== h.z)) : add(h))}>{pick(c.name)}</button> })}</div>
            <div aria-live="polite"><strong>{t('health.cover', { p: num(coverage(hubs) * 100) })}</strong><p>{t('health.left', { n: N - hubs.length })}</p></div><div className="row"><button className="btn lime" onClick={() => setHubs(greedy(N).map(({ x, z }) => ({ x, z })))}>{t('health.best')}</button><button className="btn ghost" onClick={() => setHubs([])}>{t('health.clear')}</button></div><p className="small">{t('health.note')}</p></div>
          <Source id="bns26" note={NOTE.both} head={['2025', '/ 10 000']} rows={[[t('health.doctors'), num(DOCTORS.doctors, 1)], [t('health.nurses'), num(DOCTORS.nurses, 1)]]} /></div>
      </div>
      <figure className="heimg"><Shot id="open-health" wide alt={t('health.vision')} /><figcaption className="wrap"><p className="visionp"><i aria-hidden="true" />{t('health.vision')}</p><Concept /></figcaption></figure>
      <div className="wrap"><Balance k="health" /></div>
    </section>
  )
}
