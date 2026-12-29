import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import type { Panggung } from '../film/panggung'
import type { Network } from '../lib/network'

const loading = import('../film/panggung') // diambil sejak awal, bersamaan dengan halaman

export type FilmHandle = Pick<Panggung, 'setPlayhead' | 'beat'>

interface Props {
  motion: boolean
  network: Network | null
  onReveal(): void
}

const WORLDS = ['fajar', 'biru', 'gua', 'siang', 'malam'] as const

/** Film tetap di belakang halaman: lima dunia, satu untuk tiap bagian. Murni hiasan; isinya juga ada sebagai teks di halaman. */
export const FilmView = forwardRef<FilmHandle, Props>(function FilmView({ motion, network, onReveal }, handle) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<Panggung | null>(null)
  const latest = useRef(network)
  const opened = useRef(false)

  useEffect(() => {
    const node = root.current!, scenes = Array.from(document.querySelectorAll<HTMLElement>('.adegan'))
    const abort = new AbortController()
    // skripnya sendiri gagal dimuat: gambar jadi, berganti menurut gulir, dan semua tulisan langsung tampil
    const plain = (error: unknown) => {
      console.warn('Film tidak termuat.', error)
      document.documentElement.dataset.flat = ''
      scenes.forEach((s) => s.setAttribute('data-tampil', ''))
      const show = () => (node.dataset.dunia = WORLDS[Math.max(0, scenes.filter((s) => s.offsetTop <= window.scrollY + window.innerHeight / 2).length - 1)])
      show()
      window.addEventListener('scroll', show, { passive: true, signal: abort.signal })
      onReveal()
    }
    loading
      .then(({ Panggung }) => {
        if (abort.signal.aborted) return
        const current = new Panggung({ root: node, canvas: node.querySelector('canvas')!, scenes, motion, opening: !opened.current, onReveal })
        opened.current = true
        stage.current = current
        feed(current, latest.current)
        return current.start()
      })
      .catch(plain)
    return () => {
      abort.abort()
      stage.current?.destroy()
      stage.current = null
    }
  }, [motion, onReveal])

  useEffect(() => {
    latest.current = network
    if (stage.current) feed(stage.current, network)
  }, [network])

  useImperativeHandle(handle, () => ({
    setPlayhead: (at) => stage.current?.setPlayhead(at),
    beat: (power) => stage.current?.beat(power),
  }))

  return (
    <div ref={root} className="film" aria-hidden="true" key={String(motion)}>
      {WORLDS.map((w) => <i key={w} className={`gambar-${w}`} />)}
      <canvas />
    </div>
  )
})

function feed(stage: Panggung, network: Network | null): void {
  if (!network) return
  stage.setNetwork(network.up, network.total, network.clients ?? 0)
  if (network.hours) stage.setHours(network.hours)
}
