import { useMemo, useState } from 'react'
import { useLang } from '../app/i18n'
import { Balance, Concept, Shot } from '../components/Shot'
import { Source } from '../components/Source'
import { last, NOTE, POWER } from '../data/indicators'
import { energyDay, MEAN_MW, type EnergyIn } from '../features/chapters/models'

const RANGE = [['solar', 3000, 50, 'MW'], ['wind', 2000, 50, 'MW'], ['store', 8000, 100, 'MWh'], ['flex', 0.3, 0.01, '%']] as const
const STEP = 40
export default function Energy() {
  const { t, num } = useLang(), [q, setQ] = useState<EnergyIn>({ solar: 700, wind: 300, store: 0, flex: 0, cloud: false, calm: false }), d = useMemo(() => energyDay(q), [q]), p = last(POWER)
  const H = 860, y = (v: number) => 300 - (v / H) * 290, col = (h: number, from: number, v: number, c: string) => Array.from({ length: Math.round(v / STEP) }, (_, i) => <rect key={c + i} className={c} x={h * 40 + 3} width="34" y={y(from + (i + 1) * STEP) + 1} height={(STEP / H) * 290 - 2} />)
  return (
    <section id="energy" className="energy" aria-labelledby="en-t">
      <div className="wrap entop"><h2 id="en-t">{t('energy.title')}</h2><p className="lede">{t('energy.now', { p: num((p.made / p.used) * 100), m: num(MEAN_MW) })}</p></div>
      <div className="wrap entool">
        <div className="enhead"><h3>{t('energy.toolTitle')}</h3><div className="seg"><button aria-pressed={q.cloud} onClick={() => setQ({ ...q, cloud: !q.cloud })}>{t('energy.cloud')}</button><button aria-pressed={q.calm} onClick={() => setQ({ ...q, calm: !q.calm })}>{t('energy.calm')}</button></div></div>
        <div className="chart"><svg viewBox="0 0 960 330" role="img" aria-label={`${t('energy.chart')}. ${t('energy.covered', { p: num(d.share * 100) })}`}>
          {d.need.map((n, h) => <g key={h}><rect className="needbg" x={h * 40 + 3} width="34" y={y(n)} height={300 - y(n)} />{col(h, 0, d.sun[h], 'sun')}{col(h, Math.round(d.sun[h] / STEP) * STEP, d.wind[h], 'wind')}{col(h, Math.round(d.sun[h] / STEP) * STEP + Math.round(d.wind[h] / STEP) * STEP, d.batt[h], 'batt')}<rect className="need" x={h * 40} width="40" y={y(n) - 2} height="4" />{h % 3 === 0 && <text x={h * 40 + 20} y="324">{h}:00</text>}</g>)}
        </svg><ul className="key"><li><i className="sun" />{t('energy.solar')}</li><li><i className="wind" />{t('energy.wind')}</li><li><i className="batt" />{t('energy.store')}</li><li><i className="need" />{t('energy.need')}</li></ul></div>
        <div className="enctl">{RANGE.map(([k, max, st, u]) => <label key={k} style={{ '--v': q[k] / max } as React.CSSProperties}>{t(`energy.${k}`)}<output>{u === '%' ? num(q[k] * 100) : num(q[k])} {u}</output><input type="range" min={0} max={max} step={st} value={q[k]} onChange={(e) => setQ({ ...q, [k]: +e.target.value })} /></label>)}</div>
        <div className="enout" aria-live="polite"><strong>{t('energy.covered', { p: num(d.share * 100) })}</strong><p>{d.gap < 1 ? t('energy.ok') : t('energy.gap', { h: `${d.worst}:00`, m: num(d.gap) })} {d.waste > 50 && t('energy.waste', { m: num(d.waste) })}</p><p className="small">{t('energy.note')}</p></div>
      </div>
      <figure className="enimg"><Shot id="open-energy" wide alt={t('energy.vision')} /><figcaption className="wrap"><p className="visionp"><i aria-hidden="true" />{t('energy.vision')}</p><Concept /></figcaption></figure>
      <div className="wrap"><Balance k="energy" /><Source id="bns26" note={NOTE.both} head={[t('today.year'), `${t('today.powerMade')}, MWh`, `${t('today.powerUsed')}, MWh`]} rows={POWER.map((x) => [x.y, num(x.made), num(x.used)])} /></div>
    </section>
  )
}
