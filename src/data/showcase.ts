export type ShowcaseSite = {
  number: string
  category: string
  name: string
  host: string
  /** Tanpa href = tidak dibuka untuk publik (mis. panel admin). */
  href?: string
  summary: string
  problem: string
  solution: string
  result: string
  stack: string[]
}

export const showcaseSites: ShowcaseSite[] = [
  {
    number: '01',
    category: 'Jaringan',
    name: 'Mikasa Wireless',
    host: 'monitor.mikasa.me',
    href: 'https://monitor.mikasa.me',
    summary: 'Jaringan Wi-Fi dua jalur Starlink dengan status yang bisa dilihat siapa saja.',
    problem:
      'Pelanggan sering tidak tahu apakah koneksi sedang gangguan atau hanya perangkat mereka yang bermasalah.',
    solution:
      'Jaringan Wi-Fi dari perangkat Ruijie dengan dua jalur Starlink, dipasang dan dirawat sendiri, plus halaman pemantauan publik.',
    result:
      'Status perangkat, gangguan, dan jam ramai tampil terbuka. Angka live-nya ada di atas, tanpa data pribadi pelanggan.',
    stack: ['Ruijie', 'Starlink', 'Next.js', 'Pemantauan 24/7'],
  },
  {
    number: '02',
    category: 'Musik',
    name: 'UNDERGROUND',
    host: 'music.mikasa.me',
    href: 'https://music.mikasa.me',
    summary: 'Majalah independen untuk musik extreme.',
    problem: 'Band extreme baru jarang mendapat ruang liputan yang serius.',
    solution:
      'Majalah daring independen dengan review, artikel fitur, dan jalur kirim demo untuk band baru.',
    result: 'Ruang liputan yang terbuka untuk band baru lewat demo submission.',
    stack: ['Editorial', 'Review & Feature', 'Demo Submission'],
  },
  {
    number: '03',
    category: 'Internal',
    name: 'Panel Admin',
    host: 'admin.mikasa.me',
    summary: 'Panel internal untuk mengelola layanan Mikasa dari satu tempat.',
    problem: 'Mengurus voucher dan perangkat jaringan secara terpisah memakan waktu.',
    solution: 'Panel internal untuk mengelola voucher Wi-Fi dan memantau perangkat dari satu tempat.',
    result: 'Pekerjaan harian jaringan dikelola dari satu panel. Panel ini tidak dibuka untuk publik demi keamanan.',
    stack: ['Voucher Wi-Fi', 'Manajemen perangkat', 'Akses terbatas'],
  },
]
