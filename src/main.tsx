import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import './styles/main.css'
import './styles/chapters.css'
import { App } from './app/App'
import { initI18n } from './app/i18n'

void initI18n().then(() => {
  const root = document.getElementById('root')!
  if (root.firstElementChild) hydrateRoot(root, <App />, { onRecoverableError: (e) => { if (import.meta.env.DEV) console.warn(e) } }); else createRoot(root).render(<App />)
  if (location.hash.length > 1) { const id = decodeURIComponent(location.hash.slice(1)); let n = 0; const go = () => { document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior }); if (++n < 6) setTimeout(go, 180) }; const stop = () => { n = 9 }; addEventListener('wheel', stop, { once: true, passive: true }); addEventListener('touchstart', stop, { once: true, passive: true }); requestAnimationFrame(go) }
})
