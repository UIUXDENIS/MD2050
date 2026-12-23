import { useState, type CSSProperties } from 'react'
import { useLang } from '../app/i18n'
import { Source } from '../components/Source'
import { BROADBAND, CENSUS, CEREALS, GDP, GRAPES, LIFE, MIGRATION, NOTE, PASSENGERS, POPULATION, POWER, PROTECTED, PUPILS, RENEWABLE } from '../data/indicators'
import { useMedia, useSeen } from '../utils/hooks'

const KNOT = 5, NAT = 200
const MODES = ['all', 'area', 'loss'] as const
type Mode = (typeof MODES)[number]

const K = (v: number) => Math.round(v / KNOT)
export const LOST = POPULATION[0].v - POPULATION[POPULATION.length - 1].v
function Fabric({ mode }: { mode: Mode }) {
  const { t, num } = useLang(), small = useMedia('(max-width: 760px)'), cols = small ? 23 : 46
  const before = K(POPULATION[0].v), lost = before - K(POPULATION[POPULATION.length - 1].v)
  const n = mode === 'loss' ? before : K(CENSUS.total), rural = K(CENSUS.rural)
  const rows = Math.ceil(before / cols)
  return (
    <svg className="fabric" viewBox={`0 0 ${cols} ${rows + 1.6}`} role="img" aria-label={t(`today.${mode}.alt`, { n: mode === 'loss' ? lost : K(CENSUS.total), k: num(KNOT * 1000), r: rural, u: K(CENSUS.total) - rural, t: before })}>
      {Array.from({ length: before }, (_, i) => {
        const x = i % cols, y = Math.floor(i / cols), a = Math.abs((x % 10) - 5) + Math.abs((y % 10) - 5)
        let c = a === 5 || a === 0 ? 'motif' : 'base'
        if (mode === 'area') c = i < rural ? (a === 5 ? 'rural2' : 'rural') : (a === 5 ? 'urban2' : 'urban')
        const loose = mode === 'loss' && i >= before - lost
        return <rect key={i} x={x + 0.04} y={y + 0.04} width=".92" height=".92" className={`${loose ? 'loose' : c}${i >= n ? ' off' : ''}`} style={loose ? ({ '--dy': `${0.5 + ((i * 7) % 10) / 9}px`, '--r': `${((i * 37) % 40) - 20}deg`, transformOrigin: `${x + 0.5}px ${y + 0.5}px` } as CSSProperties) : undefined} />
      })}
    </svg>
  )
}

function Bars({ data, max, unit = 0 }: { data: { y: number | string; v: number }[]; max: number; unit?: number }) {
  const { num } = useLang(), [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <div ref={ref} className={`bars${seen ? ' seen' : ''}`} aria-hidden="true">
      {data.map((d, i) => <div key={d.y} className={i === data.length - 1 ? 'last' : ''}><b>{num(d.v, unit)}</b><i style={{ '--h': d.v / max } as CSSProperties} /><span>{d.y}</span></div>)}
    </div>
  )
}

export default function Today() {
  const { t, num } = useLang(), [mode, setMode] = useState<Mode>('all')
  const [fr, frSeen] = useSeen<HTMLDivElement>(), [pw, pwSeen] = useSeen<HTMLDivElement>()
  const Y = t('today.year'), maxUsed = Math.max(...POWER.map((p) => p.used))
  return (
    <section id="today" className="today" aria-labelledby="today-t">
      <div className="wrap head"><h2 id="today-t">{t('today.title')}</h2><p>{t('today.lead')}</p></div>

      <div className="wrap people">
        <div className="seg" role="group" aria-label={t('today.modesLabel')}>{MODES.map((m) => <button key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>{t(`today.modes.${m}`)}</button>)}</div>
        <Fabric mode={mode} />
        <div className="people-txt" aria-live="polite">
          <strong>{t(`today.${mode}.big`, { v: num(mode === 'loss' ? LOST : CENSUS.total, 1), p: num((CENSUS.rural / CENSUS.total) * 100, 1) })}</strong>
          <div><p>{t(`today.${mode}.text`, { r: num(CENSUS.rural, 1), u: num(CENSUS.urban, 1), a: num(POPULATION[0].v, 1), b: num(POPULATION[POPULATION.length - 1].v, 1), n: K(POPULATION[0].v) - K(POPULATION[POPULATION.length - 1].v) })}</p>
            {mode === 'area' && <ul className="key"><li><i className="rural" />{t('today.area.rural')}</li><li><i className="urban" />{t('today.area.urban')}</li></ul>}
            {mode === 'loss' && <ul className="key"><li><i className="lost" />{t('today.loss.lost')}</li></ul>}
          </div>
        </div>
        {mode === 'loss'
          ? <Source id="bns26" note={NOTE.both} head={[Y, t('today.modes.all')]} rows={POPULATION.map((p) => [p.y, num(p.v, 1)])} />
          : <Source id="rpl24" note={NOTE.territory} head={['2024', '']} rows={[[t('today.modes.all'), num(CENSUS.total, 1)], [t('today.area.rural'), num(CENSUS.rural, 1)], [t('today.area.urban'), num(CENSUS.urban, 1)]]} />}
      </div>

      <div className="wrap migr">
        <div className="txt"><h3>{t('today.migTitle')}</h3><p>{t('today.migText')}</p>
          <Source id="bns26" note={NOTE.both} head={[Y, '±']} rows={MIGRATION.map((m) => [m.y, num(m.v, 1)])} /></div>
        <div ref={fr} className={`fringe${frSeen ? ' seen' : ''}`} aria-hidden="true">
          {MIGRATION.map((m) => <div key={m.y} style={{ flexGrow: Math.round(-m.v) }}><div className="band" /><div className="threads">{Array.from({ length: Math.round(-m.v) }, (_, i) => <i key={i} style={{ '--l': 0.62 + ((i * 29) % 37) / 100, '--d': `${i * 22}ms` } as CSSProperties} />)}</div><b>{num(m.v, 1)}</b><span>{m.y}</span></div>)}
        </div>
      </div>

      <div className="power">
        <div className="wrap">
          <h3>{t('today.powerTitle')}</h3>
          <div ref={pw} className={`prows${pwSeen ? ' seen' : ''}`} aria-hidden="true">
            {POWER.map((p) => <div key={p.y}><span>{p.y}</span><div className="track" style={{ '--u': p.used / maxUsed, '--m': p.made / p.used } as CSSProperties}><i /><b>{num(p.made / 1000)}</b><em>{num(p.used / 1000)}</em></div><strong>{t('today.powerRatio', { v: num((p.made / p.used) * 100) })}</strong></div>)}
          </div>
          <div className="cols"><div><p>{t('today.powerText')}</p><ul className="key"><li><i className="made" />{t('today.powerMade')}</li><li><i className="usedk" />{t('today.powerUsed')}</li></ul></div><p>{t('today.ren')}</p>
            <Source id="bns26" note={NOTE.both} head={[Y, `${t('today.powerMade')}, GWh`, `${t('today.powerUsed')}, GWh`, '%']} rows={POWER.map((p) => [p.y, num(p.made / 1000), num(p.used / 1000), RENEWABLE.find((r) => r.y === p.y) ? num(RENEWABLE.find((r) => r.y === p.y)!.v, 1) : '—'])} /></div>
        </div>
      </div>

      <div className="wrap life">
        <h3>{t('today.lifeTitle')}</h3>
        <div className="lifec" aria-hidden="true">
          {LIFE.map((l) => <div key={l.y} style={{ '--a': (l.m - 64) / 16, '--b': (l.f - 64) / 16 } as CSSProperties}><i /><b className="m">{num(l.m, 1)}</b><b className="f">{num(l.f, 1)}</b><span>{l.y}</span></div>)}
        </div>
        <div className="side"><p>{t('today.lifeText')} {t('today.axis')}</p><ul className="key"><li><i className="men" />{t('today.men')}</li><li><i className="women" />{t('today.women')}</li></ul>
          <Source id="bns26" note={NOTE.both} head={[Y, t('today.men'), t('today.women')]} rows={LIFE.map((l) => [l.y, num(l.m, 1), num(l.f, 1)])} /></div>
      </div>

      <div className="wrap ledger">
        {([['pupils', PUPILS, 1, 1], ['pass', PASSENGERS, 1, 1], ['net', BROADBAND, 1, 1]] as const).map(([k, d, dec]) => (
          <article key={k}><h3>{t(`today.${k}Title`)}</h3><strong>{num(d[d.length - 1].v, dec)}</strong><p>{t(`today.${k}Unit`)}</p><Bars data={[...d]} max={Math.max(...d.map((x) => x.v))} unit={1} /></article>
        ))}
        <article><h3>{t('today.natTitle')}</h3><strong>{num(PROTECTED, 2)}%</strong><p>{t('today.natUnit')}</p>
          <svg className="nat" viewBox="0 0 40 5" role="img" aria-label={t('today.natAlt', { n: Math.round((PROTECTED / 100) * NAT), t: NAT })}>{Array.from({ length: NAT }, (_, i) => <rect key={i} x={(i % 40) + 0.06} y={Math.floor(i / 40) + 0.06} width=".88" height=".88" className={i < Math.round((PROTECTED / 100) * NAT) ? 'on' : ''} />)}</svg></article>
        <Source id="bns26" note={NOTE.both} head={[Y, t('today.pupilsTitle'), t('today.passTitle'), t('today.netTitle')]} rows={[0, 1, 2, 3].map((i) => [`${PUPILS[i].y} / ${PASSENGERS[i].y}`, num(PUPILS[i].v, 1), num(PASSENGERS[i].v, 1), i ? num(BROADBAND[i - 1].v, 1) : '—'])} />
      </div>

      <div className="wrap agri">
        <div className="gdp"><h3>{t('today.gdpTitle')}</h3><strong>{num(GDP.bn, 1)}</strong><p>{t('today.gdpUnit')}</p><p>{t('today.gdpText')}</p></div>
        <div className="harvest"><h3>{t('today.agriTitle')}</h3><p>{t('today.agriText')}</p>
          <div className="two"><div><h4>{t('today.cereals')}</h4><Bars data={CEREALS} max={Math.max(...CEREALS.map((c) => c.v))} /></div><div><h4>{t('today.grapes')}</h4><Bars data={GRAPES} max={Math.max(...GRAPES.map((c) => c.v))} /></div></div>
          <Source id="bns26" note={NOTE.both} head={[Y, t('today.cereals'), t('today.grapes')]} rows={CEREALS.map((c, i) => [c.y, num(c.v, 1), num(GRAPES[i].v, 1)])} /></div>
        <p className="missing">{t('today.missing')}</p>
      </div>
    </section>
  )
}
