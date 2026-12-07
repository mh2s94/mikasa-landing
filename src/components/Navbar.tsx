const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Price', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  return (
    <nav className="flex w-full justify-between px-6 pt-6 text-sm font-medium uppercase tracking-wider text-[#F4F0D8] md:px-10 md:pt-8 md:text-lg lg:text-[1.4rem]">
      {LINKS.map((l) => (
        <a key={l.label} href={l.href} className="transition-opacity duration-200 hover:opacity-70">
          {l.label}
        </a>
      ))}
    </nav>
  )
}
