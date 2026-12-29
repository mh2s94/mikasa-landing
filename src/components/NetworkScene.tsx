import type { CSSProperties } from 'react'
import { mail, MONITOR, VOUCHER } from '../data/site'
import { clock, headline, type Network, type NetworkState } from '../lib/network'
import { Icon, type IconName } from './icons'
import { judul, lead, Points, Scene, step } from './Scene'

const services: readonly { icon: IconName; text: string }[] = [
  { icon: 'tools', text: 'Pemasangan dan perawatan rutin' },
  { icon: 'pulse', text: 'Dipantau terus, masalah cepat ketahuan' },
  { icon: 'ticket', text: 'Voucher untuk akses Wi-Fi sementara' },
]

/** orang yang sedang terhubung, dan keramaian rata-rata tiap jam */
function Busy({ data }: { data: Network }) {
  const { clients, hours, peak } = data
  if (clients === null && !hours) return null
  return (
    <div className="naik flex items-end gap-5 lebar:gap-8" style={step(1)}>
      {clients !== null && (
        <p className="shrink-0 text-sm font-semibold leading-5 text-white/90 lebar:text-base">
          <span className="block text-5xl font-bold leading-none tracking-tighter text-white lebar:text-7xl ceper:text-4xl pendek:text-4xl">{clients}</span>
          <span className="mt-1 block">orang terhubung</span>
        </p>
      )}
      {hours && (
        <div className="min-w-0 flex-1 lebar:max-w-sm">
          <div className="flex h-12 items-end gap-[3px] lebar:h-16 ceper:h-9 pendek:h-9" aria-hidden="true">
            {hours.map((v, h) => (
              <span key={h} className={`batang flex-1 rounded-sm ${h === peak ? 'bg-emas' : 'bg-white/55'}`} style={{ height: `${Math.max(8, v * 100)}%`, '--j': h } as CSSProperties} />
            ))}
          </div>
          <p className="mt-1 whitespace-nowrap text-sm font-semibold leading-5 text-white/90 lebar:text-base">{peak !== null ? `Paling ramai pukul ${clock(peak)}` : 'Keramaian tiap jam'}</p>
        </div>
      )}
    </div>
  )
}

export function NetworkScene({ network }: { network: NetworkState }) {
  const { status, data } = network
  return (
    <Scene id="jaringan" side="kiri">
      <div className="naik" aria-live="polite">
        <h2 id="judul-jaringan" className={judul}>
          {status === 'ready' ? headline(data) : status === 'loading' ? 'Memeriksa jaringan' : 'Jaringan Mikasa Wireless'}
        </h2>
        {status !== 'ready' && (
          <p className={lead}>{status === 'loading' ? 'Mengambil angka terbaru.' : 'Angka langsungnya sedang tidak terbaca di sini. Buka halaman status untuk melihatnya.'}</p>
        )}
      </div>
      {data && <Busy data={data} />}
      <Points items={services} i={2} />
      <div className="naik flex flex-wrap gap-2" style={step(3)}>
        <a href={MONITOR} target="_blank" rel="noopener noreferrer" className="tekan tombol tombol-putih flex-1 lebar:flex-none">
          Lihat status
          <Icon name="arrow" className="panah size-5" />
        </a>
        <a href={VOUCHER} target="_blank" rel="noopener noreferrer" className="tekan tombol tombol-gelap flex-1 lebar:flex-none">
          Cek voucher
        </a>
        <a href={mail('Minta pemasangan Wi-Fi')} className="tekan hidden h-14 items-center rounded-full px-4 text-base font-bold underline decoration-2 underline-offset-8 lebar:flex ceper:hidden">
          Minta pemasangan
        </a>
      </div>
    </Scene>
  )
}
