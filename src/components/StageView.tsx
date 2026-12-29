import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { css, DAWN, DAY, DUSK, GLARE, MINT, skyGradient, sunGradient } from '../stage/palette'
import { Stage } from '../stage/stage'

export type StageHandle = Pick<Stage, 'setPlayhead' | 'beat' | 'drop'>

interface Props {
  motion: boolean
  hours: readonly number[] | null
  onReveal(): void
}

/** Panggung tetap di belakang halaman: langit, nama, tanah, dan cakram. Murni hiasan; isinya juga ada sebagai teks di halaman. */
export const StageView = forwardRef<StageHandle, Props>(function StageView({ motion, hours, onReveal }, handle) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const opened = useRef(false)

  useEffect(() => {
    const node = root.current!
    const pick = <T extends HTMLElement>(name: string) => node.querySelector<T>(`[data-lapis="${name}"]`)!
    const current = new Stage(
      {
        root: node,
        canvas: pick<HTMLCanvasElement>('kanvas'),
        dawn: pick('pagi'),
        day: pick('siang'),
        mint: pick('mint'),
        dusk: pick('senja'),
        glare: pick('silau'),
        sun: pick('surya'),
        name: pick('nama'),
        ground: pick('tanah'),
        glass: pick('kaca'),
        metal: pick('logam'),
      },
      { scenes: Array.from(document.querySelectorAll<HTMLElement>('.adegan')), motion, opening: !opened.current, onReveal },
    )
    opened.current = true
    stage.current = current
    void current.start()
    return () => current.destroy()
  }, [motion, onReveal])

  useEffect(() => {
    if (hours) stage.current?.setHours(hours)
  }, [hours, motion])

  useImperativeHandle(handle, () => ({
    setPlayhead: (at) => stage.current?.setPlayhead(at),
    beat: (power) => stage.current?.beat(power),
    drop: (x, y) => stage.current?.drop(x, y),
  }))

  return (
    <div ref={root} className="panggung" aria-hidden="true" key={String(motion)}>
      <div data-lapis="pagi" className="langit" style={{ backgroundImage: skyGradient(DAWN) }} />
      <div data-lapis="siang" className="langit" style={{ backgroundImage: skyGradient(DAY) }} />
      <div data-lapis="mint" className="langit" style={{ backgroundImage: skyGradient(MINT) }} />
      <div data-lapis="senja" className="langit" style={{ backgroundImage: skyGradient(DUSK) }} />
      <div data-lapis="silau" className="silau" style={{ backgroundColor: css(GLARE) }} />
      <div data-lapis="surya" className="surya" style={{ backgroundImage: sunGradient() }} />
      <div data-lapis="nama" className="nama">
        <span>Mauliyadi</span>
        <span>Hamsa</span>
      </div>
      <div data-lapis="tanah" className="tanah" />
      <div data-lapis="kaca" className="cadangan" style={{ backgroundImage: 'url(/media/cakram/kaca.webp)' }} />
      <div data-lapis="logam" className="cadangan" style={{ backgroundImage: 'url(/media/cakram/logam.webp)' }} />
      <canvas data-lapis="kanvas" />
    </div>
  )
})
