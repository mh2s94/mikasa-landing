// Lima dunia: latar, cahaya, dan benda di masing-masing tempat berhenti.
import * as T from 'three'
import type { Film, Lens, Plate } from './film'
import { environment, unpack } from './bentuk'
import { ambil, gambar, jeda } from './berkas'
import { buildGuitar } from './gitar'
import { buildTitle } from './huruf'
import { buildNet, buildSignal, buildTower } from './menara'
import { buildPlane, buildTrail } from './pesawat'
import { buildCards, buildPhone, PUTARAN } from './ponsel'

const RAD = Math.PI / 180
export const JARAK = 7
type Rgb = readonly [number, number, number]
interface Lamp { from: Rgb; colour: Rgb; power: number }

/** semua yang berubah tiap bingkai */
export interface Frame {
  t: number
  dt: number
  /** detik sejak dunia ini terlihat */
  age: number
  motion: boolean
  /** seretan jari: putaran benda, radian */
  spin: number
  lean: number
  huruf: number
  ratio: number
  height: number
}

export interface Look {
  name: string
  /** jendela gambar latar untuk layar tegak dan layar lebar: tengah, lebar, bawah, atas (derajat) */
  tall: readonly [number, number, number, number]
  wide: readonly [number, number, number, number]
  /** ukuran benda di jarak JARAK: lebar, tinggi, dan tinggi pusatnya dari mata kamera */
  box: { w: number; h: number; cy: number }
  key: Lamp
  fill: Lamp
  back: Lamp
  shadow: number
  /** kuat pantulan langit di benda */
  sky?: number
  /** warna awan yang ditembus saat meninggalkan atau memasuki dunia ini */
  mist: { light: Rgb; shade: Rgb }
  /** shade = pengali cahaya di sisi tempat tulisan */
  grade: { bloom: number; saturation: number; vignette: number; shade: Rgb }
  /** seberapa jauh di atas dan di bawah batas benda teduhnya mulai dan penuh, dalam tinggi layar */
  soft?: readonly [number, number]
  /** di layar lebar: sisi tulisannya */
  text: 'bawah' | 'kiri' | 'kanan'
  stars?: Rgb
  /** benda bisa diputar penuh dengan jari; selain itu kameranya yang bergeser */
  turns?: boolean
}

const dir = (az: number, el: number): Rgb => [Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), -Math.cos(az * RAD) * Math.cos(el * RAD)]

export const LOOKS: readonly Look[] = [
  {
    name: 'fajar', text: 'bawah', soft: [0.09, 0.05], tall: [-0.9, 40, -38, 24], wide: [-0.9, 56, -16, 14], box: { w: 3.06, h: 1.51, cy: 0.235 },
    key: { from: dir(4, 4.2), colour: [12, 5.92, 1.94], power: 0.52 }, fill: { from: [-1, 0.6, 2], colour: [0.6, 0.72, 1], power: 0.25 }, back: { from: [0, 1, -1], colour: [1, 0.8, 0.6], power: 0 }, shadow: 1.7,
    mist: { light: [1.25, 0.86, 0.6], shade: [0.2, 0.22, 0.36] }, grade: { bloom: 0.07, saturation: 1.28, vignette: 0.3, shade: [0.22, 0.26, 0.4] },
  },
  {
    name: 'biru', text: 'kanan', soft: [0.09, 0.07], tall: [0, 40, -46, 26], wide: [14, 84, -28, 30], box: { w: 2.5, h: 3.42, cy: 0.98 },
    key: { from: dir(-20, 14), colour: [1, 0.62, 0.42], power: 1.5 }, fill: { from: [1, 0.8, 2], colour: [0.6, 0.66, 1], power: 0.35 }, back: { from: [0, 1, -1], colour: [1, 0.8, 0.6], power: 0 }, shadow: 1.95,
    mist: { light: [0.62, 0.42, 0.7], shade: [0.13, 0.09, 0.26] }, grade: { bloom: 0.1, saturation: 1.22, vignette: 0.35, shade: [0.2, 0.18, 0.36] },
  },
  {
    name: 'gua', text: 'kiri', tall: [0, 40, -46, 26], wide: [-14, 84, -28, 30], box: { w: 2.3, h: 3.1, cy: 0.86 }, turns: true,
    sky: 0.6, key: { from: dir(170, 74), colour: [1, 0.93, 0.86], power: 1.8 }, fill: { from: [-3, -2.5, 4], colour: [1, 0.12, 0.04], power: 3 }, back: { from: [2.5, 3, -4], colour: [1, 0.95, 0.9], power: 2 }, shadow: 1.8,
    mist: { light: [0.5, 0.07, 0.03], shade: [0.05, 0.004, 0.003] }, grade: { bloom: 0.09, saturation: 1.18, vignette: 0.42, shade: [0.2, 0.16, 0.16] },
  },
  {
    name: 'siang', text: 'kanan', soft: [0.12, 0.06], tall: [0, 40, -46, 26], wide: [14, 84, -28, 30], box: { w: 3.0, h: 2.95, cy: 0.98 }, turns: true,
    key: { from: dir(66, 17), colour: [17.2, 12.7, 8.6], power: 0.34 }, fill: { from: [-1, 0.8, 2], colour: [0.75, 0.86, 1], power: 0.7 }, back: { from: [0, 1, -1], colour: [1, 1, 1], power: 0 }, shadow: 1.8,
    mist: { light: [1.05, 1.02, 0.98], shade: [0.2, 0.32, 0.55] }, grade: { bloom: 0.05, saturation: 1.3, vignette: 0.28, shade: [0.08, 0.14, 0.28] },
  },
  {
    name: 'malam', text: 'bawah', tall: [0, 40, -46, 26], wide: [0, 84, -28, 30], box: { w: 2.9, h: 2.3, cy: 1.12 },
    key: { from: [-2.6, 2.6, 4], colour: [0.8, 0.9, 1.15], power: 2.6 }, fill: { from: dir(-9, 16), colour: [0.75, 0.9, 1.25], power: 5 }, back: { from: [3, -2, 1], colour: [1, 0.62, 0.36], power: 0.7 }, shadow: 1.75,
    mist: { light: [0.34, 0.45, 0.72], shade: [0.03, 0.05, 0.12] }, grade: { bloom: 0.1, saturation: 1.2, vignette: 0.4, shade: [0.3, 0.32, 0.42] }, stars: dir(-9, 16),
  },
]

/** satu dunia yang sudah dimuat dan siap tampil */
export interface World {
  plate: Plate
  sky: T.Texture
  group: T.Group
  update(f: Frame): void
  dispose(): void
}

const texture = async (name: string) => {
  const t = new T.Texture((await gambar(name)) as HTMLImageElement)
  t.flipY = false
  t.generateMipmaps = false
  t.minFilter = t.magFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}

export interface Live { up: number; total: number; clients: number; hours: Float32Array; playhead: number; pulse: number }

type Builder = (film: Film, live: Live, tall: boolean) => Promise<Pick<World, 'group' | 'update'>>
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const outBack = (t: number) => { const x = Math.min(1, Math.max(0, t)); return 1 - Math.pow(1 - x, 3.2) }

const builders: Record<string, Builder> = {
  async fajar() {
    const title = buildTitle(), order = [...title.letters].sort((a, b) => b.row - a.row || a.x - b.x)
    return {
      group: title.group,
      update(f) {
        order.forEach((l, i) => {
          const t = outBack(f.huruf * 1.75 - (i / order.length) * 0.75), front = l.row === 1
          l.mesh.position.y = (t - 1) * (front ? 1.15 : 1.9)
          l.mesh.position.z = l.z - (front ? 0 : 0.42 * (1 - smooth(0.72, 1, t))) // baris atas naik di belakang baris bawah, lalu maju
        })
      },
    }
  },
  async biru(_film, live, tall) {
    const group = new T.Group(), tower = buildTower(), scale = 0.0262
    tower.group.scale.setScalar(scale)
    tower.group.position.set(0, -1.28, -7.15)
    const tip = new T.Vector3(0, -1.28 + tower.tip * scale, -7.15), net = buildNet(live.total, live.clients, tip, tall ? 1 : 0.5), signal = buildSignal()
    signal.mesh.position.copy(tip)
    group.add(tower.group, net.group, signal.mesh)
    return {
      group,
      update(f) {
        const s = f.motion ? smooth(0.1, 2.6, f.age) : 1
        tower.group.rotation.y = 20 * RAD + f.lean * 0.5
        net.time.value = signal.time.value = f.motion ? f.t : 4
        net.shown.value = s
        signal.shown.value = f.motion ? smooth(0, 1.4, f.age) : 1
        net.px.value = f.height * f.ratio * 1.15
        for (let i = 0; i < 40; i++) net.alive.value[i] = i < live.up ? 1 : 0
        tower.lamp.color.setRGB(9, 0.5, 0.25).multiplyScalar(f.motion ? 0.12 + smooth(0.2, 1, Math.sin(f.t * 2.4)) : 1)
      },
    }
  },
  async gua(_film, live) {
    const guitar = buildGuitar(await unpack(await (await ambil('gitar.bin')).arrayBuffer())), group = new T.Group()
    guitar.group.scale.setScalar(0.0285)
    guitar.group.position.set(-0.42, 0.02, -7)
    group.add(guitar.group)
    const colour = new T.Color(), level = new Float32Array(24)
    // bara yang naik dari asap
    const n = 90, seed = Float32Array.from({ length: n * 4 }, (_, i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v) })
    const ember = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)).setAttribute('aAcak', new T.BufferAttribute(seed, 4))
    const spark = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, premultipliedAlpha: true, toneMapped: false, uniforms: { uJam: { value: 0 }, uPx: { value: 1 }, uKuat: { value: 1 } },
      vertexShader: 'attribute vec4 aAcak; uniform float uJam,uPx; varying float vT; void main(){ float h=fract(aAcak.x+uJam*(.028+.05*aAcak.y)); vec3 p=vec3((aAcak.z-.5)*4.6+sin(uJam*.5+aAcak.x*40.)*.16*h, -.75+h*3.4, -8.4+aAcak.w*4.2); vT=smoothstep(0.,.08,h)*smoothstep(1.,.35,h)*(.5+.5*sin(uJam*(3.+aAcak.y*5.)+aAcak.z*50.)); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=(.03+.05*aAcak.y*aAcak.y)*uPx/-q.z; }',
      fragmentShader: 'uniform float uKuat; varying float vT; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.0,r); gl_FragColor=vec4(vec3(3.4,.72,.12)*a*a*vT*uKuat,0.); }',
    })
    const embers = new T.Points(ember, spark)
    embers.frustumCulled = false
    embers.renderOrder = 104
    group.add(embers)
    return {
      group,
      update(f) {
        const g = guitar.group, sway = f.motion ? Math.sin(f.t * 0.45) * 5 * RAD : 0
        g.rotation.set(-4 * RAD, 13 * RAD + sway + f.spin, -24 * RAD, 'ZYX')
        g.position.y = 0.02 + (f.motion ? Math.sin(f.t * 0.7) * 0.022 : 0)
        spark.uniforms.uJam.value = f.t
        spark.uniforms.uPx.value = f.height * f.ratio * 1.15
        spark.uniforms.uKuat.value = f.motion ? 1 + live.pulse * 1.6 : 0
        const now = live.playhead < 0 ? -1 : Math.min(23, Math.floor(live.playhead * 24))
        const open = f.motion ? f.age * 14 : 99
        for (let i = 0; i < 24; i++) {
          // tanpa riff: terang tiap fret = ramainya jam itu. Saat riff berjalan, jam yang sedang dimainkan menyala putih panas.
          const on = i === now, rest = (0.1 + 1.0 * Math.pow(live.hours[i], 1.4)) * (now < 0 ? 1 : 0.4) * smooth(0, 3, open - i)
          const goal = on ? 5.5 : i === now - 1 ? 1.6 : rest * 2.4
          level[i] += (goal - level[i]) * Math.min(1, f.dt * (on ? 30 : 7) + (f.motion ? 0 : 1))
          const hot = on ? 0.55 : 0.05
          guitar.glow.setColorAt(i, colour.setRGB(1, 0.13 + hot, 0.03 + hot * 0.7).multiplyScalar(level[i]))
        }
        guitar.glow.instanceColor!.needsUpdate = true
        guitar.strings.forEach((s, i) => {
          s.swing.value = f.motion ? live.pulse * (0.34 - i * 0.03) : 0
          s.clock.value = f.t
        })
      },
    }
  },
  async siang() {
    const phone = buildPhone(), files = buildCards(), group = new T.Group()
    await document.fonts?.load('700 28px Manrope').catch(() => undefined)
    phone.group.scale.setScalar(0.152)
    group.add(phone.group, files.group)
    const spot = [[-1.02, 1.5, 0.2, 0.5], [1.12, 1.95, -0.3, 0.47], [-0.98, 0.5, 0.55, 0.44], [1.16, 0.9, 0.35, 0.42], [-0.42, 2.3, -0.6, 0.38]] as const
    const mouth = new T.Vector3(0.12, 1.86, -7.02)
    return {
      group,
      update(f) {
        const t = f.motion ? f.t : 5.6, bob = f.motion ? Math.sin(f.t * 0.8) * 0.03 : 0
        phone.group.position.set(0.05, 0.66 + bob, -7)
        phone.group.rotation.set(-6 * RAD, -20 * RAD + (f.motion ? Math.sin(f.t * 0.5) * 4 * RAD : 0) + f.spin, 5 * RAD)
        phone.paint(f.motion ? f.age + 0.2 : 5.6)
        files.cards.forEach(({ card }, i) => {
          const [x, y, z, s] = spot[i], enter = f.motion ? outBack((f.age - 0.25 - i * 0.12) / 1.1) : 1
          // bergantian, satu kartu masuk ke ponsel tepat saat bot selesai mengunduh
          const turn = f.motion ? (f.age - 1.2) / PUTARAN - i / 5 : -1, u = turn < 0 ? 0 : turn % 1, go = smooth(0.42, 0.6, u), back = smooth(0.72, 0.9, u)
          const k = go * (1 - back)
          card.position.set(x, y + (1 - enter) * 2.6 + (f.motion ? Math.sin(t * 0.9 + i * 1.7) * 0.05 : 0), -7 + z)
          if (go > 0 && back <= 0) card.position.lerp(mouth, go).add(new T.Vector3(0, Math.sin(go * Math.PI) * 0.35, 0.3 * Math.sin(go * Math.PI)))
          card.rotation.set(-0.12 + 0.05 * i, (x > 0 ? -0.35 : 0.35) + (f.motion ? Math.sin(t * 0.6 + i) * 0.12 : 0) + go * (1 - back) * 1.2, 0.2 * Math.sin(i * 2.1))
          card.scale.setScalar(Math.max(0.001, s * (back > 0 ? back : 1 - k)))
        })
      },
    }
  },
  async malam() {
    const plane = buildPlane(), trail = buildTrail(), group = new T.Group()
    group.add(plane.group, trail.mesh)
    const tail = new T.Vector3(), along = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(1.6, -0.5, -8.2), c = new T.Vector3(-3.6, 0.2, -12.5)
    return {
      group,
      update(f) {
        const g = plane.group, come = f.motion ? outBack((f.age - 0.1) / 2.4) : 1, t = f.motion ? f.t : 0, away = 1 - come
        g.scale.setScalar(0.8)
        g.position.set(0.22 + away * 2.6 + Math.sin(t * 0.5) * 0.07, 1.02 - away * 2.4 + Math.sin(t * 0.8) * 0.08, -6.7 + away * 4)
        g.rotation.set((27 + Math.sin(t * 0.7) * 3) * RAD, (36 + Math.sin(t * 0.5 + 1) * 4 + away * 30) * RAD + f.lean * 0.7, (-13 + Math.sin(t * 0.6) * 6 - away * 40) * RAD - f.lean * 1.1, 'YXZ')
        g.updateMatrixWorld()
        tail.set(0, -0.05, 0.93).applyMatrix4(g.matrixWorld)
        along.set(0, 0, 1).transformDirection(g.matrixWorld)
        a.copy(tail).addScaledVector(along, 1.9)
        b.y = -0.5 + Math.sin(t * 0.4) * 0.1
        trail.follow((u, o) => { const v = 1 - u; return o.set(0, 0, 0).addScaledVector(c, v * v * v).addScaledVector(b, 3 * v * v * u).addScaledVector(a, 3 * v * u * u).addScaledVector(tail, u * u * u) })
        trail.time.value = t
        trail.shown.value = 1
      },
    }
  },
}

const plates = (look: Look, tall: boolean) => ['jauh', 'dekat'].map((part) => `${look.name}${tall ? '' : '-lebar'}-${part}.webp`)
export const filesOf = (look: Look, tall: boolean): string[] => [...plates(look, tall), `${look.name}-pantul.webp`, ...(look.name === 'gua' ? ['gitar.bin'] : [])]

export async function loadWorld(film: Film, look: Look, tall: boolean, live: Live): Promise<World> {
  const [[far, near], sky, scene] = await Promise.all([Promise.all(plates(look, tall).map(texture)), gambar(`${look.name}-pantul.webp`), builders[look.name](film, live, tall)])
  await jeda()
  const reflection = environment(film.renderer, sky)
  await jeda()
  scene.group.visible = false
  film.scene.add(scene.group)
  return {
    ...scene,
    plate: { window: tall ? look.tall : look.wide, far, near },
    sky: reflection,
    dispose() {
      far.dispose()
      near.dispose()
      reflection.dispose()
      film.scene.remove(scene.group)
      scene.group.traverse((o) => {
        const m = o as T.Mesh
        m.geometry?.dispose()
        for (const x of Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) x.dispose()
      })
    },
  }
}

/** lensa supaya bendanya pas di ruang kosong yang disediakan halaman, dan gambar latarnya tetap menutup seluruh layar */
export function lensFor(look: Look, slot: { x: number; y: number; w: number; h: number }, [middle, wide, low, high]: Plate['window'], w: number, h: number): Lens {
  const tan = (degrees: number) => Math.tan(Math.min(80, Math.max(1, degrees)) * RAD), rise = look.box.cy / JARAK
  const cx = slot.x + slot.w / 2, cy = slot.y + slot.h / 2
  const fit = Math.min(slot.w / look.box.w, slot.h / look.box.h) * JARAK
  const cover = Math.max(cx / tan(wide / 2 - middle), (w - cx) / tan(wide / 2 + middle), (h - cy) / (tan(-low + 5) + rise), tan(high - 1) > rise ? cy / (tan(high - 1) - rise) : 0)
  const f = Math.max(fit, Math.min(cover, fit * 1.35))
  return { f, cx, cy: cy + rise * f }
}
