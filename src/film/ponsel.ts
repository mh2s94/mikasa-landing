// Ponsel raksasa di atas awan. Layarnya memutar contoh percakapan dengan bot: kirim link, pilih, berkasnya datang.
// Ukuran dalam sentimeter, pusat di tengah ponsel, layar menghadap z.
import * as T from 'three'

const W = 512, H = 1092
const FONT = 'Manrope, system-ui, sans-serif'
type Pen = CanvasRenderingContext2D

const rounded = (w: number, h: number, r: number) => {
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r
  s.absarc(x, y, r, 0, Math.PI / 2, false)
  s.absarc(-x, y, r, Math.PI / 2, Math.PI, false)
  s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5, false)
  s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2, false)
  return s
}
/** bidang membulat yang gambarnya pas dari tepi ke tepi */
const face = (w: number, h: number, r: number) => {
  const g = new T.ShapeGeometry(rounded(w, h, r), 14), p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

// ---- gambar contoh, semuanya dibuat sendiri ----
type Art = (c: Pen, x: number, y: number, w: number, h: number) => void
const clip = (c: Pen, x: number, y: number, w: number, h: number, r: number, draw: () => void) => {
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.clip()
  draw()
  c.restore()
}
const sky = (top: string, mid: string, low: string, sun: [number, number, number], hills: string[]): Art => (c, x, y, w, h) => {
  const g = c.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, top)
  g.addColorStop(0.55, mid)
  g.addColorStop(1, low)
  c.fillStyle = g
  c.fillRect(x, y, w, h)
  const s = c.createRadialGradient(x + w * sun[0], y + h * sun[1], 0, x + w * sun[0], y + h * sun[1], h * sun[2] * 4)
  s.addColorStop(0, '#fffbe8')
  s.addColorStop(0.2, '#fff0c4')
  s.addColorStop(0.24, 'rgba(255,226,160,.55)')
  s.addColorStop(1, 'rgba(255,200,120,0)')
  c.fillStyle = s
  c.fillRect(x, y, w, h)
  hills.forEach((colour, i) => {
    c.fillStyle = colour
    c.beginPath()
    c.moveTo(x, y + h)
    for (let k = 0; k <= 40; k++) {
      const t = k / 40, v = Math.sin(t * 5 + i * 2.1) * 0.05 + Math.sin(t * 13 + i * 4.7) * 0.025 + Math.sin(t * 31 + i) * 0.008
      c.lineTo(x + w * t, y + h * (0.6 + i * 0.14 - v))
    }
    c.lineTo(x + w, y + h)
    c.fill()
  })
}
const cover: Art = (c, x, y, w, h) => {
  const g = c.createLinearGradient(x, y, x + w, y + h)
  g.addColorStop(0, '#16060a')
  g.addColorStop(1, '#5c0d12')
  c.fillStyle = g
  c.fillRect(x, y, w, h)
  for (let i = 15; i > 0; i--) {
    c.strokeStyle = `hsl(${4 + i * 2.6} 90% ${30 + i * 2.3}% / ${0.25 + i * 0.045})`
    c.lineWidth = w * 0.011
    c.beginPath()
    for (let a = 0; a <= 72; a++) {
      const t = (a / 72) * Math.PI * 2, r = w * (0.05 + i * 0.026) * (1 + 0.13 * Math.sin(t * 5 + i * 0.5) + 0.05 * Math.sin(t * 11 - i))
      c.lineTo(x + w / 2 + Math.cos(t) * r, y + h / 2 + Math.sin(t) * r)
    }
    c.closePath()
    c.stroke()
  }
}
const arts = {
  fajar: sky('#33508f', '#f09a5b', '#ffd9a0', [0.66, 0.5, 0.1], ['#7b4a6b', '#4a2c55', '#241a3d']),
  laut: sky('#0f5fae', '#58b7e8', '#d8f3ff', [0.3, 0.24, 0.08], ['#1c7fb4', '#0c5a8c', '#08395f']),
  malam: sky('#0a1030', '#27306b', '#6b4d8f', [0.72, 0.28, 0.06], ['#1d1c48', '#12122f', '#090a1d']),
  hutan: sky('#b9d9c4', '#8cc0a0', '#dfeed8', [0.5, 0.3, 0.08], ['#3f7f63', '#245a46', '#10362b']),
  sampul: cover,
}
const play = (c: Pen, x: number, y: number, r: number) => {
  c.fillStyle = 'rgba(8,12,24,.62)'
  c.beginPath()
  c.arc(x, y, r, 0, 7)
  c.fill()
  c.fillStyle = '#fff'
  c.beginPath()
  c.moveTo(x - r * 0.3, y - r * 0.44)
  c.lineTo(x + r * 0.5, y)
  c.lineTo(x - r * 0.3, y + r * 0.44)
  c.fill()
}

// ---- percakapan ----
interface Chat { link: string; ask: [string, string] | null; pick: number; size: number; done: string; note: string; h: number; draw(c: Pen, x: number, y: number, w: number, h: number): void }
const CHATS: Chat[] = [
  { link: 'youtube.com/watch?v=…', ask: ['Video', 'Audio'], pick: 0, size: 84, done: 'Video 1080p', note: '84 MB', h: 226, draw: (c, x, y, w, h) => { arts.fajar(c, x, y, w, h); play(c, x + w / 2, y + h / 2, 36) } },
  { link: 'Tautan album', ask: null, pick: 0, size: 312, done: '10 lagu, lengkap dengan cover', note: '312 MB', h: 330, draw: (c, x, y, w, h) => arts.sampul(c, x, y, w, h) },
  { link: 'tiktok.com/@…/photo', ask: null, pick: 0, size: 9, done: '4 foto', note: '9 MB', h: 330, draw: (c, x, y, w, h) => { const g = 6, a = (w - g) / 2, b = (h - g) / 2; arts.laut(c, x, y, a, b); arts.hutan(c, x + a + g, y, a, b); arts.malam(c, x, y + b + g, a, b); arts.fajar(c, x + a + g, y + b + g, a, b) } },
]
export const PUTARAN = 7.2
const ease = (t: number) => { const x = Math.min(1, Math.max(0, t)); return 1 - Math.pow(1 - x, 3) }

/** gambar layar pada detik ke-t */
export function paintScreen(c: Pen, t: number): void {
  const chat = CHATS[Math.floor(t / PUTARAN) % CHATS.length], u = t % PUTARAN
  const bg = c.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#0d1c33')
  bg.addColorStop(1, '#0a2a3c')
  c.fillStyle = bg
  c.fillRect(0, 0, W, H)
  c.textBaseline = 'middle'
  const out = 1 - ease((u - PUTARAN + 0.4) / 0.4)
  let y = 178
  const pop = (at: number, h: number, draw: (o: number) => void) => {
    const k = ease((u - at) / 0.36)
    if (u < at) return
    c.save()
    c.globalAlpha = k * out
    c.translate(0, (1 - k) * 34 - (1 - out) * 60)
    draw(y)
    c.restore()
    y += (h + 14) * k
  }
  const bubble = (x: number, top: number, w: number, h: number, colour: string) => {
    c.fillStyle = colour
    c.beginPath()
    c.roundRect(x, top, w, h, 26)
    c.fill()
  }
  // link dari pengguna
  c.font = `600 27px ${FONT}`
  const wide = c.measureText(chat.link).width + 52
  pop(0.25, 66, (o) => {
    bubble(W - 24 - wide, o, wide, 66, '#2f8cff')
    c.fillStyle = '#fff'
    c.fillText(chat.link, W - 24 - wide + 26, o + 34)
  })
  // balasan: pilihan format
  let next = 1.15
  if (chat.ask) {
    const press = u > 2.05 && u < 2.4
    pop(next, 138, (o) => {
      bubble(24, o, 372, 138, '#1b3350')
      c.fillStyle = '#fff'
      c.fillText('Mau diunduh sebagai?', 50, o + 38)
      chat.ask!.forEach((label, i) => {
        const on = i === chat.pick && u > 2.05
        c.fillStyle = on ? (press ? '#7df0c4' : '#46d6a0') : '#2a4a6e'
        c.beginPath()
        c.roundRect(44 + i * 170, o + 68, 160, 52, 16)
        c.fill()
        c.fillStyle = on ? '#06251a' : '#fff'
        c.textAlign = 'center'
        c.fillText(label, 124 + i * 170, o + 95)
        c.textAlign = 'left'
      })
    })
    next = 2.6
  }
  // kemajuan, lalu berkasnya
  const run = chat.ask ? 1.5 : 1.9, ready = next + run + 0.25
  const part = Math.min(1, Math.max(0, (u - next - 0.2) / run)), shown = part * part * (3 - 2 * part)
  if (u < ready) pop(next, 112, (o) => {
    bubble(24, o, 404, 112, '#1b3350')
    c.fillStyle = '#fff'
    c.fillText('Mengunduh', 50, o + 38)
    c.textAlign = 'right'
    c.fillStyle = '#8fd8ff'
    c.fillText(`${Math.round(shown * 100)}%`, 402, o + 38)
    c.textAlign = 'left'
    c.fillStyle = '#2a4a6e'
    c.beginPath()
    c.roundRect(50, o + 70, 352, 14, 7)
    c.fill()
    c.fillStyle = '#46d6a0'
    c.beginPath()
    c.roundRect(50, o + 70, Math.max(14, 352 * shown), 14, 7)
    c.fill()
  })
  else pop(ready, chat.h + 92, (o) => {
    bubble(24, o, 424, chat.h + 92, '#1b3350')
    clip(c, 34, o + 10, 404, chat.h, 18, () => chat.draw(c, 34, o + 10, 404, chat.h))
    c.fillStyle = '#fff'
    c.fillText(chat.done, 50, o + chat.h + 34, 372)
    c.font = `500 22px ${FONT}`
    c.fillStyle = '#9fb8d2'
    c.fillText(chat.note, 50, o + chat.h + 66)
    c.font = `600 27px ${FONT}`
  })
  // kepala dan kotak tulis menutupi isi yang bergeser
  c.fillStyle = '#10233e'
  c.fillRect(0, 0, W, 150)
  c.fillStyle = '#fff'
  c.font = `600 23px ${FONT}`
  c.fillText('20.00', 44, 40)
  c.beginPath()
  c.roundRect(W - 84, 29, 40, 21, 6)
  c.fill()
  const badge = c.createLinearGradient(30, 70, 96, 136)
  badge.addColorStop(0, '#5cf0c0')
  badge.addColorStop(1, '#1f9fd6')
  c.fillStyle = badge
  c.beginPath()
  c.arc(62, 104, 32, 0, 7)
  c.fill()
  c.strokeStyle = '#fff'
  c.lineWidth = 5
  c.lineCap = c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(62, 88)
  c.lineTo(62, 112)
  c.moveTo(51, 103)
  c.lineTo(62, 114)
  c.lineTo(73, 103)
  c.moveTo(48, 121)
  c.lineTo(76, 121)
  c.stroke()
  c.fillStyle = '#fff'
  c.font = `700 28px ${FONT}`
  c.fillText('Mikasa Downloader', 110, 92)
  c.fillStyle = '#8fb3d6'
  c.font = `500 22px ${FONT}`
  c.fillText(u > next && u < ready ? 'sedang mengirim berkas' : 'bot', 110, 124)
  c.fillStyle = '#10233e'
  c.fillRect(0, H - 116, W, 116)
  c.fillStyle = '#1b3350'
  c.beginPath()
  c.roundRect(24, H - 98, W - 118, 62, 31)
  c.fill()
  c.fillStyle = '#7f9dbd'
  c.font = `500 24px ${FONT}`
  c.fillText('Tempel link di sini', 54, H - 66)
  c.fillStyle = '#2f8cff'
  c.beginPath()
  c.arc(W - 54, H - 67, 31, 0, 7)
  c.fill()
  c.fillStyle = '#fff'
  c.beginPath()
  c.moveTo(W - 67, H - 80)
  c.lineTo(W - 37, H - 67)
  c.lineTo(W - 67, H - 54)
  c.lineTo(W - 61, H - 67)
  c.fill()
}

export function buildPhone() {
  const group = new T.Group()
  const metal = new T.MeshStandardMaterial({ color: 0xb9bec6, metalness: 1, roughness: 0.24 })
  const glass = new T.MeshPhysicalMaterial({ color: 0x050608, metalness: 0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 })
  const body = new T.Mesh(new T.ExtrudeGeometry(rounded(7.6, 15.9, 1.3), { depth: 0.52, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelOffset: -0.15, bevelSegments: 6, curveSegments: 20 }), metal)
  body.position.z = -0.41
  const front = new T.Mesh(face(7.3, 15.6, 1.16), glass)
  front.position.z = 0.262
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const pen = canvas.getContext('2d')!
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.anisotropy = 4
  const light = { value: 1.15 }
  const pane = new T.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: light.value })
  const screen = new T.Mesh(face(6.98, 14.88, 1.02), pane)
  screen.position.z = 0.27
  const hole = new T.Mesh(new T.CircleGeometry(0.17, 24), new T.MeshBasicMaterial({ color: 0x000000 }))
  hole.position.set(0, 7.02, 0.276)
  for (const [y, h] of [[3.4, 1.9], [1.1, 1.1]]) {
    const key = new T.Mesh(new T.BoxGeometry(0.16, h, 0.24), metal)
    key.position.set(3.82, y, -0.1)
    group.add(key)
  }
  // punggung: tiga lensa, terlihat saat ponsel diputar
  const island = new T.Mesh(new T.ExtrudeGeometry(rounded(3.1, 3.4, 0.8), { depth: 0.12, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3 }), metal)
  island.position.set(1.75, 5.7, -0.72)
  group.add(island)
  for (const [x, y] of [[1.05, 6.4], [1.05, 5.0], [2.45, 5.7]]) {
    const lens = new T.Mesh(new T.CylinderGeometry(0.56, 0.56, 0.2, 32).rotateX(Math.PI / 2), glass)
    lens.position.set(x, y, -0.82)
    group.add(lens)
  }
  const back = new T.Mesh(face(7.3, 15.6, 1.16), new T.MeshPhysicalMaterial({ color: 0x23425e, metalness: 0.2, roughness: 0.32, clearcoat: 0.6 }))
  back.rotation.y = Math.PI
  back.position.z = -0.565
  for (const o of [body, front, back]) o.castShadow = o.receiveShadow = true
  group.add(body, front, screen, hole, back)
  let drawn = -1
  /** perbarui layar, paling sering 20 kali per detik */
  const paint = (t: number) => {
    if (Math.abs(t - drawn) < 0.05) return
    drawn = t
    paintScreen(pen, t)
    texture.needsUpdate = true
  }
  return { group, paint, pane }
}

/** kartu berkas yang turun dari langit ke ponsel */
export function buildCards() {
  const group = new T.Group(), size = 1.0
  const body = new T.ExtrudeGeometry(rounded(size, size, 0.2), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelOffset: -0.02, bevelSegments: 3, curveSegments: 12 }).translate(0, 0, -0.07)
  const plate = face(size * 0.985, size * 0.985, 0.19)
  const rim = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.3 })
  const icon: Record<string, (c: Pen) => void> = {
    video: (c) => play(c, 128, 128, 46),
    lagu: (c) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(96, 172, 24, 19, -0.3, 0, 7); c.ellipse(168, 156, 24, 19, -0.3, 0, 7); c.fill(); c.lineWidth = 13; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(114, 170); c.lineTo(114, 88); c.lineTo(186, 70); c.lineTo(186, 154); c.stroke() },
    foto: () => undefined,
  }
  const cards = ([['fajar', 'video'], ['sampul', 'lagu'], ['laut', 'foto'], ['malam', 'video'], ['hutan', 'foto']] as const).map(([art, kind], i) => {
    const copy = document.createElement('canvas')
    copy.width = copy.height = 256
    const c = copy.getContext('2d')!
    arts[art](c, 0, 0, 256, 256)
    icon[kind](c)
    const map = new T.CanvasTexture(copy)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const card = new T.Group(), picture = new T.Mesh(plate, new T.MeshStandardMaterial({ map, roughness: 0.35, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.35 })), edge = new T.Mesh(body, rim)
    picture.position.z = 0.004
    edge.castShadow = picture.castShadow = true
    card.add(edge, picture)
    group.add(card)
    return { card, turn: i / 5 }
  })
  return { group, cards }
}
