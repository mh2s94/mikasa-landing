import type { ReactNode } from 'react'

/**
 * Art — lapisan gambar murni dari showcase.
 *
 * Tidak mengambil data sendiri dan tidak memakai state: semua yang tampak
 * ditentukan oleh props. Dengan begitu hasilnya bisa dirender di luar browser
 * (SSR -> SVG -> PNG) untuk verifikasi visual yang identik dengan yang tampil.
 *
 * Bahasa visual mengikuti video referensi: poster HUD gelap ungu-navy,
 * kota isometrik, globe wireframe, rute menyala, kotak callout, kartu step,
 * tiga panel, trace log, dan strip footer.
 */

export type NetworkData = {
  ok: boolean
  generated_at: number
  timezone: string
  devices: { total: number; up: number; down: number; unknown: number }
  groups: Array<{ name: string; total: number; up: number; down: number }>
  uplinks: string[]
  uptime: { avg: number | null; days: string[]; series: (number | null)[] }
  traffic: {
    days: Array<{ date: string; total: number | null; partial: boolean }>
    categories: Array<{ name: string; total: number }>
  }
  busy: { hours: (number | null)[]; peak_hour: number | null; days: number }
  outages: { count: number; window_hours: number }
  clients: { total: number | null }
}

export type ArtProps = {
  data: NetworkData | null
  clock: string
  focus: number
  reduce: boolean
  state: 'loading' | 'ready' | 'error'
}

const W = 1600
const H = 900
const P = 34

const BG = '#08050F'
const PANEL = 'rgba(11,7,22,0.72)'
const BORDER = 'rgba(150,130,255,0.22)'
const VIOLET = '#8B5CF6'
const VIOLET_HI = '#C4B5FD'
const VIOLET_TXT = '#C9BBF7'
const INK = '#EDE8FF'
const DIM = 'rgba(206,196,240,0.55)'
const DIM2 = 'rgba(206,196,240,0.34)'
const DOWN = '#FF6B4A'

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace"
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"

const STEPS = [
  { no: '01', name: 'PERANGKAT', sub: 'STATUS NODE' },
  { no: '02', name: 'UPTIME', sub: '30 HARI' },
  { no: '03', name: 'TRAFIK', sub: '14 HARI' },
  { no: '04', name: 'JAM SIBUK', sub: '24 JAM' },
] as const

const SYNC_ROWS = ['SUMMARY', 'UPTIME', 'TRAFIK', 'BUSY HOUR', 'OUTAGE'] as const

/* ---------- format ---------- */

export const fmtInt = (n: number | null | undefined) => (n === null || n === undefined ? '—' : n.toLocaleString('id-ID'))

export const fmtPct = (n: number | null | undefined, digits = 1) =>
  n === null || n === undefined ? '—' : `${n.toFixed(digits)}%`

export function fmtBytes(bytes: number | null | undefined): string {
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
export const dayLabel = (d: string | undefined) => (d && d.length === 8 ? `${d.slice(6, 8)}/${d.slice(4, 6)}` : '')

/* ---------- geometri statis ---------- */

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Block = {
  fx: number
  fy: number
  w: number
  h: number
  d: number
  top: string
  side: string
  right: string
  windows: Array<{ x: number; y: number; w: number; h: number; o: number }>
  beacon: boolean
}

export const CITY: Block[] = (() => {
  const rnd = mulberry32(20261130)
  const out: Block[] = []
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 11; col += 1) {
      const r = rnd()
      const h = 30 + Math.pow(r, 1.9) * 212
      const w = 56 + rnd() * 46
      const d = 14 + rnd() * 10
      const fx = 20 + col * 122 + row * 44 - (col % 2) * 14
      const fy = 352 + row * 36
      const tone = rnd()
      const windows: Block['windows'] = []
      if (r > 0.35) {
        const rows = Math.max(1, Math.floor(h / 34))
        const cols = Math.max(1, Math.floor((w - 16) / 22))
        for (let ry = 0; ry < rows; ry += 1) {
          for (let cx = 0; cx < cols; cx += 1) {
            if (rnd() > 0.42) continue
            windows.push({
              x: fx + 8 + cx * 22,
              y: fy - h + 12 + ry * 30,
              w: 10,
              h: 5,
              o: 0.25 + rnd() * 0.6,
            })
          }
        }
      }
      out.push({
        fx,
        fy,
        w,
        h,
        d,
        top: tone > 0.72 ? '#3D2E82' : tone > 0.4 ? '#2E2265' : '#221A4C',
        side: tone > 0.6 ? '#221847' : '#1A133A',
        right: tone > 0.5 ? '#281D5A' : '#1F1648',
        windows,
        beacon: r > 0.8,
      })
    }
  }
  return out
})()

const GLOBE: Array<{ x: number; y: number; r: number; o: number }> = (() => {
  const out: Array<{ x: number; y: number; r: number; o: number }> = []
  const n = 150
  const cx = 1258
  const cy = 300
  const R = 88
  for (let i = 0; i < n; i += 1) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = i * 2.399963
    const X = Math.cos(theta) * rad
    const Z = Math.sin(theta) * rad
    out.push({
      x: cx + X * R,
      y: cy + y * R,
      r: 1.1 + ((Z + 1) / 2) * 1.5,
      o: 0.12 + ((Z + 1) / 2) * 0.72,
    })
  }
  return out
})()

export const RAIN: Array<{ x: number; y: number; l: number; o: number; d: number }> = (() => {
  const rnd = mulberry32(77123)
  return Array.from({ length: 54 }, () => ({
    x: 60 + rnd() * 1480,
    y: 160 + rnd() * 330,
    l: 16 + rnd() * 64,
    o: 0.06 + rnd() * 0.22,
    d: Math.round(rnd() * 36) / 10,
  }))
})()

const ROUTE =
  'M 130 508 C 330 500 404 392 606 360 C 790 331 884 300 1064 318 C 1236 335 1330 418 1470 492'

const ANCHORS = [
  { x: 318, y: 468 },
  { x: 640, y: 352 },
  { x: 1064, y: 318 },
  { x: 1352, y: 436 },
]

const CALLOUTS = [
  { x: 176, y: 386, w: 224, h: 52, ax: 400, ay: 438 },
  { x: 548, y: 236, w: 232, h: 52, ax: 664, ay: 288 },
  { x: 988, y: 206, w: 244, h: 52, ax: 1110, ay: 258 },
  { x: 1252, y: 462, w: 232, h: 52, ax: 1364, ay: 462 },
]

/* ---------- potongan gambar ---------- */

function Callout({
  index,
  focus,
  label,
  value,
}: {
  index: number
  focus: number
  label: string
  value: string
}) {
  const c = CALLOUTS[index]
  const a = ANCHORS[index]
  const active = focus === index
  return (
    <g className={active ? 'lsh-pop' : undefined}>
      <line
        x1={c.ax}
        y1={c.ay}
        x2={a.x}
        y2={a.y}
        stroke={active ? VIOLET_HI : 'rgba(167,139,250,0.3)'}
        strokeWidth={1}
      />
      <circle cx={a.x} cy={a.y} r={active ? 4.5 : 3} fill={active ? VIOLET_HI : 'rgba(167,139,250,0.45)'} />
      <rect
        x={c.x}
        y={c.y}
        width={c.w}
        height={c.h}
        fill={active ? 'rgba(124,77,255,0.2)' : 'rgba(8,5,16,0.9)'}
        stroke={active ? VIOLET : 'rgba(167,139,250,0.3)'}
        strokeWidth={active ? 1.4 : 1}
      />
      <text
        x={c.x + 14}
        y={c.y + 21}
        fontFamily={MONO}
        fontSize={11}
        fill={active ? VIOLET_HI : 'rgba(196,181,253,0.6)'}
        letterSpacing="2.2"
      >
        {label}
      </text>
      <text x={c.x + 14} y={c.y + 41} fontFamily={MONO} fontSize={16} fill={active ? INK : 'rgba(237,232,255,0.58)'}>
        {value}
      </text>
    </g>
  )
}

function LedgerRow({
  y,
  x1,
  x2,
  label,
  value,
  accent,
}: {
  y: number
  x1: number
  x2: number
  label: string
  value: string
  accent?: boolean
}) {
  const dots = Math.max(0, Math.floor((x2 - x1 - label.length * 6.4 - 70) / 4))
  return (
    <g>
      <text x={x1} y={y} fontFamily={MONO} fontSize={11} fill={DIM} letterSpacing="0.6">
        {label}
      </text>
      <text x={x1 + label.length * 6.4 + 8} y={y} fontFamily={MONO} fontSize={11} fill="rgba(167,139,250,0.34)">
        {'.'.repeat(dots)}
      </text>
      <text
        x={x2}
        y={y}
        textAnchor="end"
        fontFamily={MONO}
        fontSize={14}
        fill={accent ? DOWN : INK}
        letterSpacing="0.4"
      >
        {value}
      </text>
    </g>
  )
}

function PanelFrame({
  x,
  y,
  w,
  h,
  title,
  right,
  children,
}: {
  x: number
  y: number
  w: number
  h: number
  title: string
  right?: string
  children: ReactNode
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={PANEL} stroke={BORDER} strokeWidth={1} />
      <rect x={x + 16} y={y + 14} width={7} height={7} fill={VIOLET} />
      <text x={x + 30} y={y + 22} fontFamily={MONO} fontSize={12} fill={VIOLET_TXT} letterSpacing="2.4">
        {title}
      </text>
      {right && (
        <text x={x + w - 16} y={y + 22} textAnchor="end" fontFamily={MONO} fontSize={11} fill={DIM2} letterSpacing="1.4">
          {right}
        </text>
      )}
      {children}
    </g>
  )
}

/* ---------- komponen utama ---------- */

export default function Art({ data, clock, focus, reduce, state }: ArtProps) {
  const d = data
  const devices = d?.devices ?? { total: 0, up: 0, down: 0, unknown: 0 }
  const uptimeAvg = d?.uptime.avg ?? null
  const outages = d?.outages.count ?? null
  const clients = d?.clients.total ?? null
  const uplink = d?.uplinks[0] ?? null
  const group = d?.groups[0] ?? null

  const series = (d?.uptime.series ?? []).filter((v): v is number => typeof v === 'number')
  const dayKeys = (d?.uptime.days ?? []).filter((_, i) => typeof (d?.uptime.series ?? [])[i] === 'number')
  const traffic = (d?.traffic.days ?? []).slice(-14)
  const hours = d?.busy.hours ?? []
  const peakHour = d?.busy.peak_hour ?? null

  const lastTrafficDay = [...traffic].reverse().find((t) => (t.total ?? 0) > 0) ?? null
  const lastTraffic = lastTrafficDay?.total ?? null
  const trafficSum = traffic.reduce<number>((acc, t) => acc + (t.total ?? 0), 0)

  const seriesMin = series.length ? Math.min(...series) : null
  const seriesMax = series.length ? Math.max(...series) : null

  const step = STEPS[focus] ?? STEPS[0]

  const calloutValues = [
    `${fmtInt(devices.up)} UP / ${fmtInt(devices.down)} DOWN`,
    fmtPct(uptimeAvg, 2),
    fmtBytes(lastTraffic),
    peakHour === null ? '—' : `${String(peakHour).padStart(2, '0')}:00`,
  ]
  const calloutLabels = ['PERANGKAT', 'UPTIME 30 HARI', 'TRAFIK TERAKHIR', 'JAM TERSIBUK']

  // --- panel bawah ---
  const panelY = 644
  const panelH = 164
  const gap = 16
  const panelW = (W - P * 2 - gap * 2) / 3
  const panelX = (i: number) => P + i * (panelW + gap)

  const spark = (() => {
    if (series.length < 2) return ''
    const x0 = panelX(0) + 18
    const x1 = panelX(0) + panelW - 176
    const yTop = panelY + 44
    const yBot = panelY + 138
    const lo = Math.min(...series) - 4
    const hi = Math.max(...series) + 4
    const span = hi - lo || 1
    return series
      .map((v, i) => {
        const x = x0 + (i / (series.length - 1)) * (x1 - x0)
        const y = yBot - ((v - lo) / span) * (yBot - yTop)
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')
  })()

  const trafficMax = Math.max(1, ...traffic.map((t) => t.total ?? 0))
  const busyMax = Math.max(1, ...hours.map((h) => h ?? 0))

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block aspect-video w-full"
      role="img"
      aria-label={`Status jaringan Mikasa: ${devices.up} dari ${devices.total} perangkat aktif, ketersediaan 30 hari ${fmtPct(
        uptimeAvg,
      )}, ${fmtInt(outages)} gangguan dalam 24 jam.`}
    >
      <defs>
        <linearGradient id="lshStage" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B0620" />
          <stop offset="55%" stopColor="#0A0518" />
          <stop offset="100%" stopColor="#07040F" />
        </linearGradient>
        <radialGradient id="lshHorizon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(109,74,255,0.34)" />
          <stop offset="60%" stopColor="rgba(76,46,158,0.12)" />
          <stop offset="100%" stopColor="rgba(76,46,158,0)" />
        </radialGradient>
        <radialGradient id="lshCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(196,181,253,0.55)" />
          <stop offset="45%" stopColor="rgba(139,92,246,0.22)" />
          <stop offset="100%" stopColor="rgba(139,92,246,0)" />
        </radialGradient>
        <linearGradient id="lshArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(167,139,250,0.34)" />
          <stop offset="100%" stopColor="rgba(167,139,250,0)" />
        </linearGradient>
        <linearGradient id="lshBar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#5B3BC4" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        <clipPath id="lshStageClip">
          <rect x={P} y={146} width={W - P * 2} height={402} />
        </clipPath>
      </defs>

      {!reduce && (
        <style>{`
          @keyframes lsh-spin { to { transform: rotate(360deg); } }
          @keyframes lsh-spin-rev { to { transform: rotate(-360deg); } }
          @keyframes lsh-dash { to { stroke-dashoffset: -80; } }
          @keyframes lsh-fall { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(150px); opacity: 0; } }
          @keyframes lsh-pop { 0% { opacity: 0; transform: translateY(6px); } 100% { opacity: 1; transform: translateY(0); } }
          @keyframes lsh-blink { 0%,100% { opacity: 1; } 50% { opacity: 0.25; } }
          .lsh-rot { animation: lsh-spin 90s linear infinite; transform-box: fill-box; transform-origin: center; }
          .lsh-rot-rev { animation: lsh-spin-rev 60s linear infinite; transform-box: fill-box; transform-origin: center; }
          .lsh-route { stroke-dasharray: 9 11; animation: lsh-dash 1.4s linear infinite; }
          .lsh-rain line { animation: lsh-fall 4.2s linear infinite; }
          .lsh-pop { animation: lsh-pop 0.55s ease-out both; }
          .lsh-blink { animation: lsh-blink 2.4s ease-in-out infinite; }
        `}</style>
      )}

      <rect width={W} height={H} fill={BG} />

      {/* ============ KEPALA ============ */}
      <g>
        <path
          d="M44 40 L60 31 L76 40 L76 58 L60 67 L44 58 Z"
          fill="none"
          stroke={VIOLET}
          strokeWidth={1.6}
        />
        <path d="M52 44 L68 44 L60 56 Z" fill={VIOLET} opacity={0.9} />
        <text x={92} y={54} fontFamily={SANS} fontSize={31} fontWeight={700} fill="#FFFFFF" letterSpacing="-0.5">
          MIKASA
        </text>
        <text x={232} y={54} fontFamily={SANS} fontSize={31} fontWeight={400} fill={VIOLET_TXT} letterSpacing="-0.5">
          / network ops
        </text>

        <rect x={472} y={26} width={186} height={31} rx={15.5} fill="#7C4DFF" />
        <text
          x={565}
          y={47}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize={13}
          fontWeight={600}
          fill="#0B0616"
          letterSpacing="1.6"
        >
          DATA AGREGAT
        </text>

        {[
          { label: 'NODE', value: fmtInt(devices.total), x: 1060 },
          { label: 'UPTIME', value: fmtPct(uptimeAvg), x: 1190 },
          { label: 'DOWN', value: fmtInt(devices.down), x: 1320 },
          { label: 'KLIEN', value: fmtInt(clients), x: 1450 },
        ].map((s) => (
          <g key={s.label}>
            <text x={s.x} y={36} fontFamily={MONO} fontSize={10} fill={DIM2} letterSpacing="2.2">
              {s.label}
            </text>
            <text x={s.x} y={62} fontFamily={MONO} fontSize={22} fill={INK} fontWeight={600}>
              {s.value}
            </text>
          </g>
        ))}

        <line x1={P} y1={80} x2={W - P} y2={80} stroke={BORDER} strokeWidth={1} />
      </g>

      {/* ============ STRIP STATUS ============ */}
      <g>
        {[
          { x: 40, text: `${fmtInt(devices.total)} NODE TERDAFTAR` },
          { x: 268, text: `${fmtInt(devices.up)} AKTIF` },
          { x: 410, text: `${fmtInt(devices.down)} DOWN` },
          { x: 546, text: `UPLINK ${(uplink ?? '—').toUpperCase()}` },
          { x: 830, text: 'TZ WIT' },
        ].map((s) => (
          <g key={s.x}>
            <rect x={s.x} y={90} width={9} height={9} fill="none" stroke={VIOLET} strokeWidth={1.2} />
            <rect x={s.x + 2} y={92} width={5} height={5} fill={VIOLET} opacity={0.7} />
            <text x={s.x + 17} y={99} fontFamily={MONO} fontSize={11} fill={DIM} letterSpacing="1.2">
              {s.text}
            </text>
          </g>
        ))}
        <rect x={1312} y={86} width={254} height={22} rx={11} fill="rgba(124,77,255,0.16)" stroke="rgba(124,77,255,0.55)" />
        <circle cx={1328} cy={97} r={3.2} fill={VIOLET_HI} className={reduce ? undefined : 'lsh-blink'} />
        <text x={1340} y={101} fontFamily={MONO} fontSize={11} fill={VIOLET_HI} letterSpacing="1.4">
          LIVE · SEGAR 30 DETIK
        </text>
      </g>

      {/* ============ JUDUL PANGGUNG ============ */}
      <g>
        <text x={P} y={136} fontFamily={MONO} fontSize={12} fill={VIOLET_TXT} letterSpacing="2.8">
          JARINGAN MIKASA — 4 METRIK · LIVE
        </text>
        <text x={P + 372} y={136} fontFamily={MONO} fontSize={11} fill={DIM2} letterSpacing="1.6">
          {`${(group?.name ?? 'MIKASA').toUpperCase()} · ${fmtInt(group?.up)} UP / ${fmtInt(group?.down)} DOWN`}
        </text>
        <text x={W - P} y={136} textAnchor="end" fontFamily={MONO} fontSize={11} fill={DIM2} letterSpacing="2">
          {state === 'ready' ? 'SYNCED' : state === 'loading' ? 'MEMUAT' : 'OFFLINE'}
        </text>
      </g>

      {/* ============ PANGGUNG ============ */}
      <g clipPath="url(#lshStageClip)">
        <rect x={P} y={146} width={W - P * 2} height={402} fill="url(#lshStage)" />

        {/* cakrawala */}
        <ellipse cx={800} cy={470} rx={760} ry={210} fill="url(#lshHorizon)" />

        {/* hujan cahaya */}
        {!reduce && (
          <g className="lsh-rain" opacity={0.9}>
            {RAIN.map((r, i) => (
              <line
                key={i}
                x1={r.x}
                y1={r.y}
                x2={r.x}
                y2={r.y + r.l}
                stroke={VIOLET_HI}
                strokeWidth={0.8}
                opacity={r.o}
                style={{ animationDelay: `${r.d}s` }}
              />
            ))}
          </g>
        )}

        {/* kota isometrik */}
        <g>
          {CITY.map((b, i) => (
            <g key={i}>
              <polygon
                points={`${b.fx},${b.fy - b.h} ${b.fx + b.w},${b.fy - b.h} ${b.fx + b.w + b.d},${b.fy - b.h - b.d * 0.5} ${b.fx + b.d},${b.fy - b.h - b.d * 0.5}`}
                fill={b.top}
              />
              <polygon
                points={`${b.fx + b.w},${b.fy - b.h} ${b.fx + b.w + b.d},${b.fy - b.h - b.d * 0.5} ${b.fx + b.w + b.d},${b.fy - b.d * 0.5} ${b.fx + b.w},${b.fy}`}
                fill={b.right}
              />
              <rect x={b.fx} y={b.fy - b.h} width={b.w} height={b.h} fill={b.side} />
              {b.windows.map((wd, k) => (
                <rect key={k} x={wd.x} y={wd.y} width={wd.w} height={wd.h} fill={VIOLET_HI} opacity={wd.o} />
              ))}
              {b.beacon && (
                <>
                  <rect x={b.fx + b.w / 2 - 1} y={b.fy - b.h - 26} width={2} height={26} fill={VIOLET_HI} opacity={0.55} />
                  <circle cx={b.fx + b.w / 2} cy={b.fy - b.h - 26} r={2.2} fill="#FFFFFF" opacity={0.9} />
                </>
              )}
            </g>
          ))}
        </g>

        {/* refleksi tanah */}
        <rect x={P} y={500} width={W - P * 2} height={48} fill="url(#lshHorizon)" opacity={0.5} />

        {/* globe wireframe */}
        <g>
          <g className={reduce ? undefined : 'lsh-rot'} style={{ transformOrigin: '1258px 300px' }}>
            <circle cx={1258} cy={300} r={88} fill="none" stroke="rgba(196,181,253,0.55)" strokeWidth={1.1} />
            <ellipse cx={1258} cy={300} rx={88} ry={29} fill="none" stroke="rgba(196,181,253,0.32)" strokeWidth={0.9} />
            <ellipse
              cx={1258}
              cy={300}
              rx={88}
              ry={29}
              fill="none"
              stroke="rgba(196,181,253,0.32)"
              strokeWidth={0.9}
              transform="rotate(60 1258 300)"
            />
            <ellipse
              cx={1258}
              cy={300}
              rx={88}
              ry={29}
              fill="none"
              stroke="rgba(196,181,253,0.32)"
              strokeWidth={0.9}
              transform="rotate(120 1258 300)"
            />
            <ellipse cx={1258} cy={300} rx={29} ry={88} fill="none" stroke="rgba(196,181,253,0.22)" strokeWidth={0.9} />
          </g>
          {GLOBE.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={VIOLET_HI} opacity={p.o * 0.7} />
          ))}
          <circle cx={1258} cy={300} r={120} fill="none" stroke="rgba(167,139,250,0.16)" strokeWidth={0.8} strokeDasharray="2 12" />
        </g>

        {/* rute menyala */}
        <g>
          <path d={ROUTE} fill="none" stroke="rgba(139,92,246,0.22)" strokeWidth={9} strokeLinecap="round" />
          <path
            d={ROUTE}
            fill="none"
            stroke={VIOLET_HI}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          {!reduce && (
            <circle r={4.6} fill="#F3EEFF">
              <animateMotion dur="10s" repeatCount="indefinite" path={ROUTE} />
            </circle>
          )}
        </g>

        {/* inti + orbit */}
        <g>
          <circle cx={800} cy={330} r={178} fill="url(#lshCore)" />
          <g className={reduce ? undefined : 'lsh-rot'} style={{ transformOrigin: '800px 330px' }}>
            <ellipse cx={800} cy={330} rx={168} ry={50} fill="none" stroke="rgba(196,181,253,0.36)" strokeWidth={1} strokeDasharray="3 9" />
            <ellipse cx={800} cy={330} rx={126} ry={126} fill="none" stroke="rgba(196,181,253,0.14)" strokeWidth={1} strokeDasharray="40 260" />
          </g>
          <g className={reduce ? undefined : 'lsh-rot-rev'} style={{ transformOrigin: '800px 330px' }}>
            <ellipse cx={800} cy={330} rx={146} ry={34} fill="none" stroke="rgba(167,139,250,0.4)" strokeWidth={1} />
          </g>

          {/* empat wujud inti, satu menyala sesuai fokus */}
          <g opacity={focus === 0 ? 1 : 0} transform="translate(800 330) scale(1.25) translate(-800 -330)">
            <circle cx={800} cy={330} r={34} fill="none" stroke={INK} strokeWidth={1.4} />
            <ellipse cx={800} cy={330} rx={34} ry={12} fill="none" stroke={VIOLET_HI} strokeWidth={1} />
            <ellipse cx={800} cy={330} rx={12} ry={34} fill="none" stroke={VIOLET_HI} strokeWidth={1} />
            <circle cx={800} cy={330} r={3.4} fill={INK} />
          </g>
          <g opacity={focus === 1 ? 1 : 0} transform="translate(800 330) scale(1.25) translate(-800 -330)">
            <polygon points="800,292 833,311 833,349 800,368 767,349 767,311" fill="none" stroke={INK} strokeWidth={1.4} />
            <polygon points="800,292 833,311 800,330 767,311" fill="none" stroke={VIOLET_HI} strokeWidth={1} />
            <line x1={767} y1={311} x2={767} y2={349} stroke={VIOLET_HI} strokeWidth={0.9} />
            <line x1={833} y1={311} x2={833} y2={349} stroke={VIOLET_HI} strokeWidth={0.9} />
            <line x1={800} y1={330} x2={800} y2={368} stroke={VIOLET_HI} strokeWidth={0.9} />
          </g>
          <g opacity={focus === 2 ? 1 : 0} transform="translate(800 330) scale(1.25) translate(-800 -330)">
            <circle cx={800} cy={330} r={30} fill="none" stroke={INK} strokeWidth={5} opacity={0.9} />
            <circle cx={800} cy={330} r={44} fill="none" stroke={VIOLET_HI} strokeWidth={1} strokeDasharray="4 8" />
          </g>
          <g opacity={focus === 3 ? 1 : 0} transform="translate(800 330) scale(1.25) translate(-800 -330)">
            <polygon points="800,290 835,313 835,352 800,375 765,352 765,313" fill="none" stroke={INK} strokeWidth={1.4} />
            <polygon points="800,304 820,317 820,340 800,353 780,340 780,317" fill="none" stroke={VIOLET_HI} strokeWidth={1} />
            <line x1={800} y1={330} x2={800} y2={375} stroke={VIOLET_HI} strokeWidth={0.9} />
          </g>

          {!reduce && (
            <circle cx={800} cy={330} r={40} fill="none" stroke={VIOLET_HI} strokeWidth={1.2}>
              <animate attributeName="r" values="44;112" dur="3.6s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0" dur="3.6s" repeatCount="indefinite" />
            </circle>
          )}
        </g>

        {/* callout */}
        {CALLOUTS.map((_, i) => (
          <Callout key={i} index={i} focus={focus} label={calloutLabels[i]} value={calloutValues[i]} />
        ))}

        {/* keterangan langkah */}
        <g>
          <rect x={P + 14} y={452} width={352} height={82} fill="rgba(6,4,12,0.82)" stroke="rgba(167,139,250,0.4)" />
          <text x={P + 32} y={480} fontFamily={MONO} fontSize={14} fill={VIOLET_HI} letterSpacing="3">
            {`STEP ${focus + 1} / 4 · ${step.name}`}
          </text>
          <text x={P + 32} y={502} fontFamily={MONO} fontSize={11} fill={DIM} letterSpacing="1.4">
            {`${step.sub} · ${focus === 0 ? `${fmtInt(devices.total)} NODE` : focus === 1 ? `${fmtPct(uptimeAvg, 2)} RATA-RATA` : focus === 2 ? `${fmtBytes(trafficSum)} / 14 HARI` : `PUNCAK ${peakHour === null ? '—' : String(peakHour).padStart(2, '0') + ':00'}`}`}
          </text>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={P + 32 + i * 66}
              y={516}
              width={60}
              height={3}
              fill={i <= focus ? VIOLET : 'rgba(167,139,250,0.22)'}
            />
          ))}
        </g>

        {/* daftar sinkronisasi */}
        <g>
          <rect x={1340} y={164} width={226} height={146} fill="rgba(6,4,12,0.74)" stroke={BORDER} strokeWidth={1} />
          <text x={1356} y={184} fontFamily={MONO} fontSize={10} fill={DIM2} letterSpacing="2.2">
            SINKRONISASI
          </text>
          {SYNC_ROWS.map((row, i) => {
            const done = state === 'ready'
            return (
              <g key={row} opacity={done ? 1 : 0.45}>
                <rect
                  x={1356}
                  y={196 + i * 20}
                  width={9}
                  height={9}
                  fill={done && i <= focus + 1 ? VIOLET : 'none'}
                  stroke="rgba(167,139,250,0.65)"
                  strokeWidth={1}
                />
                <text x={1374} y={205 + i * 20} fontFamily={MONO} fontSize={11} fill={DIM} letterSpacing="1.2">
                  {row}
                </text>
              </g>
            )
          })}
          <text x={1356} y={296} fontFamily={MONO} fontSize={10} fill={DIM2} letterSpacing="2">
            {clock} WIT
          </text>
        </g>

        {state !== 'ready' && (
          <g>
            <rect x={P} y={146} width={W - P * 2} height={402} fill="rgba(6,4,12,0.55)" />
            <text
              x={W / 2}
              y={348}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={22}
              fill={VIOLET_HI}
              letterSpacing="4"
              className={state === 'loading' && !reduce ? 'lsh-blink' : undefined}
            >
              {state === 'loading' ? 'MENGHUBUNGKAN…' : 'DATA TIDAK TERSEDIA'}
            </text>
          </g>
        )}
      </g>

      <rect x={P} y={146} width={W - P * 2} height={402} fill="none" stroke={BORDER} strokeWidth={1} />

      {/* ============ KARTU LANGKAH ============ */}
      <g>
        <text x={P} y={568} fontFamily={MONO} fontSize={12} fill={VIOLET_TXT} letterSpacing="2.6">
          SESI JARINGAN — EMPAT METRIK
        </text>
        <text x={W - P} y={568} textAnchor="end" fontFamily={MONO} fontSize={11} fill={DIM2} letterSpacing="1.6">
          {`AKTIF ${focus + 1} / 4`}
        </text>
        {STEPS.map((s, i) => {
          const cw = (W - P * 2 - gap * 3) / 4
          const cx = P + i * (cw + gap)
          const active = i === focus
          return (
            <g key={s.no}>
              <rect
                x={cx}
                y={578}
                width={cw}
                height={58}
                fill={active ? 'rgba(124,77,255,0.14)' : 'rgba(11,7,22,0.6)'}
                stroke={active ? VIOLET : BORDER}
                strokeWidth={active ? 1.4 : 1}
              />
              <text x={cx + 14} y={598} fontFamily={MONO} fontSize={10} fill={active ? VIOLET_HI : DIM2} letterSpacing="1.6">
                {s.no}
              </text>
              <text x={cx + 14} y={616} fontFamily={SANS} fontSize={13} fontWeight={600} fill={active ? INK : 'rgba(237,232,255,0.55)'} letterSpacing="0.4">
                {s.name}
              </text>
              <text x={cx + cw - 14} y={616} textAnchor="end" fontFamily={MONO} fontSize={10} fill={active ? 'rgba(196,181,253,0.85)' : DIM2} letterSpacing="1">
                {s.sub}
              </text>
            </g>
          )
        })}
      </g>

      {/* ============ TIGA PANEL ============ */}
      <g>
        {/* UPTIME */}
        <PanelFrame
          x={panelX(0)}
          y={panelY}
          w={panelW}
          h={panelH}
          title="BLUEPRINT · UPTIME"
          right={`${series.length} HARI`}
        >
          <g>
            {[0, 1, 2, 3].map((i) => (
              <line
                key={i}
                x1={panelX(0) + 18}
                y1={panelY + 40 + i * 33}
                x2={panelX(0) + panelW - 176}
                y2={panelY + 40 + i * 33}
                stroke="rgba(167,139,250,0.16)"
                strokeWidth={0.8}
                strokeDasharray="2 6"
              />
            ))}
            {spark && (
              <>
                <polygon
                  points={`${spark.split(' ')[0].split(',')[0]},${panelY + 140} ${spark} ${spark
                    .split(' ')
                    .slice(-1)[0]
                    .split(',')[0]},${panelY + 140}`}
                  fill="url(#lshArea)"
                />
                <polyline points={spark} fill="none" stroke={VIOLET_HI} strokeWidth={2} strokeLinejoin="round" />
              </>
            )}
            {!spark && (
              <text x={panelX(0) + 18} y={panelY + 100} fontFamily={MONO} fontSize={12} fill={DIM}>
                belum ada data
              </text>
            )}
            <text x={panelX(0) + 18} y={panelY + 156} fontFamily={MONO} fontSize={10} fill={DIM2}>
              {dayLabel(dayKeys[0])}
            </text>
            <text x={panelX(0) + panelW - 176} y={panelY + 156} textAnchor="end" fontFamily={MONO} fontSize={10} fill={DIM2}>
              {dayLabel(dayKeys[dayKeys.length - 1])}
            </text>

            <text x={panelX(0) + panelW - 18} y={panelY + 52} textAnchor="end" fontFamily={MONO} fontSize={10} fill={DIM2} letterSpacing="1.4">
              RATA-RATA
            </text>
            <text x={panelX(0) + panelW - 18} y={panelY + 82} textAnchor="end" fontFamily={MONO} fontSize={26} fill={INK} fontWeight={600}>
              {fmtPct(uptimeAvg, 2)}
            </text>
            <line x1={panelX(0) + panelW - 158} y1={panelY + 96} x2={panelX(0) + panelW - 18} y2={panelY + 96} stroke="rgba(167,139,250,0.25)" />
            <text x={panelX(0) + panelW - 18} y={panelY + 118} textAnchor="end" fontFamily={MONO} fontSize={11} fill={DIM}>
              {`MIN ${fmtPct(seriesMin, 1)}`}
            </text>
            <text x={panelX(0) + panelW - 18} y={panelY + 138} textAnchor="end" fontFamily={MONO} fontSize={11} fill={DIM}>
              {`MAKS ${fmtPct(seriesMax, 1)}`}
            </text>
          </g>
        </PanelFrame>

        {/* TRAFIK */}
        <PanelFrame
          x={panelX(1)}
          y={panelY}
          w={panelW}
          h={panelH}
          title="TRAFIK · HARIAN"
          right="14 HARI"
        >
          <g>
            <line
              x1={panelX(1) + 18}
              y1={panelY + 140}
              x2={panelX(1) + panelW - 176}
              y2={panelY + 140}
              stroke="rgba(167,139,250,0.3)"
              strokeWidth={0.9}
            />
            {traffic.map((t, i) => {
              const bw = (panelW - 194) / 14
              const h = ((t.total ?? 0) / trafficMax) * 82
              const x = panelX(1) + 18 + i * bw
              const last = i === traffic.length - 1
              return (
                <rect
                  key={t.date || i}
                  x={x}
                  y={panelY + 140 - h}
                  width={Math.max(3, bw - 4)}
                  height={Math.max(2, h)}
                  fill="url(#lshBar)"
                  opacity={last ? 1 : 0.6}
                />
              )
            })}
            <text x={panelX(1) + 18} y={panelY + 156} fontFamily={MONO} fontSize={10} fill={DIM2}>
              {dayLabel(traffic[0]?.date)}
            </text>
            <text x={panelX(1) + panelW - 176} y={panelY + 156} textAnchor="end" fontFamily={MONO} fontSize={10} fill={DIM2}>
              {dayLabel(traffic[traffic.length - 1]?.date)}
            </text>

            <text x={panelX(1) + panelW - 18} y={panelY + 52} textAnchor="end" fontFamily={MONO} fontSize={10} fill={DIM2} letterSpacing="1.4">
              {`TERAKHIR ${dayLabel(lastTrafficDay?.date)}`}
            </text>
            <text x={panelX(1) + panelW - 18} y={panelY + 80} textAnchor="end" fontFamily={MONO} fontSize={21} fill={INK} fontWeight={600}>
              {fmtBytes(lastTraffic)}
            </text>
            <line x1={panelX(1) + panelW - 158} y1={panelY + 94} x2={panelX(1) + panelW - 18} y2={panelY + 94} stroke="rgba(167,139,250,0.25)" />
            <text x={panelX(1) + panelW - 18} y={panelY + 116} textAnchor="end" fontFamily={MONO} fontSize={11} fill={DIM}>
              {`14 HARI ${fmtBytes(trafficSum)}`}
            </text>
            <text x={panelX(1) + panelW - 18} y={panelY + 138} textAnchor="end" fontFamily={MONO} fontSize={11} fill={DIM}>
              {`RATA² ${fmtBytes(traffic.length ? trafficSum / traffic.length : null)}`}
            </text>
          </g>
        </PanelFrame>

        {/* GANGGUAN */}
        <PanelFrame
          x={panelX(2)}
          y={panelY}
          w={panelW}
          h={panelH}
          title="GANGGUAN · 24 JAM"
          right={`${d?.busy.days ?? 0} HARI`}
        >
          <g>
            {hours.map((h, i) => {
              const bw = (panelW - 36) / 24
              const bh = ((h ?? 0) / busyMax) * 40
              const x = panelX(2) + 18 + i * bw
              const isPeak = peakHour === i
              return (
                <rect
                  key={i}
                  x={x}
                  y={panelY + 76 - bh}
                  width={Math.max(2, bw - 3)}
                  height={Math.max(1.5, bh)}
                  fill={isPeak ? '#F3EEFF' : VIOLET}
                  opacity={isPeak ? 1 : 0.55}
                />
              )
            })}
            <text x={panelX(2) + 18} y={panelY + 90} fontFamily={MONO} fontSize={9} fill={DIM2} letterSpacing="1">
              00
            </text>
            <text x={panelX(2) + panelW - 18} y={panelY + 90} textAnchor="end" fontFamily={MONO} fontSize={9} fill={DIM2} letterSpacing="1">
              23
            </text>
            <LedgerRow
              y={panelY + 112}
              x1={panelX(2) + 18}
              x2={panelX(2) + panelW - 18}
              label="GANGGUAN"
              value={fmtInt(outages)}
              accent={(outages ?? 0) > 0}
            />
            <LedgerRow
              y={panelY + 132}
              x1={panelX(2) + 18}
              x2={panelX(2) + panelW - 18}
              label="PERANGKAT DOWN"
              value={fmtInt(devices.down)}
            />
            <LedgerRow
              y={panelY + 152}
              x1={panelX(2) + 18}
              x2={panelX(2) + panelW - 18}
              label="KLIEN TERHUBUNG"
              value={fmtInt(clients)}
            />
          </g>
        </PanelFrame>
      </g>

      {/* ============ TRACE + METRIK ============ */}
      <g>
        <rect x={P} y={812} width={700} height={56} fill="rgba(11,7,22,0.55)" stroke={BORDER} strokeWidth={1} />
        <rect x={P + 14} y={824} width={6} height={6} fill={VIOLET} />
        <text x={P + 26} y={830} fontFamily={MONO} fontSize={10} fill={VIOLET_TXT} letterSpacing="2">
          TRACE · AGREGAT
        </text>
        <text x={P + 14} y={846} fontFamily={MONO} fontSize={10} fill={DIM} letterSpacing="0.4">
          {`poll summary 200 · ${fmtInt(devices.total)} node · ${fmtInt(devices.up)} up · ${fmtInt(devices.down)} down · uplink ${(uplink ?? '—').toUpperCase()}`}
        </text>
        <text x={P + 14} y={860} fontFamily={MONO} fontSize={10} fill={DIM2} letterSpacing="0.4">
          {`uptime 30h ${fmtPct(uptimeAvg, 2)} · trafik ${fmtBytes(lastTraffic)} · puncak ${peakHour === null ? '—' : String(peakHour).padStart(2, '0') + ':00'} · ${fmtInt(clients)} klien`}
        </text>

        {[
          { label: 'NODE', value: fmtInt(devices.total), unit: 'TERDAFTAR' },
          { label: 'UPTIME', value: fmtPct(uptimeAvg), unit: '30 HARI' },
          { label: 'DOWN', value: fmtInt(devices.down), unit: 'PERANGKAT' },
          { label: 'GANGGUAN', value: fmtInt(outages), unit: '24 JAM' },
        ].map((m, i) => {
          const bw = 136
          const bx = 748 + i * (bw + 12)
          return (
            <g key={m.label}>
              <text x={bx} y={824} fontFamily={MONO} fontSize={9} fill={DIM2} letterSpacing="1.8">
                {m.label}
              </text>
              <text x={bx} y={850} fontFamily={MONO} fontSize={20} fill={i === 2 && devices.down > 0 ? DOWN : INK} fontWeight={600}>
                {m.value}
              </text>
              <text x={bx} y={862} fontFamily={MONO} fontSize={8} fill={DIM2} letterSpacing="1.4">
                {m.unit}
              </text>
            </g>
          )
        })}
      </g>

      {/* ============ KAKI ============ */}
      <g>
        <line x1={P} y1={878} x2={W - P} y2={878} stroke={BORDER} strokeWidth={1} />
        <text x={P} y={894} fontFamily={MONO} fontSize={9} fill={DIM2} letterSpacing="1.4">
          SUMBER: MONITOR.MIKASA.ME · DATA AGREGAT · TANPA IDENTITAS PERANGKAT
        </text>
        <text x={W - P} y={894} textAnchor="end" fontFamily={MONO} fontSize={9} fill={DIM2} letterSpacing="1.4">
          MIKASA NETWORK · OPEN SOURCE
        </text>
      </g>
    </svg>
  )
}
