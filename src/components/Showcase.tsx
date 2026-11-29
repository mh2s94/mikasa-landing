import { useEffect, useState } from 'react'
import type { ShowcaseSite } from '../data/showcase'
import { showcaseSites } from '../data/showcase'
import FadeIn from './FadeIn'
import LiveProjectButton from './LiveProjectButton'

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

function SiteCard({ site, index }: { site: ShowcaseSite; index: number }) {
  return (
    <FadeIn delay={index * 0.1} y={40} className="h-full">
      <div className="flex h-full flex-col rounded-[30px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-6 sm:rounded-[40px] sm:p-8">
        <span
          className="hero-heading font-black leading-none tracking-tight"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}
        >
          {site.number}
        </span>
        <span className="mt-4 text-xs font-medium uppercase tracking-widest text-[#D7E2EA]/70 sm:text-sm">
          {site.category}
        </span>
        <h3 className="mt-1 text-lg font-bold uppercase tracking-wider text-[#D7E2EA] sm:text-xl">
          {site.name}
        </h3>
        <p className="mt-1 text-sm font-light text-[#D7E2EA]/60">{site.host}</p>
        <div className="mt-6 flex flex-1 items-end">
          {site.href ? (
            <LiveProjectButton
              href={site.href}
              label="Kunjungi Situs"
              className="w-full"
            />
          ) : (
            <span className="inline-flex w-full items-center justify-center rounded-full border-2 border-[#D7E2EA]/30 px-8 py-3 text-sm font-medium uppercase tracking-widest text-[#D7E2EA]/40 sm:py-3.5 sm:text-base">
              Tampilan Saja
            </span>
          )}
        </div>
      </div>
    </FadeIn>
  )
}

export default function Showcase() {
  const reducedMotion = usePrefersReducedMotion()
  const alt =
    'Motion graphic Mauliyadi Hamsa — jaringan dan musik'

  return (
    <section
      id="showcase"
      className="relative z-10 -mt-10 rounded-t-[40px] bg-[#0C0C0C] px-5 pb-24 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pt-24 md:-mt-14 md:rounded-t-[60px] md:px-10 md:pt-32"
    >
      <h2
        className="hero-heading text-center font-black uppercase leading-none tracking-tight"
        style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
      >
        Showcase
      </h2>
      <FadeIn y={30}>
        <p
          className="mx-auto mb-12 mt-6 max-w-[560px] text-center font-light leading-relaxed text-[#D7E2EA] sm:mb-16 md:mb-20"
          style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.25rem)' }}
        >
          Motion graphic eksklusif dan kanal yang saya kelola: pemantauan
          jaringan, majalah musik, dan panel internal.
        </p>
      </FadeIn>

      <FadeIn y={40}>
        <div className="mx-auto mb-16 max-w-5xl overflow-hidden rounded-[30px] border-2 border-[#D7E2EA] bg-[#0C0C0C] sm:mb-20 sm:rounded-[40px] md:mb-24">
          {reducedMotion ? (
            <img
              src="/media/showcase/showcase-poster.webp"
              alt={alt}
              className="aspect-video w-full object-cover"
            />
          ) : (
            <video
              className="aspect-video w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/media/showcase/showcase-poster.webp"
              aria-label={alt}
            >
              <source src="/media/showcase/showcase.webm" type="video/webm" />
              <source src="/media/showcase/showcase.mp4" type="video/mp4" />
            </video>
          )}
        </div>
      </FadeIn>

      <div className="mx-auto grid max-w-5xl gap-6 sm:gap-8 md:grid-cols-3">
        {showcaseSites.map((site, index) => (
          <SiteCard key={site.number} site={site} index={index} />
        ))}
      </div>
    </section>
  )
}
