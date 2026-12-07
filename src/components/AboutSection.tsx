import { ABOUT_PROPS, ABOUT_SPRITE, ABOUT_TEXT } from '../data/echo'
import AnimatedText from './AnimatedText'
import ContactButton from './ContactButton'
import FadeIn from './FadeIn'

const SHEET = 2048

export default function AboutSection() {
  return (
    <section id="about" className="relative flex min-h-screen flex-col items-center justify-center px-5 py-20 sm:px-8 md:px-10">
      {ABOUT_PROPS.map((p) => (
        <FadeIn key={p.alt} delay={p.fade.delay} x={p.fade.x} y={0} duration={0.9} className={`absolute ${p.className}`}>
          <div className="relative overflow-hidden" style={{ aspectRatio: `${p.box.w} / ${p.box.h}` }}>
            <img
              src={ABOUT_SPRITE}
              alt={p.alt}
              draggable={false}
              className="absolute max-w-none select-none"
              style={{
                width: `${(SHEET / p.box.w) * 100}%`,
                left: `${(-p.box.x / p.box.w) * 100}%`,
                top: `${(-p.box.y / p.box.h) * 100}%`,
              }}
            />
          </div>
        </FadeIn>
      ))}

      <div className="relative z-10 flex flex-col items-center gap-16 sm:gap-20 md:gap-24">
        <div className="flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
          <FadeIn delay={0} y={40}>
            <h2 className="hero-heading text-center font-black uppercase leading-none tracking-tight" style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}>
              About me
            </h2>
          </FadeIn>
          <AnimatedText
            text={ABOUT_TEXT}
            className="max-w-[560px] text-center font-medium leading-relaxed text-[#F4F0D8]"
            style={{ fontSize: 'clamp(1rem, 2vw, 1.35rem)' }}
          />
        </div>
        <ContactButton />
      </div>
    </section>
  )
}
