import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { MAGAZINE, mail } from '../data/site'
import { clock } from '../lib/network'
import type { Riff } from '../film/riff'
import type { FilmHandle } from './FilmView'
import { Icon, type IconName } from './icons'
import { lead, Points, Scene, step } from './Scene'

const offers: readonly { icon: IconName; text: string }[] = [
  { icon: 'review', text: 'Ulasan rilisan dan artikel tentang band' },
  { icon: 'demo', text: 'Terbuka untuk demo dari band baru' },
]

export function Music({ hours, film }: { hours: readonly number[] | null; film: RefObject<FilmHandle> }) {
  const riff = useRef<Riff | null>(null)
  const turn = useRef(0)
  const [hour, setHour] = useState<number | null>(null)
  const playing = hour !== null

  const stop = useCallback(() => {
    turn.current++
    riff.current?.stop()
    riff.current = null
    film.current?.setPlayhead(-1)
    setHour(null)
  }, [film])

  const play = async () => {
    if (playing || !hours) return stop()
    setHour(0)
    const audio = new AudioContext() // harus dibuat langsung di dalam ketukan, sebelum menunggu apa pun
    void audio.resume()
    const mine = ++turn.current
    const { startRiff } = await import('../film/riff')
    if (mine !== turn.current) return void audio.close() // keburu dihentikan
    riff.current = startRiff(audio, hours, {
      onMove: (at) => film.current?.setPlayhead(at),
      onHour: (h, power) => {
        setHour(h)
        film.current?.beat(power)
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
    <Scene id="musik" side="kanan" ref={section}>
      {hours && (
        <button type="button" onClick={play} className="naik tekan tombol-gelap flex items-center gap-3 rounded-full p-2 pr-5 text-left lebar:w-max lebar:pr-8" style={step(0)}>
          <span className={`grid size-12 shrink-0 place-items-center rounded-full ${playing ? 'bg-emas text-black' : 'bg-white text-black'}`}>
            <Icon name={playing ? 'stop' : 'play'} className="size-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold leading-5">{playing ? 'Hentikan riff' : 'Putar riff'}</span>
            <span className="mt-0.5 block text-sm font-semibold leading-5 text-white/85">{playing ? `Pukul ${clock(hour)} di jaringan saya` : 'Sehari di jaringan saya jadi lagu'}</span>
          </span>
        </button>
      )}
      <div className="naik" style={step(1)}>
        <h2 id="judul-musik" className="font-judul text-[length:min(16.4vw,5rem)] font-bold leading-[0.9] tracking-tight lebar:text-[length:min(8.6vw,9rem)]">UNDERGROUND</h2>
        <p className={lead}>Majalah independen untuk musik ekstrem. Saya pendiri dan pemimpin redaksinya.</p>
      </div>
      <Points items={offers} i={2} />
      <div className="naik flex flex-wrap gap-2" style={step(3)}>
        <a href={MAGAZINE} target="_blank" rel="noopener noreferrer" className="tekan tombol tombol-putih flex-1 lebar:flex-none">
          Baca majalah
          <Icon name="arrow" className="panah size-5" />
        </a>
        <a href={mail('Demo untuk UNDERGROUND')} className="tekan tombol tombol-gelap flex-1 lebar:flex-none">
          Kirim demo
        </a>
      </div>
    </Scene>
  )
}
