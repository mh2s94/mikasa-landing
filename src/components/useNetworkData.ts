import { useEffect, useState } from 'react'
import type { NetworkData } from './showcase/Art'

export type NetworkState = 'loading' | 'ready' | 'error'

/** Ambil angka agregat jaringan dari /api/showcase.php, segarkan tiap 30 detik. */
export function useNetworkData() {
  const [data, setData] = useState<NetworkData | null>(null)
  const [state, setState] = useState<NetworkState>('loading')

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

  return { data, state }
}
