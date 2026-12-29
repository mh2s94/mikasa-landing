import { Icon, type IconName } from './icons'

interface Props {
  href: string
  title: string
  detail: string
  tone: 'putih' | 'gelap'
  icon?: IconName
}

/** Tombol besar yang membuka situs lain atau cara menghubungi. */
export function Door({ href, title, detail, tone, icon = 'arrow' }: Props) {
  const outside = href.startsWith('http')
  return (
    <a href={href} className={`tekan pintu ${tone === 'putih' ? 'tombol-putih' : 'tombol-gelap'}`} {...(outside ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <span className="whitespace-nowrap text-[length:min(1.0625rem,4.4vw)] font-bold leading-6 tracking-tight">{title}</span>
      <span className="flex items-center justify-between gap-2 whitespace-nowrap text-[length:min(0.875rem,3.6vw)] font-semibold leading-5">
        <span className={tone === 'putih' ? 'text-black/70' : 'text-white/85'}>{detail}</span>
        <Icon name={icon} className="panah size-5" />
      </span>
    </a>
  )
}
