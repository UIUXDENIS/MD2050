import { useEffect, useRef, useState } from 'react'
import { useLang } from '../app/i18n'
import { mark, wordmark } from '../brand/logo'
import { CATS, load, MAX, remote, removeLocal, send, slot, type Cat, type Err, type Msg } from '../features/capsule/api'
import { canShareFiles, saveBlob, useMedia } from '../utils/hooks'

const INK: Record<Cat, string> = { place: '#34634B', people: '#D4FA52', nature: '#5E9A6F', work: '#101410', memory: '#A8C9DC', other: '#b9a884' }
const D: Record<Cat, string> = { place: 'M0 0h1v1h-1z', people: 'M.5 0l.5.5l-.5.5l-.5-.5z', nature: 'M.5 0l.5 1h-1z', work: 'M0 .3h1v.4h-1z', memory: 'M.3 0h.4v.3h.3v.4h-.3v.3h-.4v-.3h-.3v-.4h.3z', other: 'M.5 0a.5.5 0 1 0 .001 0z' }
function wrap(c: CanvasRenderingContext2D, s: string, w: number) { const out: string[] = []; let l = ''; for (const x of s.split(/\s+/)) { if (l && c.measureText(`${l} ${x}`).width > w) { out.push(l); l = x } else l = l ? `${l} ${x}` : x } out.push(l); return out }
async function card(cv: HTMLCanvasElement, text: string, cat: Cat, who: string, font: string, label: string) {
  await document.fonts.load(`600 60px "${font}"`, text); cv.width = cv.height = 1080; const c = cv.getContext('2d')!, bg = cat === 'memory' ? '#A8C9DC' : cat === 'people' ? '#D4FA52' : '#F3F3E9'
  c.fillStyle = bg; c.fillRect(0, 0, 1080, 1080); c.fillStyle = cat === 'memory' || cat === 'people' || cat === 'other' ? '#34634B' : INK[cat]; const p = new Path2D(mark)
  for (let i = 0; i < 9; i++) for (const y of [0, 936]) { c.save(); c.translate(i * 120 + 1.5, y + 13); c.scale(9, 9); c.fill(p); c.restore() }
  c.fillStyle = '#101410'; let z = 84, ls: string[]; do { z -= 2; c.font = `600 ${z}px "${font}"`; c.letterSpacing = `${-z * 0.04}px`; ls = wrap(c, text, 936) } while (ls.length * z * 1.06 > 560 && z > 30)
  ls.forEach((l, i) => c.fillText(l, 72, 210 + z * 0.8 + i * z * 1.06)); c.letterSpacing = '0px'; c.font = '700 28px "Manrope Variable"'; c.fillText(`${who}. ${label}, 2050`, 72, 890, 640)
  c.save(); c.translate(780, 866); c.scale(228 / wordmark.w, 228 / wordmark.w); c.fill(new Path2D(wordmark.d)); c.translate(wordmark.dotX, wordmark.dotY); c.fillStyle = '#34634B'; c.fill(new Path2D(wordmark.dot)); c.restore()
}
export default function Capsule() {
  const { t, lang } = useLang(), [all, setAll] = useState<Msg[]>([]), [text, setText] = useState(''), [cat, setCat] = useState<Cat>('place'), [name, setName] = useState(''), [err, setErr] = useState<Err | null>(null), [ok, setOk] = useState(false), [sel, setSel] = useState<Msg | null>(null), [busy, setBusy] = useState(false)
  const t0 = useRef(0), trap = useRef<HTMLInputElement>(null), cv = useRef<HTMLCanvasElement>(null), small = useMedia('(max-width: 760px)'), cols = small ? 20 : 56, rows = small ? 24 : 16, n = cols * rows
  useEffect(() => { t0.current = Date.now(); void load().then(setAll).catch(() => setErr('net')) }, [])
  const who = (m: { name: string }) => m.name || t('capsule.anon'), shown = sel ?? { text: text.trim() || t('capsule.placeholder'), cat, name }
  useEffect(() => { const id = setTimeout(() => void card(cv.current!, shown.text, shown.cat, who(shown), lang === 'ru' ? 'Manrope Variable' : 'Space Grotesk Variable', t(`capsule.cats.${shown.cat}`)), 150); return () => clearTimeout(id) }) // redesenează previzualizarea
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); const r = await send({ text, cat, name, lang, trap: trap.current!.value, ms: Date.now() - t0.current }); setBusy(false); setErr(r); if (r) { setOk(false); document.getElementById('cap-msg')?.focus(); return } setOk(true); if (!remote) { const l = await load(); setAll(l); setSel(l[l.length - 1] ?? null) } setText('') }
  const blob = () => new Promise<Blob>((y, no) => cv.current!.toBlob((b) => (b ? y(b) : no(new Error('png')))))
  const count = CATS.map((c) => [c, all.filter((m) => m.cat === c).length] as const).filter(([, k]) => k)
  return (
    <section id="capsule" className="capsule" aria-labelledby="cap-t">
      <div className="wrap head"><h2 id="cap-t">{t('capsule.title')}</h2><p>{t('capsule.lead')}</p></div>
      <p className="wrap mode"><span>{remote ? t('capsule.remote') : t('capsule.local')}</span></p>
      <div className="wrap collective" role="group" aria-label={t('capsule.fabric', { n: all.length })}>
        <svg viewBox={`0 0 ${cols} ${rows}`}><defs><pattern id="warp" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M.42 0h.16v1h-.16z" /></pattern></defs><rect className="warp" width={cols} height={rows} fill="url(#warp)" aria-hidden="true" />
          {all.slice(-n).map((m, i) => { const s = slot(i, n), x = s % cols, y = Math.floor(s / cols); return <g key={m.id} className={`kn${sel?.id === m.id ? ' on' : ''}`} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-label={t('capsule.knot', { c: t(`capsule.cats.${m.cat}`), w: who(m) })} aria-pressed={sel?.id === m.id} onClick={() => setSel(m)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(m) } }}><rect width="1" height="1" fill="#F3F3E9" /><path d={D[m.cat]} fill={INK[m.cat]} /></g> })}</svg>
        {!all.length && <p className="none">{t('capsule.empty')}</p>}
      </div>
      <div className="wrap capg">
        <form onSubmit={(e) => void submit(e)} noValidate>
          <label htmlFor="cap-msg">{t('capsule.msg')}</label><textarea id="cap-msg" rows={4} maxLength={MAX + 40} value={text} aria-invalid={!!err} aria-describedby="cap-h cap-e" onChange={(e) => { setText(e.target.value); setSel(null); setErr(null); setOk(false) }} />
          <p id="cap-h" className="small">{t('capsule.chars', { n: text.trim().length, m: MAX })}. {t('capsule.privacy')}</p>
          <fieldset><legend>{t('capsule.cat')}</legend>{CATS.map((c) => <label key={c} className={c === cat ? 'on' : ''}><input type="radio" name="cat" value={c} checked={c === cat} onChange={() => { setCat(c); setSel(null) }} /><svg viewBox="0 0 1 1" aria-hidden="true"><path d={D[c]} fill={INK[c]} /></svg>{t(`capsule.cats.${c}`)}</label>)}</fieldset>
          <label htmlFor="cap-n">{t('capsule.name')}</label><input id="cap-n" type="text" maxLength={40} autoComplete="given-name" value={name} onChange={(e) => { setName(e.target.value); setSel(null) }} /><input ref={trap} className="trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="btn dark" disabled={busy}>{t('capsule.send')}</button><p id="cap-e" className="msg" role="status">{err ? t(`capsule.err.${err}`) : ok ? (remote ? t('capsule.okRemote') : t('capsule.okLocal')) : ''}</p>
        </form>
        <div className="capcard"><canvas ref={cv} role="img" aria-label={`${t('capsule.preview')}: ${shown.text}`} /><div className="row"><button className="btn dark" disabled={!sel && !text.trim()} onClick={() => void blob().then((b) => saveBlob(b, 'MD2050-mesaj.png'))}>{t('capsule.card')}</button>{canShareFiles() && <button className="btn line" disabled={!sel && !text.trim()} onClick={() => void blob().then((b) => navigator.share({ files: [new File([b], 'MD2050.png', { type: 'image/png' })] })).catch(() => {})}>{t('capsule.share')}</button>}{sel && !remote && <button className="btn line" onClick={() => { setAll(removeLocal(sel.id)); setSel(null) }}>{t('capsule.del')}</button>}</div>
          {count.length > 0 && <div className="themes"><h3>{t('capsule.themes')}</h3><ul>{count.sort((a, b) => b[1] - a[1]).map(([c, k]) => <li key={c}>{t(`capsule.cats.${c}`)}<b>{k}</b></li>)}</ul></div>}</div>
      </div>
    </section>
  )
}
