import { BOT, EMAIL, mail, socials, TELEGRAM } from '../data/site'
import { Door } from './Door'
import { Icon } from './icons'

export function Contact() {
  return (
    <section id="kontak" className="adegan" aria-labelledby="judul-kontak">
      <div className="isi">
        <div className="pt-8 text-black lebar:pt-24 lebar:text-center ceper:pt-16">
          <h2 id="judul-kontak" className="text-4xl font-semibold leading-10 tracking-tight lebar:text-6xl ceper:text-3xl ceper:leading-9">Ceritakan kebutuhanmu</h2>
          <p className="mt-2 max-w-prose text-base leading-6 lebar:mx-auto lebar:mt-4 lebar:text-xl lebar:leading-8 ceper:hidden">
            Pemasangan dan perawatan jaringan, atau demo untuk UNDERGROUND.
          </p>
        </div>
        <div className="slot" data-slot="0.86" />
        <div className="relative mx-auto grid w-full gap-2 lebar:max-w-3xl">
          <div className="grid grid-cols-2 gap-2">
            <Door href={TELEGRAM} title="Telegram" detail="@mh2s94" tone="terbit" icon="telegram" />
            <Door href={mail('Halo Mauliyadi')} title="Email" detail={EMAIL} tone="putih" icon="mail" />
          </div>
          <a href={BOT.href} target="_blank" rel="noopener noreferrer" className="tekan flex min-h-14 items-center gap-3 rounded-xl bg-arang-700 px-4 py-2">
            <Icon name="robot" className="size-6" />
            <span className="grid flex-1 text-base font-semibold leading-5 tracking-tight">
              {BOT.name}
              <span className="text-sm font-normal leading-5 tracking-normal text-white/80">{BOT.detail}</span>
            </span>
            <Icon name="arrow" className="size-4" />
          </a>
          <ul className="grid grid-cols-4 gap-2">
            {socials.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="tekan flex min-h-12 flex-col items-center gap-1 rounded-xl bg-arang-900 px-1 py-2 text-center lebar:flex-row lebar:gap-3 lebar:px-4 lebar:text-left">
                  <Icon name={s.icon} />
                  <span className="grid text-xs font-medium leading-4 lebar:text-sm lebar:leading-4">
                    {s.label}
                    <span className="text-xs font-normal leading-4 text-white/70">{s.detail}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="pt-1 text-center text-xs text-white/70 ceper:hidden">© 2026 Mauliyadi Hamsa</p>
        </div>
      </div>
    </section>
  )
}
