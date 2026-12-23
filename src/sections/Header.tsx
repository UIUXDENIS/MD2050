import { useEffect, useRef, useState } from 'react'
import { LANGS, setLang, useLang } from '../app/i18n'
import { Wordmark } from '../components/Logo'
import { store } from '../utils/hooks'

export const CHAPTERS = ['today', 'map', 'sim', 'manifest', 'sources'] as const

export function Header() {
  const { t, lang } = useLang(), bar = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false), [sound, setSound] = useState(false), [vol, setVol] = useState(() => Number(store.get('md2050:vol') ?? 0.5)), [solid, setSolid] = useState(false)
  useEffect(() => {
    let f = 0
    const on = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight
      bar.current?.style.setProperty('--p', String(max > 0 ? scrollY / max : 0)); setSolid(scrollY > innerHeight * 0.7)
    }) }
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  const toggle = async () => { const m = await import('../features/sound/ambient'); if (sound) m.stopSound(); else await m.startSound(vol); setSound(!sound) }
  const changeVol = async (v: number) => { setVol(v); store.set('md2050:vol', String(v)); (await import('../features/sound/ambient')).setVolume(v) }
  return (
    <header className={`top${solid ? ' solid' : ''}${open ? ' open' : ''}`}>
      <a href="#top" className="brand" aria-label="MD.2050"><Wordmark dot={solid || open ? 'var(--lime)' : 'var(--forest)'} /></a>
      <button className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? t('nav.close') : t('nav.menu')}</button>
      <nav id="nav" aria-label={t('nav.label')}>
        <ul>{CHAPTERS.map((c) => <li key={c}><a href={`#${c}`} onClick={() => setOpen(false)}>{t(`nav.${c}`)}</a></li>)}</ul>
        <div className="tools">
          <div className="langs" role="group" aria-label={t('nav.lang')}>{LANGS.map((l) => <button key={l} lang={l} aria-pressed={l === lang} onClick={() => void setLang(l)}>{l.toUpperCase()}</button>)}</div>
          <button className="snd" aria-pressed={sound} aria-label={sound ? t('sound.off') : t('sound.on')} title={sound ? t('sound.off') : t('sound.on')} onClick={() => void toggle()}>
            <svg viewBox="0 0 11 9" aria-hidden="true" fill="currentColor" shapeRendering="crispEdges"><path d="M0 3h2V2h1V1h1v7H3V7H2V6H0z" />{sound ? <path d="M6 3h1v3H6zM8 1h1v7H8z" /> : <path d="M6 3h1v1h1v1H7v1H6V5h1V4H6zM9 3h1v1H9v1h1v1H9V5H8V4h1z" />}</svg>
          </button>
          {sound && <input className="vol" type="range" min="0" max="1" step="0.05" value={vol} aria-label={t('sound.volume')} onChange={(e) => void changeVol(+e.target.value)} />}
        </div>
      </nav>
      <div ref={bar} className="thread" aria-hidden="true" title={t('nav.progress')} />
    </header>
  )
}
