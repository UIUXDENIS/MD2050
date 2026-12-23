import { useState } from 'react'
import { useLang } from '../app/i18n'
import { Balance, Concept, Shot } from '../components/Shot'
import { Source } from '../components/Source'
import { IT_EU, NOTE, WAGE } from '../data/indicators'
import { STEPS } from '../features/chapters/models'

export default function Economy() {
  const { t, num } = useLang(), names = t('economy.steps', { returnObjects: true }) as string[], [here, setHere] = useState(STEPS.map((_, i) => i === 1)), stay = STEPS.reduce((s, v, i) => s + (here[i] ? v : 0), 0)
  return (
    <section id="economy" className="economy" aria-labelledby="ec-t">
      <div className="wrap"><h2 id="ec-t">{t('economy.title')}</h2></div>
      <div className="wrap chainw"><div className="chh"><h3>{t('economy.toolTitle')}</h3><p>{t('economy.toolHelp')}</p></div>
        <div className="chain">{STEPS.map((v, i) => <button key={i} aria-pressed={here[i]} style={{ flexGrow: v, '--n': v } as React.CSSProperties} onClick={() => setHere(here.map((x, j) => (j === i ? !x : x)))}><b>{v}</b><span>{names[i]}</span><em>{here[i] ? t('economy.here') : t('economy.away')}</em></button>)}</div>
        <strong className="stay" aria-live="polite">{t('economy.stay', { n: stay })}</strong><p className="small">{t('economy.note')}</p></div>
      <div className="ecsplit"><Shot id="open-economy" wide alt={t('economy.vision')} /><div><p className="visionp"><i aria-hidden="true" />{t('economy.vision')}</p><Concept /></div></div>
      <div className="wrap duo"><p className="lede">{t('economy.now', { i: num(IT_EU.y2025, 1), j: num(IT_EU.y2024, 1), w: num(WAGE.all), t: num(WAGE.ict) })}</p><div><Source id="eu" head={['mil. €', '']} rows={[['2024', num(IT_EU.y2024, 1)], ['2025', num(IT_EU.y2025, 1)]]} /><Source id="bns26" note={NOTE.both} head={['lei', '2025']} rows={[['—', num(WAGE.all, 1)], ['IT&C', num(WAGE.ict, 1)]]} /></div></div>
      <div className="wrap"><Balance k="economy" /></div>
    </section>
  )
}
