import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'

export const LANGS = ['ro', 'en', 'ru'] as const
export type Lang = (typeof LANGS)[number]
export type L = Record<Lang, string>

const load = { ro: () => import('../locales/ro.json'), en: () => import('../locales/en.json'), ru: () => import('../locales/ru.json') }

export function detectLang(): Lang {
  const doc = document.documentElement.dataset.lang as Lang | undefined
  const fromPath = LANGS.find((l) => l !== 'ro' && location.pathname.split('/').includes(l))
  return fromPath ?? (doc && LANGS.includes(doc) ? doc : 'ro')
}
async function ensure(lang: Lang) { if (!i18n.hasResourceBundle(lang, 'translation')) i18n.addResourceBundle(lang, 'translation', (await load[lang]()).default) }

export async function initI18n() {
  const lng = detectLang()
  await i18n.use(initReactI18next).init({ lng, fallbackLng: false, resources: {}, interpolation: { escapeValue: false } })
  await ensure(lng); await i18n.changeLanguage(lng)
  document.documentElement.lang = lng
}
/** Schimbă limba fără reîncărcare și păstrează poziția; adresa devine /, /en/ sau /ru/. */
export async function setLang(lang: Lang) {
  const { wakeAll } = await import('./defer'); await wakeAll()
  await ensure(lang); await i18n.changeLanguage(lang)
  document.documentElement.lang = lang; document.title = i18n.t('meta.title')
  if (location.protocol.startsWith('http')) {
    const base = location.pathname.replace(/(en|ru)\/(index\.html)?$/, '').replace(/index\.html$/, '')
    history.replaceState(null, '', (base.endsWith('/') ? base : base + '/') + (lang === 'ro' ? '' : lang + '/') + location.search + location.hash)
  }
}
export function useLang() {
  const { t, i18n: i } = useTranslation()
  const lang = (i.language as Lang) ?? 'ro'
  const locale = { ro: 'ro-MD', en: 'en-GB', ru: 'ru-RU' }[lang]
  return { t, lang, pick: (l: L) => l[lang], num: (v: number, d = 0) => new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d }).formatToParts(v).map((p) => (p.type === 'group' && lang === 'ro' ? '\u00a0' : p.type === 'minusSign' ? '\u2212' : p.value)).join('') }
}
