import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

type MagnetProps = {
  children: ReactNode
  /** Jarak (px) di luar tepi elemen tempat efek aktif. */
  padding?: number
  disabled?: boolean
  /** Semakin besar, semakin kecil pergeserannya. */
  strength?: number
  activeTransition?: string
  inactiveTransition?: string
  className?: string
  style?: CSSProperties
}

/**
 * Efek magnet: elemen mengikuti kursor yang mendekat, lalu kembali saat kursor pergi.
 */
export default function Magnet({
  children,
  padding = 100,
  disabled = false,
  strength = 2,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
  className,
  style,
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isActive, setIsActive] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (disabled) {
      setIsActive(false)
      setOffset({ x: 0, y: 0 })
      return
    }

    const handleMove = (event: MouseEvent) => {
      const el = ref.current
      if (!el) return

      const rect = el.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      const withinX = Math.abs(centerX - event.clientX) < rect.width / 2 + padding
      const withinY = Math.abs(centerY - event.clientY) < rect.height / 2 + padding

      if (withinX && withinY) {
        setIsActive(true)
        setOffset({
          x: (event.clientX - centerX) / strength,
          y: (event.clientY - centerY) / strength,
        })
      } else {
        setIsActive(false)
        setOffset({ x: 0, y: 0 })
      }
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [disabled, padding, strength])

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: isActive ? activeTransition : inactiveTransition,
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  )
}
