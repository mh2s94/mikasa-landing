export type AboutPoint = { title: string; body: string }

export type SocialId =
  | 'instagram'
  | 'tiktok'
  | 'facebookPage'
  | 'facebook'
  | 'telegram'

export type SocialLink = {
  id: SocialId
  label: string
  handle: string
  href: string
}

// Bio diadaptasi dari monitor.mikasa.me/tentang, tema mikasa.me.
export const aboutParagraphs: string[] = [
  'Halo, saya Mauliyadi Hamsa.',
  'Saya pemilik dan pengelola Mikasa Wireless — jaringan Wi-Fi dengan dua jalur internet Starlink, dibangun dari perangkat Ruijie. Saya sendiri yang menangani pemasangan, pemantauan, dan perbaikannya.',
  'Kondisi jaringan saya tampilkan terbuka: mana yang aktif, mana yang bermasalah, dan kapan terakhir ada gangguan — supaya tak ada yang perlu ditebak.',
  'Di sisi lain, saya Founder & Editor-in-Chief UNDERGROUND, majalah independen yang fokus pada musik extreme.',
]

export const aboutAttribution =
  'Mauliyadi Hamsa · pemilik & pengelola Mikasa Wireless'

export const aboutPoints: AboutPoint[] = [
  {
    title: 'Terbuka soal kondisi jaringan',
    body: 'Status, gangguan, dan jam ramai ditampilkan apa adanya di monitor.mikasa.me.',
  },
  {
    title: 'Privasi dijaga',
    body: 'Alamat IP, MAC, dan nomor seri perangkat tidak pernah ditampilkan; nama perangkat pelanggan disamarkan.',
  },
  {
    title: 'Mudah dihubungi',
    body: 'Ada kendala voucher atau koneksi? Hubungi saya lewat Telegram atau media sosial di bawah.',
  },
]

export const socialLinks: SocialLink[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@mh2s___',
    href: 'https://www.instagram.com/mh2s___',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    handle: '@mh2s___',
    href: 'https://www.tiktok.com/@mh2s___',
  },
  {
    id: 'facebookPage',
    label: 'Facebook Page',
    handle: 'Halaman resmi',
    href: 'https://www.facebook.com/share/1DRzKqCRbp/',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'Pribadi',
    href: 'https://www.facebook.com/share/1J4FuCdB3c/',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: '@mh2s94',
    href: 'https://t.me/mh2s94',
  },
]
