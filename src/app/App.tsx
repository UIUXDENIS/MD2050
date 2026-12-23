import { chapter } from './defer'
import { useLang } from './i18n'
import { StepEdge } from '../components/StepEdge'
import { Footer, Sources } from '../sections/Closing'
import { Header } from '../sections/Header'
import { Hero } from '../sections/Hero'
import { useWeaveScroll } from '../animations/scroll'

const Today = chapter('today', () => import('../sections/Today')), Cities = chapter('cities', () => import('../sections/Cities')), Portal = chapter('portal', () => import('../sections/Portal')), Mobility = chapter('mobility', () => import('../sections/Mobility')), Compare = chapter('compare', () => import('../sections/Compare')), Energy = chapter('energy', () => import('../sections/Energy')), Education = chapter('edu', () => import('../sections/Education')), Farming = chapter('agri', () => import('../sections/Farming')), Economy = chapter('economy', () => import('../sections/Economy')), Health = chapter('health', () => import('../sections/Health')), Culture = chapter('culture', () => import('../sections/Culture')), MapSection = chapter('map', () => import('../sections/MapSection')), Simulator = chapter('sim', () => import('../sections/Simulator')), Day = chapter('day', () => import('../sections/Day')), Capsule = chapter('capsule', () => import('../sections/Capsule')), Manifest = chapter('manifest', () => import('../sections/Closing'))
const E = ({ c }: { c: string }) => <div className="seam"><StepEdge id={`e${c.slice(1)}`} color={c} /></div>

// Element constant: o re-randare a aplicației nu întrerupe hidratarea capitolelor încă neîncărcate.
const CONTENT = (
  <main>
        <Hero /><E c="#F3F3E9" /><Today /><E c="#101410" /><Cities /><Portal /><E c="#F3F3E9" /><Mobility /><E c="#34634B" /><Compare /><E c="#101410" /><Energy /><E c="#A8C9DC" /><Education /><E c="#D4FA52" /><Farming /><E c="#F3F3E9" /><Economy /><E c="#34634B" /><Health /><Culture /><E c="#101410" /><MapSection /><E c="#A8C9DC" /><Simulator /><Day /><E c="#F3F3E9" /><Capsule /><E c="#D4FA52" /><Manifest /><E c="#F3F3E9" /><Sources />
      </main>
)
function Motion() { useWeaveScroll(); return null }
function Skip() { const { t } = useLang(); return <a className="skip" href="#today">{t('skipToContent')}</a> }
export const App = () => <><Skip /><Header />{CONTENT}<Footer /><Motion /></>
