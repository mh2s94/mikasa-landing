// Angka langsung dari /api/showcase.php (same-origin, hanya angka agregat).
import { useEffect, useState } from 'react'

export interface Network {
  total: number
  up: number
  down: number
  clients: number | null
  /** tinggi 0..1 untuk tiap jam, 0 = tengah malam; null bila belum ada datanya */
  hours: number[] | null
  peak: number | null
}

export type NetworkState = { status: 'loading' | 'failed'; data: null } | { status: 'ready'; data: Network }

const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : 0)
const part = (v: unknown, key: string): unknown => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>)[key] : undefined)

/** Balasan tidak dipercaya begitu saja: tiap angka diperiksa, sisanya dibuang. */
export function readNetwork(raw: unknown): Network | null {
  if (part(raw, 'ok') !== true) return null
  const devices = part(raw, 'devices')
  const total = count(part(devices, 'total'))
  if (total === 0) return null
  const list = part(part(raw, 'busy'), 'hours')
  const values = Array.isArray(list) && list.length === 24 ? list.map((v) => (typeof v === 'number' && v >= 0 ? v : 0)) : []
  const top = Math.max(0, ...values)
  const peak = part(part(raw, 'busy'), 'peak_hour')
  const clients = part(part(raw, 'clients'), 'total')
  return {
    total,
    up: Math.min(total, count(part(devices, 'up'))),
    down: Math.min(total, count(part(devices, 'down'))),
    clients: typeof clients === 'number' && clients >= 0 ? Math.round(clients) : null,
    hours: top > 0 ? values.map((v) => v / top) : null,
    peak: typeof peak === 'number' && Number.isInteger(peak) && peak >= 0 && peak < 24 ? peak : null,
  }
}

/** Kalimat status, dari yang paling penting. */
export function headline({ total, up, down }: Network): string {
  if (down > 0) return `${down} dari ${total} titik padam`
  if (up < total) return `${up} dari ${total} titik menyala`
  return `Semua ${total} titik menyala`
}

export const clock = (hour: number): string => `${String(hour).padStart(2, '0')}.00`

const EVERY = 30_000

export function useNetwork(): NetworkState {
  const [state, setState] = useState<NetworkState>({ status: 'loading', data: null })
  useEffect(() => {
    const abort = new AbortController()
    const load = async () => {
      if (document.hidden) return
      try {
        const reply = await fetch('/api/showcase.php', { headers: { accept: 'application/json' }, signal: abort.signal })
        const data = reply.ok ? readNetwork(await reply.json()) : null
        if (!data) throw new Error('kosong')
        setState({ status: 'ready', data })
      } catch {
        // angka terakhir yang benar tetap ditampilkan; galat hanya bila belum pernah berhasil
        if (!abort.signal.aborted) setState((s) => (s.status === 'ready' ? s : { status: 'failed', data: null }))
      }
    }
    void load()
    const timer = window.setInterval(load, EVERY)
    document.addEventListener('visibilitychange', load, { signal: abort.signal })
    return () => {
      abort.abort()
      window.clearInterval(timer)
    }
  }, [])
  return state
}
