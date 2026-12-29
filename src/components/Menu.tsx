import { useEffect, useState } from 'react'
import { scenes, type SceneId } from '../data/site'
import { Icon } from './icons'
import { DAWN, DAY, DUSK, hex, MINT } from '../stage/palette'

// bilah alamat di HP ikut berwarna seperti bagian atas adegan
const bar: Record<SceneId, string> = { depan: hex(DAWN.top), jaringan: hex(DAY.top), musik: '#000000', bot: hex(MINT.top), kontak: hex(DUSK.top) }

/** Menu bawah (HP) atau kanan atas (laptop). Lapisan putih dipotong di pilihan aktif, jadi warna tulisannya berganti tepat di tepinya. */
export function Menu() {
  const [active, setActive] = useState<SceneId>('depan')

  // adegan yang melewati tengah layar. Dihitung dari letaknya, karena rootMargin pada IntersectionObserver diabaikan di dalam bingkai (iframe) lintas situs.
  useEffect(() => {
    const nodes = scenes.map((s) => document.getElementById(s.id)!)
    const find = () => {
      const middle = window.innerHeight / 2
      const passed = nodes.filter((n) => n.getBoundingClientRect().top <= middle)
      setActive((passed[passed.length - 1] ?? nodes[0]).id as SceneId)
    }
    find()
    window.addEventListener('scroll', find, { passive: true })
    window.addEventListener('resize', find)
    return () => {
      window.removeEventListener('scroll', find)
      window.removeEventListener('resize', find)
    }
  }, [])

  useEffect(() => {
    const paint = () => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar[active])
    const wait = window.setTimeout(paint, 'siap' in document.documentElement.dataset ? 120 : 1800) // saat pembuka, tetap hitam sampai langit menyala
    return () => window.clearTimeout(wait)
  }, [active])

  const at = scenes.findIndex((s) => s.id === active)
  const item = 'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium leading-4 lebar:min-w-[clamp(4.75rem,9.5vw,6rem)] lebar:text-sm'
  return (
    <nav
      aria-label="Bagian halaman"
      className="muncul fixed inset-x-3 sempit:inset-x-2 bottom-[calc(12px+env(safe-area-inset-bottom))] z-menu mx-auto h-16 max-w-md rounded-full bg-arang-900 p-1.5 ring-1 ring-white/10 lebar:bottom-auto lebar:left-auto lebar:right-[var(--tepi)] lebar:top-4 lebar:mx-0 lebar:h-14 lebar:max-w-none ceper:top-2 ceper:h-12"
      style={{ '--tunda': '160ms' } as React.CSSProperties}
    >
      <div className="relative flex h-full">
        {scenes.map((s) => (
          <a key={s.id} href={`#${s.id}`} aria-current={s.id === active ? 'true' : undefined} className={`${item} text-white/80`}>
            <Icon name={s.icon} className="size-5 lebar:hidden" />
            {s.label}
          </a>
        ))}
        <div
          aria-hidden="true"
          className="menu-aktif pointer-events-none absolute inset-0 flex bg-white text-black"
          style={{ clipPath: `inset(0 ${(100 / scenes.length) * (scenes.length - 1 - at)}% 0 ${(100 / scenes.length) * at}% round 999px)` }}
        >
          {scenes.map((s) => (
            <span key={s.id} className={item}>
              <Icon name={s.icon} className="size-5 lebar:hidden" />
              {s.label}
            </span>
          ))}
        </div>
      </div>
    </nav>
  )
}
