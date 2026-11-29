import About from './components/About'
import Contact from './components/Contact'
import Hero from './components/Hero'
import Layanan from './components/Layanan'
import Marquee from './components/Marquee'
import Showcase from './components/Showcase'

export default function App() {
  return (
    <div style={{ overflowX: 'clip', background: '#0C0C0C' }}>
      <Hero />
      <Marquee />
      <About />
      <Layanan />
      <Showcase />
      <Contact />
    </div>
  )
}
