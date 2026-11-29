import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, type CSSProperties } from 'react'
import {
  marqueeRow1,
  marqueeRow2,
} from './data/marquee'

type MarqueeProps = {
  children: string[]
  direction?: 'left' | 'right'
  className?: string
  style?: CSSProperties
}

const MARQUEE_GAP = 12 // px

function MarqueeRow({ children, direction = 'left', ...props }: MarqueeProps) {
  const rowRef = useRef<HTMLDivElement>(null)

  const offset = useTransform(useScroll({
    target: rowRef,
    offset: ['start 0.8', 'end 0.2'], // Scroll range to trigger animation
  }), ([latest, prev]) => {
    const scrollRange = prev - latest
    const offsetAmount = scrollRange * 0.3 // Adjust multiplier for speed

    if (direction === 'left') {
      return `translateX(-${offsetAmount}px)`
    } else {
      return `translateX(${offsetAmount}px)`
    }
  })

  return (
    <div
      ref={rowRef}
      {...props}
      className={`flex items-center gap-${MARQUEE_GAP} will-change-transform ${props.className}`}
      style={{ ...props.style, transform: offset as any }}
    >
      {[...children, ...children, ...children].map((src, i) => (
        <motion.img
          key={i}
          src={src}
          alt={`Marquee item ${i}`}
          loading="lazy"
          className="h-auto w-[420px] rounded-2xl object-cover"
          style={{ aspectRatio: '420 / 270' }}
        />
      ))}
    </div>
  )
}

export default function Marquee() {
  return (
    <section className="bg-[#0C0C0C] py-24 sm:py-32 md:py-40">
      <div className="container mx-auto flex flex-col items-center gap-3 px-5 sm:px-8 md:px-10">
        <MarqueeRow direction="right" className="[&>img]:h-[270px]">
          {marqueeRow1}
        </MarqueeRow>
        <MarqueeRow direction="left" className="[&>img]:h-[270px]">
          {marqueeRow2}
        </MarqueeRow>
      </div>
    </section>
  )
}
