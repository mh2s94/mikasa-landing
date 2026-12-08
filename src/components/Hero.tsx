import ContactButton from './ContactButton'
import FadeIn from './FadeIn'
import Magnet from './Magnet'
import Navbar from './Navbar'

export default function Hero() {
  return (
    <section className="relative flex h-screen h-[100svh] flex-col overflow-x-clip bg-[#0C0C0C]">
      <FadeIn y={-20} delay={0}>
        <Navbar />
      </FadeIn>

      <FadeIn y={40} delay={0.15} className="relative z-20 mt-4 px-6 sm:mt-2 md:mt-0 md:px-10">
        <span className="hero-heading block text-xs font-medium uppercase tracking-[0.3em] sm:text-sm md:text-base">
          hi, i&apos;m
        </span>
        <h1 className="hero-heading text-[14vw] font-black uppercase leading-none tracking-tight">
          <span className="block whitespace-nowrap">Mauliyadi</span>
          <span className="block whitespace-nowrap">Hamsa</span>
        </h1>
      </FadeIn>

      {/* Foto hero — dibungkus Magnet, di belakang teks tapi di atas latar. */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 w-[280px] -translate-x-1/2 -translate-y-1/2 sm:bottom-0 sm:top-auto sm:w-[360px] sm:translate-y-0 md:w-[440px] lg:w-[520px]">
        <FadeIn y={30} delay={0.6}>
          <Magnet
            padding={150}
            strength={3}
            activeTransition="transform 0.3s ease-out"
            inactiveTransition="transform 0.6s ease-in-out"
          >
            <img
              src="/media/hero/portrait.webp"
              alt="Mauliyadi Hamsa"
              className="h-auto w-full select-none"
              draggable={false}
            />
          </Magnet>
        </FadeIn>
      </div>

      <div className="mt-auto flex items-end justify-between px-6 pb-7 sm:px-8 sm:pb-8 md:px-10 md:pb-10">
        <FadeIn y={20} delay={0.35}>
          <p
            className="max-w-[160px] font-light uppercase leading-snug tracking-wide text-[#D7E2EA] sm:max-w-[220px] md:max-w-[260px]"
            style={{ fontSize: 'clamp(0.75rem, 1.4vw, 1.5rem)' }}
          >
            a network engineer &amp; music publisher building mikasa wireless and
            underground magazine
          </p>
        </FadeIn>
        <FadeIn y={20} delay={0.5} className="relative z-20">
          <ContactButton href="#contact" />
        </FadeIn>
      </div>
    </section>
  )
}
