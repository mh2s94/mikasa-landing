import { useEffect, useRef, type RefObject } from 'react'
import { BOT, CHANNEL } from '../data/site'
import { Icon, type IconName } from './icons'
import type { StageHandle } from './StageView'

const abilities: readonly { icon: IconName; text: string }[] = [
  { icon: 'demo', text: 'Lagu dan album, lengkap dengan cover' },
  { icon: 'video', text: 'Video YouTube, TikTok, Instagram, dan X' },
  { icon: 'tv', text: 'Nonton anime dan drama lewat Mini App' },
]

// situs yang linknya dijatuhkan ke cakram; letak jatuhnya terhadap pusat cakram, dalam jari-jari
const links: readonly { icon: IconName; x: number; y: number }[] = [
  { icon: 'youtube', x: -0.5, y: 0 },
  { icon: 'tiktokFill', x: 0.22, y: -0.17 },
  { icon: 'instagramFill', x: -0.1, y: 0.2 },
  { icon: 'x', x: 0.54, y: 0.08 },
]
const EVERY = 1500 // putaran pertama rapat, supaya caranya terbaca; sesudahnya jarang, supaya tenang dan hemat baterai
const LATER = 3400
const FALL = 820

/** Link jatuh ke cakram dan menghilang di riaknya: kirim link, berkasnya turun. Hiasan, tidak dibacakan pembaca layar. */
function Drops({ stage, motion }: { stage: RefObject<StageHandle>; motion: boolean }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = root.current!
    const chips = Array.from(box.children) as HTMLElement[]
    const radius = () => Math.min(box.clientWidth, box.clientHeight) * 0.49
    const put = (chip: HTMLElement, i: number) => {
      const r = radius()
      chip.style.setProperty('--sisi', `${Math.round(Math.min(72, Math.max(32, r * 0.27)))}px`) // ikut besar cakramnya
      chip.style.left = `calc(50% + ${links[i].x * r}px)`
      chip.style.top = `calc(50% + ${links[i].y * r}px)`
    }
    chips.forEach(put)
    if (!motion) return
    let timer = 0
    let turn = 0
    const drop = () => {
      timer = window.setTimeout(drop, turn < links.length ? EVERY : LATER)
      if (document.hidden) return
      const i = turn++ % links.length
      const chip = chips[i]
      put(chip, i)
      const height = chip.getBoundingClientRect().top + 80
      const fall = chip.animate(
        [
          { transform: `translate(-50%, calc(-50% - ${height}px)) rotate(${i % 2 ? 14 : -12}deg)`, opacity: 1, easing: 'cubic-bezier(0.5, 0, 0.85, 0.55)' }, // jatuh: makin lama makin cepat
          { transform: 'translate(-50%, -50%) rotate(0deg)', opacity: 1, offset: FALL / (FALL + 240), easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          { transform: 'translate(-50%, -34%) scale(0.72, 0.4)', opacity: 0 }, // tenggelam
        ],
        { duration: FALL + 240 },
      )
      window.setTimeout(() => {
        if (fall.playState !== 'running') return
        const at = box.getBoundingClientRect(), r = radius()
        stage.current?.drop(at.left + at.width / 2 + links[i].x * r, at.top + at.height / 2 + links[i].y * r)
      }, FALL - 20)
    }
    const watcher = new IntersectionObserver(
      ([e]) => {
        window.clearTimeout(timer)
        if (!e.isIntersecting) return
        turn = 0
        timer = window.setTimeout(drop, 350)
      },
      { threshold: 0.7 },
    )
    watcher.observe(box)
    return () => {
      watcher.disconnect()
      window.clearTimeout(timer)
      chips.forEach((c) => c.getAnimations().forEach((a) => a.cancel()))
    }
  }, [motion, stage])

  return (
    <div ref={root} aria-hidden="true" className="absolute inset-0">
      {links.map((l) => (
        <span key={l.icon} className={`absolute grid size-[var(--sisi,48px)] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[26%] bg-black text-white ${motion ? 'opacity-0' : ''}`}>
          <Icon name={l.icon} className="size-1/2" />
        </span>
      ))}
    </div>
  )
}

export function BotScene({ stage, motion }: { stage: RefObject<StageHandle>; motion: boolean }) {
  return (
    <section id="bot" className="adegan text-black" aria-labelledby="judul-bot">
      <div className="isi lebar:grid lebar:grid-cols-[1.08fr_1fr] lebar:items-center lebar:gap-16 lebar:pt-24 ceper:gap-8 ceper:pt-16">
        <div className="slot lebar:h-[72svh] ceper:h-[76svh]" data-slot="0.98">
          <Drops stage={stage} motion={motion} />
        </div>
        <div className="relative grid gap-4 lebar:gap-6">
          <div>
            <h2 id="judul-bot" className="text-3xl font-semibold leading-9 tracking-tight lebar:text-5xl besar:text-7xl ceper:text-3xl">Mikasa Downloader</h2>
            <p className="mt-2 max-w-prose text-base leading-6 lebar:text-xl lebar:leading-8 besar:mt-4 besar:text-2xl besar:leading-9 ceper:text-base ceper:leading-6">
              Bot Telegram saya untuk mengunduh lagu dan video. Ikuti channelnya, lalu kirim link.
            </p>
          </div>
          <ul className="grid gap-2 text-sm font-medium leading-5 lebar:text-base besar:gap-3 besar:text-xl ceper:hidden pendek:hidden">
            {abilities.map((s) => (
              <li key={s.icon} className="flex items-center gap-2">
                <Icon name={s.icon} />
                {s.text}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <a href={BOT} target="_blank" rel="noopener noreferrer" className="tekan flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-black px-4 text-base font-semibold text-white lebar:flex-none lebar:px-6">
              Buka bot
              <Icon name="arrow" className="size-4" />
            </a>
            <a href={CHANNEL} target="_blank" rel="noopener noreferrer" className="tekan flex h-12 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-white px-4 text-base font-semibold lebar:flex-none lebar:px-6">
              Ikuti channel
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
