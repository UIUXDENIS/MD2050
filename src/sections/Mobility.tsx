import { useState } from 'react'
import { useLang } from '../app/i18n'
import { Balance, Concept, Shot } from '../components/Shot'
import { Source } from '../components/Source'
import { last, MODES, NOTE, PASSENGERS, ROAD_DEATHS } from '../data/indicators'
import { capacity, LANE, MODES_ORDER, STREET_NOW, STREET_THEN, type Mode } from '../features/chapters/models'

const ART: Record<Mode, React.ReactNode> = {
  car: <><rect x="9" y="70" width="22" height="16" /><rect x="12" y="60" width="16" height="10" /><rect className="k" x="11" y="86" width="5" height="4" /><rect className="k" x="24" y="86" width="5" height="4" /></>,
  bus: <><rect x="5" y="36" width="30" height="50" /><rect className="k" x="8" y="42" width="24" height="16" /><rect className="k" x="8" y="86" width="6" height="4" /><rect className="k" x="26" y="86" width="6" height="4" /></>,
  tram: <><rect x="5" y="28" width="30" height="58" /><rect className="k" x="8" y="36" width="24" height="18" /><rect x="18" y="12" width="4" height="16" /><rect x="10" y="10" width="20" height="3" /><rect className="k" x="6" y="88" width="6" height="2" /><rect className="k" x="28" y="88" width="6" height="2" /></>,
  bike: <><rect x="18" y="58" width="5" height="16" /><rect x="18" y="51" width="5" height="5" /><rect className="k" x="10" y="78" width="8" height="8" /><rect className="k" x="23" y="78" width="8" height="8" /><rect x="14" y="74" width="13" height="3" /></>,
  walk: <><rect x="9" y="66" width="7" height="20" /><rect x="10" y="59" width="5" height="5" /><rect x="24" y="62" width="7" height="24" /><rect x="25" y="55" width="5" height="5" /><rect x="17" y="75" width="5" height="11" /></>,
  tree: <><rect className="k" x="18" y="62" width="4" height="26" /><rect x="6" y="38" width="28" height="24" /><rect x="10" y="24" width="20" height="14" /><rect x="15" y="16" width="10" height="8" /></>,
}
export default function Mobility() {
  const { t, num } = useLang(), [s, setS] = useState<Mode[]>(STREET_NOW), [a, b] = capacity(s), m = last(MODES)
  const cyc = (i: number) => setS(s.map((x, k) => (k === i ? MODES_ORDER[(MODES_ORDER.indexOf(x) + 1) % MODES_ORDER.length] : x)))
  return (
    <section id="mobility" className="mobility" aria-labelledby="mob-t">
      <div className="opener"><Shot id="open-mobility" wide alt={t('mobility.vision')} /><h2 id="mob-t" className="wrap">{t('mobility.title')}</h2></div>
      <div className="wrap duo"><p className="lede">{t('mobility.now', { p: num(last(PASSENGERS).v, 1), t: num(m.trolley, 1), r: num(m.rail, 1), d: last(ROAD_DEATHS).v })}</p><div><p className="visionp"><i aria-hidden="true" />{t('mobility.vision')}</p><Concept /></div></div>
      <div className="wrap street">
        <div className="shead"><h3>{t('mobility.toolTitle')}</h3><p>{t('mobility.toolHelp')}</p><div className="seg"><button aria-pressed={s.join() === STREET_NOW.join()} onClick={() => setS(STREET_NOW)}>{t('mobility.presetNow')}</button><button aria-pressed={s.join() === STREET_THEN.join()} onClick={() => setS(STREET_THEN)}>{t('mobility.presetThen')}</button></div></div>
        <div className="lanes">{s.map((x, i) => <button key={i} className={`lane ${x}`} aria-label={t('mobility.lane', { n: i + 1, m: t(`mobility.mode.${x}`) })} onClick={() => cyc(i)}><svg viewBox="0 0 40 90" preserveAspectRatio="xMidYMax meet" aria-hidden="true">{ART[x]}</svg><span>{t(`mobility.mode.${x}`)}</span></button>)}</div>
        <div className="capa" aria-live="polite"><strong>{t('mobility.cap', { a: num(a), b: num(b) })}</strong><p>{t('mobility.capNote')}</p></div>
      </div>
      <div className="wrap"><Balance k="mobility" />
        <Source id="bns26" note={NOTE.both} head={[t('today.year'), t('mobility.mode.bus'), t('today.trolley'), t('today.rail'), t('today.deaths')]} rows={MODES.map((x, i) => [x.y, num(x.bus, 1), num(x.trolley, 1), num(x.rail, 1), ROAD_DEATHS[i].v])} />
        <Source id="nacto" head={['3 m', '/ h']} rows={MODES_ORDER.map((x) => [t(`mobility.mode.${x}`), `${num(LANE[x][0])}–${num(LANE[x][1])}`])} /></div>
    </section>
  )
}
