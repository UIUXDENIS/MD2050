import { useEffect } from 'react'
import { useReduced } from '../utils/hooks'

/**
 * Trei mișcări la derulare, fiecare cu un rol:
 * 1. marginea în trepte „crește” când capitolul următor intră (anunță schimbarea);
 * 2. titlurile h2 se descoperă rând cu rând, ca o bătătură (marchează începutul);
 * 3. imaginile mari se mișcă ușor mai încet decât pagina (dau adâncime).
 * Derularea nativă nu este preluată. Conținutul rămâne vizibil dacă modulul nu se încarcă.
 */
export function useWeaveScroll() {
  const reduced = useReduced()
  useEffect(() => {
    if (reduced) return
    let kill = () => {}
    let dead = false
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (dead) return
      gsap.registerPlugin(ScrollTrigger)
      const done = new WeakSet<Element>(), ctx = gsap.context(() => {})
      const scan = () => ctx.add(() => {
        document.querySelectorAll('.seam svg').forEach((e) => { if (done.has(e)) return; done.add(e); gsap.fromTo(e, { scaleY: 0.05 }, { scaleY: 1, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'top 72%', scrub: 0.3 } }) })
        document.querySelectorAll('main h2').forEach((e) => { if (done.has(e)) return; done.add(e); if (e.getBoundingClientRect().top < innerHeight) return; gsap.fromTo(e, { clipPath: 'inset(-10% -5% 100% -5%)' }, { clipPath: 'inset(-10% -5% -20% -5%)', duration: 0.9, ease: 'steps(9)', clearProps: 'clipPath', scrollTrigger: { trigger: e, start: 'top 88%', once: true } }) })
        document.querySelectorAll('.opener img, .enimg img, .edimg img, .agimg img, .heimg img').forEach((e) => { if (done.has(e)) return; done.add(e); gsap.fromTo(e, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: e.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }) })
      })
      let q = 0
      const mo = new MutationObserver(() => { clearTimeout(q); q = window.setTimeout(() => { scan(); ScrollTrigger.refresh() }, 250) }); mo.observe(document.querySelector('main')!, { childList: true, subtree: true }); scan()
      kill = () => { mo.disconnect(); clearTimeout(q); ctx.revert() }
    }).catch(() => {})
    return () => { dead = true; kill() }
  }, [reduced])
}
