export default function LiveProjectButton({ href }: { href: string }) {
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="inline-flex items-center justify-center rounded-full border-2 border-[#F4F0D8] px-8 py-3 text-sm font-medium uppercase tracking-widest text-[#F4F0D8] transition-colors duration-200 hover:bg-[#F4F0D8]/10 sm:px-10 sm:py-3.5 sm:text-base"
    >
      Live Project
    </a>
  )
}
