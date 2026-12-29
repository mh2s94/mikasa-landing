// Semua teks dan tautan halaman ini ada di sini.

export const MONITOR = 'https://monitor.mikasa.me'
export const VOUCHER = 'https://monitor.mikasa.me/#voucher'
export const MAGAZINE = 'https://music.mikasa.me'
export const TELEGRAM = 'https://t.me/mh2s94'
export const BOT = { name: 'Mikasa Downloader', detail: 'Bot Telegram @MikasaDl_bot', href: 'https://t.me/MikasaDl_bot' } as const
export const EMAIL = 'hello@mikasa.me'

export const mail = (subject: string): string => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`

export type SceneId = 'depan' | 'jaringan' | 'musik' | 'kontak'
export const scenes: readonly { id: SceneId; label: string }[] = [
  { id: 'depan', label: 'Depan' },
  { id: 'jaringan', label: 'Jaringan' },
  { id: 'musik', label: 'Musik' },
  { id: 'kontak', label: 'Kontak' },
]

export type SocialIcon = 'instagram' | 'tiktok' | 'facebook'
export const socials: readonly { icon: SocialIcon; label: string; detail: string; href: string }[] = [
  { icon: 'instagram', label: 'Instagram', detail: '@mh2s___', href: 'https://www.instagram.com/mh2s___' },
  { icon: 'tiktok', label: 'TikTok', detail: '@mh2s___', href: 'https://www.tiktok.com/@mh2s___' },
  { icon: 'facebook', label: 'Facebook', detail: 'Halaman', href: 'https://www.facebook.com/share/1DRzKqCRbp/' },
  { icon: 'facebook', label: 'Facebook', detail: 'Pribadi', href: 'https://www.facebook.com/share/1J4FuCdB3c/' },
]

export const about = {
  lead: 'Halo, saya Mauliyadi Hamsa.',
  body: [
    'Saya pemilik dan pengelola Mikasa Wireless, jaringan Wi-Fi dengan dua jalur internet Starlink yang dibangun dari perangkat Ruijie. Saya sendiri yang menangani pemasangan, pemantauan, dan perbaikannya.',
    'Di sisi lain, saya pendiri dan pemimpin redaksi UNDERGROUND, majalah independen yang fokus pada musik ekstrem.',
  ],
  points: [
    { title: 'Terbuka soal kondisi jaringan', body: 'Status, gangguan, dan jam ramai ditampilkan apa adanya, supaya tidak ada yang perlu ditebak.' },
    { title: 'Privasi dijaga', body: 'Alamat IP, MAC, dan nomor seri tidak pernah ditampilkan. Nama perangkat pelanggan disamarkan.' },
    { title: 'Mudah dihubungi', body: 'Ada kendala voucher atau koneksi? Kirim pesan lewat Telegram.' },
  ],
} as const
