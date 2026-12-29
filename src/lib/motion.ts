// Gerak: mengikuti pengaturan perangkat, tetapi pengunjung boleh menyalakannya khusus untuk halaman ini.
import { useCallback, useState } from 'react'

const KEY = 'mikasa-gerak'

const saved = (): boolean => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export interface Motion {
  on: boolean
  /** perangkat meminta gerak dikurangi, jadi tombol "Nyalakan gerak" perlu ditawarkan */
  asked: boolean
  enable(): void
}

export function useMotion(): Motion {
  const [asked] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [forced, setForced] = useState(saved)
  const enable = useCallback(() => {
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      // penyimpanan diblokir: cukup untuk kunjungan ini
    }
    setForced(true)
  }, [])
  return { on: !asked || forced, asked: asked && !forced, enable }
}
