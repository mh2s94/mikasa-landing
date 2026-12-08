import type { NetworkData } from './showcase/Art'
import { fmtBytes, fmtInt, fmtPct } from './showcase/Art'
import type { NetworkState } from './useNetworkData'

type Props = { data: NetworkData | null; state: NetworkState }

export default function LiveStats({ data, state }: Props) {
  const traffic = (data?.traffic.days ?? [])
    .slice(-14)
    .reduce((sum, d) => sum + (d.total ?? 0), 0)

  const stats = [
    { label: 'Ketersediaan', sub: 'rata-rata 30 hari', value: fmtPct(data?.uptime.avg, 2) },
    {
      label: 'Perangkat aktif',
      sub: 'saat ini',
      value: data ? `${fmtInt(data.devices.up)}/${fmtInt(data.devices.total)}` : '—',
    },
    { label: 'Trafik', sub: '14 hari terakhir', value: data ? fmtBytes(traffic) : '—' },
    {
      label: 'Gangguan',
      sub: `${data?.outages.window_hours ?? 24} jam terakhir`,
      value: fmtInt(data?.outages.count),
    },
  ]

  return (
    <div className="mx-auto mb-10 max-w-5xl sm:mb-12">
      <div className="mb-3 flex items-center gap-2 text-sm text-[#D7E2EA]/70">
        <span
          className={`h-2 w-2 rounded-full ${
            state === 'ready' ? 'bg-emerald-400' : state === 'error' ? 'bg-[#FF6B4A]' : 'bg-[#D7E2EA]/40'
          }`}
          aria-hidden="true"
        />
        <span aria-live="polite">
          {state === 'ready'
            ? 'Data live Mikasa Wireless, diperbarui tiap 30 detik'
            : state === 'error'
              ? 'Data live sedang tidak bisa dimuat'
              : 'Memuat data live…'}
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-[#D7E2EA]/15 bg-[#D7E2EA]/[0.03] p-4 sm:p-5"
          >
            <dt className="text-sm text-[#D7E2EA]/70">{s.label}</dt>
            <dd className="mt-1 whitespace-nowrap text-2xl font-semibold tabular-nums text-[#D7E2EA] sm:text-3xl">
              {s.value}
            </dd>
            <dd className="mt-1 text-xs text-[#D7E2EA]/60">{s.sub}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
