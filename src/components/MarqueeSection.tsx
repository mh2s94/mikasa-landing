import { useEffect, useRef, useState } from 'react'
import { MARQUEE } from '../data/echo'

const ROW1 = MARQUEE.slice(0, 11)
const ROW2 = MARQUEE.slice(11)

function Row({ images, x }: { images: string[]; x: number }) {
  const tripled = [...images, ...images, ...images]
  return (
    <div className="flex gap-3" style={{ transform: `translateX(${x}px)`, willChange: 'transform' }}>
      {tripled.map((src, i) => (
        <img key={i} src={src} alt="" loading="lazy" className="h-[270px] w-[420px] flex-none rounded-2xl object-cover" />
      ))}
    </div>
  )
}

export default function MarqueeSection() {
  const ref = useRef<HTMLElement>(null)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current
      if (!el) return
      const sectionTop = el.getBoundingClientRect().top + window.scrollY
      setOffset((window.scrollY - sectionTop + window.innerHeight) * 0.3)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section ref={ref} className="overflow-hidden bg-[#120D02] pb-10 pt-24 sm:pt-32 md:pt-40">
      <div className="flex flex-col gap-3">
        <Row images={ROW1} x={offset - 200} />
        <Row images={ROW2} x={-(offset - 200)} />
      </div>
    </section>
  )
}
