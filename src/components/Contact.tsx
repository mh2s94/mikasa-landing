import { EMAIL, mail, socials, TELEGRAM } from '../data/site'
import { Door } from './Door'
import { Icon } from './icons'
import { step } from './Scene'

export function Contact() {
  return (
    <section id="kontak" className="adegan" aria-labelledby="judul-kontak">
      <div className="isi">
        <div className="slot mt-4 lebar:mt-24 ceper:mt-16" data-slot />
        <div className="relative mx-auto grid w-full gap-4 lebar:max-w-3xl">
          <div className="naik lebar:text-center">
            <h2 id="judul-kontak" className="text-4xl font-bold leading-10 tracking-tight lebar:text-6xl ceper:text-3xl ceper:leading-9 pendek:text-3xl pendek:leading-9">Ceritakan kebutuhanmu</h2>
            <p className="mt-2 max-w-prose text-base leading-6 text-white/90 lebar:mx-auto lebar:mt-4 lebar:text-xl lebar:leading-8 ceper:hidden">
              Pemasangan dan perawatan jaringan, atau demo untuk UNDERGROUND.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="naik grid grid-cols-2 gap-2" style={step(1)}>
              <Door href={TELEGRAM} title="Telegram" detail="@mh2s94" tone="putih" icon="telegram" />
              <Door href={mail('Halo Mauliyadi')} title="Email" detail={EMAIL} tone="gelap" icon="mail" />
            </div>
            <ul className="naik grid grid-cols-4 gap-2" style={step(2)}>
              {socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="tekan tombol-gelap flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center lebar:flex-row lebar:gap-3 lebar:px-4 lebar:text-left">
                    <Icon name={s.icon} />
                    <span className="grid text-xs font-bold leading-4 lebar:text-sm">
                      {s.label}
                      <span className="text-xs font-semibold leading-4 text-white/80">{s.detail}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="naik -mt-1 text-center text-xs font-semibold text-white/80 ceper:hidden" style={step(3)}>© 2026 Mauliyadi Hamsa</p>
        </div>
      </div>
    </section>
  )
}
