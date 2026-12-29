import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { About } from './components/About'
import { BotScene } from './components/BotScene'
import { Contact } from './components/Contact'
import { FilmView, type FilmHandle } from './components/FilmView'
import { Front } from './components/Front'
import { Menu } from './components/Menu'
import { Music } from './components/Music'
import { NetworkScene } from './components/NetworkScene'
import { useMotion } from './lib/motion'
import { useNetwork } from './lib/network'
import { usePager } from './lib/pager'

export default function App() {
  const motion = useMotion()
  const network = useNetwork()
  usePager(motion.on)
  const film = useRef<FilmHandle>(null)
  const [about, setAbout] = useState(false)

  // alamat seperti mikasa.me/#kontak: isi baru ada setelah React menyala, jadi gulirnya diulang di sini
  useLayoutEffect(() => {
    const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null
    if (target?.classList.contains('adegan')) window.scrollTo({ top: target.offsetTop, behavior: 'instant' })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.gerak = motion.on ? 'on' : 'off'
  }, [motion.on])

  const reveal = useCallback(() => {
    document.documentElement.dataset.siap = ''
  }, [])

  return (
    <>
      <FilmView ref={film} motion={motion.on} network={network.data} onReveal={reveal} />
      <main>
        <Front motion={motion} onAbout={() => setAbout(true)} />
        <NetworkScene network={network} />
        <Music hours={network.data?.hours ?? null} film={film} />
        <BotScene />
        <Contact />
      </main>
      <Menu />
      <About open={about} onClose={() => setAbout(false)} />
    </>
  )
}
