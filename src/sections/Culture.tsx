import { useEffect, useRef, useState } from 'react'
import { useLang } from '../app/i18n'
import { Balance } from '../components/Shot'
import { Source } from '../components/Source'
import { last, MUSEUMS, NOTE } from '../data/indicators'
import { saveBlob } from '../utils/hooks'

const INK = ['#34634B', '#D4FA52', '#F3F3E9', '#A8C9DC', '#101410'], N = 9
const SEEDS: ((x: number, y: number) => number)[] = [
  (x, y) => { const d = x + y; return d === 0 ? 1 : d === 3 || d === 4 ? 2 : d === 8 || d === 9 ? 1 : d === 13 ? 3 : d > 14 ? 4 : 0 },
  (x, y) => (x === y ? 2 : Math.max(x, y) === 5 ? 1 : x + y === 8 ? 3 : x === 0 || y === 0 ? 4 : 0),
  (x, y) => (y > 5 ? (x % 3 ? 4 : 1) : x <= (5 - y) ? (y % 2 ? 2 : 1) : x === 8 ? 2 : 0),
]
const seed = (k: number) => Array.from({ length: N * N }, (_, i) => SEEDS[k](i % N, Math.floor(i / N)))
export default function Culture() {
  const { t, num } = useLang(), [q, setQ] = useState(() => seed(0)), [ink, setInk] = useState(1), [k, setK] = useState(0), cv = useRef<HTMLCanvasElement>(null), down = useRef(false), colors = t('culture.colors', { returnObjects: true }) as string[]
  const T = 2 * N - 2
  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!, cols = T * 6 + 1, rows = T * 3 + 1, s = 12; c.width = cols * s; c.height = rows * s
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const m = (v: number) => { const a = v % T; return a < N ? a : T - a }; x.fillStyle = INK[q[m(r) * N + m(i)]]; x.fillRect(i * s, r * s, s, s); x.fillStyle = 'rgba(16,20,16,.12)'; x.fillRect(i * s, r * s + s - 1, s, 1); if ((i + r) % 2) x.fillRect(i * s, r * s, 1, s) }
  }, [q, T])
  const put = (i: number) => setQ((s) => s.map((v, j) => (j === i ? ink : v)))
  return (
    <section id="culture" className="culture" aria-labelledby="cu-t">
      <div className="cubg"><canvas ref={cv} role="img" aria-label={t('culture.alt')} /></div>
      <div className="wrap cug">
        <div className="cut"><h2 id="cu-t">{t('culture.title')}</h2><p className="lede">{t('culture.now', { m: num(last(MUSEUMS).v, 1), n: num(MUSEUMS[0].v, 1) })}</p></div>
        <div className="loomed"><h3>{t('culture.toolTitle')}</h3><p>{t('culture.toolHelp')}</p>
          <div className="inks" role="group" aria-label={t('culture.color')}>{INK.map((c, i) => <button key={c} aria-pressed={i === ink} aria-label={colors[i]} title={colors[i]} style={{ background: c }} onClick={() => setInk(i)} />)}</div>
          <div className="quarter" onPointerDown={() => { down.current = true }} onPointerUp={() => { down.current = false }} onPointerLeave={() => { down.current = false }}>{q.map((v, i) => <button key={i} style={{ background: INK[v] }} aria-label={t('culture.knot', { r: Math.floor(i / N) + 1, c: (i % N) + 1, k: colors[v] })} onPointerDown={() => put(i)} onPointerEnter={() => { if (down.current) put(i) }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(i) } }} />)}</div>
          <div className="row"><button className="btn dark" onClick={() => cv.current!.toBlob((b) => b && saveBlob(b, 'MD2050-model.png'))}>{t('culture.save')}</button><button className="btn line" onClick={() => { const n = (k + 1) % SEEDS.length; setK(n); setQ(seed(n)) }}>{t('culture.surprise')}</button><button className="btn line" onClick={() => setQ(Array(N * N).fill(2))}>{t('culture.clear')}</button></div></div>
        <div className="cuv"><p className="visionp"><i aria-hidden="true" />{t('culture.vision')}</p></div>
      </div>
      <div className="wrap"><Balance k="culture" /><Source id="unesco" head={['UNESCO', '']} rows={[['01167', '2016']]} /><Source id="bns26" note={NOTE.both} head={[t('today.year'), t('culture.visits')]} rows={MUSEUMS.map((m) => [m.y, num(m.v, 1)])} /></div>
    </section>
  )
}
