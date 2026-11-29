import type { ReactElement } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import FadeIn from './FadeIn'
import Magnet from './Magnet'

const CYAN = '#22D3EE'
const AMBER = '#F59E0B'

type MotifProps = { reduced: boolean }

// --- jaringan (cyan) --------------------------------------------------------

const NODES: [number, number][] = [
  [40, 40],
  [150, 34],
  [172, 120],
  [58, 150],
  [108, 92],
]
const LINKS: [number, number][] = [
  [0, 4],
  [1, 4],
  [2, 4],
  [3, 4],
  [0, 1],
  [2, 3],
]

function TopologyMotif({ reduced }: MotifProps) {
  return (
    <svg viewBox="0 0 200 200" className="h-auto w-full" aria-hidden="true">
      {LINKS.map(([a, b], i) => (
        <line
          key={i}
          x1={NODES[a][0]}
          y1={NODES[a][1]}
          x2={NODES[b][0]}
          y2={NODES[b][1]}
          stroke={CYAN}
          strokeWidth={1}
          opacity={0.4}
        />
      ))}
      {NODES.map(([cx, cy], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r={4}
          fill={CYAN}
          animate={reduced ? undefined : { opacity: [0.35, 1, 0.35] }}
          transition={
            reduced
              ? undefined
              : { duration: 2, repeat: Infinity, delay: i * 0.2 }
          }
        />
      ))}
      {!reduced && (
        <motion.circle
          r={3.5}
          fill="#EAFBFF"
          animate={{
            cx: [40, 108, 172, 108, 40],
            cy: [40, 92, 120, 92, 40],
          }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </svg>
  )
}

function WifiMotif({ reduced }: MotifProps) {
  const cx = 100
  const cy = 120
  return (
    <svg viewBox="0 0 200 160" className="h-auto w-full" aria-hidden="true">
      {[30, 55, 80].map((r, i) => {
        const dx = r * 0.7071
        return (
          <motion.path
            key={r}
            d={`M ${cx - dx} ${cy - dx} A ${r} ${r} 0 0 1 ${cx + dx} ${cy - dx}`}
            fill="none"
            stroke={CYAN}
            strokeWidth={6}
            strokeLinecap="round"
            animate={reduced ? undefined : { opacity: [0.12, 0.9, 0.12] }}
            transition={
              reduced
                ? undefined
                : { duration: 2, repeat: Infinity, delay: i * 0.25 }
            }
          />
        )
      })}
      <circle cx={cx} cy={cy} r={7} fill={CYAN} />
    </svg>
  )
}

// --- musik (amber) ----------------------------------------------------------

const EQ_BARS = 7
const EQ_BOTTOM = 130

function EqualizerMotif({ reduced }: MotifProps) {
  const heights = [70, 110, 50, 95, 60, 105, 45]
  return (
    <svg viewBox="0 0 200 150" className="h-auto w-full" aria-hidden="true">
      {Array.from({ length: EQ_BARS }).map((_, i) => {
        const h = heights[i]
        const x = 22 + i * 24
        return (
          <motion.rect
            key={i}
            x={x}
            width={12}
            rx={3}
            fill={AMBER}
            opacity={0.9}
            animate={
              reduced
                ? { y: EQ_BOTTOM - h, height: h }
                : {
                    y: [
                      EQ_BOTTOM - h,
                      EQ_BOTTOM - 30,
                      EQ_BOTTOM - (h - 20),
                      EQ_BOTTOM - 60,
                      EQ_BOTTOM - h,
                    ],
                    height: [h, 30, h - 20, 60, h],
                  }
            }
            transition={
              reduced
                ? undefined
                : {
                    duration: 1.8,
                    repeat: Infinity,
                    delay: i * 0.12,
                    ease: 'easeInOut',
                  }
            }
          />
        )
      })}
    </svg>
  )
}

function VinylMotif({ reduced }: MotifProps) {
  return (
    <svg viewBox="0 0 200 200" className="h-auto w-full" aria-hidden="true">
      <motion.g
        style={{ transformOrigin: '100px 100px' }}
        animate={reduced ? undefined : { rotate: 360 }}
        transition={
          reduced
            ? undefined
            : { duration: 8, repeat: Infinity, ease: 'linear' }
        }
      >
        <circle
          cx={100}
          cy={100}
          r={80}
          fill="none"
          stroke={AMBER}
          strokeWidth={2}
          opacity={0.5}
        />
        <circle
          cx={100}
          cy={100}
          r={62}
          fill="none"
          stroke={AMBER}
          strokeWidth={1.5}
          opacity={0.35}
        />
        <circle
          cx={100}
          cy={100}
          r={44}
          fill="none"
          stroke={AMBER}
          strokeWidth={1.5}
          opacity={0.25}
        />
        <circle cx={100} cy={100} r={26} fill={AMBER} opacity={0.9} />
      </motion.g>
      <circle cx={100} cy={100} r={6} fill="#0C0C0C" />
    </svg>
  )
}

// --- penempatan -------------------------------------------------------------

type Placement = {
  id: string
  className: string
  delay: number
  x: number
  Motif: (props: MotifProps) => ReactElement
}

const PLACEMENTS: Placement[] = [
  {
    id: 'topology',
    className:
      'left-[2%] top-[5%] w-[100px] sm:w-[150px] md:left-[4%] md:w-[190px]',
    delay: 0.1,
    x: -80,
    Motif: TopologyMotif,
  },
  {
    id: 'wifi',
    className:
      'bottom-[7%] left-[3%] w-[90px] sm:w-[130px] sm:left-[6%] md:left-[10%] md:w-[170px]',
    delay: 0.25,
    x: -80,
    Motif: WifiMotif,
  },
  {
    id: 'equalizer',
    className:
      'right-[2%] top-[5%] w-[100px] sm:w-[150px] md:right-[5%] md:w-[190px]',
    delay: 0.15,
    x: 80,
    Motif: EqualizerMotif,
  },
  {
    id: 'vinyl',
    className:
      'bottom-[7%] right-[3%] w-[90px] sm:w-[130px] sm:right-[6%] md:right-[10%] md:w-[170px]',
    delay: 0.3,
    x: 80,
    Motif: VinylMotif,
  },
]

export default function AboutMotifs() {
  const reduced = useReducedMotion() ?? false
  return (
    <>
      {PLACEMENTS.map(({ id, className, delay, x, Motif }) => (
        <FadeIn
          key={id}
          delay={delay}
          x={x}
          y={0}
          className={`pointer-events-none absolute ${className}`}
        >
          <Magnet padding={150} strength={3} disabled={reduced}>
            <Motif reduced={reduced} />
          </Magnet>
        </FadeIn>
      ))}
    </>
  )
}
