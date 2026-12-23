import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useLang } from '../app/i18n'
import { Icon } from '../components/Icon'
import { COLS, drawCarpet, DYE, ROWS, weave } from '../features/simulator/carpet'
import { advise, BUDGET, clampTo, decode, DOMAINS, EMPTY, encode, INDICATORS, MAX_PER_DOMAIN, PRESET_IDS, PRESETS, simulate, used, WEIGHTS, type Allocation, type DomainId, type PresetId } from '../features/simulator/model'
import { drawPoster } from '../features/simulator/poster'
import { store } from '../utils/hooks'

const KEY = 'md2050:scenario'

export function Simulator() {
  const { t, lang, num } = useLang()
  const [a, setA] = useState<Allocation>(() => decode(new URLSearchParams(location.search).get('s')) ?? PRESETS.balanced)
  const [cmp, setCmp] = useState<PresetId>('green'), [msg, setMsg] = useState(''), [name, setName] = useState(''), [saved, setSaved] = useState(() => decode(store.get(KEY)))
  const carpet = useRef<HTMLCanvasElement>(null), poster = useRef<HTMLCanvasElement>(null), first = useRef(true)
  const res = useMemo(() => simulate(a), [a]), other = useMemo(() => simulate(PRESETS[cmp]), [cmp]), tips = useMemo(() => advise(a), [a])
  const left = BUDGET - used(a), active = PRESET_IDS.find((p) => encode(PRESETS[p]) === encode(a))

  useEffect(() => { const c = carpet.current!; c.width = COLS * 8; c.height = ROWS * 8; drawCarpet(c.getContext('2d')!, weave(a), 0, 0, 8, '#10141066') }, [a])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const id = setTimeout(() => { if (location.protocol.startsWith('http')) { const u = new URL(location.href); u.searchParams.set('s', encode(a)); history.replaceState(null, '', u) } }, 300)
    return () => clearTimeout(id)
  }, [a])
  useEffect(() => {
    const id = setTimeout(() => void drawPoster(poster.current!, a, res.scores, {
      title: t('sim.posterTitle'), name: name.trim(), note: t('sim.posterNote'), sign: '', font: lang === 'ru' ? 'Manrope Variable' : 'Space Grotesk Variable',
      indicators: Object.fromEntries(INDICATORS.map((i) => [i, t(`sim.ind.${i}`)])) as never,
    }), 200)
    return () => clearTimeout(id)
  }, [a, res, name, lang, t])

  const set = (d: DomainId, want: number) => { const v = clampTo(a, d, want); setMsg(v < want && want <= MAX_PER_DOMAIN ? t('sim.limit') : ''); if (v !== a[d]) setA({ ...a, [d]: v }) }
  const load = (x: Allocation) => { setA(x); setMsg('') }
  const save = () => { if (store.set(KEY, encode(a))) { setSaved(a); setMsg(t('sim.saved')) } else setMsg(t('sim.saveFail')) }
  const blob = () => new Promise<Blob>((ok, no) => poster.current!.toBlob((b) => (b ? ok(b) : no(new Error('png'))), 'image/png'))
  const download = async () => { const u = URL.createObjectURL(await blob()), l = document.createElement('a'); l.href = u; l.download = `MD2050-${lang}.png`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); setMsg(t('sim.made')) }
  const canShare = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })
  const share = async () => { try { await navigator.share({ files: [new File([await blob()], 'MD2050.png', { type: 'image/png' })], title: t('sim.poster') }) } catch { /* utilizatorul a închis fereastra */ } }
  const copy = async () => { const u = new URL(location.href); u.searchParams.set('s', encode(a)); u.hash = 'sim'; try { await navigator.clipboard.writeText(u.href); setMsg(t('sim.copied')) } catch { setMsg(t('sim.copyFail')) } }
  const nm = (d?: DomainId) => (d ? t(`sim.domain.${d}`) : '')
  const list = [...DOMAINS.filter((d) => a[d]).map((d) => `${nm(d)} ${a[d]}`), ...(left ? [t('sim.unspent', { n: left })] : [])].join(', ')
  return (
    <section id="sim" className="sim" aria-labelledby="sim-t">
      <div className="wrap head"><h2 id="sim-t">{t('sim.title')}</h2><p>{t('sim.lead')}</p></div>
      <div className="wrap loom">
        <div className="ctrl">
          <div className="presets" role="group" aria-label={t('sim.presets')}><h3>{t('sim.presets')}</h3>{PRESET_IDS.map((p) => <button key={p} aria-pressed={p === active} onClick={() => load(PRESETS[p])}>{t(`sim.preset.${p}`)}</button>)}</div>
          <ul className="sliders">{DOMAINS.map((d) => (
            <li key={d} style={{ '--v': a[d] / MAX_PER_DOMAIN, '--bg': DYE[d][0], '--ink': DYE[d][1] } as CSSProperties}>
              <span className="chip"><Icon id={d} /></span><label htmlFor={`s-${d}`}>{nm(d)}</label>
              <input id={`s-${d}`} type="range" min={0} max={MAX_PER_DOMAIN} step={1} value={a[d]} onChange={(e) => set(d, +e.target.value)} />
              <output htmlFor={`s-${d}`}>{a[d]}</output>
            </li>))}</ul>
          <div className="row"><button className="btn dark" onClick={save}>{t('sim.save')}</button>{saved && encode(saved) !== encode(a) && <button className="btn line" onClick={() => load(saved)}>{t('sim.restore')}</button>}<button className="btn line" onClick={() => load(EMPTY)}>{t('sim.reset')}</button></div>
          <p className="msg" role="status">{msg}</p>
        </div>
        <figure className="carpet">
          <canvas ref={carpet} role="img" aria-label={t('sim.carpetAlt', { list })} />
          <figcaption>{left > 0 ? <><strong>{left}</strong> {t('sim.left')}</> : t('sim.leftNone')}</figcaption>
        </figure>
      </div>

      <div className="wrap results">
        <div className="head2"><h3>{t('sim.results')}</h3><p>{t('sim.resultsLead')}</p>
          <label className="sel">{t('sim.compare')} <select value={cmp} onChange={(e) => setCmp(e.target.value as PresetId)}>{PRESET_IDS.map((p) => <option key={p} value={p}>{t(`sim.preset.${p}`)}</option>)}</select></label></div>
        <table className="scores"><thead><tr><th scope="col">{t('sim.table')}</th><th scope="col"><i className="me" />{t('sim.mine')}</th><th scope="col"><i className="them" />{t(`sim.preset.${cmp}`)}</th><td /></tr></thead>
          <tbody>{INDICATORS.map((i) => <tr key={i} style={{ '--me': res.scores[i], '--them': other.scores[i] } as CSSProperties}><th scope="row">{t(`sim.ind.${i}`)}</th><td className="v">{num(res.scores[i])}</td><td className="v2">{num(other.scores[i])}</td><td className="viz" aria-hidden="true"><div><i /><b /></div></td></tr>)}</tbody></table>
        <aside><h3>{t('sim.advice')}</h3><ul>{tips.map((x, i) => <li key={i} className={x.kind}>{t(`sim.adv.${x.kind}`, { from: nm(x.from), to: nm(x.to), hits: x.hits ? t(`sim.ind.${x.hits}`) : '', gain: num(x.gain ?? 0, 1) })}</li>)}</ul></aside>
        <details className="how"><summary>{t('sim.how')}</summary><ul>{(t('sim.howText', { returnObjects: true }) as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
          <h4>{t('sim.weights')}</h4><div className="scroll" tabIndex={0} role="region" aria-label={t('sim.weights')}><table><thead><tr><td />{DOMAINS.map((d) => <th key={d} scope="col">{nm(d)}</th>)}</tr></thead><tbody>{INDICATORS.map((i) => <tr key={i}><th scope="row">{t(`sim.ind.${i}`)}</th>{DOMAINS.map((d) => <td key={d}>{WEIGHTS[i][d] ? `${num(WEIGHTS[i][d]! * 100)}%` : ''}</td>)}</tr>)}</tbody></table></div></details>
      </div>

      <div className="wrap poster">
        <canvas ref={poster} role="img" aria-label={`${t('sim.poster')}. ${t('sim.carpetAlt', { list })}`} />
        <div><h3>{t('sim.poster')}</h3><p>{used(a) ? t('sim.posterLead') : t('sim.empty')}</p>
          <label className="field">{t('sim.name')}<input type="text" maxLength={32} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <div className="row"><button className="btn dark" disabled={!used(a)} onClick={() => void download()}>{t('sim.make')}</button>{canShare && <button className="btn line" disabled={!used(a)} onClick={() => void share()}>{t('sim.share')}</button>}{location.protocol.startsWith('http') && <button className="btn line" onClick={() => void copy()}>{t('sim.copy')}</button>}</div>
          <p className="msg" role="status">{msg}</p></div>
      </div>
    </section>
  )
}
