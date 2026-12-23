import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '../app/i18n'
import { CITIES, type CityId } from '../data/cities'
import { LAYER_IDS, LAYERS, type LayerId } from '../data/layers'
import type { WovenMap } from '../features/map/WovenMap'
import { Shot } from '../components/Shot'
import { useNear, useReduced } from '../utils/hooks'

const FlatMap = lazy(() => import('../features/map/FlatMap'))
const STAY = 8500
const SCENE: Record<CityId, string> = { chisinau: 'gates', balti: 'balti', orhei: 'orhei', cahul: 'cahul', soroca: 'soroca', ungheni: 'station', comrat: 'comrat' }
/** Tururi tematice: ordinea orașelor și straturile care se aprind. */
const TOURS: Record<string, { stops: CityId[]; layers: LayerId[] }> = { all: { stops: CITIES.map((c) => c.id), layers: [] }, water: { stops: ['soroca', 'orhei', 'ungheni', 'cahul'], layers: ['environment'] }, rail: { stops: ['balti', 'orhei', 'chisinau', 'comrat', 'cahul'], layers: ['mobility'] }, light: { stops: ['comrat', 'balti', 'cahul'], layers: ['energy'] } }

export default function MapSection() {
  const { t, pick } = useLang(), reduced = useReduced()
  const [host, near] = useNear<HTMLDivElement>(), canvas = useRef<HTMLCanvasElement>(null), map = useRef<WovenMap | null>(null)
  const labels = useRef<Partial<Record<CityId, HTMLButtonElement | null>>>({})
  const [city, setCity] = useState<CityId | null>(null), [layers, setLayers] = useState<LayerId[]>([]), [tour, setTour] = useState<string | null>(null), [lost, setLost] = useState(false), [flat, setFlat] = useState(false), [webgl, setWebgl] = useState(true), [ready, setReady] = useState(false)
  const show3d = webgl && !flat

  useEffect(() => {
    if (!near || !show3d) return
    let dead = false
    void import('../features/map/WovenMap').then(({ WovenMap, hasWebGL }) => {
      if (dead || !canvas.current) return
      if (!hasWebGL()) { setWebgl(false); return }
      const m = (map.current = new WovenMap(canvas.current, {
        theme: 'carbon', interactive: true, reduced, background: '#101410', onLost: setLost,
        onFrame: (pts) => { for (const p of pts) { const el = labels.current[p.id]; if (el) { el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; el.style.visibility = p.visible ? 'visible' : 'hidden' } } },
      }))
      m.growCity('all', true, 0); m.overview(0); m.controls?.addEventListener('start', () => { m.stopMotion(); setTour(null) })
      setReady(true)
    })
    return () => { dead = true; setReady(false); map.current?.dispose(); map.current = null }
  }, [near, show3d, reduced]) // scena se eliberează când harta iese din zonă

  useEffect(() => { const m = map.current; if (!ready || !m) return; if (city) m.goTo(city); else m.overview() }, [city, ready])
  useEffect(() => { if (ready) for (const id of LAYER_IDS) map.current?.setLayer(id, layers.includes(id)) }, [layers, ready])
  const next = useCallback(() => setCity((c) => CITIES[(CITIES.findIndex((x) => x.id === c) + 1) % CITIES.length].id), [])
  useEffect(() => {
    if (!tour) return
    const stops = TOURS[tour].stops, id = window.setInterval(() => { const i = stops.indexOf(cityRef.current!) + 1; if (i >= stops.length) { setTour(null); setCity(null) } else setCity(stops[i]) }, STAY)
    return () => clearInterval(id)
  }, [tour])
  const cityRef = useRef(city); cityRef.current = city
  useEffect(() => { const f = (e: Event) => { setTour(null); setCity((e as CustomEvent<CityId>).detail) }; addEventListener('md:city', f); return () => removeEventListener('md:city', f) }, [])
  const start = (k: string) => { setLayers(TOURS[k].layers); setCity(TOURS[k].stops[0]); setTour(k) }
  const choose = (id: CityId | null) => { setTour(null); setCity(id) }
  const key = (e: React.KeyboardEvent) => {
    const m = map.current; if (!m) return
    const k: Record<string, () => void> = { ArrowLeft: () => m.rotate(-0.3, 0), ArrowRight: () => m.rotate(0.3, 0), ArrowUp: () => m.rotate(0, -0.15), ArrowDown: () => m.rotate(0, 0.15), '+': () => m.zoom(0.8), '=': () => m.zoom(0.8), '-': () => m.zoom(1.25) }
    if (k[e.key]) { e.preventDefault(); setTour(null); k[e.key]() }
  }
  const sel = CITIES.find((c) => c.id === city)
  const act = (f: (m: WovenMap) => void) => () => { setTour(null); if (map.current) f(map.current) }
  return (
    <section id="map" className={`mapsec${sel ? ' picked' : ''}`} aria-labelledby="map-t">
      <div ref={host} className="stage">
        {show3d ? <><canvas ref={canvas} tabIndex={0} aria-label={t('map.canvas')} role="application" onKeyDown={key} />
          <div className={`labels${city ? ' dim' : ''}`}>{CITIES.map((c) => <button key={c.id} tabIndex={-1} aria-hidden="true" className={c.id === city ? 'on' : ''} ref={(el) => { labels.current[c.id] = el }} onClick={() => choose(c.id)}><span>{pick(c.name)}</span></button>)}</div>{lost && <div className="lostw"><Suspense fallback={null}><FlatMap city={city} layers={layers} onPick={choose} /></Suspense><p className="lostmsg" role="status">{t('common.lost')}</p></div>}</>
          : <Suspense fallback={null}><FlatMap city={city} layers={layers} onPick={choose} /></Suspense>}
      </div>
      <div className="mapui wrap">
        <div className="intro">
          <h2 id="map-t">{t('map.title')}</h2>
          <p>{webgl ? t('map.lead') : t('map.fallback')}</p>
          <div className="row">{tour && <button className="btn lime" onClick={() => setTour(null)}>{t('map.tourStop')}</button>}{city && <button className="btn ghost" onClick={() => choose(null)}>{t('map.overview')}</button>}</div>
        </div>
        <div className="tours" role="group" aria-label={t('map.tours')}><h3>{t('map.tours')}</h3><div className="seg">{Object.keys(TOURS).map((k) => <button key={k} aria-pressed={tour === k} onClick={() => (tour === k ? setTour(null) : start(k))}>{t(`map.tourName.${k}`)}</button>)}</div></div>
        <div className="ctl">
          <div className="seg" role="group" aria-label={t('map.viewLabel')}><button disabled={!webgl} aria-pressed={show3d} onClick={() => setFlat(false)}>{t('map.view3d')}</button><button aria-pressed={!show3d} onClick={() => { setTour(null); setFlat(true) }}>{t('map.view2d')}</button></div>
          {show3d && <div className="zoom"><button aria-label={t('map.left')} onClick={act((m) => m.rotate(-0.4, 0))}>↺</button><button aria-label={t('map.right')} onClick={act((m) => m.rotate(0.4, 0))}>↻</button><button aria-label={t('map.zoomOut')} onClick={act((m) => m.zoom(1.3))}>−</button><button aria-label={t('map.zoomIn')} onClick={act((m) => m.zoom(0.75))}>+</button></div>}
        </div>
        <div className="panel" aria-live="polite">
          {sel && <article key={sel.id} className="city">
            <h3>{pick(sel.name)}</h3><Shot id={`${SCENE[sel.id]}-2050`} alt={`${pick(sel.name)}, 2050. ${t('common.concept')}`} />
            <dl><dt className="is-real">{t('map.today')}</dt><dd>{pick(sel.root)}</dd><dt className="is-concept">{t('map.future')}</dt><dd className="vision">{pick(sel.vision)}</dd><dt>{t('map.tension')}</dt><dd>{pick(sel.tension)}</dd></dl>
            <div className="row"><a href="#cities">{t('map.more')}</a>{!tour && <button className="link" onClick={next}>{t('map.next')}</button>}</div>
          </article>}
        </div>
        <div className="picks">
          <div role="group" aria-label={t('map.cities')}><h3>{t('map.cities')}</h3><ul>{CITIES.map((c) => <li key={c.id}><button aria-pressed={c.id === city} onClick={() => choose(c.id === city ? null : c.id)}>{pick(c.name)}</button></li>)}</ul></div>
          <div role="group" aria-label={t('map.layers')}><h3>{t('map.layers')}</h3><ul>{LAYER_IDS.map((l) => <li key={l}><button aria-pressed={layers.includes(l)} onClick={() => { if (!layers.includes(l)) choose(null); setLayers((s) => (s.includes(l) ? s.filter((x) => x !== l) : [...s, l])) }}>{t(`map.layer.${l}`)}</button></li>)}</ul></div>
          {layers.length > 0 && <ul className="legend">{layers.flatMap((l) => LAYERS[l].map((f, i) => <li key={l + i} className={f.status}><i aria-hidden="true" />{pick(f.name)}<span className="sr">, {t(`map.${f.status}`)}</span></li>))}</ul>}
        </div>
        <p className="fine"><b>{t('map.legend')}: </b><span className="k real"><i />{t('map.real')}</span><span className="k concept"><i />{t('map.concept')}</span>{show3d && t('map.help')} {t('map.note')}</p>
      </div>
    </section>
  )
}
