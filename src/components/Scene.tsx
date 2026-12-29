import { forwardRef, type CSSProperties, type ReactNode } from 'react'
import { Icon, type IconName } from './icons'

/** urutan masuk tulisan di satu dunia */
export const step = (i: number): CSSProperties => ({ '--i': i }) as CSSProperties

interface Props {
  id: string
  /** sisi benda 3D di layar lebar */
  side: 'kiri' | 'kanan'
  children: ReactNode
}

/** Susunan bersama: benda 3D di atas (HP) atau di samping (laptop), tulisannya di sebelahnya. */
export const Scene = forwardRef<HTMLElement, Props>(function Scene({ id, side, children }, ref) {
  return (
    <section id={id} ref={ref} className="adegan" aria-labelledby={`judul-${id}`}>
      <div className={`isi lebar:grid lebar:items-center lebar:gap-16 lebar:pt-24 ceper:gap-8 ceper:pt-16 ${side === 'kiri' ? 'lebar:grid-cols-[1.06fr_1fr]' : 'lebar:grid-cols-[1fr_1.06fr]'}`}>
        <div className={`slot mt-4 lebar:mt-0 lebar:h-[76svh] ceper:h-[78svh] ${side === 'kanan' ? 'lebar:order-2' : ''}`} data-slot />
        <div className="relative grid gap-4 lebar:gap-6 pendek:gap-3">{children}</div>
      </div>
    </section>
  )
})

export const judul = 'text-4xl font-bold leading-10 tracking-tight lebar:text-6xl besar:text-7xl ceper:text-3xl ceper:leading-9 pendek:text-3xl pendek:leading-9 sempit:text-2xl sempit:leading-8'
export const lead = 'mt-2 max-w-prose text-base leading-6 text-white/90 lebar:mt-4 lebar:text-xl lebar:leading-8 besar:text-2xl besar:leading-9 ceper:mt-1 ceper:text-base ceper:leading-6'

export function Points({ items, i }: { items: readonly { icon: IconName; text: string }[]; i: number }) {
  return (
    <ul className="naik grid gap-2 text-sm font-semibold leading-5 lebar:text-lg lebar:leading-7 besar:gap-3 besar:text-xl ceper:hidden pendek:hidden" style={step(i)}>
      {items.map((s) => (
        <li key={s.icon} className="flex items-center gap-3">
          <Icon name={s.icon} className="size-5 text-emas lebar:size-6" />
          {s.text}
        </li>
      ))}
    </ul>
  )
}
