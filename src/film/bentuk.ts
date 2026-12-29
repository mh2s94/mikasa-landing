// Alat bantu bentuk: garis luar jadi bidang, benda berulang, dan peta pantulan.
import * as T from 'three'

/** baca garis luar (M L Q C Z) jadi kontur, dalam satuan panggung (1 = 100 m) */
export function shapes(d: string, scale = 0.01): T.Shape[] {
  const path = new T.ShapePath()
  for (const [, op, rest] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map((v) => parseFloat(v) * scale)
    if (op === 'M') path.moveTo(n[0], n[1])
    else if (op === 'L') path.lineTo(n[0], n[1])
    else if (op === 'Q') path.quadraticCurveTo(n[0], n[1], n[2], n[3])
    else if (op === 'C') path.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5])
  }
  // kontur terbesar = badan, yang di dalamnya = lubang
  const rings = path.subPaths.map((p) => ({ p, area: Math.abs(T.ShapeUtils.area(p.getPoints(8))) })).sort((a, b) => b.area - a.area)
  const out: T.Shape[] = []
  for (const { p } of rings) {
    const at = p.getPoints(8)[0]
    const home = out.find((s) => inside(at, s.getPoints(8)))
    if (home) home.holes.push(new T.Path().copy(p as unknown as T.Path))
    else {
      const s = new T.Shape()
      s.curves = p.curves
      s.autoClose = true
      out.push(s)
    }
  }
  return out
}

function inside(p: T.Vector2, ring: T.Vector2[]): boolean {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j]
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit
  }
  return hit
}

/** gambar lingkungan 360 derajat jadi peta pantulan; gambarnya menghadap ke depan di tengah */
export function environment(renderer: T.WebGLRenderer, image: CanvasImageSource & { width: number; height: number }): T.Texture {
  const w = 512, h = 256, copy = document.createElement('canvas')
  copy.width = w
  copy.height = h
  const pen = copy.getContext('2d', { willReadFrequently: true })!
  pen.drawImage(image, 0, 0, w, h)
  const px = pen.getImageData(0, 0, w, h).data, data = new Uint16Array(w * h * 4), one = T.DataUtils.toHalfFloat(1)
  const open = new Uint16Array(256)
  for (let i = 0; i < 256; i++) {
    const y = Math.pow(i / 255, 2.2)
    open[i] = T.DataUtils.toHalfFloat(Math.min(60, y / (1.0035 - y)))
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const from = (y * w + ((x + w / 4) % w)) * 4, to = ((h - 1 - y) * w + x) * 4
    data[to] = open[px[from]]
    data[to + 1] = open[px[from + 1]]
    data[to + 2] = open[px[from + 2]]
    data[to + 3] = one
  }
  const sky = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType)
  sky.mapping = T.EquirectangularReflectionMapping
  sky.magFilter = sky.minFilter = T.LinearFilter
  sky.needsUpdate = true
  const maker = new T.PMREMGenerator(renderer), made = maker.fromEquirectangular(sky)
  sky.dispose()
  maker.dispose()
  return made.texture
}

/** berkas bentuk ringkas (.bin, gzip): tiap bagian berisi titik Int16 (1/200 satuan), arah muka Int8, dan urutan segitiga Uint16 */
export async function unpack(packed: ArrayBuffer): Promise<T.BufferGeometry[]> {
  const raw = await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const size = new DataView(raw).getUint32(0, true)
  const parts = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, size))) as { v: number; i: number }[]
  const base = 4 + size
  let at = 0
  return parts.map(({ v, i }) => {
    const g = new T.BufferGeometry()
    const from = new Int16Array(raw.slice(base + at, base + at + v * 6)), pos = new Float32Array(v * 3)
    for (let k = 0; k < pos.length; k++) pos[k] = from[k] / 200
    at += v * 6
    g.setAttribute('position', new T.BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(raw.slice(base + at, base + at + v * 3)), 3, true))
    at += v * 3
    at += at % 2
    g.setIndex(new T.BufferAttribute(new Uint16Array(raw.slice(base + at, base + at + i * 2)), 1))
    at += i * 2
    return g
  })
}
