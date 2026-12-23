import { useState } from 'react'
import { useLang } from '../app/i18n'
import { Concept, Shot } from '../components/Shot'
import { Source } from '../components/Source'
import { CITIES, type CityId } from '../data/cities'
import { CITY_POP, NOTE } from '../data/indicators'

const SCENE: Record<CityId, string> = { chisinau: 'gates', balti: 'balti', orhei: 'orhei', cahul: 'cahul', soroca: 'soroca', ungheni: 'station', comrat: 'comrat' }
export default function Cities() {
  const { t, pick, num } = useLang(), [id, setId] = useState<CityId>('soroca'), c = CITIES.find((x) => x.id === id)!
  const go = (d: number) => { const i = (CITIES.findIndex((x) => x.id === id) + d + CITIES.length) % CITIES.length; setId(CITIES[i].id); document.getElementById(`tab-${CITIES[i].id}`)?.focus() }
  return (
    <section id="cities" className="cities" aria-labelledby="cities-t">
      <div className="wrap head"><h2 id="cities-t">{t('cities.title')}</h2><p>{t('cities.lead')}</p></div>
      <div className="cityview" role="tabpanel" id="city-panel" aria-labelledby={`tab-${id}`}>
        <div className="cityimg">{CITIES.map((x) => <div key={x.id} className={x.id === id ? 'on' : ''} aria-hidden={x.id !== id}><Shot id={`${SCENE[x.id]}-2050`} alt={x.id === id ? `${pick(x.name)}, 2050. ${pick(x.vision)}` : ''} /></div>)}</div>
        <strong className="cityname" key={id} aria-hidden="true">{pick(c.name)}</strong>
      </div>
      <div className="wrap citytabs" role="tablist" aria-label={t('cities.pick')} onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) } }}>{CITIES.map((x) => <button key={x.id} id={`tab-${x.id}`} role="tab" aria-selected={x.id === id} aria-controls="city-panel" tabIndex={x.id === id ? 0 : -1} onClick={() => setId(x.id)}>{pick(x.name)}</button>)}</div>
      <div className="wrap citytxt" aria-live="polite">
        <div><h3>{t('common.now')}</h3><p>{pick(c.root)}</p><p className="pop">{t('cities.pop', { v: num(CITY_POP[id], 1) })}</p></div>
        <div className="big"><h3><i aria-hidden="true" />{t('common.then')}</h3><p>{pick(c.vision)}</p><ul>{(t(`cities.ideas.${id}`, { returnObjects: true }) as string[]).map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div><h3>{t('map.tension')}</h3><p>{pick(c.tension)}</p><a href="#map" onClick={() => dispatchEvent(new CustomEvent('md:city', { detail: id }))}>{t('cities.onMap')}</a></div>
      </div>
      <div className="wrap"><Concept>{t('cities.place', { p: t(`cities.places.${id}`) })}.</Concept><Source id="rpl24" note={NOTE.territory} head={[t('map.cities'), '2024']} rows={CITIES.map((x) => [pick(x.name), num(CITY_POP[x.id], 1)])} /></div>
    </section>
  )
}
