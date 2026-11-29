import About from './components/About'
import Contact from './components/Contact'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Projects from './components/Projects'
import Services from './components/Services'

export default function App() {
  return (
    <div style={{ overflowX: 'clip', background: '#0C0C0C' }}>
      <Hero />
      <Marquee />
      <About />
      <Services />
      <Projects />
      <Contact />
    </div>
  )
}
