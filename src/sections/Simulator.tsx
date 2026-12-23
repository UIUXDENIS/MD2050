import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useLang } from '../app/i18n'
import { Icon } from '../components/Icon'
import { COLS, drawCarpet, DYE, ROWS, weave } from '../features/simulator/carpet'
import { advise, BUDGET, clampTo, decode, DOMAINS, EMPTY, encode, INDICATORS, MAX_PER_DOMAIN, PRESET_IDS, PRESETS, simulate, used, WEIGHTS, type Allocation, type DomainId } from '../features/simulator/model'
import { COMPS, compose, FORMATS, toCanvas, toSvg, type Comp, type Format } from '../features/simulator/poster'
import { Relations } from '../features/simulator/Relations'
import { MAX_SAVES, readSaves, writeSaves, type Saved } from '../features/simulator/saves'
import { canShareFiles, saveBlob } from '../utils/hooks'

const onWeb = () => location.protocol.startsWith('http')
export default function Simulator() {
  const { t, lang, num } = useLang()
  const [a, setA] = useState<Allocation>(PRESETS.balanced), [prev, setPrev] = useState<Allocation | null>(null), [cmp, setCmp] = useState<string[]>(['p:green']), [msg, setMsg] = useState(''), [pmsg, setPmsg] = useState(''), [name, setName] = useState(''), [saves, setSaves] = useState<Saved[]>([]), [sname, setSname] = useState(''), [fmt, setFmt] = useState<Format>('post'), [comp, setComp] = useState<Comp>('carpet'), [web, setWeb] = useState(false)
  const carpet = useRef<HTMLCanvasElement>(null), poster = useRef<HTMLCanvasElement>(null), touched = useRef(false)
  const res = useMemo(() => simulate(a), [a]), before = useMemo(() => (prev ? simulate(prev) : null), [prev]), tips = useMemo(() => advise(a), [a]), left = BUDGET - used(a), active = PRESET_IDS.find((p) => encode(PRESETS[p]) === encode(a))
  const options = [...PRESET_IDS.map((p) => ({ k: `p:${p}`, n: t(`sim.preset.${p}`), a: PRESETS[p] })), ...saves.map((s) => ({ k: `s:${s.id}`, n: s.name, a: s.a }))]
  const others = cmp.flatMap((k) => { const o = options.find((x) => x.k === k); return o ? [{ ...o, s: simulate(o.a).scores }] : [] })

  useEffect(() => { setWeb(onWeb()); setSaves(readSaves()); const s = decode(new URLSearchParams(location.search).get('s')); if (s) setA(s) }, [])
  useEffect(() => { const c = carpet.current!; c.width = COLS * 8; c.height = ROWS * 8; drawCarpet(c.getContext('2d')!, weave(a), 0, 0, 8, '#10141066') }, [a])
  useEffect(() => { if (!touched.current) return; const id = setTimeout(() => { if (onWeb()) { const u = new URL(location.href); u.searchParams.set('s', encode(a)); history.replaceState(null, '', u) } }, 300); return () => clearTimeout(id) }, [a])
  const build = () => compose(a, res.scores, { title: t('sim.posterTitle'), name: name.trim(), note: t('sim.posterNote'), font: lang === 'ru' ? 'Manrope Variable' : 'Space Grotesk Variable', indicators: Object.fromEntries(INDICATORS.map((i) => [i, t(`sim.ind.${i}`)])) as never }, fmt, comp)
  useEffect(() => { const id = setTimeout(() => void toCanvas(poster.current!, build()), 200); return () => clearTimeout(id) }, [a, name, lang, fmt, comp, t]) // eslint-disable-line react-hooks/exhaustive-deps

  const apply = (x: Allocation) => { touched.current = true; setPrev(a); setA(x) }
  const set = (d: DomainId, want: number) => { const v = clampTo(a, d, want); setMsg(v < want && want <= MAX_PER_DOMAIN ? t('sim.limit') : ''); if (v !== a[d]) apply({ ...a, [d]: v }) }
  const load = (x: Allocation) => { apply(x); setMsg('') }
  const save = () => { if (saves.length >= MAX_SAVES) return setMsg(t('sim.max')); const s: Saved = { id: String(Date.now()), name: sname.trim() || t('sim.saveDefault', { n: saves.length + 1 }), at: new Date().toISOString(), a }, l = [...saves, s]; if (writeSaves(l)) { setSaves(l); setSname(''); setMsg(t('sim.saved')) } else setMsg(t('sim.saveFail')) }
  const drop = (id: string) => { const l = saves.filter((s) => s.id !== id); writeSaves(l); setSaves(l); setCmp(cmp.filter((k) => k !== `s:${id}`)) }
  const flip = (k: string) => setCmp(cmp.includes(k) ? cmp.filter((x) => x !== k) : [...cmp, k].slice(-3))
  const file = `MD2050-${fmt}-${lang}`, png = async () => { await toCanvas(poster.current!, build()); return new Promise<Blob>((ok, no) => poster.current!.toBlob((b) => (b ? ok(b) : no(new Error('png'))), 'image/png')) }
  const copy = async () => { const u = new URL(location.href); u.searchParams.set('s', encode(a)); u.hash = 'sim'; try { await navigator.clipboard.writeText(u.href); setPmsg(t('sim.copied')) } catch { setPmsg(t('sim.copyFail')) } }
  const nm = (d?: DomainId) => (d ? t(`sim.domain.${d}`) : ''), list = [...DOMAINS.filter((d) => a[d]).map((d) => `${nm(d)} ${a[d]}`), ...(left ? [t('sim.unspent', { n: left })] : [])].join(', '), date = (s: string) => new Intl.DateTimeFormat({ ro: 'ro-MD', en: 'en-GB', ru: 'ru-RU' }[lang], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(s))
  return (
    <section id="sim" className="sim" aria-labelledby="sim-t">
      <div className="wrap head"><h2 id="sim-t">{t('sim.title')}</h2><p>{t('sim.lead')}</p></div>
      <div className="wrap loom">
        <div className="ctrl">
          <div className="presets" role="group" aria-label={t('sim.presets')}><h3>{t('sim.presets')}</h3>{PRESET_IDS.map((p) => <button key={p} aria-pressed={p === active} onClick={() => load(PRESETS[p])}>{t(`sim.preset.${p}`)}</button>)}</div>
          <ul className="sliders">{DOMAINS.map((d) => (
            <li key={d} style={{ '--v': a[d] / MAX_PER_DOMAIN, '--bg': DYE[d][0], '--ink': DYE[d][1] } as CSSProperties}>
              <span className="chip"><Icon id={d} /></span><label htmlFor={`s-${d}`}>{nm(d)}</label>
              <input id={`s-${d}`} type="range" min={0} max={MAX_PER_DOMAIN} step={1} value={a[d]} onChange={(e) => set(d, +e.target.value)} /><output htmlFor={`s-${d}`}>{a[d]}</output>
            </li>))}</ul>
          <div className="saveform"><label htmlFor="s-name">{t('sim.saveName')}</label><input id="s-name" type="text" maxLength={40} value={sname} placeholder={t('sim.saveDefault', { n: saves.length + 1 })} onChange={(e) => setSname(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save() }} /><button className="btn dark" onClick={save}>{t('sim.save')}</button><button className="btn line" onClick={() => load(EMPTY)}>{t('sim.reset')}</button></div>
          <p className="msg" role="status">{msg}</p>
          <div className="savelist"><h3>{t('sim.saves')}</h3>{saves.length ? <ul>{saves.map((s) => <li key={s.id}><b>{s.name}</b><time dateTime={s.at}>{date(s.at)}</time><button className="link" aria-label={`${t('sim.load')}: ${s.name}`} onClick={() => load(s.a)}>{t('sim.load')}</button><button className="link" aria-label={`${t('sim.del')}: ${s.name}`} onClick={() => drop(s.id)}>{t('sim.del')}</button></li>)}</ul> : <p className="small">{t('sim.noSaves')}</p>}</div>
        </div>
        <figure className="carpet">
          <canvas ref={carpet} role="img" aria-label={t('sim.carpetAlt', { list })} />
          <figcaption>{left > 0 ? <><strong>{left}</strong> {t('sim.left')}</> : t('sim.leftNone')}</figcaption>
        </figure>
      </div>

      <div className="wrap results">
        <div className="head2"><h3>{t('sim.results')}</h3><p>{t('sim.resultsLead')}</p></div>
        <div className="cmpw"><div className="presets" role="group" aria-label={t('sim.pickCmp')}><h3>{t('sim.pickCmp')}</h3>{options.map((o) => <button key={o.k} aria-pressed={cmp.includes(o.k)} onClick={() => flip(o.k)}>{o.n}</button>)}</div>
          <table className="scores"><thead><tr><th scope="col">{t('sim.table')}</th><th scope="col"><i className="me" />{t('sim.mine')}</th>{others.map((o, i) => <th key={o.k} scope="col"><i className={`o${i}`} />{o.n}</th>)}<td /></tr></thead>
            <tbody>{INDICATORS.map((i) => { const dl = before ? res.scores[i] - before.scores[i] : 0; return <tr key={i} style={{ '--me': res.scores[i], '--was': before?.scores[i] ?? res.scores[i] } as CSSProperties}><th scope="row">{t(`sim.ind.${i}`)}</th><td className="v">{num(res.scores[i])}{Math.abs(dl) >= 0.5 && <small className={dl > 0 ? 'up' : 'down'} title={t('sim.delta', { d: num(dl) })}>{dl > 0 ? '+' : ''}{num(dl)}</small>}</td>{others.map((o) => <td key={o.k} className="v2">{num(o.s[i])}</td>)}<td className="viz" aria-hidden="true"><div><u /><i />{others.map((o, k) => <b key={o.k} className={`o${k}`} style={{ left: `${o.s[i]}%` }} />)}</div></td></tr> })}</tbody></table></div>
        <aside><h3>{t('sim.advice')}</h3><ul>{tips.map((x, i) => <li key={i} className={x.kind}>{t(`sim.adv.${x.kind}`, { from: nm(x.from), to: nm(x.to), hits: x.hits ? t(`sim.ind.${x.hits}`) : '', gain: num(x.gain ?? 0, 1) })}</li>)}</ul></aside>
        <Relations a={a} />
        <details className="how"><summary>{t('sim.how')}</summary><ul>{(t('sim.howText', { returnObjects: true }) as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
          <h4>{t('sim.weights')}</h4><div className="scroll" tabIndex={0} role="region" aria-label={t('sim.weights')}><table><thead><tr><td />{DOMAINS.map((d) => <th key={d} scope="col">{nm(d)}</th>)}</tr></thead><tbody>{INDICATORS.map((i) => <tr key={i}><th scope="row">{t(`sim.ind.${i}`)}</th>{DOMAINS.map((d) => <td key={d}>{WEIGHTS[i][d] ? `${num(WEIGHTS[i][d]! * 100)}%` : ''}</td>)}</tr>)}</tbody></table></div></details>
      </div>

      <div className="wrap poster">
        <div className={`pcanvas ${fmt}`}><canvas ref={poster} role="img" aria-label={`${t('sim.poster')}. ${t('sim.carpetAlt', { list })}`} /></div>
        <div><h3>{t('sim.poster')}</h3><p>{used(a) ? t('sim.posterLead', { w: FORMATS[fmt][0], h: FORMATS[fmt][1] }) : t('sim.empty')}</p>
          <div className="opt"><span id="o-f">{t('sim.format')}</span><div className="seg" role="group" aria-labelledby="o-f">{(Object.keys(FORMATS) as Format[]).map((f) => <button key={f} aria-pressed={f === fmt} onClick={() => setFmt(f)}>{t(`sim.fmt.${f}`)}</button>)}</div></div>
          <div className="opt"><span id="o-c">{t('sim.comp')}</span><div className="seg" role="group" aria-labelledby="o-c">{COMPS.map((c) => <button key={c} aria-pressed={c === comp} onClick={() => setComp(c)}>{t(`sim.cmp.${c}`)}</button>)}</div></div>
          <label className="field">{t('sim.name')}<input type="text" maxLength={32} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <div className="row"><button className="btn dark" disabled={!used(a)} onClick={() => void png().then((b) => { saveBlob(b, `${file}.png`); setPmsg(t('sim.made')) })}>{t('sim.make')}</button><button className="btn dark" disabled={!used(a)} onClick={() => void toSvg(build(), lang === 'ru').then((s) => { saveBlob(new Blob([s], { type: 'image/svg+xml' }), `${file}.svg`); setPmsg(t('sim.made')) })}>{t('sim.makeSvg')}</button>{web && canShareFiles() && <button className="btn line" disabled={!used(a)} onClick={() => void png().then((b) => navigator.share({ files: [new File([b], `${file}.png`, { type: 'image/png' })], title: t('sim.poster') })).catch(() => {})}>{t('sim.share')}</button>}{web && <button className="btn line" onClick={() => void copy()}>{t('sim.copy')}</button>}</div>
          <p className="msg" role="status">{pmsg}</p></div>
      </div>
    </section>
  )
}
