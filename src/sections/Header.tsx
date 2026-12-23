import { useEffect, useRef, useState } from 'react'
import { LANGS, setLang, useLang } from '../app/i18n'
import { Wordmark } from '../components/Logo'
import { store } from '../utils/hooks'

export const CHAPTERS = ['today', 'cities', 'portal', 'mobility', 'compare', 'energy', 'edu', 'agri', 'economy', 'health', 'culture', 'map', 'sim', 'day', 'capsule', 'manifest', 'sources'] as const

export function Header() {
  const { t, lang } = useLang(), bar = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false), [sound, setSound] = useState(false), [vol, setVol] = useState(0.5), [solid, setSolid] = useState(false), [cur, setCur] = useState('')
  useEffect(() => {
    setVol(Number(store.get('md2050:vol') ?? 0.5)); let f = 0
    const on = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight
      bar.current?.style.setProperty('--p', String(max > 0 ? scrollY / max : 0)); setSolid(scrollY > innerHeight * 0.7)
      setCur([...CHAPTERS].reverse().find((c) => (document.getElementById(c)?.getBoundingClientRect().top ?? 1e9) < innerHeight * 0.45) ?? '')
    }) }
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }; addEventListener('keydown', k); document.documentElement.style.overflow = 'hidden'; return () => { removeEventListener('keydown', k); document.documentElement.style.overflow = '' } }, [open])
  const toggle = async () => { const m = await import('../features/sound/ambient'); if (sound) m.stopSound(); else await m.startSound(vol); setSound(!sound) }
  const changeVol = async (v: number) => { setVol(v); store.set('md2050:vol', String(v)); (await import('../features/sound/ambient')).setVolume(v) }
  return (
    <header className={`top${solid ? ' solid' : ''}${open ? ' open' : ''}`}>
      <a href="#top" className="brand" aria-label="MD.2050" onClick={() => setOpen(false)}><Wordmark dot={solid || open ? 'var(--lime)' : 'var(--forest)'} /></a>
      <span className="cur" aria-hidden="true">{solid && cur ? t(`nav.${cur}`) : ''}</span>
      <div className="tools">
        <div className="langs" role="group" aria-label={t('nav.lang')}>{LANGS.map((l) => <button key={l} lang={l} aria-pressed={l === lang} onClick={() => void setLang(l)}>{l.toUpperCase()}</button>)}</div>
        <button className="snd" aria-pressed={sound} aria-label={sound ? t('sound.off') : t('sound.on')} title={sound ? t('sound.off') : t('sound.on')} onClick={() => void toggle()}>
          <svg viewBox="0 0 11 9" aria-hidden="true" fill="currentColor" shapeRendering="crispEdges"><path d="M0 3h2V2h1V1h1v7H3V7H2V6H0z" />{sound ? <path d="M6 3h1v3H6zM8 1h1v7H8z" /> : <path d="M6 3h1v1h1v1H7v1H6V5h1V4H6zM9 3h1v1H9v1h1v1H9V5H8V4h1z" />}</svg></button>
        {sound && <input className="vol" type="range" min="0" max="1" step="0.05" value={vol} aria-label={t('sound.volume')} onChange={(e) => void changeVol(+e.target.value)} />}
        <button ref={btn} className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? t('nav.close') : t('nav.index')}</button>
      </div>
      <nav id="nav" aria-label={t('nav.label')} hidden={!open}><ul>{CHAPTERS.map((c) => <li key={c}><a href={`#${c}`} aria-current={c === cur ? 'true' : undefined} onClick={() => setOpen(false)}>{t(`nav.${c}`)}</a></li>)}</ul></nav>
      <div ref={bar} className="thread" aria-hidden="true" />
    </header>
  )
}
