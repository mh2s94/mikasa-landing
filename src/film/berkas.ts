// Satu pintu untuk mengambil berkas film (gambar latar, peta pantulan, bentuk gitar).
const waiting = new Map<string, Promise<Blob>>()

const unduh = async (name: string): Promise<Blob> => {
  const reply = await fetch(`/media/film/${name}`)
  if (!reply.ok) throw new Error(`${name}: ${reply.status}`)
  return reply.blob()
}

/** unduh lebih dulu tanpa mengolahnya, supaya dunia berikutnya siap begitu diminta */
export function siapkan(names: readonly string[]): void {
  for (const name of names) {
    if (waiting.has(name)) continue
    const file = unduh(name)
    file.catch(() => waiting.delete(name)) // gagal: dicoba lagi saat benar-benar dibutuhkan
    waiting.set(name, file)
  }
}

export function ambil(name: string): Promise<Blob> {
  const ready = waiting.get(name)
  waiting.delete(name)
  return ready ?? unduh(name)
}

/** beri giliran ke layar di antara dua pekerjaan berat */
export const jeda = (ms = 0): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** gambar dibuka di luar jalur utama, jadi halaman tidak tersendat saat dunia berikutnya dimuat */
export async function gambar(name: string): Promise<ImageBitmap | HTMLImageElement> {
  const blob = await ambil(name)
  try {
    return await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  } catch {
    const image = new Image()
    const reader = new FileReader()
    await new Promise<void>((ok, no) => {
      image.onload = () => ok()
      image.onerror = () => no(new Error(`${name} tidak terbaca`))
      reader.onload = () => (image.src = reader.result as string)
      reader.readAsDataURL(blob)
    })
    return image
  }
}
