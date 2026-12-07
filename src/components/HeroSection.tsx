import { HERO_PRODUCT } from '../data/echo'
import ContactButton from './ContactButton'
import FadeIn from './FadeIn'
import Magnet from './Magnet'
import Navbar from './Navbar'

export default function HeroSection() {
  return (
    <section className="relative flex h-screen flex-col" style={{ overflowX: 'clip' }}>
      <FadeIn delay={0} y={-20}>
        <Navbar />
      </FadeIn>

      <div className="mt-6 overflow-hidden sm:mt-4 md:-mt-5">
        <FadeIn delay={0.15} y={40}>
          <h1
            className="hero-heading w-full whitespace-nowrap text-center text-[13.678vw] font-black uppercase leading-[0.85] tracking-[-0.02em] sm:text-[14.655vw] md:text-[15.632vw] lg:text-[17.098vw]"
          >
            Hi, i'm echo
          </h1>
        </FadeIn>
      </div>

      <div className="absolute left-1/2 top-1/2 z-10 w-[304px] max-w-[96.6vw] -translate-x-1/2 -translate-y-1/2 sm:bottom-[12vh] sm:top-auto sm:w-[390px] sm:translate-y-0 md:w-[477px] lg:w-[590px]">
        <FadeIn delay={0.6} y={30}>
          <Magnet padding={150} strength={3} activeTransition="transform 0.3s ease-out" inactiveTransition="transform 0.6s ease-in-out">
            <img src={HERO_PRODUCT} alt="Acid-yellow over-ear headphones with a chrome headband" className="h-auto w-full select-none" draggable={false} />
          </Magnet>
        </FadeIn>
      </div>

      <div className="mt-auto flex items-end justify-between px-6 pb-7 sm:pb-8 md:px-10 md:pb-10">
        <FadeIn delay={0.35} y={20}>
          <p
            className="max-w-[160px] font-light uppercase leading-snug tracking-wide text-[#F4F0D8] sm:max-w-[220px] md:max-w-[260px]"
            style={{ fontSize: 'clamp(0.75rem, 1.4vw, 1.5rem)' }}
          >
            a 3d studio crafting sound you can almost touch
          </p>
        </FadeIn>
        <FadeIn delay={0.5} y={20} className="relative z-20">
          <ContactButton />
        </FadeIn>
      </div>
    </section>
  )
}
