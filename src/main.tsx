import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import './styles/main.css'
import { App } from './app/App'
import { initI18n } from './app/i18n'

void initI18n().then(() => {
  createRoot(document.getElementById('root')!).render(<App />)
  if (location.hash.length > 1) requestAnimationFrame(() => document.querySelector(CSS.escape(location.hash.slice(1)).replace(/^/, '#'))?.scrollIntoView())
})
