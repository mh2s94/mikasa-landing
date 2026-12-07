import { ArrowUpRight, Mail } from 'lucide-react'
import { CONTACT_EMAIL, MIKASA_SITES, OWNER, SOCIAL_LINKS } from '../data/mikasa'
import { fmtBytes, fmtInt, fmtPct, useNetwork } from '../lib/network'
import FadeIn from './FadeIn'

/**
 * Section tambahan di luar lima section prompt: tujuan tautan "Contact" dan tombol
 * "Contact Me". Memuat fungsi Mikasa yang lama: data jaringan langsung dari
 * /api/showcase.php, email, media sosial, dan tautan ke situs Mikasa.
 */
function NetworkStats() {
  const { status, data } = useNetwork()
  const filled = data?.traffic.days.filter((d) => d.total != null) ?? []
  const lastDay = filled[filled.length - 1]
  const stats = [
    { label: 'Node aktif', value: data ? `${fmtInt(data.devices.up)} / ${fmtInt(data.devices.total)}` : '—' },
    { label: 'Uptime 30 hari', value: fmtPct(data?.uptime.avg) },
    { label: 'Trafik terakhir', value: fmtBytes(lastDay?.total) },
    { label: 'Klien terhubung', value: fmtInt(data?.clients.total) },
  ]
  const note =
    status === 'ready' ? 'Langsung · diperbarui tiap 30 detik' : status === 'loading' ? 'Memuat data jaringan…' : 'Data jaringan belum bisa dimuat'

  return (
    <div className="rounded-[30px] border-2 border-[#F4F0D8] p-6 sm:rounded-[40px] sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-sm uppercase tracking-widest text-[#F4F0D8]">
          <span className={`h-2.5 w-2.5 rounded-full ${status === 'ready' ? 'bg-[#EDE951]' : 'bg-[#F4F0D8]/40'}`} />
          {note}
        </span>
        <a href={MIKASA_SITES[0].href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm uppercase tracking-widest text-[#F4F0D8] transition-opacity duration-200 hover:opacity-70">
          {MIKASA_SITES[0].host} <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col gap-1">
            <span className="hero-heading font-black leading-none" style={{ fontSize: 'clamp(1.75rem, 4vw, 3rem)' }}>
              {s.value}
            </span>
            <span className="text-xs uppercase tracking-widest text-[#F4F0D8]/70 sm:text-sm">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ContactSection() {
  return (
    <section id="contact" className="bg-[#120D02] px-5 py-20 sm:px-8 sm:py-24 md:px-10 md:py-32">
      <div className="mx-auto flex max-w-5xl flex-col gap-12 sm:gap-16">
        <FadeIn y={40}>
          <h2 className="hero-heading text-center font-black uppercase leading-none tracking-tight" style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}>
            Contact
          </h2>
        </FadeIn>

        <FadeIn y={30} delay={0.1} className="flex flex-col items-center gap-6 text-center">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex items-center justify-center gap-3 rounded-full px-8 py-3 text-sm font-medium uppercase tracking-widest text-[#1A1601] sm:px-10 sm:py-3.5 sm:text-base md:px-12 md:py-4"
            style={{
              background: 'linear-gradient(123deg, #3A3204 7%, #C9B800 37%, #EDE951 72%, #FC7A16 100%)',
              boxShadow: '0px 4px 4px rgba(237, 233, 81, 0.25), 4px 4px 12px #5D5618 inset',
              outline: '2px solid #E3E3E3',
              outlineOffset: '-3px',
            }}
          >
            <Mail className="h-5 w-5" /> {CONTACT_EMAIL}
          </a>
          <div className="flex flex-wrap justify-center gap-3">
            {MIKASA_SITES.map((s) => (
              <a key={s.host} href={s.href} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-[#F4F0D8] px-6 py-2.5 text-sm font-medium uppercase tracking-widest text-[#F4F0D8] transition-colors duration-200 hover:bg-[#F4F0D8]/10">
                {s.label}
              </a>
            ))}
          </div>
        </FadeIn>

        <FadeIn y={30} delay={0.2}>
          <NetworkStats />
        </FadeIn>

        <FadeIn y={30} delay={0.3}>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SOCIAL_LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-2xl border border-[#F4F0D8]/25 px-5 py-4 text-[#F4F0D8] transition-colors duration-200 hover:border-[#F4F0D8]/70">
                  <span className="flex flex-col leading-tight">
                    <span className="text-xs uppercase tracking-widest opacity-60">{l.label}</span>
                    <span className="font-medium">{l.handle}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5" />
                </a>
              </li>
            ))}
          </ul>
        </FadeIn>

        <p className="text-center text-xs uppercase tracking-widest text-[#F4F0D8]/50">© 2026 {OWNER} · mikasa.me</p>
      </div>
    </section>
  )
}
