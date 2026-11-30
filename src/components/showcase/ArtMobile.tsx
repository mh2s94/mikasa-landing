import type { NetworkData } from './Art'
import { CITY, RAIN, dayLabel, fmtBytes, fmtInt, fmtPct } from './Art'

/**
 * ArtMobile — versi potret (4:5) dari poster showcase untuk layar sempit.
 *
 * Rasio 720:900 sama dengan video referensi, jadi di ponsel kartu ini terbaca
 * sebagai poster utuh, bukan miniatur dari tata letak lanskap. Data dan makna
 * warnanya identik dengan versi lebar; hanya tata letaknya yang berbeda.
 */

type Props = {
  data: NetworkData | null
  clock: string
  focus: number
  reduce: boolean
  state: 'loading' | 'ready' | 'error'
}

const W = 720
const H = 900
const P = 16

const BG = '#08050F'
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

const ROUTE = 'M 52 468 C 140 458 168 336 232 318 C 300 296 372 330 458 336 C 528 341 596 392 668 452'

const DOTS: Array<{ x: number; y: number; r: number; o: number }> = (() => {
  const out: Array<{ x: number; y: number; r: number; o: number }> = []
  const cx = 566
  const cy = 228
  const R = 58
  const n = 90
  for (let i = 0; i < n; i += 1) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = i * 2.399963
    const X = Math.cos(theta) * rad
    const Z = Math.sin(theta) * rad
    out.push({ x: cx + X * R, y: cy + y * R, r: 0.9 + ((Z + 1) / 2) * 1.2, o: 0.12 + ((Z + 1) / 2) * 0.72 })
  }
  return out
})()

export default function ArtMobile({ data, clock, focus, reduce, state }: Props) {
  const d = data
  const devices = d?.devices ?? { total: 0, up: 0, down: 0, unknown: 0 }
  const uptimeAvg = d?.uptime.avg ?? null
  const outages = d?.outages.count ?? null
  const clients = d?.clients.total ?? null
  const uplink = d?.uplinks[0] ?? null
  const peakHour = d?.busy.peak_hour ?? null
  const traffic = (d?.traffic.days ?? []).slice(-14)
  const lastTrafficDay = [...traffic].reverse().find((t) => (t.total ?? 0) > 0) ?? null
  const lastTraffic = lastTrafficDay?.total ?? null

  const step = STEPS[focus] ?? STEPS[0]
  const calloutLabel = ['PERANGKAT', 'UPTIME 30 HARI', 'TRAFIK TERAKHIR', 'JAM TERSIBUK'][focus] ?? 'PERANGKAT'
  const calloutValue =
    [
      `${fmtInt(devices.up)} UP / ${fmtInt(devices.down)} DOWN`,
      fmtPct(uptimeAvg, 2),
      fmtBytes(lastTraffic),
      peakHour === null ? '—' : `${String(peakHour).padStart(2, '0')}:00`,
    ][focus] ?? '—'

  const rows = [
    { label: 'UPTIME 30 HARI', value: fmtPct(uptimeAvg, 2), accent: false },
    { label: `TRAFIK ${dayLabel(lastTrafficDay?.date)}`, value: fmtBytes(lastTraffic), accent: false },
    { label: 'JAM TERSIBUK', value: peakHour === null ? '—' : `${String(peakHour).padStart(2, '0')}:00`, accent: false },
    { label: 'GANGGUAN 24 JAM', value: fmtInt(outages), accent: (outages ?? 0) > 0 },
  ]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block w-full"
      role="img"
      aria-label={`Status jaringan Mikasa: ${devices.up} dari ${devices.total} perangkat aktif, ketersediaan 30 hari ${fmtPct(
        uptimeAvg,
      )}, ${fmtInt(outages)} gangguan dalam 24 jam.`}
    >
      <defs>
        <linearGradient id="lshmStage" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B0620" />
          <stop offset="60%" stopColor="#0A0518" />
          <stop offset="100%" stopColor="#07040F" />
        </linearGradient>
        <radialGradient id="lshmHorizon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(109,74,255,0.4)" />
          <stop offset="60%" stopColor="rgba(76,46,158,0.14)" />
          <stop offset="100%" stopColor="rgba(76,46,158,0)" />
        </radialGradient>
        <radialGradient id="lshmCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(196,181,253,0.5)" />
          <stop offset="45%" stopColor="rgba(139,92,246,0.2)" />
          <stop offset="100%" stopColor="rgba(139,92,246,0)" />
        </radialGradient>
        <clipPath id="lshmClip">
          <rect x={P} y={124} width={W - P * 2} height={396} />
        </clipPath>
      </defs>

      {!reduce && (
        <style>{`
          @keyframes lshm-spin { to { transform: rotate(360deg); } }
          @keyframes lshm-spin-rev { to { transform: rotate(-360deg); } }
          @keyframes lshm-fall { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(120px); opacity: 0; } }
          @keyframes lshm-blink { 0%,100% { opacity: 1; } 50% { opacity: 0.25; } }
          .lshm-rot { animation: lshm-spin 90s linear infinite; transform-box: fill-box; transform-origin: center; }
          .lshm-rot-rev { animation: lshm-spin-rev 60s linear infinite; transform-box: fill-box; transform-origin: center; }
          .lshm-rain line { animation: lshm-fall 4.6s linear infinite; }
          .lshm-blink { animation: lshm-blink 2.4s ease-in-out infinite; }
        `}</style>
      )}

      <rect width={W} height={H} fill={BG} />

      {/* kepala */}
      <g>
        <path d="M22 42 L36 34 L50 42 L50 58 L36 66 L22 58 Z" fill="none" stroke={VIOLET} strokeWidth={1.5} />
        <path d="M29 45 L43 45 L36 55 Z" fill={VIOLET} opacity={0.9} />
        <text x={60} y={54} fontFamily={SANS} fontSize={30} fontWeight={700} fill="#FFFFFF" letterSpacing="-0.6">
          MIKASA
        </text>
        <text x={196} y={54} fontFamily={SANS} fontSize={30} fontWeight={400} fill={VIOLET_TXT} letterSpacing="-0.6">
          / ops
        </text>

        <rect x={534} y={26} width={170} height={30} rx={15} fill="rgba(124,77,255,0.18)" stroke="rgba(124,77,255,0.6)" />
        <circle cx={550} cy={41} r={3.4} fill={VIOLET_HI} className={reduce ? undefined : 'lshm-blink'} />
        <text x={562} y={45} fontFamily={MONO} fontSize={12} fill={VIOLET_HI} letterSpacing="1.4">
          LIVE · 30s
        </text>
        <line x1={P} y1={84} x2={W - P} y2={84} stroke={BORDER} strokeWidth={1} />
      </g>

      {/* strip */}
      <g>
        <text x={P + 2} y={106} fontFamily={MONO} fontSize={12} fill={DIM} letterSpacing="1.2">
          {`${fmtInt(devices.total)} NODE · ${fmtInt(devices.up)} UP · ${fmtInt(devices.down)} DOWN`}
        </text>
        <text x={W - P - 2} y={106} textAnchor="end" fontFamily={MONO} fontSize={12} fill={DIM} letterSpacing="1.2">
          {`UPTIME ${fmtPct(uptimeAvg)}`}
        </text>
      </g>

      {/* panggung */}
      <g clipPath="url(#lshmClip)">
        <rect x={P} y={124} width={W - P * 2} height={396} fill="url(#lshmStage)" />
        <ellipse cx={360} cy={452} rx={360} ry={150} fill="url(#lshmHorizon)" />

        {!reduce && (
          <g className="lshm-rain" opacity={0.9}>
            {RAIN.slice(0, 30).map((r, i) => (
              <line
                key={i}
                x1={r.x * 0.47 + 9}
                y1={(r.y - 150) * 0.47 + 300}
                x2={r.x * 0.47 + 9}
                y2={((r.y - 150) * 0.47 + 300) + r.l * 0.5}
                stroke={VIOLET_HI}
                strokeWidth={0.8}
                opacity={r.o}
                style={{ animationDelay: `${r.d}s` }}
              />
            ))}
          </g>
        )}

        {/* cakrawala belakang: menutup ruang kosong langit seperti di video */}
        <g opacity={0.9}>
          {Array.from({ length: 21 }, (_, i) => {
            const x = -4 + i * 35
            const w = 22 + ((i * 7) % 13)
            const h = 64 + ((i * 53) % 158)
            const y = 436
            return (
              <g key={i}>
                <polygon
                  points={`${x},${y - h} ${x + w},${y - h} ${x + w + 7},${y - h - 3.5} ${x + 7},${y - h - 3.5}`}
                  fill="#2A1E5A"
                />
                <rect x={x} y={y - h} width={w} height={h} fill="#150F30" />
                {i % 4 === 0 && (
                  <rect x={x + 6} y={y - h + 14} width={5} height={4} fill={VIOLET_HI} opacity={0.5} />
                )}
              </g>
            )
          })}
        </g>

        {/* kota */}
        <g transform="translate(9 250) scale(0.47)">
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
              {b.beacon && (
                <>
                  <rect x={b.fx + b.w / 2 - 1} y={b.fy - b.h - 26} width={2} height={26} fill={VIOLET_HI} opacity={0.55} />
                  <circle cx={b.fx + b.w / 2} cy={b.fy - b.h - 26} r={2.2} fill="#FFFFFF" opacity={0.9} />
                </>
              )}
            </g>
          ))}
        </g>

        {/* globe */}
        <g>
          <g className={reduce ? undefined : 'lshm-rot'} style={{ transformOrigin: '566px 228px' }}>
            <circle cx={566} cy={228} r={58} fill="none" stroke="rgba(196,181,253,0.5)" strokeWidth={1} />
            <ellipse cx={566} cy={228} rx={58} ry={19} fill="none" stroke="rgba(196,181,253,0.28)" strokeWidth={0.8} />
            <ellipse
              cx={566}
              cy={228}
              rx={58}
              ry={19}
              fill="none"
              stroke="rgba(196,181,253,0.28)"
              strokeWidth={0.8}
              transform="rotate(60 566 228)"
            />
            <ellipse
              cx={566}
              cy={228}
              rx={58}
              ry={19}
              fill="none"
              stroke="rgba(196,181,253,0.28)"
              strokeWidth={0.8}
              transform="rotate(120 566 228)"
            />
          </g>
          {DOTS.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={VIOLET_HI} opacity={p.o * 0.7} />
          ))}
        </g>

        {/* rute */}
        <path d={ROUTE} fill="none" stroke="rgba(139,92,246,0.22)" strokeWidth={7} strokeLinecap="round" />
        <path d={ROUTE} fill="none" stroke={VIOLET_HI} strokeWidth={1.9} strokeLinecap="round" />
        {!reduce && (
          <circle r={3.6} fill="#F3EEFF">
            <animateMotion dur="9s" repeatCount="indefinite" path={ROUTE} />
          </circle>
        )}

        {/* inti */}
        <g>
          <circle cx={232} cy={318} r={112} fill="url(#lshmCore)" />
          <g className={reduce ? undefined : 'lshm-rot'} style={{ transformOrigin: '232px 318px' }}>
            <ellipse cx={232} cy={318} rx={104} ry={32} fill="none" stroke="rgba(196,181,253,0.34)" strokeWidth={1} strokeDasharray="3 9" />
            <ellipse cx={232} cy={318} rx={82} ry={82} fill="none" stroke="rgba(196,181,253,0.13)" strokeWidth={1} strokeDasharray="36 240" />
          </g>
          <g className={reduce ? undefined : 'lshm-rot-rev'} style={{ transformOrigin: '232px 318px' }}>
            <ellipse cx={232} cy={318} rx={92} ry={24} fill="none" stroke="rgba(167,139,250,0.4)" strokeWidth={1} />
          </g>

          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={focus === i ? 1 : 0} transform="translate(232 318) scale(0.82) translate(-232 -318)">
              {i === 0 && (
                <>
                  <circle cx={232} cy={318} r={34} fill="none" stroke={INK} strokeWidth={1.5} />
                  <ellipse cx={232} cy={318} rx={34} ry={12} fill="none" stroke={VIOLET_HI} strokeWidth={1} />
                  <ellipse cx={232} cy={318} rx={12} ry={34} fill="none" stroke={VIOLET_HI} strokeWidth={1} />
                  <circle cx={232} cy={318} r={3.4} fill={INK} />
                </>
              )}
              {i === 1 && (
                <>
                  <polygon points="232,292 265,311 265,349 232,368 199,349 199,311" fill="none" stroke={INK} strokeWidth={1.5} />
                  <polygon points="232,292 265,311 232,330 199,311" fill="none" stroke={VIOLET_HI} strokeWidth={1} />
                  <line x1={199} y1={311} x2={199} y2={349} stroke={VIOLET_HI} strokeWidth={0.9} />
                  <line x1={265} y1={311} x2={265} y2={349} stroke={VIOLET_HI} strokeWidth={0.9} />
                  <line x1={232} y1={330} x2={232} y2={368} stroke={VIOLET_HI} strokeWidth={0.9} />
                </>
              )}
              {i === 2 && (
                <>
                  <circle cx={232} cy={318} r={30} fill="none" stroke={INK} strokeWidth={5} opacity={0.9} />
                  <circle cx={232} cy={318} r={44} fill="none" stroke={VIOLET_HI} strokeWidth={1} strokeDasharray="4 8" />
                </>
              )}
              {i === 3 && (
                <>
                  <polygon points="232,290 267,313 267,352 232,375 197,352 197,313" fill="none" stroke={INK} strokeWidth={1.5} />
                  <polygon points="232,304 252,317 252,340 232,353 212,340 212,317" fill="none" stroke={VIOLET_HI} strokeWidth={1} />
                  <line x1={232} y1={330} x2={232} y2={375} stroke={VIOLET_HI} strokeWidth={0.9} />
                </>
              )}
            </g>
          ))}

          {!reduce && (
            <circle cx={232} cy={318} r={34} fill="none" stroke={VIOLET_HI} strokeWidth={1.2}>
              <animate attributeName="r" values="34;80" dur="3.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0" dur="3.8s" repeatCount="indefinite" />
            </circle>
          )}
        </g>

        {/* callout aktif */}
        <g>
          <rect x={30} y={142} width={252} height={50} fill="rgba(124,77,255,0.18)" stroke={VIOLET} strokeWidth={1.3} />
          <text x={42} y={162} fontFamily={MONO} fontSize={11} fill={VIOLET_HI} letterSpacing="2">
            {calloutLabel}
          </text>
          <text x={42} y={182} fontFamily={MONO} fontSize={16} fill={INK}>
            {calloutValue}
          </text>
          <line x1={150} y1={192} x2={232} y2={300} stroke="rgba(196,181,253,0.5)" strokeWidth={1} />
        </g>

        {/* keterangan langkah */}
        <g>
          <rect x={30} y={428} width={286} height={76} fill="rgba(6,4,12,0.84)" stroke="rgba(167,139,250,0.4)" />
          <text x={44} y={452} fontFamily={MONO} fontSize={13} fill={VIOLET_HI} letterSpacing="2.4">
            {`STEP ${focus + 1} / 4 · ${step.name}`}
          </text>
          <text x={44} y={472} fontFamily={MONO} fontSize={10} fill={DIM} letterSpacing="1.2">
            {step.sub}
          </text>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={44 + i * 62} y={488} width={56} height={3} fill={i <= focus ? VIOLET : 'rgba(167,139,250,0.22)'} />
          ))}
        </g>

        {state !== 'ready' && (
          <g>
            <rect x={P} y={124} width={W - P * 2} height={396} fill="rgba(6,4,12,0.55)" />
            <text
              x={W / 2}
              y={310}
              textAnchor="middle"
              fontFamily={MONO}
              fontSize={18}
              fill={VIOLET_HI}
              letterSpacing="3"
              className={state === 'loading' && !reduce ? 'lshm-blink' : undefined}
            >
              {state === 'loading' ? 'MENGHUBUNGKAN…' : 'DATA TIDAK TERSEDIA'}
            </text>
          </g>
        )}
      </g>

      <rect x={P} y={124} width={W - P * 2} height={396} fill="none" stroke={BORDER} strokeWidth={1} />

      {/* kartu langkah 2x2 */}
      <g>
        {STEPS.map((s, i) => {
          const cw = (W - P * 2 - 12) / 2
          const cx = P + (i % 2) * (cw + 12)
          const cy = 528 + Math.floor(i / 2) * 72
          const active = i === focus
          return (
            <g key={s.no}>
              <rect
                x={cx}
                y={cy}
                width={cw}
                height={62}
                fill={active ? 'rgba(124,77,255,0.14)' : 'rgba(11,7,22,0.6)'}
                stroke={active ? VIOLET : BORDER}
                strokeWidth={active ? 1.4 : 1}
              />
              <text x={cx + 12} y={cy + 18} fontFamily={MONO} fontSize={9} fill={active ? VIOLET_HI : DIM2} letterSpacing="1.4">
                {s.no}
              </text>
              <text x={cx + 12} y={cy + 38} fontFamily={SANS} fontSize={14} fontWeight={600} fill={active ? INK : 'rgba(237,232,255,0.55)'}>
                {s.name}
              </text>
              <text x={cx + cw - 12} y={cy + 52} textAnchor="end" fontFamily={MONO} fontSize={9} fill={active ? 'rgba(196,181,253,0.85)' : DIM2}>
                {s.sub}
              </text>
            </g>
          )
        })}
      </g>

      {/* ringkasan */}
      <g>
        <rect x={P} y={676} width={7} height={7} fill={VIOLET} />
        <text x={P + 14} y={684} fontFamily={MONO} fontSize={11} fill={VIOLET_TXT} letterSpacing="2.2">
          RINGKASAN · AGREGAT
        </text>
        <text x={W - P} y={684} textAnchor="end" fontFamily={MONO} fontSize={10} fill={DIM2} letterSpacing="1.4">
          {`${(uplink ?? '—').toUpperCase()}`}
        </text>

        {rows.map((r, i) => {
          const y = 716 + i * 40
          return (
            <g key={r.label}>
              <line x1={P} y1={y - 22} x2={W - P} y2={y - 22} stroke="rgba(150,130,255,0.16)" strokeWidth={1} />
              <text x={P} y={y} fontFamily={MONO} fontSize={12} fill={DIM} letterSpacing="1.2">
                {r.label}
              </text>
              <text x={W - P} y={y} textAnchor="end" fontFamily={MONO} fontSize={19} fill={r.accent ? DOWN : INK} fontWeight={600}>
                {r.value}
              </text>
            </g>
          )
        })}
      </g>

      {/* kaki */}
      <g>
        <line x1={P} y1={862} x2={W - P} y2={862} stroke={BORDER} strokeWidth={1} />
        <text x={P} y={880} fontFamily={MONO} fontSize={9} fill={DIM2} letterSpacing="1">
          MONITOR.MIKASA.ME · AGREGAT · {clock} WIT
        </text>
        <text x={W - P} y={880} textAnchor="end" fontFamily={MONO} fontSize={9} fill={DIM2} letterSpacing="1">
          {`${fmtInt(clients)} KLIEN`}
        </text>
      </g>
    </svg>
  )
}
