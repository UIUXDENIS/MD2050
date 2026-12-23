import { useState, type CSSProperties } from 'react'
import { useLang } from '../app/i18n'
import { Shot } from '../components/Shot'

const PLACES = ['gates', 'boulevard', 'orhei', 'soroca', 'village', 'station', 'school', 'farm'] as const
export default function Compare() {
  const { t } = useLang(), [id, setId] = useState<(typeof PLACES)[number]>('gates'), [v, setV] = useState(50)
  return (
    <section id="compare" className="compare" aria-labelledby="cmp-t">
      <div className="wrap head"><h2 id="cmp-t">{t('compare.title')}</h2><p>{t('compare.lead')}</p></div>
      <figure className="ba" style={{ '--p': `${100 - v}%` } as CSSProperties}>
        <Shot key={`${id}a`} id={`${id}-2026`} alt={`${t(`compare.name.${id}`)}, 2026`} /><Shot key={`${id}b`} id={`${id}-2050`} alt={`${t(`compare.name.${id}`)}, 2050. ${t(`compare.text.${id}`)}`} className="after" />
        <span className="tag l">{t('compare.left')}</span><span className="tag r">{t('compare.right')}</span><i className="bar" aria-hidden="true" />
        <input type="range" min={0} max={100} value={v} aria-label={t('compare.slider')} aria-valuetext={`${v}%`} onChange={(e) => setV(+e.target.value)} dir="rtl" />
      </figure>
      <div className="wrap banav"><div className="seg" role="group" aria-label={t('compare.pick')}>{PLACES.map((p) => <button key={p} aria-pressed={p === id} onClick={() => setId(p)}>{t(`compare.name.${p}`)}</button>)}</div><p aria-live="polite">{t(`compare.text.${id}`)}</p></div>
    </section>
  )
}
