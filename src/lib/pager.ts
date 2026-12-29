// Satu gerakan, satu adegan. Di layar sentuh ini sudah diurus CSS scroll snap; di sini untuk roda tetikus, trackpad, dan papan ketik:
// setelah gulir berhenti di antara dua adegan, halaman melanjutkan ke adegan berikutnya searah gerakan tadi.
import { useEffect } from 'react'

const SETTLE = 130 // ms tanpa gulir sebelum dilanjutkan
const NUDGE = 24 // geseran lebih kecil dari ini dianggap tidak sengaja

export function usePager(motion: boolean): void {
  useEffect(() => {
    const abort = new AbortController()
    const { signal } = abort
    const scenes = Array.from(document.querySelectorAll<HTMLElement>('.adegan'))
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')
    let timer = 0
    let from = window.scrollY
    /** tujuan yang sudah dipilih (menu, fokus, atau lanjutan); diingat sampai tercapai, walau gulirnya sempat tersendat */
    let goal: number | null = null

    const go = (top: number, behavior: ScrollBehavior = motion ? 'smooth' : 'instant') => {
      goal = top
      window.scrollTo({ top, behavior })
    }

    const settle = () => {
      if (!mouse.matches) return
      const y = window.scrollY, view = window.innerHeight
      if (goal !== null) {
        if (Math.abs(y - goal) > 2 && goal <= document.documentElement.scrollHeight - view) return go(goal)
        goal = null
        from = y
        return
      }
      // diam di awal adegan, atau di dalam adegan yang lebih tinggi dari layar: biarkan
      if (scenes.some((s) => y >= s.offsetTop - 2 && y <= s.offsetTop + Math.max(0, s.offsetHeight - view) + 2)) return void (from = y)
      const moved = y - from
      const before = scenes.filter((s) => s.offsetTop < y).pop(), after = scenes.find((s) => s.offsetTop > y)
      const forward = Math.abs(moved) > NUDGE ? moved > 0 : moved < 0 // geseran kecil: kembali ke tempat semula
      const target = forward ? after : before
      if (target) go(target.offsetTop)
    }

    window.addEventListener(
      'scroll',
      () => {
        window.clearTimeout(timer)
        timer = window.setTimeout(settle, SETTLE)
      },
      { passive: true, signal },
    )
    // gerakan baru dari pengunjung membatalkan tujuan sebelumnya
    for (const type of ['wheel', 'touchstart', 'keydown'] as const) window.addEventListener(type, () => (goal = null), { passive: true, signal, capture: true })
    document.addEventListener(
      'click',
      (e) => {
        const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
        const scene = link && scenes.find((s) => `#${s.id}` === link.hash)
        if (scene) goal = scene.offsetTop
      },
      { signal },
    )
    // fokus dari papan ketik: bawa adegannya ke layar, jangan hanya tombolnya
    document.addEventListener(
      'focusin',
      (e) => {
        const target = e.target as HTMLElement
        const scene = target.closest<HTMLElement>('.adegan')
        if (scene && target.matches(':focus-visible')) go(scene.offsetTop, 'instant')
      },
      { signal },
    )
    return () => {
      abort.abort()
      window.clearTimeout(timer)
    }
  }, [motion])
}
