export type ShowcaseSite = {
  number: string
  category: string
  name: string
  host: string
  /** Tanpa href = hanya tampilan, tanpa tautan (mis. panel admin). */
  href?: string
}

export const showcaseSites: ShowcaseSite[] = [
  {
    number: '01',
    category: 'Jaringan',
    name: 'Mikasa Wireless',
    host: 'monitor.mikasa.me',
    href: 'https://monitor.mikasa.me',
  },
  {
    number: '02',
    category: 'Musik',
    name: 'UNDERGROUND',
    host: 'music.mikasa.me',
    href: 'https://music.mikasa.me',
  },
  {
    number: '03',
    category: 'Internal',
    name: 'Panel Admin',
    host: 'admin.mikasa.me',
  },
]
