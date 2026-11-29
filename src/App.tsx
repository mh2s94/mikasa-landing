import About from './components/About'
import Contact from './components/Contact'
import Hero from './components/Hero'
import Layanan from './components/Layanan'
import Marquee from './components/Marquee'
import Projects from './components/Projects'

export default function App() {
  return (
    <div style={{ overflowX: 'clip', background: '#0C0C0C' }}>
      <Hero />
      <Marquee />
      <About />
      <Layanan />
      <Projects />
      <Contact />
    </div>
  )
}
