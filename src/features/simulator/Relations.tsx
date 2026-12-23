import { useLang } from '../../app/i18n'
import { DOMAINS, effect, PRESSURES, SYNERGIES, type Allocation, type DomainId, type IndicatorId } from './model'

const HITS: IndicatorId[] = ['sustain', 'resilience', 'inclusion']
/** Dependențele și presiunile modelului, cu grosimea calculată din scenariul curent. */
export function Relations({ a }: { a: Allocation }) {
  const { t } = useLang(), y = (d: DomainId) => 24 + DOMAINS.indexOf(d) * 40, hy = (i: IndicatorId) => 84 + HITS.indexOf(i) * 100
  const syn = SYNERGIES.map((s) => ({ ...s, v: effect(a[s.from]) })), prs = PRESSURES.map((p) => ({ ...p, v: p.k * effect(a[p.cause]) * (1 - effect(a[p.relief])) * 5 }))
  return (
    <div className="rel"><h3>{t('sim.rel')}</h3><p>{t('sim.relHelp')}</p>
      <svg viewBox="0 0 620 380" aria-hidden="true">
        {syn.map((s) => { const p = y(s.from), q = y(s.needs), r = 26 + Math.abs(p - q) * 0.42; return <path key={s.from} className="syn" strokeWidth={1.5 + s.v * 7} d={`M150 ${p}C${150 - r} ${p} ${150 - r} ${q} 150 ${q}`} /> })}
        {prs.map((p) => <path key={p.cause + p.hits} className="prs" strokeWidth={1.5 + p.v * 8} d={`M330 ${y(p.cause)}C400 ${y(p.cause)} 390 ${hy(p.hits)} 452 ${hy(p.hits)}`} />)}
        {DOMAINS.map((d) => <g key={d}><rect x="150" y={y(d) - 15} width="180" height="30" /><rect className="lv" x="150" y={y(d) + 11} width={180 * effect(a[d])} height="4" /><text x="160" y={y(d) + 5}>{t(`sim.domain.${d}`)}</text></g>)}
        {HITS.map((i) => <g key={i}><path className="ind" d={`M452 ${hy(i)}l10-10l10 10l-10 10z`} /><text x="480" y={hy(i) + 5}>{t(`sim.ind.${i}`)}</text></g>)}
      </svg>
      <ul className="sr">{SYNERGIES.map((s) => <li key={s.from}>{t('sim.needs', { a: t(`sim.domain.${s.from}`), b: t(`sim.domain.${s.needs}`) })}</li>)}{PRESSURES.map((p) => <li key={p.cause + p.hits}>{t('sim.presses', { a: t(`sim.domain.${p.cause}`), b: t(`sim.ind.${p.hits}`) })}</li>)}</ul></div>
  )
}
