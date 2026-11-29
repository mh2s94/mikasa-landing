import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { marqueeRow1, marqueeRow2 } from '../data/marquee'

type MarqueeRowProps = {
  items: string[]
  /** 'right' bergeser ke kanan saat scroll turun, 'left' sebaliknya. */
  direction: 'left' | 'right'
}

/** Lebar satu set tile (420px + gap 12px) — dipakai untuk rentang geser yang aman. */
const TILE_WIDTH = 420
const TILE_GAP = 12

function MarqueeRow({ items, direction }: MarqueeRowProps) {
  const rowRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  })

  // Baris di-triple; geser maksimum 1 lebar set agar tidak pernah muncul celah.
  const travel = items.length * (TILE_WIDTH + TILE_GAP)
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    direction === 'right' ? [-travel, 0] : [0, -travel],
  )

  return (
    <div ref={rowRef} className="overflow-hidden">
      <motion.div
        className="flex w-max items-center gap-3 will-change-transform"
        style={{ x }}
      >
        {[...items, ...items, ...items].map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            loading="lazy"
            draggable={false}
            className="h-[270px] w-[420px] shrink-0 select-none rounded-2xl object-cover"
          />
        ))}
      </motion.div>
    </div>
  )
}

export default function Marquee() {
  return (
    <section className="overflow-hidden bg-[#0C0C0C] pt-24 pb-10 sm:pt-32 md:pt-40">
      <div className="flex flex-col gap-3">
        <MarqueeRow items={marqueeRow1} direction="right" />
        <MarqueeRow items={marqueeRow2} direction="left" />
      </div>
    </section>
  )
}
