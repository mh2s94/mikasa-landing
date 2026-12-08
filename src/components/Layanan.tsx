type LayananItem = {
  number: string
  title: string
  description: string
}

type LayananGroup = {
  title: string
  href: string
  items: LayananItem[]
}

const GROUPS: LayananGroup[] = [
  {
    title: 'Jaringan',
    href: 'https://monitor.mikasa.me',
    items: [
      {
        number: '01',
        title: 'Instalasi & Perawatan',
        description:
          'Pemasangan perangkat jaringan dan perawatan rutin agar koneksi tetap stabil.',
      },
      {
        number: '02',
        title: 'Pemantauan 24/7',
        description:
          'Memantau kondisi jaringan secara terus-menerus untuk deteksi dini masalah.',
      },
      {
        number: '03',
        title: 'Voucher Wi-Fi',
        description:
          'Akses Wi-Fi temporer lewat sistem voucher yang mudah digunakan.',
      },
    ],
  },
  {
    title: 'Musik',
    href: 'https://music.mikasa.me',
    items: [
      {
        number: '04',
        title: 'Review & Feature',
        description:
          'Ulasan mendalam dan artikel fitur tentang band serta rilisan musik extreme.',
      },
      {
        number: '05',
        title: 'Demo Submission',
        description:
          'Terbuka untuk demo dari band baru yang ingin diliput di majalah.',
      },
    ],
  },
]

function LayananItemRow({ number, title, description }: LayananItem) {
  return (
    <div className="group flex h-full flex-col rounded-3xl border border-[#0C0C0C]/10 bg-[#0C0C0C]/[0.02] p-6 transition-colors duration-200 hover:border-[#0C0C0C]/30 sm:p-8">
      <span
        className="font-black leading-none text-[#0C0C0C]/90"
        style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
      >
        {number}
      </span>
      <h4 className="mt-6 text-lg font-bold uppercase leading-tight text-[#0C0C0C] sm:text-xl">
        {title}
      </h4>
      <p className="mt-3 text-base leading-relaxed text-[#0C0C0C]/70">
        {description}
      </p>
    </div>
  )
}

export default function Layanan() {
  return (
    <section
      id="layanan"
      className="rounded-t-[40px] bg-white px-5 py-20 sm:rounded-t-[50px] sm:px-8 sm:py-24 md:rounded-t-[60px] md:px-10 md:py-32"
    >
      <h2
        className="mb-16 text-center font-black uppercase leading-none tracking-tight text-[#0C0C0C] sm:mb-20 md:mb-28"
        style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
      >
        Layanan
      </h2>
      <div className="mx-auto flex max-w-5xl flex-col gap-14 sm:gap-16 md:gap-20">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <div className="mb-6 flex items-end justify-between gap-4 border-b-2 border-[#0C0C0C] pb-4 sm:mb-8">
              <h3
                className="font-black uppercase leading-none tracking-tight text-[#0C0C0C]"
                style={{ fontSize: 'clamp(1.5rem, 4vw, 3rem)' }}
              >
                {group.title}
              </h3>
              <a
                href={group.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-medium uppercase tracking-widest text-[#0C0C0C] transition-opacity duration-200 hover:opacity-60 sm:text-sm"
              >
                Selengkapnya →
              </a>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {group.items.map((item) => (
                <LayananItemRow key={item.number} {...item} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
