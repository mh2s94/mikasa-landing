import AboutSection from './components/AboutSection'
import ContactSection from './components/ContactSection'
import HeroSection from './components/HeroSection'
import MarqueeSection from './components/MarqueeSection'
import ProjectsSection from './components/ProjectsSection'
import ServicesSection from './components/ServicesSection'

export default function App() {
  return (
    <div style={{ overflowX: 'clip', background: '#120D02' }}>
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <ServicesSection />
      <ProjectsSection />
      <ContactSection />
    </div>
  )
}
