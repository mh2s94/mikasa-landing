import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef, type CSSProperties } from 'react'

function Char({ char, i, total, progress }: { char: string; i: number; total: number; progress: MotionValue<number> }) {
  const start = i / total - 0.1
  const end = i / total + 0.05
  const opacity = useTransform(progress, [start, end], [0.2, 1])
  const shown = char === ' ' ? ' ' : char
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span style={{ visibility: 'hidden' }}>{shown}</span>
      <motion.span style={{ position: 'absolute', left: 0, top: 0, opacity }}>{shown}</motion.span>
    </span>
  )
}

export default function AnimatedText({ text, className, style }: { text: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] })
  const total = text.length
  let i = 0
  const words = text.split(' ')

  return (
    <p ref={ref} className={className} style={style} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} aria-hidden="true">
          <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {Array.from(word).map((c) => {
              const idx = i++
              return <Char key={idx} char={c} i={idx} total={total} progress={scrollYProgress} />
            })}
          </span>
          {wi < words.length - 1 && <Char char=" " i={i++} total={total} progress={scrollYProgress} />}
        </span>
      ))}
    </p>
  )
}
