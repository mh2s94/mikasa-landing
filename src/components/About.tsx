import { useEffect, useRef } from 'react'
import { about, TELEGRAM } from '../data/site'
import { Icon } from './icons'

export function About({ open, onClose }: { open: boolean; onClose(): void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const node = dialog.current!
    if (open && !node.open) node.showModal()
    if (!open && node.open) node.close()
  }, [open])

  return (
    <dialog ref={dialog} className="lembar" aria-labelledby="judul-tentang" onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[32px] bg-malam px-5 pb-8 ring-1 ring-white/15 lebar:inset-x-auto lebar:bottom-auto lebar:left-1/2 lebar:top-1/2 lebar:w-[720px] lebar:-translate-x-1/2 lebar:-translate-y-1/2 lebar:max-h-[92dvh] lebar:rounded-[32px] lebar:px-10 lebar:pb-10">
        <div className="sticky top-0 z-isi -mx-5 flex items-center justify-between bg-malam px-5 pb-2 pt-4 lebar:-mx-10 lebar:px-10 lebar:pt-6">
          <p className="text-base font-bold">Tentang saya</p>
          <button type="button" onClick={onClose} className="tekan -mr-1 grid size-12 place-items-center rounded-full bg-white text-black" aria-label="Tutup">
            <Icon name="close" />
          </button>
        </div>
        <h2 id="judul-tentang" className="mt-2 text-3xl font-bold leading-9 tracking-tight lebar:text-4xl lebar:leading-[1.1]">{about.lead}</h2>
        {about.body.map((text) => (
          <p key={text} className="mt-3 max-w-prose text-base leading-6 text-white/90">{text}</p>
        ))}
        <dl className="mt-6 grid gap-4 lebar:grid-cols-3 lebar:gap-6">
          {about.points.map((p) => (
            <div key={p.title}>
              <dt className="text-base font-bold leading-6">{p.title}</dt>
              <dd className="mt-1 text-sm leading-5 text-white/80">{p.body}</dd>
            </div>
          ))}
        </dl>
        <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="tekan tombol tombol-putih mt-6 lebar:w-max">
          <Icon name="telegram" />
          Kirim pesan di Telegram
        </a>
      </div>
    </dialog>
  )
}
