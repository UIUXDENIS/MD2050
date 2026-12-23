import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../app/i18n'
import { Shot } from '../components/Shot'
import type { Diorama } from '../features/scenes/Diorama'
import type { Knot, Tag } from '../features/scenes/kit'
import { useNear, useReduced } from '../utils/hooks'

const YEARS = [2026, 2030, 2035, 2040, 2045, 2050], PLACES = ['boulevard', 'village', 'gates', 'station'] as const, TAGS: Tag[] = ['building', 'transport', 'green', 'energy', 'space', 'tech']
type Place = (typeof PLACES)[number]
const A = YEARS[0], Z = YEARS[YEARS.length - 1]
type Lib = typeof import('../features/scenes/Diorama') & typeof import('../features/scenes/scenes')

export default function Portal() {
  const { t } = useLang(), reduced = useReduced(), [host, near] = useNear<HTMLDivElement>()
  const canvas = useRef<HTMLCanvasElement>(null), dio = useRef<Diorama | null>(null), yr = useRef(A), raf = useRef(0)
  const [year, setY] = useState(A), [place, setPlace] = useState<Place>('boulevard'), [play, setPlay] = useState(false), [live, setLive] = useState(false), [lib, setLib] = useState<Lib | null>(null), [lost, setLost] = useState(false)
  const setYear = (y: number) => { yr.current = y; setY(y); const d = dio.current; if (d) { d.setYear(y); if (!reduced) d.orbit(((y - A) / (Z - A) - 0.5) * 0.34) } }
  const knots = useMemo<Knot[]>(() => lib?.SCENES[place].build() ?? [], [lib, place])

  useEffect(() => {
    if (!near) return
    let dead = false
    void Promise.all([import('../features/scenes/Diorama'), import('../features/scenes/scenes'), import('../features/map/webgl')]).then(([a, b, w]) => {
      if (dead) return
      setLib({ ...a, ...b } as Lib); if (!w.hasWebGL() || !canvas.current) return
      dio.current = new a.Diorama(canvas.current, { reduced, onLost: () => setLost(true) }); dio.current.lift = 0.07; canvas.current.addEventListener('webglcontextrestored', () => setLost(false)); setLive(true)
    }).catch(() => setLive(false))
    return () => { dead = true; setLive(false); dio.current?.dispose(); dio.current = null }
  }, [near, reduced])
  useEffect(() => { const d = dio.current; if (!live || !d || !lib) return; d.load(knots, lib.SCENES[place].view); d.setYear(yr.current); if (!reduced) d.orbit(((yr.current - A) / (Z - A) - 0.5) * 0.34) }, [live, lib, knots, place, reduced])
  useEffect(() => {
    if (!play) return
    if (reduced) { const id = setInterval(() => { const n = YEARS.find((y) => y > yr.current + 0.01); if (n) setYear(n); else setPlay(false) }, 1800); return () => clearInterval(id) }
    let last = 0; const step = (now: number) => { const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; const y = Math.min(Z, yr.current + dt * 1.9); setYear(y); if (y >= Z) setPlay(false); else raf.current = requestAnimationFrame(step) }
    raf.current = requestAnimationFrame(step); return () => cancelAnimationFrame(raf.current)
  }, [play, reduced]) // eslint-disable-line react-hooks/exhaustive-deps

  const idx = YEARS.reduce((b, y, i) => (year >= y - 0.05 ? i : b), 0), text = (t(`portal.text.${place}`, { returnObjects: true }) as string[])[idx]
  const change = useMemo(() => { if (!lib) return {} as Record<Tag, number>; return Object.fromEntries(TAGS.map((g) => { let v = 0, m = 0; for (const k of knots) if (k.tag === g) { const p0 = lib.presence(k, A); v += Math.abs(lib.presence(k, year) - p0); m += k.t0 || k.t1 < 9000 ? 1 : 0 } return [g, m ? v / m : 0] })) as Record<Tag, number> }, [lib, knots, year])
  const drag = useRef<{ x: number; a: number } | null>(null), base = ((year - A) / (Z - A) - 0.5) * 0.34
  return (
    <section id="portal" className="portal" aria-labelledby="portal-t">
      <div ref={host} className={`pstage${live && !lost ? ' live' : ''}`}>
        <div className="pstill" aria-hidden={live && !lost}><Shot id={`${place}-2026`} alt="" /><Shot id={`${place}-2050`} alt="" className="then" /><style>{`.pstill .then{opacity:${((year - A) / (Z - A)).toFixed(3)}}`}</style></div>
        {near && <canvas ref={canvas} role="img" aria-label={t('portal.alt', { p: t(`portal.places.${place}`), y: Math.round(year), c: text })}
          onPointerDown={(e) => { drag.current = { x: e.clientX, a: base } }} onPointerMove={(e) => { if (drag.current && e.buttons) dio.current?.orbit(drag.current.a - (e.clientX - drag.current.x) * 0.004) }} onPointerUp={() => { drag.current = null }} />}
      </div>
      <div className="wrap pui">
        <div className="phead"><h2 id="portal-t">{t('portal.title')}</h2><p>{t('portal.lead')}</p><div className="seg" role="group" aria-label={t('portal.place')}>{PLACES.map((p) => <button key={p} aria-pressed={p === place} onClick={() => setPlace(p)}>{t(`portal.places.${p}`)}</button>)}</div></div>
        <strong className="pyear" aria-hidden="true">{Math.round(year)}</strong>
        <div className="pctl">
          <div className="ptext"><p aria-live={play ? 'off' : 'polite'}>{text}</p></div>
          <div className="pbarw"><p className="cap">{t('portal.changed')}</p><dl className="pbars">{TAGS.filter((g) => knots.some((k) => k.tag === g && (k.t0 || k.t1 < 9000))).map((g) => <div key={g}><dt>{t(`portal.tag.${g}`)}</dt><dd style={{ '--v': change[g] ?? 0 } as React.CSSProperties}><span className="sr">{Math.round((change[g] ?? 0) * 100)}%</span></dd></div>)}</dl></div>
          <div className="ptime">
            <button className="btn dark" onClick={() => { if (!play && yr.current >= Z) setYear(A); setPlay(!play) }}>{play ? t('portal.pause') : t('portal.play')}</button>
            <div className="prange" style={{ '--v': (year - A) / (Z - A) } as React.CSSProperties}><input type="range" min={A} max={Z} step={1} value={Math.round(year)} aria-label={t('portal.year')} onInput={(e) => { setPlay(false); setYear(+e.currentTarget.value) }} onChange={() => {}} />
              <div className="ticks">{YEARS.map((y) => <button key={y} style={{ '--x': (y - A) / (Z - A) } as React.CSSProperties} aria-current={Math.abs(y - year) < 0.5 || undefined} onClick={() => { setPlay(false); setYear(y) }}>{y}</button>)}</div></div>
          </div>
          <p className="concept"><i aria-hidden="true" />{lost ? t('common.lost') : t('portal.spec')}</p>
        </div>
      </div>
    </section>
  )
}
