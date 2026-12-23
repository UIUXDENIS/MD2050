import gsap from 'gsap'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLang } from '../app/i18n'
import { wordmarkFor } from '../brand/logo'
import type { WovenMap } from '../features/map/WovenMap'
import { useReduced } from '../utils/hooks'

type Phase = 'intro' | 'done'
const seenIntro = () => { try { return sessionStorage.getItem('md2050:intro') === '1' } catch { return false } }

export function Hero() {
  const { t } = useLang(), reduced = useReduced()
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLElement>(null), map = useRef<WovenMap | null>(null), tl = useRef<gsap.core.Timeline | null>(null)
  const [phase, setPhase] = useState<Phase>(() => (reduced || seenIntro() || location.hash.length > 1 || scrollY > 200 ? 'done' : 'intro'))
  const [year, setYear] = useState(2026), [webgl, setWebgl] = useState(true), [run, setRun] = useState(0)
  const mark = useMemo(() => wordmarkFor(year), [year])
  const finish = () => { try { sessionStorage.setItem('md2050:intro', '1') } catch { /* fără stocare */ } setPhase('done') }

  useEffect(() => {
    let dead = false, off = () => {}
    void import('../features/map/WovenMap').then(({ WovenMap, hasWebGL }) => {
      if (dead || !canvas.current) return
      if (!hasWebGL()) { setWebgl(false); setPhase('done'); return }
      const m = (map.current = new WovenMap(canvas.current, { theme: 'daylight', interactive: false, reduced, background: '#A8C9DC' }))
      const wide = () => m.camera.aspect > 1
      const compose = () => { m.shift.x = wide() ? 0.2 : 0; m.shift.y = wide() ? 0.02 : -0.2; m.applyShift() }
      compose()
      const V = m.target.clone(), end = m.anchor('chisinau').clone(); end.y += 0.9
      const near = () => ({ x: end.x, y: end.y, z: end.z, d: wide() ? 12.5 : 17, p: 1.12, a: -0.5 })
      const far = () => ({ x: V.x, y: 0, z: V.z, d: wide() ? 74 : m.overviewDist * 1.35, p: 0.2, a: 0 })
      const pose = { ...far() }, w = V.clone(), apply = () => m.place(w.set(pose.x, pose.y, pose.z), pose.d, pose.p, pose.a)
      const settle = () => { m.u('uAssemble').value = 1; m.u('uRise').value = 1; m.growCity('chisinau', true, 0); Object.assign(pose, near()); apply() }
      let ready = false
      if (phase === 'done') { settle(); ready = true } else {
        m.u('uAssemble').value = 0; m.u('uRise').value = 0; apply()
        const n = { y: 2026 }, inv = () => m.invalidate()
        tl.current = gsap.timeline({ onComplete: () => { ready = true; finish() } })
          .to(m.u('uAssemble'), { value: 1, duration: 4.6, ease: 'power1.inOut', onUpdate: inv }, 0.5)
          .to(n, { y: 2050, duration: 4.4, ease: 'power2.inOut', onUpdate: () => setYear(Math.round(n.y)) }, 0.9)
          .to(pose, { p: 0.75, a: -0.25, d: () => far().d * 0.86, duration: 2.6, ease: 'power2.inOut', onUpdate: apply }, 3.6)
          .to(m.u('uRise'), { value: 1, duration: 2.2, ease: 'power2.out', onUpdate: inv }, 4.3)
          .to(pose, { ...near(), duration: 3, ease: 'power3.inOut', onUpdate: apply }, 5.9)
          .add(() => { m.growCity('chisinau', true, 1.8) }, 7.4)
          .add(finish, 8.1)
        ;(tl.current as gsap.core.Timeline & { settle?: () => void }).settle = () => { settle(); ready = true }
      }
      // La derulare, camera se retrage de la oraș la întreaga țară.
      let f = 0
      const onScroll = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => {
        if (!ready || reduced || scrollY > innerHeight * 1.1) return
        const k = gsap.parseEase('power1.inOut')(Math.min(1, scrollY / innerHeight)), a = near(), b = { ...far(), p: 0.6, a: -0.2 }
        for (const key of ['x', 'y', 'z', 'd', 'p', 'a'] as const) pose[key] = a[key] + (b[key] - a[key]) * k
        apply()
      }) }
      const onSize = () => { compose(); if (ready) { Object.assign(pose, near()); apply() } }
      addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onSize); onScroll()
      off = () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onSize) }
    })
    return () => { dead = true; off(); tl.current?.kill(); map.current?.dispose(); map.current = null }
    // Faza se citește doar la montare; `run` repornește introducerea.
  }, [run, reduced]) // eslint-disable-line react-hooks/exhaustive-deps

  const skip = () => { const x = tl.current as (gsap.core.Timeline & { settle?: () => void }) | null; x?.kill(); x?.settle?.(); finish() }
  const replay = () => { setYear(2026); setPhase('intro'); setRun((r) => r + 1) }
  return (
    <section ref={root} id="top" className={`hero ${phase}${webgl ? '' : ' flat'}`} aria-labelledby="hero-t">
      <canvas key={run} ref={canvas} role="img" aria-label={t('hero.mapAlt')} />
      <div className="hero-copy">
        <div className="hero-t">
          <h1 id="hero-t">{t('hero.title')}</h1>
      {phase === 'intro' && (
        <div className="count"><svg viewBox={`0 0 ${mark.w} 9`} aria-hidden="true" shapeRendering="crispEdges" fill="currentColor"><path d={mark.d} /><path d={mark.dot} transform={`translate(${mark.dotX} ${mark.dotY})`} fill="var(--forest)" /></svg></div>
      )}
        </div>
        <p>{t('hero.sub')}</p>
        <a className="btn lime" href="#today">{t('hero.cta')}</a>
      </div>
      <div className="hero-foot">
        {phase === 'intro' ? <button className="link" onClick={skip}>{t('hero.skip')}</button> : <>{webgl && <span>{t('hero.concept')}</span>}{webgl && !reduced && <button className="link" onClick={replay}>{t('hero.replay')}</button>}</>}
      </div>
    </section>
  )
}
