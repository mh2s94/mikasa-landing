import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useRef, type CSSProperties, type ReactNode } from 'react'

type CharProps = {
  char: string
  index: number
  total: number
  progress: MotionValue<number>
}

function Char({ char, index, total, progress }: CharProps) {
  const start = index / total
  const end = (index + 1) / total
  const opacity = useTransform(progress, [start, end], [0.2, 1])
  const display = char === ' ' ? '\u00A0' : char

  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span style={{ visibility: 'hidden' }} aria-hidden="true">
        {display}
      </span>
      <motion.span style={{ position: 'absolute', left: 0, top: 0, opacity }}>
        {display}
      </motion.span>
    </span>
  )
}

type AnimatedTextProps = {
  text: string
  className?: string
  style?: CSSProperties
}

/**
 * Paragraf yang muncul huruf demi huruf mengikuti posisi scroll.
 */
export default function AnimatedText({ text, className, style }: AnimatedTextProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.8', 'end 0.2'],
  })

  // Hormati prefers-reduced-motion: tampilkan teks statis tanpa reveal per-huruf.
  if (reduced) {
    return (
      <p ref={ref} className={className} style={style}>
        {text}
      </p>
    )
  }

  const total = text.length
  const words = text.split(' ')
  let index = 0

  const nodes: ReactNode[] = []
  words.forEach((word, wi) => {
    nodes.push(
      <span
        key={`w-${wi}`}
        style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
      >
        {Array.from(word).map((ch, ci) => {
          const i = index++
          return <Char key={ci} char={ch} index={i} total={total} progress={scrollYProgress} />
        })}
      </span>,
    )
    if (wi < words.length - 1) {
      const i = index++
      nodes.push(<Char key={`s-${wi}`} char=" " index={i} total={total} progress={scrollYProgress} />)
    }
  })

  return (
    <p ref={ref} className={className} style={style}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{nodes}</span>
    </p>
  )
}
