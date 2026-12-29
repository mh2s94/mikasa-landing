import { MAGAZINE, MONITOR } from '../data/site'
import type { Motion } from '../lib/motion'
import { Door } from './Door'

export function Front({ motion, onAbout }: { motion: Motion; onAbout(): void }) {
  return (
    <section id="depan" className="adegan" aria-labelledby="judul-depan">
      <div className="isi">
        <header className="muncul flex items-center justify-between text-black" style={{ height: 'var(--kepala)' }}>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M2 12a10 10 0 0 0 20 0h-7.500a2.500 2.500 0 0 1-5 0z" fill="currentColor" />
            </svg>
            <span className="mepet:sr-only">mikasa.me</span>
          </p>
          <button type="button" onClick={onAbout} className="tekan -mr-2 flex h-12 items-center px-2 text-sm font-semibold lebar:mr-0 lebar:absolute lebar:left-[calc(var(--tepi)+136px)] mepet:left-[calc(var(--tepi)+32px)]">
            <span className="rounded-full bg-black px-4 py-2 text-white">Tentang saya</span>
          </button>
        </header>
        <h1 id="judul-depan" className="sr-only">Mauliyadi Hamsa</h1>
        <div aria-hidden="true" style={{ height: 'var(--tinggi-nama)' }} />
        <div className="slot -mb-6 -mt-7 lebar:-mb-20 lebar:-mt-16 ceper:-mb-24 ceper:-mt-10" data-slot="1.06" data-naik="0.12" />
        <div className="relative grid gap-4 lebar:grid-cols-[1fr_minmax(0,460px)] ceper:grid-cols-[1fr_minmax(0,360px)] lebar:items-end">
          <div className="muncul flex flex-wrap-reverse items-end justify-between gap-x-4 gap-y-2">
            <p className="text-xl font-medium leading-7 tracking-tight lebar:text-3xl lebar:leading-10 besar:text-4xl besar:leading-[1.3] ceper:text-base ceper:leading-6">
              <span className="whitespace-nowrap">Satu di udara,</span> <br className="ceper:hidden" />
              <span className="whitespace-nowrap">satu di bawah tanah.</span>
            </p>
            {motion.asked && (
              <button type="button" onClick={motion.enable} className="tekan h-12 whitespace-nowrap rounded-full bg-arang-700 px-4 text-sm font-semibold ring-1 ring-white/20">
                Nyalakan gerak
              </button>
            )}
          </div>
          <nav aria-label="Situs saya" className="muncul grid grid-cols-2 gap-2" style={{ '--tunda': '90ms' } as React.CSSProperties}>
            <Door href={MONITOR} title="Mikasa Wireless" detail="Cek status Wi-Fi" tone="terbit" />
            <Door href={MAGAZINE} title="UNDERGROUND" detail="Baca majalah" tone="putih" />
          </nav>
        </div>
      </div>
    </section>
  )
}
