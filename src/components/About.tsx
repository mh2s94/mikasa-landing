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
      <div className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-3xl bg-krem px-5 pb-8 lebar:inset-x-auto lebar:bottom-auto lebar:left-1/2 lebar:top-1/2 lebar:w-[680px] lebar:-translate-x-1/2 lebar:-translate-y-1/2 lebar:max-h-[92dvh] lebar:rounded-3xl lebar:px-10 lebar:pb-10">
        <div className="sticky top-0 z-isi -mx-5 flex items-center justify-between bg-krem px-5 pb-2 pt-3 lebar:-mx-10 lebar:px-10 lebar:pt-6">
          <p className="text-sm font-medium">Tentang saya</p>
          <button type="button" onClick={onClose} className="tekan -mr-1 grid size-12 place-items-center rounded-full bg-black text-white" aria-label="Tutup">
            <Icon name="close" />
          </button>
        </div>
        <h2 id="judul-tentang" className="mt-2 text-3xl font-semibold leading-9 tracking-tight lebar:text-4xl lebar:leading-10">{about.lead}</h2>
        {about.body.map((text) => (
          <p key={text} className="mt-3 max-w-prose text-base leading-6">{text}</p>
        ))}
        <dl className="mt-6 grid gap-4 lebar:grid-cols-3 lebar:gap-6">
          {about.points.map((p) => (
            <div key={p.title}>
              <dt className="text-base font-semibold leading-6">{p.title}</dt>
              <dd className="mt-1 text-sm leading-5 text-black/75">{p.body}</dd>
            </div>
          ))}
        </dl>
        <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="tekan mt-6 flex h-12 items-center justify-center gap-2 rounded-xl bg-black px-4 text-base font-semibold text-white lebar:w-max lebar:px-6">
          <Icon name="telegram" />
          Kirim pesan di Telegram
        </a>
      </div>
    </dialog>
  )
}
