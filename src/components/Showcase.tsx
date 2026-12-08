import { useId, useState } from 'react'
import type { ShowcaseSite } from '../data/showcase'
import { showcaseSites } from '../data/showcase'
import FadeIn from './FadeIn'
import LiveProjectButton from './LiveProjectButton'
import LiveShowcase from './LiveShowcase'
import LiveStats from './LiveStats'
import BuildingTopology from './BuildingTopology'
import { useNetworkData } from './useNetworkData'

function SiteCard({ site, index }: { site: ShowcaseSite; index: number }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <FadeIn delay={index * 0.1} y={40} className="h-full">
      <article className="flex h-full flex-col rounded-[30px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-6 sm:rounded-[40px] sm:p-8">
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
        <p className="mt-4 text-base font-light leading-relaxed text-[#D7E2EA]/85">{site.summary}</p>

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Teknologi dan cakupan">
          {site.stack.map((t) => (
            <li
              key={t}
              className="whitespace-nowrap rounded-full border border-[#D7E2EA]/25 px-3 py-1 text-xs text-[#D7E2EA]/80"
            >
              {t}
            </li>
          ))}
        </ul>

        {open && (
          <dl id={panelId} className="mt-5 space-y-3 border-t border-[#D7E2EA]/15 pt-5 text-sm leading-relaxed">
            {[
              ['Masalah', site.problem],
              ['Solusi', site.solution],
              ['Hasil', site.result],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="font-semibold text-[#D7E2EA]">{k}</dt>
                <dd className="font-light text-[#D7E2EA]/75">{v}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-6 flex flex-1 flex-col justify-end gap-3">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#D7E2EA] px-8 py-3 text-sm font-medium uppercase tracking-widest text-[#0C0C0C] transition-opacity duration-200 hover:opacity-85"
          >
            {open ? 'Tutup studi kasus' : 'Lihat studi kasus'}
          </button>
          {site.href && (
            <LiveProjectButton href={site.href} label="Kunjungi situs" className="w-full" />
          )}
        </div>
      </article>
    </FadeIn>
  )
}

export default function Showcase() {
  const { data, state } = useNetworkData()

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
          Proyek yang saya bangun dan kelola sendiri, lengkap dengan angka live
          dari jaringan yang sedang berjalan.
        </p>
      </FadeIn>

      <FadeIn y={30}>
        <LiveStats data={data} state={state} />
      </FadeIn>

      <FadeIn y={40}>
        <div className="mx-auto mb-16 max-w-5xl overflow-hidden rounded-[30px] border-2 border-[#D7E2EA] bg-[#0C0C0C] sm:mb-20 sm:rounded-[40px] md:mb-24">
          <LiveShowcase data={data} state={state} />
        </div>
      </FadeIn>

      <FadeIn y={40}>
        <BuildingTopology data={data} state={state} />
      </FadeIn>

      <div className="mx-auto grid max-w-5xl gap-6 sm:gap-8 md:grid-cols-3">
        {showcaseSites.map((site, index) => (
          <SiteCard key={site.number} site={site} index={index} />
        ))}
      </div>
    </section>
  )
}
