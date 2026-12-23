import { Component, lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import i18n from 'i18next'
import { isServer } from '../utils/hooks'

const wake: (() => void)[] = [], pending: Promise<unknown>[] = []
/** Codul unui capitol se descarcă abia când capitolul se apropie de ecran. HTML-ul pre-randat rămâne vizibil până atunci. */
function whenNear(id: string) {
  if (isServer) return Promise.resolve()
  return new Promise<void>((ok) => {
    // Elementul se caută de fiecare dată: React poate înlocui nodul între timp.
    const look = () => { const r = document.getElementById(id)?.getBoundingClientRect(); if (r && r.top < innerHeight * 2.4 && r.bottom > -innerHeight * 1.4) end() }
    const end = () => { removeEventListener('scroll', look); removeEventListener('resize', look); clearInterval(tick); ok() }
    const tick = setInterval(look, 700)
    wake.push(end); addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); requestAnimationFrame(look)
  })
}
/** Înainte de schimbarea limbii, toate capitolele trebuie să fie active, altfel ar rămâne în limba veche. */
export async function wakeAll() { wake.splice(0).forEach((f) => f()); await Promise.allSettled(pending); await new Promise((r) => setTimeout(r, 50)) }

class Guard extends Component<{ children: ReactNode; id: string }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <section id={this.props.id} className="fail"><p>{i18n.t('common.loadFail')}</p><button className="btn dark" onClick={() => location.reload()}>{i18n.t('common.retry')}</button></section> : this.props.children }
}
export function chapter(id: string, load: () => Promise<{ default: ComponentType }>) {
  const C = lazy(() => { const p = whenNear(id).then(load); pending.push(p); return p })
  return function Chapter() { return <Guard id={id}><Suspense fallback={<section id={id} className="hold" aria-busy="true" />}><C /></Suspense></Guard> }
}
