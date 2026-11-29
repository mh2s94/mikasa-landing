import { motion } from 'framer-motion'
import { useMemo, type CSSProperties, type ReactNode } from 'react'

type FadeInProps = {
  children: ReactNode
  delay?: number
  duration?: number
  x?: number
  y?: number
  as?: string
  className?: string
  style?: CSSProperties
}

/**
 * Wrapper animasi masuk saat masuk viewport (sekali saja).
 * Memakai motion.create() agar elemen dasarnya dinamis (div, span, h1, dll).
 */
export default function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  as = 'div',
  className,
  style,
}: FadeInProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp: any = useMemo(() => motion.create(as as any), [as])

  return (
    <Comp
      className={className}
      style={style}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </Comp>
  )
}
