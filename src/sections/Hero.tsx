import gsap from 'gsap'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../app/i18n'
import { digitsFor } from '../brand/logo'
import { Shot } from '../components/Shot'
import type { WovenMap } from '../features/map/WovenMap'
import { useReduced } from '../utils/hooks'

const seen = () => { try { return sessionStorage.getItem('md2050:intro') === '1' } catch { return false } }
type TL = gsap.core.Timeline & { settle?: () => void }

/** Mesajul și butonul sunt vizibile de la primul cadru. Anul stă pe cer, în spatele țării, iar relieful crește în fața lui. */
export function Hero() {
  const { t } = useLang(), reduced = useReduced()
  const canvas = useRef<HTMLCanvasElement>(null), sky = useRef<HTMLDivElement>(null), map = useRef<WovenMap | null>(null), tl = useRef<TL | null>(null)
  const [state, setState] = useState<'still' | 'play' | 'done'>('still'), [year, setYear] = useState(2050), [run, setRun] = useState(0), [lost, setLost] = useState(false)
  const dg = useMemo(() => digitsFor(year), [year])
  const finish = () => { try { sessionStorage.setItem('md2050:intro', '1') } catch { /* fără stocare */ } setState('done'); setYear(2050) }

  useEffect(() => {
    let dead = false, off = () => {}
    const intro = run > 0 || !(reduced || seen() || location.hash.length > 1 || scrollY > 200)
    setYear(intro ? 2026 : 2050)
    void import('../features/map/WovenMap').then(({ WovenMap, hasWebGL }) => {
      if (dead || !canvas.current) return
      if (!hasWebGL()) { setYear(2050); return }
      const m = (map.current = new WovenMap(canvas.current, { theme: 'daylight', interactive: false, reduced, background: '#A8C9DC', transparent: true, hero: true, onLost: setLost }))
      const wide = () => m.camera.aspect > 1
      const compose = () => { m.shift.x = wide() ? 0.19 : 0; m.shift.y = wide() ? 0.1 : -0.06; m.applyShift() }
      compose()
      const V = m.target.clone(), end = m.anchor('chisinau').clone(); end.y += 1
      const near = () => ({ x: end.x, y: end.y, z: end.z, d: wide() ? 11.5 : 17, p: 1.28, a: 0.42 }), far = () => ({ x: V.x, y: 0, z: V.z, d: wide() ? 72 : m.overviewDist * 1.2, p: 0.3, a: 0 })
      const pose = { ...far() }, w = V.clone(), apply = () => m.place(w.set(pose.x, pose.y, pose.z), pose.d, pose.p, pose.a)
      const settle = () => { m.u('uAssemble').value = 1; m.u('uRise').value = 1; m.growCity('chisinau', true, 0); Object.assign(pose, near()); apply() }
      let ready = false
      if (!intro) { settle(); ready = true; setState('done') } else {
        setState('play'); m.u('uAssemble').value = 0; m.u('uRise').value = 0; apply()
        const n = { y: 2026 }, inv = () => m.invalidate()
        const x: TL = (tl.current = gsap.timeline({ onComplete: () => { ready = true; finish() } }))
        x.to(m.u('uAssemble'), { value: 1, duration: 3.6, ease: 'power1.inOut', onUpdate: inv }, 0.2)
          .to(n, { y: 2050, duration: 5.4, ease: 'power1.inOut', onUpdate: () => setYear(Math.round(n.y)) }, 0.5)
          .to(m.u('uRise'), { value: 1, duration: 2, ease: 'power2.out', onUpdate: inv }, 3.1)
          .to(pose, { ...near(), duration: 3.8, ease: 'power2.inOut', onUpdate: apply }, 2.7)
          .add(() => { m.growCity('chisinau', true, 2) }, 4.7).to({}, { duration: 0.8 })
        x.settle = () => { settle(); ready = true }
      }
      let f = 0
      const onScroll = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => {
        if (!ready || reduced || scrollY > innerHeight * 1.1) return
        const p = Math.min(1, scrollY / innerHeight), k = gsap.parseEase('power1.inOut')(p), a = near(), b = { ...far(), d: 46, p: 0.95, a: 0.1 }
        for (const key of ['x', 'y', 'z', 'd', 'p', 'a'] as const) pose[key] = a[key] + (b[key] - a[key]) * k
        sky.current?.style.setProperty('--s', String(p)); apply()
      }) }
      const onSize = () => { compose(); if (ready) { Object.assign(pose, near()); apply() } }
      addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onSize); onScroll()
      off = () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onSize) }
    }).catch(() => setYear(2050))
    return () => { dead = true; off(); tl.current?.kill(); map.current?.dispose(); map.current = null }
  }, [run, reduced])

  const skip = () => { tl.current?.kill(); tl.current?.settle?.(); finish() }
  const live = state !== 'still' && !lost
  return (
    <section id="top" className={`hero ${state}${live ? ' live' : ''}`} aria-labelledby="hero-t">
      <div ref={sky} className="sky" aria-hidden="true"><svg viewBox={`0 0 ${dg.w} 9`} shapeRendering="crispEdges"><path d={dg.d} /></svg></div>
      {!live && <Shot id="gates-2050" alt="" className="hstill" eager />}
      <canvas key={run} ref={canvas} role="img" aria-label={t('hero.mapAlt')} />
      <div className="hero-copy"><h1 id="hero-t">{t('hero.title')}</h1><p>{t('hero.sub')}</p><a className="btn dark" href="#today">{t('hero.cta')}</a></div>
      <div className="hero-foot"><span>{t('hero.concept')}</span>{state === 'play' && <button className="link" onClick={skip}>{t('hero.skip')}</button>}{state === 'done' && !reduced && <button className="link" onClick={() => { scrollTo({ top: 0 }); setRun(run + 1) }}>{t('hero.replay')}</button>}</div>
    </section>
  )
}
