import { Icon, type IconName } from './icons'

interface Props {
  href: string
  title: string
  detail: string
  tone: 'terbit' | 'putih' | 'arang'
  icon?: IconName
}

const tones = { terbit: 'bg-terbit', putih: 'bg-white', arang: 'bg-arang-700 text-white' } as const

/** Tombol besar yang membuka situs lain. */
export function Door({ href, title, detail, tone, icon = 'arrow' }: Props) {
  const outside = href.startsWith('http')
  return (
    <a href={href} className={`pintu ${tones[tone]}`} {...(outside ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <span className="whitespace-nowrap text-[length:min(1rem,4.3vw)] font-semibold leading-5 tracking-tight">{title}</span>
      <span className="mt-1 flex items-center justify-between gap-2 whitespace-nowrap text-[length:min(0.875rem,3.7vw)] leading-5">
        <span className="opacity-80">{detail}</span>
        <Icon name={icon} className={icon === 'arrow' ? 'panah size-4 sempit:hidden' : 'size-5 sempit:hidden'} />
      </span>
    </a>
  )
}
