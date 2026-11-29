import AnimatedText from './AnimatedText'
import ContactButton from './ContactButton'
import FadeIn from './FadeIn'
import Magnet from './Magnet'

const ABOUT_TEXT =
  'Halo, saya Mauliyadi Hamsa. Saya mengelola Mikasa Wireless, jaringan Wi-Fi yang dibangun dari perangkat Ruijie dengan dua jalur internet Starlink — saya sendiri yang menangani pemasangan, pemantauan, dan perbaikannya. Di sisi lain, saya Founder & Editor-in-Chief UNDERGROUND, majalah independen yang fokus pada musik extreme.'

type Floating = {
  src: string
  alt: string
  delay: number
  x: number
  position: string
  width: string
}

const FLOATING: Floating[] = [
  { src: '/media/about/moon.webp', alt: 'Moon icon', delay: 0.1, x: -80, position: 'left-[1%] top-[4%] sm:left-[2%] md:left-[4%]', width: 'w-[120px] sm:w-[160px] md:w-[210px]' },
  { src: '/media/about/p59.webp', alt: 'Abstract 3D shape', delay: 0.25, x: -80, position: 'bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%]', width: 'w-[100px] sm:w-[140px] md:w-[180px]' },
  { src: '/media/about/lego.webp', alt: 'Lego brick icon', delay: 0.15, x: 80, position: 'right-[1%] top-[4%] sm:right-[2%] md:right-[4%]', width: 'w-[120px] sm:w-[160px] md:w-[210px]' },
  { src: '/media/about/group.webp', alt: 'Group of 3D shapes', delay: 0.3, x: 80, position: 'bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%]', width: 'w-[130px] sm:w-[170px] md:w-[220px]' },
]

export default function About() {
  return (
    <section
      id="about"
      className="relative min-h-screen px-5 py-20 sm:px-8 md:px-10 md:py-32"
    >
      {FLOATING.map((item) => (
        <FadeIn
          key={item.src}
          delay={item.delay}
          x={item.x}
          y={0}
          className={`absolute ${item.position}`}
        >
          <Magnet padding={150} strength={3}>
            <img
              src={item.src}
              alt={item.alt}
              className={`h-auto select-none ${item.width}`}
            />
          </Magnet>
        </FadeIn>
      ))}

      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <FadeIn delay={0} y={40} className="mb-10 sm:mb-14 md:mb-16">
          <h2
            className="hero-heading font-black uppercase leading-none tracking-tight"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            About me
          </h2>
        </FadeIn>

        <FadeIn delay={0.1} y={40} className="mb-16 max-w-[560px] sm:mb-20 md:mb-24">
          <AnimatedText
            text={ABOUT_TEXT}
            className="font-medium leading-relaxed text-[#D7E2EA]"
            style={{ fontSize: 'clamp(1rem, 2vw, 1.35rem)' }}
          />
        </FadeIn>

        <FadeIn delay={0.2} y={40}>
          <ContactButton href="#contact" />
        </FadeIn>
      </div>
    </section>
  )
}
