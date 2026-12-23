import { useState } from 'react'
import { useLang } from '../app/i18n'
import { Balance, Concept, Shot } from '../components/Shot'
import { Source } from '../components/Source'
import { PISA } from '../data/indicators'

const DYES = ['#34634B', '#D4FA52', '#101410', '#5E9A6F', '#F3F3E9'], MAX = 5
export default function Education() {
  const { t } = useLang(), [on, setOn] = useState<number[]>([0, 2]), [msg, setMsg] = useState(''), all = t('edu.threads', { returnObjects: true }) as string[]
  const flip = (i: number) => { if (on.includes(i)) { setOn(on.filter((x) => x !== i)); setMsg('') } else if (on.length < MAX) { setOn([...on, i]); setMsg('') } else setMsg(t('edu.full')) }
  return (
    <section id="edu" className="edu" aria-labelledby="edu-t">
      <div className="wrap edutop">
        <svg className="class" viewBox="0 0 10 10" role="img" aria-label={t('edu.waffle', { n: PISA.math.md })}>{Array.from({ length: 100 }, (_, i) => { const x = i % 10, y = Math.floor(i / 10), yes = i < PISA.math.md; return yes ? <rect key={i} className="yes" x={x + 0.1} y={y + 0.1} width=".8" height=".8" /> : <path key={i} className="no" d={`M${x + 0.5} ${y + 0.16}l.34.34l-.34.34l-.34-.34z`} /> })}</svg>
        <div><h2 id="edu-t">{t('edu.title', { n: PISA.math.md })}</h2><p className="lede">{t('edu.now', { o: PISA.math.oecd, r: PISA.read.md, s: PISA.sci.md })}</p>
          <Source id="pisa" head={['%', t('edu.md'), t('edu.oecd')]} rows={(['math', 'read', 'sci'] as const).map((k) => [t(`edu.${k}`), PISA[k].md, PISA[k].oecd])} /></div>
      </div>
      <figure className="edimg"><Shot id="open-edu" wide alt={t('edu.vision')} /><figcaption className="wrap"><p className="visionp"><i aria-hidden="true" />{t('edu.vision')}</p><Concept /></figcaption></figure>
      <div className="wrap week">
        <div><h3>{t('edu.toolTitle')}</h3><p>{t('edu.toolHelp')}</p><ul>{all.map((x, i) => <li key={i}><button aria-pressed={on.includes(i)} onClick={() => flip(i)}>{x}</button></li>)}</ul><p className="msg" role="status">{msg}</p></div>
        <div className="weekw"><strong>{t('edu.count', { n: on.length })}</strong><div className="weft" aria-hidden="true">{Array.from({ length: MAX }, (_, k) => <div key={k} className={on[k] === undefined ? 'none' : ''} style={{ '--c': DYES[k] } as React.CSSProperties}>{on[k] !== undefined && <span>{all[on[k]]}</span>}</div>)}</div><p aria-live="polite">{t('edu.left', { l: all.filter((_, i) => !on.includes(i)).join(', ').toLocaleLowerCase() })}</p></div>
      </div>
      <div className="wrap"><Balance k="edu" /></div>
    </section>
  )
}
