import AboutMotifs from './AboutMotifs'
import AnimatedText from './AnimatedText'
import ContactButton from './ContactButton'
import FadeIn from './FadeIn'
import SocialLinks from './SocialLinks'
import { aboutAttribution, aboutParagraphs, aboutPoints } from '../data/about'

export default function About() {
  const [lead, ...rest] = aboutParagraphs

  return (
    <section
      id="about"
      className="relative min-h-screen overflow-hidden px-5 py-20 sm:px-8 md:px-10 md:py-32"
    >
      <AboutMotifs />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
        <FadeIn delay={0} y={40} className="mb-10 sm:mb-14 md:mb-16">
          <h2
            className="hero-heading font-black uppercase leading-none tracking-tight"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            About me
          </h2>
        </FadeIn>

        <FadeIn delay={0.1} y={40} className="max-w-[620px]">
          <AnimatedText
            text={lead}
            className="hero-heading font-semibold uppercase tracking-wide text-[#D7E2EA]"
            style={{ fontSize: 'clamp(1.1rem, 2.4vw, 1.6rem)' }}
          />
        </FadeIn>

        <div className="mt-8 flex max-w-[640px] flex-col gap-5">
          {rest.map((paragraph, i) => (
            <FadeIn key={i} delay={0.1 + i * 0.08} y={30}>
              <p
                className="font-light leading-relaxed text-[#D7E2EA]/85"
                style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.2rem)' }}
              >
                {paragraph}
              </p>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.2} y={30} className="mt-8">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D7E2EA]/55 sm:text-sm">
            {aboutAttribution}
          </p>
        </FadeIn>

        <div className="mt-14 grid w-full max-w-4xl grid-cols-1 gap-4 text-left sm:grid-cols-3 sm:gap-5 md:mt-16">
          {aboutPoints.map((point, i) => (
            <FadeIn key={point.title} delay={0.1 + i * 0.1} y={30}>
              <div className="h-full rounded-2xl border border-[#D7E2EA]/15 bg-[#D7E2EA]/[0.03] p-5">
                <span
                  className="mb-3 block h-[3px] w-8 rounded-full"
                  style={{ backgroundColor: i % 2 === 0 ? '#22D3EE' : '#F59E0B' }}
                />
                <h3 className="text-sm font-semibold uppercase tracking-wide text-[#D7E2EA]">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-[#D7E2EA]/70">
                  {point.body}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.1} y={30} className="mt-16 w-full md:mt-20">
          <h3 className="mb-6 text-xs font-medium uppercase tracking-[0.3em] text-[#D7E2EA]/55 sm:text-sm">
            Terhubung
          </h3>
          <SocialLinks />
        </FadeIn>

        <FadeIn delay={0.2} y={40} className="mt-16 md:mt-20">
          <ContactButton href="#contact" />
        </FadeIn>
      </div>
    </section>
  )
}
