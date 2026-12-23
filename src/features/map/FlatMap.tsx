import { useMemo } from 'react'
import { useLang } from '../../app/i18n'
import { CITIES, type CityId } from '../../data/cities'
import { LAYERS, type LayerId } from '../../data/layers'
import { CELL, CELLS, geo, project, U, weaveTone } from './geo'

/** Alternativa 2D: aceleași noduri, privite de sus, ca un covor întins pe masă. */
export default function FlatMap({ city, layers, onPick }: { city: CityId | null; layers: LayerId[]; onPick: (id: CityId) => void }) {
  const { pick } = useLang()
  const x0 = geo.x0 * U, y0 = geo.y0 * U, w = geo.cols * CELL, h = geo.rows * CELL
  const paths = useMemo(() => {
    const p: Record<string, string> = {}
    for (const c of CELLS) { const tone = weaveTone(c), k = tone ? `t${tone}` : `h${Math.min(3, Math.floor(c.h / 90))}`; p[k] = (p[k] ?? '') + `M${(c.x - CELL / 2).toFixed(2)} ${(c.z - CELL / 2).toFixed(2)}h.24v.24h-.24z` }
    return p
  }, [])
  return (
    <svg className="flatmap" viewBox={`${x0 - 2} ${y0 - 1} ${w + 4} ${h + 2}`}>
      {Object.entries(paths).map(([k, d]) => <path key={k} className={k} d={d} aria-hidden="true" />)}
      {layers.flatMap((id) => LAYERS[id].map((f, i) => {
        const cls = `f ${f.status}`, name = pick(f.name)
        if (f.path) return <polyline key={id + i} className={cls} points={f.path.map((p) => project(p).join(',')).join(' ')}><title>{name}</title></polyline>
        const [x, z] = project(f.at!)
        return f.status === 'real' ? <rect key={id + i} className={cls} x={x - 0.25} y={z - 0.25} width=".5" height=".5"><title>{name}</title></rect> : <path key={id + i} className={cls} d={`M${x} ${z - 0.42}l.42 .42l-.42 .42l-.42 -.42z`}><title>{name}</title></path>
      }))}
      {CITIES.map((c) => {
        const [x, z] = project(c.at), on = c.id === city
        return <g key={c.id} className={`fc${on ? ' on' : ''}`} role="button" tabIndex={0} aria-pressed={on} aria-label={pick(c.name)} onClick={() => onPick(c.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(c.id) } }}>
          <circle cx={x} cy={z} r="1.3" fill="transparent" /><rect x={x - 0.36} y={z - 0.36} width=".72" height=".72" /><text x={x + 0.7} y={z + 0.35}>{pick(c.name)}</text></g>
      })}
    </svg>
  )
}
