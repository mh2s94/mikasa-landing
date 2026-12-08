import { useEffect, useMemo, useState } from 'react'
import type { NetworkData } from './showcase/Art'
import type { NetworkState } from './useNetworkData'

/**
 * BuildingTopology — topologi jaringan Ruijie Mikasa sebagai gedung isometrik 3D.
 *
 * Digambar dengan SVG murni (tanpa WebGL/pustaka 3D) supaya ringan.
 * Tiap lantai = satu grup perangkat dari data agregat; tidak ada nama perangkat,
 * IP, atau MAC. Bentuk gedung adalah skema ilustratif, bukan denah asli.
 */

type Floor = { name: string; total: number; up: number; down: number }

const VIOLET = '#8B5CF6'
const VIOLET_HI = '#C4B5FD'
const INK = '#EDE8FF'
const DOWN = '#FF6B4A'
const UP = '#34D399'

// ukuran gedung (satuan dunia)
const BW = 360
const BD = 220
const FH = 74
const OX = 400
const MAX_AP = 6

const COS = Math.cos(Math.PI / 6)

function iso(x: number, y: number, z: number): [number, number] {
  const cx = x - BW / 2
  const cy = y - BD / 2
  return [OX + (cx - cy) * COS, (cx + cy) * 0.5 - z]
}

const pts = (list: [number, number][]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(q.matches)
    update()
    q.addEventListener('change', update)
    return () => q.removeEventListener('change', update)
  }, [])
  return reduced
}

function floorsFrom(data: NetworkData | null): Floor[] {
  const groups = (data?.groups ?? []).filter((g) => g.total > 0).slice(0, 5)
  if (groups.length) return groups
  if (data) {
    const { total, up, down } = data.devices
    return [{ name: 'Akses', total, up, down }]
  }
  return [
    { name: 'Lantai 1', total: 0, up: 0, down: 0 },
    { name: 'Lantai 2', total: 0, up: 0, down: 0 },
    { name: 'Lantai 3', total: 0, up: 0, down: 0 },
  ]
}

/** Titik-titik AP di satu lantai, disebar pada dua baris. */
function apSpots(count: number, z: number): [number, number, number][] {
  const n = Math.max(1, Math.min(MAX_AP, count))
  const perRow = Math.ceil(n / 2)
  return Array.from({ length: n }, (_, i) => {
    const row = i < perRow ? 0 : 1
    const col = row === 0 ? i : i - perRow
    const inRow = row === 0 ? perRow : n - perRow
    const x = 110 + ((BW - 140) * (col + 0.5)) / inRow
    const y = row === 0 ? BD * 0.32 : BD * 0.72
    return [x, y, z + 8]
  })
}

type Props = { data: NetworkData | null; state: NetworkState }

export default function BuildingTopology({ data, state }: Props) {
  const reduce = usePrefersReducedMotion()
  const [paused, setPaused] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const floors = useMemo(() => floorsFrom(data), [data])
  const animate = !reduce && !paused && state === 'ready'

  const top = floors.length * FH
  const roofZ = top + 6
  const uplinks = Math.max(1, Math.min(2, data?.uplinks.length || 2))

  // titik kunci
  const riser: [number, number] = [40, 40]
  const core = iso(70, BD - 40, 10)
  const sw = iso(220, BD - 40, 10)
  const riserBase = iso(riser[0], riser[1], 6)
  const riserTop = iso(riser[0], riser[1], roofZ)
  const dishes = Array.from({ length: uplinks }, (_, i) => iso(BW - 70 - i * 90, 60, roofZ))

  // ruang gambar: tinggi menyesuaikan jumlah lantai
  const minY = iso(0, 0, roofZ + 70)[1]
  const maxY = iso(BW, BD, 0)[1] + 40
  const vbY = Math.floor(minY - 10)
  const vbH = Math.ceil(maxY - vbY)

  const sum = floors.reduce(
    (a, f) => ({ total: a.total + f.total, up: a.up + f.up, down: a.down + f.down }),
    { total: 0, up: 0, down: 0 },
  )

  const label =
    state === 'ready'
      ? `Topologi jaringan Mikasa: ${uplinks} jalur Starlink ke router inti Ruijie, lalu switch dan ${floors.length} lantai titik akses. ${sum.up} dari ${sum.total} perangkat aktif.`
      : 'Topologi jaringan Mikasa: jalur Starlink ke router inti Ruijie, switch, dan titik akses di tiap lantai.'

  const linkPaths: string[] = []

  return (
    <div className="mx-auto mb-16 max-w-5xl rounded-[30px] border-2 border-[#D7E2EA] bg-[#08050F] p-4 sm:mb-20 sm:rounded-[40px] sm:p-8 md:mb-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-2">
        <div>
          <h3 className="text-lg font-bold uppercase tracking-wider text-[#D7E2EA] sm:text-xl">
            Topologi jaringan Ruijie
          </h3>
          <p className="mt-1 text-sm font-light text-[#D7E2EA]/70">
            Dari Starlink di atap, router inti, switch, sampai titik akses di tiap lantai.
          </p>
        </div>
        {!reduce && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#D7E2EA]/40 px-4 text-sm text-[#D7E2EA] transition-colors hover:border-[#D7E2EA]"
          >
            {paused ? 'Putar animasi' : 'Jeda animasi'}
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <svg
          viewBox={`0 ${vbY} 800 ${vbH}`}
          role="img"
          aria-label={label}
          className="h-auto w-full"
          onMouseLeave={() => setActive(null)}
        >
          <defs>
            <radialGradient id="bt-glow">
              <stop offset="0" stopColor={VIOLET_HI} stopOpacity="0.9" />
              <stop offset="1" stopColor={VIOLET} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bt-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={VIOLET} stopOpacity="0.16" />
              <stop offset="1" stopColor={VIOLET} stopOpacity="0.03" />
            </linearGradient>
          </defs>

          {/* bayangan tanah */}
          <polygon
            points={pts([iso(-30, -30, 0), iso(BW + 30, -30, 0), iso(BW + 30, BD + 30, 0), iso(-30, BD + 30, 0)])}
            fill={VIOLET}
            opacity="0.06"
          />

          {/* riser vertikal (kabel tulang punggung) */}
          <line x1={riserBase[0]} y1={riserBase[1]} x2={riserTop[0]} y2={riserTop[1]} stroke={VIOLET_HI} strokeWidth="2.5" opacity="0.7" />

          {floors.map((f, k) => {
            const z = k * FH
            const isActive = active === k
            const dim = active !== null && !isActive
            const slab = [iso(0, 0, z), iso(BW, 0, z), iso(BW, BD, z), iso(0, BD, z)] as [number, number][]
            const front = [iso(0, BD, z), iso(BW, BD, z), iso(BW, BD, z - 6), iso(0, BD, z - 6)] as [number, number][]
            const side = [iso(BW, 0, z), iso(BW, BD, z), iso(BW, BD, z - 6), iso(BW, 0, z - 6)] as [number, number][]
            const backL = [iso(0, 0, z), iso(0, BD, z), iso(0, BD, z + FH - 6), iso(0, 0, z + FH - 6)] as [number, number][]
            const backR = [iso(0, 0, z), iso(BW, 0, z), iso(BW, 0, z + FH - 6), iso(0, 0, z + FH - 6)] as [number, number][]
            const spots = apSpots(f.total, z)
            const shown = spots.length
            const downShown = f.total ? Math.round((f.down / f.total) * shown) : 0
            const riserAt = iso(riser[0], riser[1], z + 8)

            return (
              <g
                key={f.name + k}
                opacity={dim ? 0.35 : 1}
                style={{ transition: 'opacity 200ms ease-out', cursor: 'pointer' }}
                onMouseEnter={() => setActive(k)}
                onClick={() => setActive(isActive ? null : k)}
              >
                <polygon points={pts(backL)} fill="url(#bt-wall)" stroke={VIOLET} strokeOpacity="0.25" />
                <polygon points={pts(backR)} fill="url(#bt-wall)" stroke={VIOLET} strokeOpacity="0.25" />
                <polygon points={pts(side)} fill="#1A1230" />
                <polygon points={pts(front)} fill="#231842" />
                <polygon
                  points={pts(slab)}
                  fill={isActive ? 'rgba(139,92,246,0.28)' : 'rgba(139,92,246,0.12)'}
                  stroke={isActive ? VIOLET_HI : VIOLET}
                  strokeOpacity={isActive ? 1 : 0.5}
                />
                {spots.map((s, i) => {
                  const p = iso(...s)
                  const d = `M${riserAt[0].toFixed(1)},${riserAt[1].toFixed(1)} L${p[0].toFixed(1)},${p[1].toFixed(1)}`
                  linkPaths.push(d)
                  const isDown = state === 'ready' && i >= shown - downShown
                  const color = state !== 'ready' ? VIOLET : isDown ? DOWN : UP
                  return (
                    <g key={i}>
                      <path d={d} stroke={color} strokeOpacity="0.45" strokeDasharray="4 4" fill="none" />
                      <circle cx={p[0]} cy={p[1] - 4} r="16" fill="url(#bt-glow)" opacity={isDown ? 0.2 : 0.55} />
                      <ellipse cx={p[0]} cy={p[1]} rx="11" ry="6" fill="#140D26" stroke={color} strokeWidth="1.5" />
                      <ellipse cx={p[0]} cy={p[1] - 3} rx="11" ry="6" fill="#2A1D4D" stroke={color} strokeWidth="1.5" />
                      <circle cx={p[0]} cy={p[1] - 3} r="2" fill={color} />
                    </g>
                  )
                })}
                {(() => {
                  const [lx, ly] = iso(BW, 0, z + 26)
                  return (
                    <text className="max-sm:hidden" x={lx + 18} y={ly} fill={isActive ? INK : 'rgba(237,232,255,0.7)'} fontSize="15" fontFamily="Kanit, sans-serif">
                      {f.name}
                      <tspan x={lx + 18} dy="18" fontSize="13" fill="rgba(237,232,255,0.6)">
                        {state === 'ready' ? `${f.up}/${f.total} aktif` : '—'}
                      </tspan>
                    </text>
                  )
                })()}
              </g>
            )
          })}

          {/* atap + parabola Starlink */}
          <polygon
            points={pts([iso(0, 0, roofZ), iso(BW, 0, roofZ), iso(BW, BD, roofZ), iso(0, BD, roofZ)])}
            fill="rgba(139,92,246,0.08)"
            stroke={VIOLET}
            strokeOpacity="0.6"
          />
          {dishes.map(([x, y], i) => {
            const d = `M${x.toFixed(1)},${(y - 30).toFixed(1)} L${riserTop[0].toFixed(1)},${riserTop[1].toFixed(1)} L${riserBase[0].toFixed(1)},${riserBase[1].toFixed(1)} L${core[0].toFixed(1)},${(core[1] - 10).toFixed(1)}`
            linkPaths.push(d)
            return (
              <g key={i}>
                <path d={d} stroke={VIOLET_HI} strokeOpacity="0.35" fill="none" />
                <line x1={x} y1={y} x2={x} y2={y - 22} stroke={VIOLET_HI} strokeWidth="3" />
                <ellipse cx={x} cy={y - 30} rx="24" ry="10" fill="#E9E4FF" stroke={VIOLET_HI} transform={`rotate(-18 ${x} ${y - 30})`} />
                <text x={x} y={y - 50} textAnchor="middle" fill={INK} fontSize="16" fontFamily="Kanit, sans-serif">
                  Starlink {i + 1}
                </text>
              </g>
            )
          })}

          {/* router inti + switch di lantai dasar */}
          {[
            { p: core, name: 'Router inti Ruijie' },
            { p: sw, name: 'Switch Ruijie' },
          ].map(({ p, name }) => (
            <g key={name}>
              <polygon points={pts([[p[0] - 26, p[1] - 10], [p[0], p[1] - 23], [p[0] + 26, p[1] - 10], [p[0], p[1] + 3]])} fill="#3B2A6B" stroke={VIOLET_HI} />
              <polygon points={pts([[p[0] - 26, p[1] - 10], [p[0], p[1] + 3], [p[0], p[1] + 13], [p[0] - 26, p[1]]])} fill="#241845" />
              <polygon points={pts([[p[0], p[1] + 3], [p[0] + 26, p[1] - 10], [p[0] + 26, p[1]], [p[0], p[1] + 13]])} fill="#1A1230" />
              <text x={p[0]} y={p[1] + 34} textAnchor="middle" fill={INK} fontSize="16" fontFamily="Kanit, sans-serif">
                {name}
              </text>
            </g>
          ))}
          <path d={`M${core[0] + 26},${core[1] - 10} L${sw[0] - 26},${sw[1] - 10}`} stroke={VIOLET_HI} strokeWidth="2" />

          {/* paket data mengalir */}
          {animate &&
            linkPaths.map((d, i) => (
              <circle key={i} r="3" fill={VIOLET_HI}>
                <animateMotion dur={`${2.4 + (i % 4) * 0.5}s`} repeatCount="indefinite" path={d} begin={`${(i * 0.37) % 2}s`} />
              </circle>
            ))}
        </svg>

        <aside className="flex flex-col gap-4 text-sm text-[#D7E2EA]">
          <ul className="flex flex-col gap-2" aria-label="Lantai">
            {floors.map((f, k) => (
              <li key={f.name + k}>
                <button
                  type="button"
                  aria-pressed={active === k}
                  onClick={() => setActive(active === k ? null : k)}
                  onFocus={() => setActive(k)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3 text-left transition-colors ${
                    active === k ? 'border-[#C4B5FD] bg-[#8B5CF6]/20' : 'border-[#D7E2EA]/20 hover:border-[#D7E2EA]/50'
                  }`}
                >
                  <span>{f.name}</span>
                  <span className="tabular-nums text-[#D7E2EA]/75">
                    {state === 'ready' ? `${f.up}/${f.total}` : '—'}
                    {state === 'ready' && f.down > 0 && <span className="ml-2 text-[#FF6B4A]">{f.down} mati</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <ul className="flex flex-col gap-2 text-[#D7E2EA]/75">
            <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" aria-hidden="true" />Titik akses aktif</li>
            <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#FF6B4A]" aria-hidden="true" />Titik akses mati</li>
            <li className="flex items-center gap-2"><span className="h-0.5 w-4 bg-[#C4B5FD]" aria-hidden="true" />Jalur data</li>
          </ul>
          <p className="text-xs leading-relaxed text-[#D7E2EA]/60">
            Skema ilustratif dari data agregat; bentuk gedung bukan denah asli. Lantai yang ramai
            ditampilkan maksimal {MAX_AP} titik akses.
          </p>
        </aside>
      </div>
    </div>
  )
}
