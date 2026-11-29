import AnimatedText from '../components/AnimatedText'
import ContactButton from '../components/ContactButton'
import FadeIn from '../components/FadeIn'
import Magnet from '../components/Magnet'

const ABOUT_TEXT = "With more than five years of experience in design, i focus on branding, web design, and user experience, i truly enjoy working with businesses that aim to stand out and present their best image. Let's build something incredible together!"

const IMAGE_CONFIG = [
  { src: '/media/about/moon.webp', alt: 'Moon icon', delay: 0.1, x: -80, className: 'w-[120px] sm:w-[160px] md:w-[210px] left-[1%] sm:left-[2%] md:left-[4%] top-[4%]' },
  { src: '/media/about/p59.webp', alt: 'Abstract 3D shape', delay: 0.25, x: -80, className: 'w-[100px] sm:w-[140px] md:w-[180px] left-[3%] sm:left-[6%] md:left-[10%] bottom-[8%]' },
  { src: '/media/about/lego.webp', alt: 'Lego brick icon', delay: 0.15, x: 80, className: 'w-[120px] sm:w-[160px] md:w-[210px] right-[1%] sm:right-[2%] md:right-[4%] top-[4%]' },
  { src: '/media/about/group.webp', alt: 'Group of 3D shapes', delay: 0.3, x: 80, className: 'w-[130px] sm:w-[170px] md:w-[220px] right-[3%] sm:right-[6%] md:right-[10%] bottom-[8%]' },
]

export default function About() {
  return (
    <section className="relative min-h-screen px-5 py-20 sm:px-8 md:px-10 md:py-32">
      {IMAGE_CONFIG.map((config, index) => (
        <FadeIn key={index} delay={config.delay} x={config.x} y={0} className={`absolute ${config.className}`}>
          <Magnet padding={150} strength={3} activeTransition="transform 0.3s ease-out" inactiveTransition="transform 0.6s ease-in-out">
            <img
              src={config.src}
              alt={config.alt}
              className={`h-auto select-none ${config.className.split(' ').find(c => c.startsWith('w-'))}`}
            />
          </Magnet>
        </FadeIn>
      ))}

      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <FadeIn delay={0} y={40} className="mb-10 sm:mb-14 md:mb-16">
          <h2 className="hero-heading text-[3rem] font-black uppercase leading-none tracking-tight sm:text-[12vw] md:text-[160px]">About me</h2>
        </FadeIn>
        <FadeIn delay={0.1} y={40} className="mb-16 sm:mb-20 md:mb-24">
          <AnimatedText text={ABOUT_TEXT} className="font-medium leading-relaxed text-[#D7E2EA] sm:text-[1.1rem] md:text-[1.35rem]" style={{ fontSize: 'clamp(1rem, 2vw, 1.35rem)' }} />
        </FadeIn>
        <FadeIn delay={0.2} y={40}>
          <ContactButton href="#contact" />
        </FadeIn>
      </div>
    </section>
  )
}
