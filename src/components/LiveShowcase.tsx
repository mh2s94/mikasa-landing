import { useEffect, useState } from 'react'
import Art, { type NetworkData } from './showcase/Art'
import ArtMobile from './showcase/ArtMobile'
import type { NetworkState } from './useNetworkData'

/**
 * LiveShowcase — poster HUD data jaringan Mikasa.
 *
 * Komponen ini hanya mengurus data dan waktu; seluruh gambar ada di Art.
 * Sumber data: /api/showcase.php (same-origin) yang hanya mengembalikan
 * angka agregat — tanpa nama perangkat, SSID, MAC, atau IP.
 */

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

function useClock(timezone: string) {
  const [label, setLabel] = useState('--:--:--')
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      try {
        setLabel(
          new Intl.DateTimeFormat('id-ID', {
            timeZone: timezone || 'Asia/Jayapura',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }).format(now),
        )
      } catch {
        setLabel(now.toTimeString().slice(0, 8))
      }
    }
    tick()
    const t = window.setInterval(tick, 1000)
    return () => window.clearInterval(t)
  }, [timezone])
  return label
}

function useIsNarrow() {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const q = window.matchMedia('(max-width: 1023px)')
    const update = () => setNarrow(q.matches)
    update()
    q.addEventListener('change', update)
    return () => q.removeEventListener('change', update)
  }, [])
  return narrow
}

type LiveShowcaseProps = { data: NetworkData | null; state: NetworkState }

export default function LiveShowcase({ data, state }: LiveShowcaseProps) {
  const reduce = usePrefersReducedMotion()
  const narrow = useIsNarrow()
  const [focus, setFocus] = useState(0)
  const clock = useClock(data?.timezone ?? 'Asia/Jayapura')

  // giliran metrik: 0 perangkat, 1 uptime, 2 trafik, 3 jam sibuk
  useEffect(() => {
    if (reduce || state !== 'ready') return
    const t = window.setInterval(() => setFocus((f) => (f + 1) % 4), 6000)
    return () => window.clearInterval(t)
  }, [reduce, state])

  if (narrow) {
    return <ArtMobile data={data} clock={clock} focus={focus} reduce={reduce} state={state} />
  }

  return <Art data={data} clock={clock} focus={focus} reduce={reduce} state={state} />
}
