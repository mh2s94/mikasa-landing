import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'

/**
 * LiveShowcase — HUD data jaringan Mikasa Wireless.
 *
 * Seluruh visual digambar sebagai SATU <svg viewBox="0 0 1600 900">, jadi
 * skalanya selalu proporsional di ukuran layar apa pun (tak ada tata letak
 * yang bergeser). Datanya berasal dari /api/showcase.php (same-origin):
 * hanya angka agregat, tanpa nama perangkat, SSID, MAC, atau IP.
 */

type NetworkData = {
  ok: boolean
  generated_at: number
  timezone: string
  devices: { total: number; up: number; down: number; unknown: number }
  groups: Array<{ name: string; total: number; up: number; down: number }>
  uplinks: string[]
  uptime: { avg: number | null; days: string[]; series: (number | null)[] }
  traffic: { days: Array<{ date: string; total: number | null; partial: boolean }>; categories: Array<{ name: string; total: number }> }
  busy: { hours: (number | null)[]; peak_hour: number | null; days: number }
  outages: { count: number; window_hours: number }
  clients: { total: number | null }
}

const W = 1600
const H = 900
const PAD = 56

const INK = '#D7E2EA'
const LINE = 'rgba(215,226,234,0.18)'
const LINE_SOFT = 'rgba(215,226,234,0.10)'
const DIM = 'rgba(215,226,234,0.55)'
const DOWN = '#FF6B4A'

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace"
const SANS = "Kanit, system-ui, -apple-system, 'Segoe UI', sans-serif"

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

const fmtCount = (n: number | null | undefined) => (n === null || n === undefined ? '—' : n.toLocaleString('id-ID'))
const fmtPct = (n: number | null | undefined) => (n === null || n === undefined ? '—' : `${n.toFixed(2)}%`)

function fmtBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) return '—'
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let v = bytes
  let i = 0
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i += 1
  }
  return `${v >= 100 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`
}

/** "20261129" -> "29/11" */
const dayLabel = (d: string) => (d && d.length === 8 ? `${d.slice(6, 8)}/${d.slice(4, 6)}` : '')

function Clock({ timezone }: { timezone: string }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])
  let label = '--:--:--'
  try {
    label = new Intl.DateTimeFormat('id-ID', {
      timeZone: timezone || 'Asia/Jayapura',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now)
  } catch {
    label = now.toTimeString().slice(0, 8)
  }
  return (
    <text x={W - PAD} y={PAD} textAnchor="end" fontFamily={MONO} fontSize={20} fill={DIM} letterSpacing="0.14em">
      {label} WIT
    </text>
  )
}

/** Inti jaringan: cincin, node (warna = status), dan garis koneksi mengalir. */
function NetworkCore({ devices, reducedMotion }: { devices: NetworkData['devices']; reducedMotion: boolean }) {
  const cx = 420
  const cy = 372
  const rOuter = 208

  const nodes = useMemo(() => {
    const total = Math.max(0, Math.min(devices.total, 14))
    const down = Math.max(0, Math.min(devices.down, total))
    return Array.from({ length: total }, (_, i) => {
      const angle = -Math.PI / 2 + (i / Math.max(total, 1)) * Math.PI * 2
      const isDown = i < down
      return {
        id: i,
        x: cx + rOuter * Math.cos(angle),
        y: cy + rOuter * Math.sin(angle),
        down: isDown,
        delay: (i % 5) * 0.45,
      }
    })
  }, [devices.total, devices.down])

  return (
    <g>
      {/* cincin konsentris */}
      {[rOuter, 148, 86].map((r, i) => (
        <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke={i === 0 ? LINE : LINE_SOFT} strokeWidth={i === 0 ? 1.4 : 1} />
      ))}

      {/* cincin berputar + penanda derajat */}
      <g style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <circle cx={cx} cy={cy} r={rOuter + 26} fill="none" stroke={LINE} strokeWidth={1} strokeDasharray="2 14" />
        {!reducedMotion && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${cx} ${cy}`}
            to={`360 ${cx} ${cy}`}
            dur="140s"
            repeatCount="indefinite"
          />
        )}
      </g>
      <g style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <circle cx={cx} cy={cy} r={118} fill="none" stroke={LINE_SOFT} strokeWidth={1} strokeDasharray="40 260" />
        {!reducedMotion && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`360 ${cx} ${cy}`}
            to={`0 ${cx} ${cy}`}
            dur="90s"
            repeatCount="indefinite"
          />
        )}
      </g>

      {/* garis koneksi mengalir dari inti ke tiap node */}
      {nodes.map((n) => (
        <line
          key={`l${n.id}`}
          x1={cx}
          y1={cy}
          x2={n.x}
          y2={n.y}
          stroke={n.down ? 'rgba(255,107,74,0.42)' : 'rgba(215,226,234,0.34)'}
          strokeWidth={1.2}
          strokeDasharray="5 9"
        >
          {!reducedMotion && (
            <animate attributeName="stroke-dashoffset" from="0" to="-56" dur="2.4s" repeatCount="indefinite" />
          )}
        </line>
      ))}

      {/* inti */}
      <circle cx={cx} cy={cy} r={7} fill={INK} />
      {!reducedMotion && (
        <circle cx={cx} cy={cy} r={7} fill="none" stroke={INK} strokeWidth={1.5}>
          <animate attributeName="r" from="7" to="46" dur="3.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.6" to="0" dur="3.4s" repeatCount="indefinite" />
        </circle>
      )}

      {/* node */}
      {nodes.map((n) => (
        <g key={`n${n.id}`}>
          <circle cx={n.x} cy={n.y} r={n.down ? 7 : 5.5} fill={n.down ? DOWN : INK} />
          {!reducedMotion && !n.down && (
            <circle cx={n.x} cy={n.y} r={5.5} fill="none" stroke={INK} strokeWidth={1.2}>
              <animate attributeName="r" from="5.5" to="20" dur="3s" begin={`${n.delay}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.5" to="0" dur="3s" begin={`${n.delay}s`} repeatCount="indefinite" />
            </circle>
          )}
        </g>
      ))}

      {/* label inti */}
      <text x={cx} y={cy + rOuter + 62} textAnchor="middle" fontFamily={MONO} fontSize={17} fill={DIM} letterSpacing="0.24em">
        CORE · RUIJIE
      </text>
    </g>
  )
}

function ReadoutRow({
  y,
  label,
  value,
  accent,
  delay,
  reducedMotion,
}: {
  y: number
  label: string
  value: string
  accent?: boolean
  delay: number
  reducedMotion: boolean
}) {
  return (
    <motion.g
      initial={reducedMotion ? false : { opacity: 0, x: 18 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.1, 0.25, 1] }}
    >
      <line x1={742} y1={y - 30} x2={W - PAD} y2={y - 30} stroke={LINE_SOFT} strokeWidth={1} />
      <text x={742} y={y} fontFamily={SANS} fontSize={19} fill={DIM} letterSpacing="0.16em">
        {label}
      </text>
      <text x={W - PAD} y={y} textAnchor="end" fontFamily={MONO} fontSize={30} fill={accent ? DOWN : INK} letterSpacing="0.02em">
        {value}
      </text>
    </motion.g>
  )
}

export default function LiveShowcase() {
  const reducedMotion = usePrefersReducedMotion()
  const [data, setData] = useState<NetworkData | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [focus, setFocus] = useState(0)

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const res = await fetch('/api/showcase.php', { headers: { accept: 'application/json' } })
        const json = (await res.json()) as NetworkData
        if (!alive) return
        if (json && json.ok) {
          setData(json)
          setState('ready')
        } else {
          setState((s) => (s === 'ready' ? 'ready' : 'error'))
        }
      } catch {
        if (alive) setState((s) => (s === 'ready' ? 'ready' : 'error'))
      }
    }
    load()
    const t = window.setInterval(load, 30000)
    return () => {
      alive = false
      window.clearInterval(t)
    }
  }, [])

  // giliran panel bawah: 0 uptime, 1 trafik, 2 jam sibuk
  useEffect(() => {
    if (reducedMotion || state !== 'ready') return
    const t = window.setInterval(() => setFocus((f) => (f + 1) % 3), 6000)
    return () => window.clearInterval(t)
  }, [reducedMotion, state])

  const d = data
  const devices = d?.devices ?? { total: 0, up: 0, down: 0, unknown: 0 }
  const uptimeAvg = d?.uptime.avg ?? null
  const outages = d?.outages.count ?? null
  const clients = d?.clients.total ?? null
  const uplink = d?.uplinks[0] ?? '—'
  const group = d?.groups[0]

  const uptimeSeries = useMemo(
    () => (d?.uptime.series ?? []).filter((v): v is number => typeof v === 'number'),
    [d],
  )
  const trafficDays = useMemo(() => (d?.traffic.days ?? []).slice(-14), [d])
  const busyHours = useMemo(() => d?.busy.hours ?? [], [d])
  const peakHour = d?.busy.peak_hour ?? null

  // --- geometri panel bawah ---
  const panelY = 646
  const panelH = 176
  const panelGap = 20
  const panelW = (W - PAD * 2 - panelGap * 2) / 3
  const panelX = (i: number) => PAD + i * (panelW + panelGap)

  const sparkPoints = useMemo(() => {
    if (uptimeSeries.length < 2) return ''
    const min = Math.min(...uptimeSeries)
    const max = Math.max(...uptimeSeries)
    const span = max - min || 1
    const x0 = panelX(0) + 26
    const x1 = panelX(0) + panelW - 26
    const yTop = panelY + 66
    const yBot = panelY + panelH - 26
    return uptimeSeries
      .map((v, i) => {
        const x = x0 + (i / (uptimeSeries.length - 1)) * (x1 - x0)
        const y = yBot - ((v - min) / span) * (yBot - yTop)
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')
  }, [uptimeSeries, panelW])

  const trafficMax = useMemo(() => Math.max(1, ...trafficDays.map((t) => t.total ?? 0)), [trafficDays])
  const busyMax = useMemo(() => Math.max(1, ...busyHours.map((h) => h ?? 0)), [busyHours])

  const panelTitle = (i: number) => ['UPTIME · 30 HARI', 'TRAFIK · 14 HARI', 'JAM TERSIBUK · 24 JAM'][i]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block aspect-video w-full"
      role="img"
      aria-label={`Status jaringan Mikasa: ${devices.up} dari ${devices.total} perangkat aktif, ketersediaan 30 hari ${fmtPct(uptimeAvg)}.`}
    >
      <defs>
        <radialGradient id="lsGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(215,226,234,0.10)" />
          <stop offset="100%" stopColor="rgba(215,226,234,0)" />
        </radialGradient>
      </defs>

      <rect x={0} y={0} width={W} height={H} fill="#0C0C0C" />

      {/* grid halus */}
      <g opacity={0.5}>
        {Array.from({ length: 15 }, (_, i) => (
          <line key={`v${i}`} x1={PAD + (i * (W - PAD * 2)) / 14} y1={PAD} x2={PAD + (i * (W - PAD * 2)) / 14} y2={H - PAD} stroke={LINE_SOFT} strokeWidth={0.6} />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1={PAD} y1={PAD + (i * (H - PAD * 2)) / 8} x2={W - PAD} y2={PAD + (i * (H - PAD * 2)) / 8} stroke={LINE_SOFT} strokeWidth={0.6} />
        ))}
      </g>

      {/* kepala */}
      <g>
        <circle cx={PAD + 6} cy={PAD - 7} r={6} fill={INK}>
          {!reducedMotion && <animate attributeName="opacity" values="1;0.25;1" dur="2s" repeatCount="indefinite" />}
        </circle>
        <text x={PAD + 24} y={PAD} fontFamily={MONO} fontSize={20} fill={INK} letterSpacing="0.2em">
          LIVE · MIKASA NETWORK
        </text>
        <Clock timezone={d?.timezone ?? 'Asia/Jayapura'} />
        <line x1={PAD} y1={PAD + 22} x2={W - PAD} y2={PAD + 22} stroke={LINE} strokeWidth={1} />
      </g>

      {/* keadaan bukan-siap */}
      {state !== 'ready' && (
        <text x={W / 2} y={H / 2} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={DIM} letterSpacing="0.22em">
          {state === 'loading' ? 'MENGHUBUNGKAN…' : 'DATA JARINGAN TIDAK TERSEDIA SAAT INI'}
        </text>
      )}

      {state === 'ready' && (
        <g>
          {/* inti + koneksi */}
          <circle cx={420} cy={372} r={300} fill="url(#lsGlow)" />
          <NetworkCore devices={devices} reducedMotion={reducedMotion} />

          {/* bacaan kanan */}
          <ReadoutRow y={150} label="PERANGKAT AKTIF" value={`${fmtCount(devices.up)} / ${fmtCount(devices.total)}`} delay={0.05} reducedMotion={reducedMotion} />
          <ReadoutRow y={248} label="KETERSEDIAAN 30 HARI" value={fmtPct(uptimeAvg)} delay={0.15} reducedMotion={reducedMotion} />
          <ReadoutRow y={346} label="GANGGUAN 24 JAM" value={fmtCount(outages)} accent={(outages ?? 0) > 0} delay={0.25} reducedMotion={reducedMotion} />
          <ReadoutRow y={444} label="KLIEN TERHUBUNG" value={fmtCount(clients)} delay={0.35} reducedMotion={reducedMotion} />
          <ReadoutRow y={542} label="JALUR UPLINK" value={uplink} delay={0.45} reducedMotion={reducedMotion} />

          {group && (
            <text x={742} y={592} fontFamily={MONO} fontSize={16} fill={DIM} letterSpacing="0.1em">
              {`${group.name.toUpperCase()} · ${fmtCount(group.up)} UP / ${fmtCount(group.down)} DOWN`}
            </text>
          )}

          {/* panel bawah */}
          {[0, 1, 2].map((i) => {
            const active = i === focus
            return (
              <g key={i}>
                <rect
                  x={panelX(i)}
                  y={panelY}
                  width={panelW}
                  height={panelH}
                  rx={14}
                  fill={active ? 'rgba(215,226,234,0.045)' : 'transparent'}
                  stroke={active ? 'rgba(215,226,234,0.42)' : LINE}
                  strokeWidth={active ? 1.6 : 1}
                />
                <text x={panelX(i) + 24} y={panelY + 36} fontFamily={MONO} fontSize={16} fill={active ? INK : DIM} letterSpacing="0.18em">
                  {panelTitle(i)}
                </text>
              </g>
            )
          })}

          {/* panel 1: uptime */}
          <g opacity={focus === 0 ? 1 : 0.4}>
            {sparkPoints ? (
              <polyline points={sparkPoints} fill="none" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
            ) : (
              <text x={panelX(0) + 24} y={panelY + 104} fontFamily={MONO} fontSize={16} fill={DIM}>
                belum ada data
              </text>
            )}
            <text x={panelX(0) + 24} y={panelY + panelH - 26} fontFamily={MONO} fontSize={22} fill={INK}>
              {fmtPct(uptimeAvg)}
            </text>
          </g>

          {/* panel 2: trafik */}
          <g opacity={focus === 1 ? 1 : 0.4}>
            {trafficDays.map((t, i) => {
              const bw = (panelW - 52) / 14
              const h = ((t.total ?? 0) / trafficMax) * (panelH - 92)
              const x = panelX(1) + 26 + i * bw
              const y = panelY + panelH - 34 - h
              return <rect key={t.date || i} x={x} y={y} width={bw - 5} height={Math.max(2, h)} rx={2} fill={INK} />
            })}
            <text x={panelX(1) + 24} y={panelY + panelH - 12} fontFamily={MONO} fontSize={15} fill={DIM}>
              {trafficDays.length ? `TERAKHIR ${fmtBytes(trafficDays[trafficDays.length - 1].total)}` : 'belum ada data'}
            </text>
          </g>

          {/* panel 3: jam sibuk */}
          <g opacity={focus === 2 ? 1 : 0.4}>
            {busyHours.map((h, i) => {
              const bw = (panelW - 52) / 24
              const bh = ((h ?? 0) / busyMax) * (panelH - 92)
              const x = panelX(2) + 26 + i * bw
              const y = panelY + panelH - 34 - bh
              const isPeak = peakHour === i
              return <rect key={i} x={x} y={y} width={Math.max(2, bw - 3)} height={Math.max(2, bh)} rx={1.5} fill={isPeak ? DOWN : INK} opacity={isPeak ? 1 : 0.75} />
            })}
            <text x={panelX(2) + 24} y={panelY + panelH - 12} fontFamily={MONO} fontSize={15} fill={DIM}>
              {peakHour === null ? 'belum ada data' : `PUNCAK ${String(peakHour).padStart(2, '0')}:00`}
            </text>
          </g>

          {/* kaki */}
          <text x={PAD} y={H - 18} fontFamily={MONO} fontSize={14} fill="rgba(215,226,234,0.34)" letterSpacing="0.12em">
            SUMBER: MONITOR.MIKASA.ME · DATA AGREGAT · DIPERBARUI 30 DETIK
          </text>
          <text x={W - PAD} y={H - 18} textAnchor="end" fontFamily={MONO} fontSize={14} fill="rgba(215,226,234,0.34)" letterSpacing="0.12em">
            {dayLabel(d?.traffic.days?.[d.traffic.days.length - 1]?.date ?? '')}
          </text>
        </g>
      )}
    </svg>
  )
}
