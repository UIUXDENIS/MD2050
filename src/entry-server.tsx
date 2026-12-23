import i18n from 'i18next'
import { prerender } from 'react-dom/static'
import { initReactI18next } from 'react-i18next'
import { App } from './app/App'
import en from './locales/en.json'
import ro from './locales/ro.json'
import ru from './locales/ru.json'

/** Conținutul fiecărei limbi, ca HTML complet, pentru cititori fără JavaScript și motoare de căutare. */
export async function render(lang: 'ro' | 'en' | 'ru') {
  if (!i18n.isInitialized) await i18n.use(initReactI18next).init({ lng: lang, fallbackLng: false, resources: { ro: { translation: ro }, en: { translation: en }, ru: { translation: ru } }, interpolation: { escapeValue: false } })
  await i18n.changeLanguage(lang)
  const { prelude } = await prerender(<App />, { progressiveChunkSize: Number.POSITIVE_INFINITY }); return await new Response(prelude).text()
}
