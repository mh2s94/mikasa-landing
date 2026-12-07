import { useEffect, useState } from 'react'

/** Bentuk jawaban /api/showcase.php: hanya angka agregat, tanpa identitas perangkat. */
export type NetworkData = {
  ok: boolean
  generated_at: number
  timezone: string
  devices: { total: number; up: number; down: number; unknown: number }
  uptime: { avg: number | null }
  traffic: { days: Array<{ date: string; total: number | null; partial: boolean }> }
  busy: { peak_hour: number | null }
  outages: { count: number; window_hours: number }
  clients: { total: number | null }
}

export type NetworkState = { status: 'loading' | 'ready' | 'error'; data: NetworkData | null }

export function useNetwork(intervalMs = 30000): NetworkState {
  const [state, setState] = useState<NetworkState>({ status: 'loading', data: null })

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const res = await fetch('/api/showcase.php', { headers: { accept: 'application/json' } })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = (await res.json()) as NetworkData
        if (!alive) return
        if (json?.ok) setState({ status: 'ready', data: json })
        else setState((s) => (s.data ? s : { status: 'error', data: null }))
      } catch {
        if (alive) setState((s) => (s.data ? s : { status: 'error', data: null }))
      }
    }
    load()
    const t = window.setInterval(load, intervalMs)
    return () => {
      alive = false
      window.clearInterval(t)
    }
  }, [intervalMs])

  return state
}

export const fmtInt = (n: number | null | undefined) => (n == null ? '—' : n.toLocaleString('id-ID'))
export const fmtPct = (n: number | null | undefined) => (n == null ? '—' : `${n.toFixed(1).replace('.', ',')}%`)

export function fmtBytes(bytes: number | null | undefined): string {
  if (bytes == null) return '—'
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let v = bytes
  let i = 0
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i += 1
  }
  return `${v >= 100 || i === 0 ? Math.round(v) : v.toFixed(1).replace('.', ',')} ${units[i]}`
}
