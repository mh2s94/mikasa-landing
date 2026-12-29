import { MAGAZINE, MONITOR } from '../data/site'
import type { Motion } from '../lib/motion'
import { Door } from './Door'
import { step } from './Scene'

export function Front({ motion, onAbout }: { motion: Motion; onAbout(): void }) {
  return (
    <section id="depan" className="adegan" aria-labelledby="judul-depan">
      <div className="isi">
        <header className="naik flex shrink-0 items-center justify-between" style={{ height: 'var(--kepala)' }}>
          <p className="flex items-center gap-2 text-base font-bold tracking-tight">
            <img src="/media/ikon.svg" alt="" width="32" height="32" className="size-8 rounded-lg" />
            <span className="mepet:sr-only">mikasa.me</span>
          </p>
          <button type="button" onClick={onAbout} className="tekan tombol-gelap flex h-12 items-center rounded-full px-5 text-sm font-bold lebar:absolute lebar:left-[calc(var(--tepi)+152px)] mepet:left-[calc(var(--tepi)+44px)]">
            Tentang saya
          </button>
        </header>
        <h1 id="judul-depan" className="sr-only">Mauliyadi Hamsa</h1>
        <div className="slot lebar:mb-2 lebar:mt-4" data-slot />
        <div className="grid gap-4 lebar:grid-cols-[1fr_minmax(0,480px)] lebar:items-end lebar:gap-8 ceper:grid-cols-[1fr_minmax(0,360px)]">
          <div className="naik flex flex-wrap-reverse items-end justify-between gap-x-4 gap-y-2" style={step(1)}>
            <p className="text-3xl font-bold leading-9 tracking-tight lebar:text-5xl lebar:leading-[1.08] besar:text-6xl besar:leading-[1.05] ceper:text-xl ceper:leading-7 sempit:text-2xl sempit:leading-8">
              <span className="whitespace-nowrap">Satu di udara,</span> <br />
              <span className="whitespace-nowrap">satu di bawah tanah.</span>
            </p>
            {motion.asked && (
              <button type="button" onClick={motion.enable} className="tekan tombol-gelap h-12 whitespace-nowrap rounded-full px-5 text-sm font-bold">
                Nyalakan gerak
              </button>
            )}
          </div>
          <nav aria-label="Situs saya" className="naik grid grid-cols-2 gap-2" style={step(2)}>
            <Door href={MONITOR} title="Mikasa Wireless" detail="Cek status Wi-Fi" tone="putih" />
            <Door href={MAGAZINE} title="UNDERGROUND" detail="Baca majalah" tone="gelap" />
          </nav>
        </div>
      </div>
    </section>
  )
}
