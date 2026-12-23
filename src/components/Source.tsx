import { useLang, type L } from '../app/i18n'
import { SOURCES } from '../data/indicators'

export function Source({ id, note, head, rows }: { id: string; note?: L; head: string[]; rows: (string | number)[][] }) {
  const { t, pick } = useLang(), s = SOURCES.find((x) => x.id === id)!
  return (
    <div className="src">
      <p>{t('today.source')}: <a href={s.url} target="_blank" rel="noreferrer">{s.org}, {s.title}</a>. {note && pick(note)}</p>
      <details><summary>{t('today.table')}</summary>
        <table><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, k) => (k ? <td key={k}>{c}</td> : <th key={k} scope="row">{c}</th>))}</tr>)}</tbody></table>
      </details>
    </div>
  )
}
