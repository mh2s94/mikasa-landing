export default function ContactButton({ href = '#contact' }: { href?: string }) {
  return (
    <a
      href={href}
      className="inline-flex items-center justify-center rounded-full px-8 py-3 text-xs font-medium uppercase tracking-widest text-[#1A1601] sm:px-10 sm:py-3.5 sm:text-sm md:px-12 md:py-4 md:text-base"
      style={{
        background: 'linear-gradient(123deg, #3A3204 7%, #C9B800 37%, #EDE951 72%, #FC7A16 100%)',
        boxShadow: '0px 4px 4px rgba(237, 233, 81, 0.25), 4px 4px 12px #5D5618 inset',
        outline: '2px solid #E3E3E3',
        outlineOffset: '-3px',
      }}
    >
      Contact Me
    </a>
  )
}
