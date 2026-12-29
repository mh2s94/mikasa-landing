import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { MAGAZINE, mail } from '../data/site'
import { clock } from '../lib/network'
import type { Riff } from '../stage/riff'
import { Icon, type IconName } from './icons'
import type { StageHandle } from './StageView'

const offers: readonly { icon: IconName; text: string }[] = [
  { icon: 'review', text: 'Ulasan rilisan dan artikel tentang band' },
  { icon: 'demo', text: 'Terbuka untuk demo dari band baru' },
]

export function Music({ hours, stage }: { hours: readonly number[] | null; stage: RefObject<StageHandle> }) {
  const riff = useRef<Riff | null>(null)
  const turn = useRef(0)
  const [hour, setHour] = useState<number | null>(null)
  const playing = hour !== null

  const stop = useCallback(() => {
    turn.current++
    riff.current?.stop()
    riff.current = null
    stage.current?.setPlayhead(-1)
    setHour(null)
  }, [stage])

  const play = async () => {
    if (playing || !hours) return stop()
    setHour(0)
    const audio = new AudioContext() // harus dibuat langsung di dalam ketukan, sebelum menunggu apa pun
    void audio.resume()
    const mine = ++turn.current
    const { startRiff } = await import('../stage/riff')
    if (mine !== turn.current) return void audio.close() // keburu dihentikan
    riff.current = startRiff(audio, hours, {
      onMove: (at) => stage.current?.setPlayhead(at),
      onHour: (h, power) => {
        setHour(h)
        stage.current?.beat(power)
      },
      onEnd: stop,
    })
  }

  // meninggalkan adegan musik atau menyembunyikan halaman menghentikan suara
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!playing) return
    const away = new IntersectionObserver(([e]) => !e.isIntersecting && stop(), { threshold: 0.25 })
    away.observe(section.current!)
    const hide = () => document.hidden && stop()
    document.addEventListener('visibilitychange', hide)
    return () => {
      away.disconnect()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [playing, stop])

  return (
    <section id="musik" ref={section} className="adegan" aria-labelledby="judul-musik">
      <div className="isi lebar:grid lebar:grid-cols-[1fr_1.08fr] lebar:items-center lebar:gap-16 lebar:pt-24 ceper:gap-8 ceper:pt-16">
        <div className="slot grid place-items-center lebar:order-2 lebar:h-[76svh]" data-slot="0.98">
          {hours && (
            <button
              type="button"
              onClick={play}
              aria-label={playing ? 'Hentikan riff' : 'Putar riff dari sehari di jaringan saya'}
              className="tekan grid size-16 place-items-center rounded-full bg-white text-black lebar:size-20 ceper:size-12"
            >
              <Icon name={playing ? 'stop' : 'play'} className="size-6 lebar:size-8" />
            </button>
          )}
        </div>
        <div className="relative grid gap-4 lebar:gap-6">
          <div>
            <h2 id="judul-musik" className="text-[length:min(12.9vw,3.5rem)] font-semibold leading-none tracking-tighter lebar:text-[length:min(6.2vw,6.5rem)]">UNDERGROUND</h2>
            <p className="mt-2 max-w-prose text-base leading-6 text-white/80 lebar:text-xl lebar:leading-8 besar:mt-4 besar:text-2xl besar:leading-9 ceper:text-base ceper:leading-6">
              Majalah independen untuk musik ekstrem. Saya pendiri dan pemimpin redaksinya.
            </p>
          </div>
          <ul className="grid gap-2 text-sm font-medium leading-5 lebar:text-base besar:gap-3 besar:text-xl ceper:hidden pendek:hidden">
            {offers.map((s) => (
              <li key={s.icon} className="flex items-center gap-2">
                <Icon name={s.icon} />
                {s.text}
              </li>
            ))}
            {hours && (
              <li className="flex items-center gap-2 text-terbit" aria-live="off">
                <Icon name={playing ? 'stop' : 'play'} />
                {playing ? `Pukul ${clock(hour)} di jaringan saya` : 'Tekan cakram: sehari di jaringan saya jadi riff'}
              </li>
            )}
          </ul>
          <div className="flex flex-wrap gap-2">
            <a href={MAGAZINE} target="_blank" rel="noopener noreferrer" className="tekan flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-4 text-base font-semibold text-black lebar:flex-none lebar:px-6">
              Baca majalah
              <Icon name="arrow" className="size-4" />
            </a>
            <a href={mail('Demo untuk UNDERGROUND')} className="tekan flex h-12 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-arang-700 px-4 text-base font-semibold lebar:flex-none lebar:px-6">
              Kirim demo
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
