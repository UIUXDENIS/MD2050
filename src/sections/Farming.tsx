import { useState } from 'react'
import { useLang } from '../app/i18n'
import { Balance, Concept, Shot } from '../components/Shot'
import { Source } from '../components/Source'
import { AGRI_JOBS, CEREALS, NOTE } from '../data/indicators'
import { CROPS, F_COLS, fieldYield, MIXED, MONO, plotYield, type Crop } from '../features/chapters/models'

const G: Record<Crop, React.ReactNode> = { grain: <path d="M4 1h2v2h2v2h-2v1h2v2h-2v1h-2v-1h-2v-2h2v-1h-2v-2h2z" />, legume: <path d="M1 3h3v3h-3zM6 2h3v3h-3zM4 6h3v3h-3z" />, tree: <path d="M3 0h4v2h2v4h-3v4h-2v-4h-3v-4h2z" />, water: <path d="M0 2h3v1h4v-1h3v2h-3v1h-4v-1h-3zM0 6h3v1h4v-1h3v2h-3v1h-4v-1h-3z" /> }
export default function Farming() {
  const { t, num } = useLang(), [f, setF] = useState<Crop[]>(MONO), [crop, setCrop] = useState<Crop>('tree'), [dry, setDry] = useState(false)
  const [a, b, c] = [1, 2, 3].map((i) => CEREALS[i].v), wet = fieldYield(f, false), d = fieldYield(f, true)
  return (
    <section id="agri" className="farming" aria-labelledby="ag-t">
      <div className="wrap agtop"><h2 id="ag-t">{t('agri.title')}</h2><p className="lede">{t('agri.now', { d: num((1 - b / a) * 100), a: num(a), b: num(b), c: num(c), e: num(AGRI_JOBS, 1) })}</p></div>
      <div className={`fieldw wrap${dry ? ' dry' : ''}`}>
        <div className="fctl"><h3>{t('agri.toolTitle')}</h3><p>{t('agri.toolHelp')}</p>
          <div className="seg" role="group" aria-label={t('agri.toolHelp')}>{CROPS.map((k) => <button key={k} aria-pressed={k === crop} onClick={() => setCrop(k)}><svg viewBox="0 0 10 10" aria-hidden="true">{G[k]}</svg>{t(`agri.crop.${k}`)}</button>)}</div>
          <div className="seg" role="group" aria-label={t('agri.weather')}><button aria-pressed={!dry} onClick={() => setDry(false)}>{t('agri.good')}</button><button aria-pressed={dry} onClick={() => setDry(true)}>{t('agri.dry')}</button></div>
          <div className="row"><button className="link" onClick={() => setF(MONO)}>{t('agri.mono')}</button><button className="link" onClick={() => setF(MIXED)}>{t('agri.mix')}</button></div></div>
        <div className="plots" style={{ gridTemplateColumns: `repeat(${F_COLS}, minmax(0, 1fr))` }}>{f.map((k, i) => <button key={i} className={k} style={{ '--y': plotYield(f, i, dry) / 11 } as React.CSSProperties} aria-label={t('agri.plot', { r: Math.floor(i / F_COLS) + 1, c: (i % F_COLS) + 1, k: t(`agri.crop.${k}`) })} onClick={() => setF(f.map((x, j) => (j === i ? crop : x)))}><svg viewBox="0 0 10 10" aria-hidden="true">{G[k]}</svg></button>)}</div>
        <div className="fout" aria-live="polite"><div className={dry ? '' : 'on'}><strong>{wet}</strong>{t('agri.good')}</div><div className={dry ? 'on' : ''}><strong>{d}</strong>{t('agri.dry')}</div><p>{t('agri.keep', { p: num((d / Math.max(1, wet)) * 100) })}</p><p className="small">{t('agri.note')}</p></div>
      </div>
      <figure className="agimg"><Shot id="open-agri" wide alt={t('agri.vision')} /></figure>
      <div className="wrap duo"><p className="visionp"><i aria-hidden="true" />{t('agri.vision')}</p><Concept /></div>
      <div className="wrap"><Balance k="agri" /><Source id="bns26" note={NOTE.both} head={[t('today.year'), t('today.cereals')]} rows={CEREALS.map((x) => [x.y, num(x.v, 1)])} /></div>
    </section>
  )
}
