import { useEffect, useRef, useState } from 'react'
import { useLang } from '../app/i18n'
import { Concept, Shot } from '../components/Shot'
import { useReduced } from '../utils/hooks'

interface Choice { a: string; r: string; s: string }
interface Step { h: string; t: string; p: string; d: string; c?: Choice[] }
/** Arhitectura acceptă mai multe personaje: fiecare are pașii în locales (`day.steps`) și imaginile `day-<oră>`. */
export default function Day() {
  const { t } = useLang(), steps = t('day.steps', { returnObjects: true }) as Step[], [cur, setCur] = useState(0), [pick, setPick] = useState<Record<number, number>>({}), list = useRef<HTMLOListElement>(null), reduced = useReduced()
  useEffect(() => { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setCur(Number((e.target as HTMLElement).dataset.i)) }), { rootMargin: '-45% 0px -45% 0px' }); list.current!.querySelectorAll('[data-i]').forEach((x) => io.observe(x)); return () => io.disconnect() }, [])
  const chosen = steps.flatMap((s, i) => (s.c && pick[i] !== undefined ? [s.c[pick[i]].s] : [])), goto = (i: number) => document.getElementById(`ora-${i}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
  return (
    <section id="day" className="day" aria-labelledby="day-t">
      <div className="dstage" aria-hidden="true">{steps.map((s, i) => <div key={s.h} className={i === cur ? 'on' : ''}>{Math.abs(i - cur) < 2 && <Shot id={`day-${s.h.slice(0, 2)}`} wide alt="" eager />}</div>)}<strong key={cur}>{steps[cur].h}</strong></div>
      <div className="dflow">
        <header className="wrap dhead"><h2 id="day-t">{t('day.title')}</h2><p>{t('day.lead')}</p><nav aria-label={t('day.hours')}>{steps.map((s, i) => <button key={s.h} aria-current={i === cur || undefined} onClick={() => goto(i)}>{s.h}</button>)}</nav></header>
        <ol ref={list} className="wrap">{steps.map((s, i) => (
          <li key={s.h} id={`ora-${i}`} data-i={i}><article><p className="hour">{s.h}</p><h3>{s.t}</h3><p>{s.p}</p><blockquote>{s.d.split('\n').map((x) => <p key={x}>{x}</p>)}</blockquote>
            {s.c && <div className="choice" role="group" aria-label={t('day.choose')}><p>{t('day.choose')}</p>{s.c.map((c, k) => <button key={c.a} className="btn lime" aria-pressed={pick[i] === k} onClick={() => setPick({ ...pick, [i]: k })}>{c.a}</button>)}<p className="res" aria-live="polite">{pick[i] !== undefined && s.c[pick[i]].r}</p></div>}
            {i === steps.length - 1 && chosen.length > 0 && <div className="recap"><h4>{t('day.recap')}</h4><ul>{chosen.map((x) => <li key={x}>{x}</li>)}</ul><button className="link" onClick={() => { setPick({}); goto(0) }}>{t('day.again')}</button></div>}</article></li>))}</ol>
        <div className="wrap dnote"><p>{t('day.soon')}</p><Concept /></div>
      </div>
    </section>
  )
}
