const links = [
  { label: 'About', href: '#about' },
  { label: 'Price', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]

export default function Navbar() {
  return (
    <nav className="flex w-full items-center justify-between px-6 pt-6 text-sm font-medium uppercase tracking-wider text-[#D7E2EA] md:px-10 md:pt-8 md:text-lg lg:text-[1.4rem]">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          className="transition-opacity duration-200 hover:opacity-70"
        >
          {link.label}
        </a>
      ))}
    </nav>
  )
}
