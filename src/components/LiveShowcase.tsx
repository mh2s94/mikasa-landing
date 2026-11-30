import { useEffect, useState } from 'react'
import Art, { type NetworkData } from './showcase/Art'
import ArtMobile from './showcase/ArtMobile'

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

export default function LiveShowcase() {
  const reduce = usePrefersReducedMotion()
  const narrow = useIsNarrow()
  const [data, setData] = useState<NetworkData | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [focus, setFocus] = useState(0)
  const clock = useClock(data?.timezone ?? 'Asia/Jayapura')

  useEffect(() => {
    let alive = true

    const load = async () => {
      try {
        const res = await fetch('/api/showcase.php', { headers: { accept: 'application/json' } })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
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
