import { useLang } from '../app/i18n'
const urls = import.meta.glob('../assets/scenes/*.webp', { query: '?url', import: 'default', eager: true }) as Record<string, string>
export const shot = (id: string) => urls[`../assets/scenes/${id}.webp`]
/** Imagine conceptuală pre-randată, cu variantă mică pentru telefon. */
export function Shot({ id, alt, className, eager, wide }: { id: string; alt: string; className?: string; eager?: boolean; wide?: boolean }) {
  const s = shot(`${id}-s`), [w, h] = wide ? [1920, 900] : [1600, 1000]
  return <img className={className} src={shot(id)} srcSet={s ? `${s} 800w, ${shot(id)} ${w}w` : undefined} sizes="100vw" width={w} height={h} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
}
export function Concept({ children }: { children?: React.ReactNode }) { const { t } = useLang(); return <p className="concept"><i aria-hidden="true" />{children} {t('common.concept')}</p> }
/** Câștig și preț, mereu împreună: niciun capitol nu prezintă viitorul fără costul lui. */
export function Balance({ k }: { k: string }) {
  const { t } = useLang()
  return <dl className="balance"><div><dt>{t('common.gain')}</dt><dd>{t(`${k}.gain`)}</dd></div><div><dt>{t('common.cost')}</dt><dd>{t(`${k}.cost`)}</dd></div></dl>
}
