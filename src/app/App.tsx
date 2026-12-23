import { useLang } from './i18n'
import { StepEdge } from '../components/StepEdge'
import { Footer, Manifest, Sources } from '../sections/Closing'
import { Header } from '../sections/Header'
import { Hero } from '../sections/Hero'
import { MapSection } from '../sections/MapSection'
import { Simulator } from '../sections/Simulator'
import { Today } from '../sections/Today'

export function App() {
  const { t } = useLang()
  return (
    <>
      <a className="skip" href="#today">{t('skipToContent')}</a>
      <Header />
      <main>
        <Hero />
        <StepEdge id="a" color="#F3F3E9" /><Today />
        <div className="on-ivory"><StepEdge id="b" color="#101410" /></div><MapSection />
        <div className="on-carbon"><StepEdge id="c" color="#A8C9DC" /></div><Simulator />
        <div className="on-sky"><StepEdge id="d" color="#D4FA52" /></div><Manifest />
        <div className="on-lime"><StepEdge id="e" color="#F3F3E9" /></div><Sources />
      </main>
      <Footer />
    </>
  )
}
