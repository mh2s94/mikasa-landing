type NavLink = {
  label: string
  href: string
  external?: boolean
}

const LINKS: NavLink[] = [
  { label: 'About', href: '#about' },
  { label: 'Layanan', href: '#layanan' },
  { label: 'Jaringan', href: 'https://monitor.mikasa.me', external: true },
  { label: 'Underground', href: 'https://music.mikasa.me', external: true },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  return (
    <nav aria-label="Navigasi utama" className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2 px-6 pt-6 text-[0.75rem] font-medium uppercase tracking-wide text-[#D7E2EA] sm:text-sm sm:tracking-wider md:px-10 md:pt-8 md:text-lg lg:text-[1.3rem]">
      {LINKS.map((link) => (
        <a
          key={link.label}
          href={link.href}
          {...(link.external
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : {})}
          className="inline-flex min-h-[44px] items-center transition-opacity duration-200 hover:opacity-70"
        >
          {link.label}
        </a>
      ))}
    </nav>
  )
}
