import { useLang } from '../app/i18n'
import { Mark, Wordmark } from '../components/Logo'
import { SOURCES } from '../data/indicators'

export default function Manifest() {
  const { t } = useLang(), lines = t('manifest.lines', { returnObjects: true }) as [string, string][]
  return (
    <section id="manifest" className="manifest" aria-labelledby="man-t">
      <div className="wrap">
        <h2 id="man-t">{t('manifest.title')}</h2>
        <dl>{lines.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="ask"><p>{t('manifest.question')}</p><a className="btn dark" href="#sim">{t('manifest.cta')}</a></div>
      </div>
    </section>
  )
}
export function Sources() {
  const { t } = useLang()
  return (
    <section id="sources" className="sources" aria-labelledby="src-t">
      <div className="wrap"><h2 id="src-t">{t('sources.title')}</h2><p className="lead">{t('sources.lead')}</p>
        <div className="scroll" tabIndex={0} role="region" aria-label={t('sources.title')}><table><thead><tr><th scope="col">{t('sources.org')}</th><th scope="col">{t('sources.doc')}</th><th scope="col">{t('sources.period')}</th><th scope="col">{t('sources.accessed')}</th></tr></thead>
          <tbody>{SOURCES.map((s) => <tr key={s.id}><th scope="row">{s.org}</th><td><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></td><td>{s.year}</td><td>{s.accessed}</td></tr>)}</tbody></table></div>
        <ul className="notes">{(t('sources.notes', { returnObjects: true }) as string[]).map((n) => <li key={n}>{n}</li>)}</ul></div>
    </section>
  )
}
export function Footer() {
  const { t } = useLang()
  return (
    <footer className="foot"><div className="wrap">
      <Mark className="fmark" />
      <div><p className="by" lang="en">{t('footer.by')}</p><p>{t('footer.about')}</p></div>
      <div><p>{t('footer.idea')}</p><p>{t('footer.status')}</p><a href="#top">{t('footer.top')}</a></div>
      <Wordmark className="fword" dot="var(--lime)" />
    </div></footer>
  )
}
