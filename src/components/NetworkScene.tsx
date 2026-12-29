import { mail, MONITOR, VOUCHER } from '../data/site'
import { clock, headline, type NetworkState } from '../lib/network'
import { Icon, type IconName } from './icons'

const services: readonly { icon: IconName; text: string }[] = [
  { icon: 'tools', text: 'Pemasangan dan perawatan rutin' },
  { icon: 'pulse', text: 'Dipantau terus, masalah cepat ketahuan' },
  { icon: 'ticket', text: 'Voucher untuk akses Wi-Fi sementara' },
]

export function NetworkScene({ network }: { network: NetworkState }) {
  const { status, data } = network
  return (
    <section id="jaringan" className="adegan text-black" aria-labelledby="judul-jaringan">
      <div className="isi lebar:grid lebar:grid-cols-[1.08fr_1fr] lebar:items-center lebar:gap-16 lebar:pt-24 ceper:gap-8 ceper:pt-16">
        <div className="slot lebar:h-[72svh] ceper:h-[76svh]" data-slot="0.98" />
        <div className="relative grid gap-4 lebar:gap-6">
          <div aria-live="polite">
            <h2 id="judul-jaringan" className="text-3xl font-semibold leading-9 tracking-tight lebar:text-5xl besar:text-7xl ceper:text-3xl">
              {status === 'ready' ? headline(data) : status === 'loading' ? 'Memeriksa jaringan' : 'Jaringan Mikasa Wireless'}
            </h2>
            <p className="mt-2 max-w-prose text-base leading-6 lebar:text-xl lebar:leading-8 besar:mt-4 besar:text-2xl besar:leading-9 ceper:text-base ceper:leading-6">
              {status === 'ready' ? (
                <>
                  {data.clients !== null && `${data.clients} orang sedang terhubung. `}
                  {data.peak !== null && `Paling ramai pukul ${clock(data.peak)}, garis terpanjang di tepi cakram.`}
                </>
              ) : status === 'loading' ? (
                'Mengambil angka terbaru.'
              ) : (
                'Angka langsungnya sedang tidak terbaca di sini. Buka halaman status untuk melihatnya.'
              )}
            </p>
          </div>
          <ul className="grid gap-2 text-sm font-medium leading-5 lebar:text-base besar:gap-3 besar:text-xl ceper:hidden pendek:hidden">
            {services.map((s) => (
              <li key={s.icon} className="flex items-center gap-2">
                <Icon name={s.icon} />
                {s.text}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <a href={MONITOR} target="_blank" rel="noopener noreferrer" className="tekan flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-black px-4 text-base font-semibold text-white lebar:flex-none lebar:px-6">
              Lihat status
              <Icon name="arrow" className="size-4" />
            </a>
            <a href={VOUCHER} target="_blank" rel="noopener noreferrer" className="tekan flex h-12 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-white px-4 text-base font-semibold lebar:flex-none lebar:px-6">
              Cek voucher
            </a>
            <a href={mail('Minta pemasangan Wi-Fi')} className="tekan hidden h-12 items-center rounded-xl px-4 text-base font-semibold underline underline-offset-4 lebar:flex ceper:hidden">
              Minta pemasangan
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
