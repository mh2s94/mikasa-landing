// Pengendali panggung: membaca gulir, jari, dan kemiringan HP, lalu menggerakkan langit, nama, tanah, dan cakram bersama-sama.
import { compile, rainbow, rotation, texture, type Uniforms } from './gl'
import { DAWN, DAY, DUSK, GLARE, GLOW, INK, LABEL, MINT, mix, SKY_HEIGHT, type Rgb } from './palette'
import { Quality } from './quality'
import { loadScore, OPENING_LENGTH, type Journey, type Opening, type Score } from './score'
import { FRAGMENT, VERTEX } from './shader'

export interface Layers {
  root: HTMLElement
  canvas: HTMLCanvasElement
  dawn: HTMLElement
  day: HTMLElement
  mint: HTMLElement
  dusk: HTMLElement
  glare: HTMLElement
  sun: HTMLElement
  name: HTMLElement
  ground: HTMLElement
  /** gambar cadangan bila WebGL2 tidak tersedia */
  glass: HTMLElement
  metal: HTMLElement
}

export interface Options {
  scenes: readonly HTMLElement[]
  motion: boolean
  opening: boolean
  /** dipanggil sekali, saat isi halaman boleh muncul */
  onReveal(): void
}

interface Spot {
  x: number
  y: number
  r: number
}
interface Ripple {
  x: number
  y: number
  born: number
  power: number
}

const LAMPS = new Float32Array([-2.2, 1.4, 2.4, 1.3, 2.6, 1.8, 1, 1.1, 0.2, -3, 0.8, 1])
const STILL: Opening = { line: 1, lamps: 1, sky: 1, buried: 0, turn: 0, nameUnder: 0, ui: 1 }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const along = (values: readonly number[], at: number) => {
  const i = clamp(Math.floor(at), 0, values.length - 2)
  return lerp(values[i], values[i + 1], at - i)
}

/** Pegas: tujuan bisa diganti di tengah jalan tanpa gerakan melompat. */
class Spring {
  x = 0
  v = 0
  goal = 0
  constructor(private readonly k: number, private readonly c: number) {}
  step(dt: number) {
    const n = Math.max(1, Math.ceil(dt / 0.008))
    for (let i = 0; i < n; i++) {
      this.v += (-this.k * (this.x - this.goal) - this.c * this.v) * (dt / n)
      this.x += this.v * (dt / n)
    }
  }
  get resting() {
    return Math.abs(this.v) < 0.003 && Math.abs(this.x - this.goal) < 0.002
  }
}

export class Stage {
  private gl: WebGL2RenderingContext | null = null
  private u: Uniforms = {}
  private ink: WebGLTexture | null = null
  private score: Score | null = null
  private readonly quality = new Quality()
  private readonly abort = new AbortController()
  private readonly watcher = new ResizeObserver(() => this.measure())

  private w = 1
  private h = 1
  private spots: Spot[] = []
  private tops: number[] = [0, 1]
  private block = { y: 0, height: 1 }

  private raf = 0
  private last = 0
  private wasQuiet = true
  private busyUntil = 0
  private at = 0
  private clock = -1
  private speed = 1
  private flow = 0
  private turned = 0
  private revealed = false
  private dead = false

  private readonly leanX = new Spring(90, 11)
  private readonly leanY = new Spring(90, 11)
  private readonly hoverX = new Spring(60, 14)
  private readonly hoverY = new Spring(60, 14)
  private phone = { base: null as [number, number] | null, x: 0, y: 0 }
  private ripples: Ripple[] = []
  private drag: { id: number; x: number; y: number; startX: number; startY: number } | null = null
  private disc: Spot = { x: 0, y: 0, r: 1 }
  private facing = rotation(0, 0, 0)
  private hours = new Float32Array(24).fill(0.12)
  private wanted = new Float32Array(24).fill(0.12)
  private playhead = -1
  private flash = 0

  constructor(private readonly el: Layers, private readonly options: Options) {}

  async start(): Promise<void> {
    const { signal } = this.abort
    this.measure()
    // ruang cakram bisa berubah tanpa adegannya berubah, misalnya saat kalimat status datang dan jadi dua baris
    this.options.scenes.forEach((s) => this.watcher.observe(s.querySelector('[data-slot]')!))
    this.watcher.observe(this.el.root)
    this.paint(STILL, null)

    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
    const fonts = document.fonts?.load('600 80px Poppins').catch(() => undefined)
    const light = this.light()
    const score = await loadScore()
    await Promise.race([Promise.all([light, fonts]), wait(2500)]) // HP lambat: halaman tetap jalan, cakram menyusul
    if (this.dead) return
    this.score = score
    this.el.root.dataset.nyala = ''
    this.measure()
    void Promise.all([light, document.fonts?.ready]).then(() => !this.dead && (this.write(), this.wake()))

    this.at = this.position()
    if (this.options.motion && this.options.opening && this.at < 0.2) this.clock = 0
    else this.reveal()

    window.addEventListener('scroll', () => this.wake(), { passive: true, signal })
    window.addEventListener('pointerdown', this.press, { passive: true, signal })
    window.addEventListener('pointermove', this.move, { passive: true, signal })
    for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, this.release, { passive: true, signal })
    const policy = (document as Document & { featurePolicy?: { allowsFeature(name: string): boolean } }).featurePolicy
    if (this.options.motion && (policy?.allowsFeature('accelerometer') ?? true)) window.addEventListener('deviceorientation', this.tilt, { passive: true, signal })
    document.addEventListener('visibilitychange', () => (document.hidden ? this.pause() : this.wake()), { signal })
    this.el.canvas.addEventListener('webglcontextlost', () => this.dim(), { signal })
    this.wake()
  }

  destroy(): void {
    this.dead = true
    this.pause()
    this.abort.abort()
    this.watcher.disconnect()
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }

  /** 24 angka 0..1, tinggi ukiran tiap jam di tepi cakram */
  setHours(values: readonly number[]): void {
    this.wanted = Float32Array.from(values)
    this.ripple(0, 0, 0.5)
    this.wake()
  }

  /** posisi cahaya yang berjalan di ukiran saat riff diputar, 0..1; -1 = tidak ada */
  setPlayhead(at: number): void {
    this.playhead = at
    this.wake()
  }

  /** sesuatu jatuh ke cakram di titik layar ini */
  drop(x: number, y: number): void {
    const hit = this.onDisc(x, y)
    if (hit) this.ripple(hit[0], hit[1], 1.15)
  }

  /** hentakan dari riff */
  beat(power: number): void {
    this.flash = Math.max(this.flash, power)
    this.ripple(0, 0, power * 0.8)
  }

  // ---- persiapan ----

  private async light(): Promise<void> {
    try {
      const gl = this.el.canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'high-performance' })
      if (!gl) return this.dim()
      this.u = await compile(gl, VERTEX, FRAGMENT)
      if (this.dead) return
      this.ink = texture(gl, 0)
      texture(gl, 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, rainbow())
      gl.uniform1i(this.u.uTeks, 0)
      gl.uniform1i(this.u.uPelangi, 1)
      gl.uniform3f(this.u.uTinta, ...INK)
      gl.uniform3f(this.u.uLabel, ...LABEL)
      gl.uniform4fv(this.u.uLampu, LAMPS)
      for (const [name, value] of Object.entries({ uUrai: 0.5, uCincin: 5.5, uKisi: 1.15, uGaris: 1.75, uKipas: 20, uDasar: 0.24 })) gl.uniform1f(this.u[name], value)
      this.gl = gl
      this.el.root.dataset.cakram = '' // cakram memudar masuk bila baru siap setelah halaman jalan
      this.write()
    } catch (error) {
      console.warn('Cakram 3D tidak bisa dinyalakan, memakai gambar.', error)
      this.dim()
    }
  }

  /** tanpa WebGL2: dua gambar cakram, dipotong di garis cakrawala */
  private dim(): void {
    this.gl = null
    this.el.root.dataset.flat = ''
    this.wake()
  }

  private measure(): void {
    const { root, name } = this.el
    this.w = root.clientWidth || 1
    this.h = root.clientHeight || 1
    const { scenes } = this.options
    this.tops = scenes.map((s) => s.offsetTop)
    this.spots = scenes.map((s) => {
      const slot = s.querySelector<HTMLElement>('[data-slot]')!
      const a = s.getBoundingClientRect(), b = slot.getBoundingClientRect()
      // data-slot: ukuran terhadap ruangnya; data-naik: seberapa dekat ke atas bila ruangnya lebih (0 = menempel, 0,5 = di tengah)
      const r = (Math.min(b.width, b.height) / 2) * parseFloat(slot.dataset.slot || '1')
      const spare = Math.max(0, b.height - 2 * r) * parseFloat(slot.dataset.naik || '0.5')
      return { x: b.left + b.width / 2, y: b.top - a.top + (b.height > 2 * r ? r + spare : b.height / 2), r }
    })
    this.block = { y: name.offsetTop, height: Math.max(1, name.offsetHeight) }
    this.write()
    this.wake()
  }

  /** salin nama ke tekstur, supaya kaca membiaskan huruf yang sama dengan yang tampil di halaman */
  private write(): void {
    const { gl, ink } = this
    if (!gl || !ink) return
    const scale = Math.min(2, window.devicePixelRatio || 1)
    const copy = document.createElement('canvas')
    copy.width = Math.round(this.w * scale)
    copy.height = Math.round(this.block.height * scale)
    const pen = copy.getContext('2d')!
    pen.scale(scale, scale)
    const style = getComputedStyle(this.el.name)
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    if ('letterSpacing' in pen) pen.letterSpacing = style.letterSpacing
    for (const line of Array.from(this.el.name.children) as HTMLElement[]) {
      const size = pen.measureText(line.textContent ?? '')
      const ascent = size.fontBoundingBoxAscent, descent = size.fontBoundingBoxDescent
      pen.fillText(line.textContent ?? '', this.el.name.offsetLeft + line.offsetLeft, line.offsetTop + (line.offsetHeight - ascent - descent) / 2 + ascent)
    }
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, ink)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, copy)
  }

  // ---- masukan ----

  /** 0 Depan .. 4 Kontak, dari posisi gulir */
  private position(): number {
    const y = window.scrollY, { tops } = this
    let i = 0
    while (i < tops.length - 2 && y >= tops[i + 1]) i++
    return clamp(i + (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]), 0, tops.length - 1)
  }

  private onDisc(x: number, y: number): [number, number] | null {
    const sx = (x - this.disc.x) / this.disc.r, sy = (this.disc.y - y) / this.disc.r
    // balikkan putaran: titik di layar ke titik di muka cakram
    const m = this.facing, nz = Math.abs(m[8]) < 0.15 ? 0.15 : m[8]
    const z = -(m[6] * sx + m[7] * sy) / nz
    const px = m[0] * sx + m[1] * sy + m[2] * z, py = m[3] * sx + m[4] * sy + m[5] * z
    return px * px + py * py < 1.02 ? [px, py] : null
  }

  private ripple(x: number, y: number, power: number): void {
    if (!this.options.motion) return
    this.ripples.push({ x, y, born: performance.now(), power })
    if (this.ripples.length > 5) this.ripples.shift()
    this.busy(2600)
  }

  private readonly press = (e: PointerEvent): void => {
    if (this.clock >= 0) this.speed = 4 // ketukan saat pembuka: percepat
    if (!e.isPrimary || (e.target as Element).closest?.('a,button,dialog')) return
    const hit = this.onDisc(e.clientX, e.clientY)
    if (!hit) return
    this.ripple(hit[0], hit[1], 1)
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: this.leanX.x, startY: this.leanY.x }
  }

  private readonly move = (e: PointerEvent): void => {
    if (!this.options.motion) return
    const { drag } = this
    if (drag && drag.id === e.pointerId) {
      const reach = this.disc.r * 1.6
      const soft = (v: number) => Math.tanh(v) * 0.75 // makin jauh ditarik makin berat
      this.leanY.goal = clamp(soft((e.clientX - drag.x) / reach) + drag.startY, -0.9, 0.9)
      this.leanX.goal = e.pointerType === 'mouse' ? clamp(soft((e.clientY - drag.y) / reach) + drag.startX, -0.9, 0.9) : 0
      this.busy(800)
    } else if (e.pointerType === 'mouse') {
      this.hoverY.goal = clamp((e.clientX - this.disc.x) / this.w, -0.5, 0.5) * 0.3
      this.hoverX.goal = clamp((e.clientY - this.disc.y) / this.h, -0.5, 0.5) * 0.24
      this.busy(400)
    }
  }

  private readonly release = (e: PointerEvent): void => {
    if (this.drag?.id !== e.pointerId) return
    this.drag = null
    this.leanX.goal = this.leanY.goal = 0
    this.busy(1200)
  }

  /** HP dimiringkan: pelangi di cakram ikut bergeser, seperti piringan sungguhan di tangan */
  private readonly tilt = (e: DeviceOrientationEvent): void => {
    if (e.gamma === null || e.beta === null) return
    const { phone } = this
    phone.base ??= [e.gamma, e.beta]
    phone.base[0] += (e.gamma - phone.base[0]) * 0.012 // pegangan baru pelan-pelan jadi titik netral
    phone.base[1] += (e.beta - phone.base[1]) * 0.012
    phone.x += (clamp((e.gamma - phone.base[0]) / 32, -1, 1) * 0.3 - phone.x) * 0.16
    phone.y += (clamp((e.beta - phone.base[1]) / 32, -1, 1) * 0.24 - phone.y) * 0.16
  }

  // ---- putaran gambar ----

  private busy(ms: number): void {
    this.busyUntil = Math.max(this.busyUntil, performance.now() + ms)
    this.wake()
  }

  private wake(): void {
    if (!this.raf && !this.dead && !document.hidden && this.score) this.raf = requestAnimationFrame(this.tick)
  }

  private pause(): void {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.last = 0
  }

  private readonly tick = (now: number): void => {
    this.raf = 0
    if (this.dead || !this.score) return
    const { motion } = this.options
    const gap = this.last ? now - this.last : 16.7 // jarak dari bingkai terakhir yang digambar
    const dt = Math.min(gap / 1000, 0.1)

    const target = this.position()
    const goal = motion ? target : Math.round(target)
    this.at = motion ? lerp(this.at, goal, 1 - Math.exp(-dt * 16)) : goal
    if (Math.abs(this.at - goal) < 0.0005) this.at = goal
    const travelling = this.at !== goal

    // saat diam cukup 30 gambar per detik: HP tidak cepat panas
    const quiet = !travelling && this.clock < 0 && now > this.busyUntil && this.playhead < 0
    if (motion && quiet && this.last && gap < 30) return void (this.raf = requestAnimationFrame(this.tick))
    if (!quiet && !this.wasQuiet) this.quality.note(gap)
    this.wasQuiet = quiet
    this.last = now

    let opening: Opening = STILL
    if (this.clock >= 0) {
      this.clock += (gap / 1000) * this.speed // mengikuti jam, bukan jumlah bingkai
      opening = this.score.opening(this.clock)
      if (opening.ui > 0.02) this.reveal()
      if (this.clock >= OPENING_LENGTH) this.clock = -1
    }
    const journey = this.score.journey(this.at)

    for (const s of [this.leanX, this.leanY, this.hoverX, this.hoverY]) s.step(dt)
    const step = 1 - Math.exp(-dt * 5)
    for (let i = 0; i < 24; i++) this.hours[i] += (this.wanted[i] - this.hours[i]) * (motion ? step : 1)
    this.flash *= Math.exp(-dt * 6)
    if (motion) {
      this.flow += dt * (1.15 + Math.min(3, Math.abs(target - this.at) * 9))
      this.turned += dt * (this.playhead >= 0 ? 3.49 : journey.spin) // 33 putaran per menit saat dimainkan
    }
    this.paint(opening, journey, now)

    const settled = !motion && !travelling
    if (!settled && !(this.quality.frozen && quiet)) this.raf = requestAnimationFrame(this.tick)
  }

  private reveal(): void {
    if (this.revealed) return
    this.revealed = true
    this.options.onReveal()
  }

  // ---- menggambar ----

  private paint(o: Opening, journey: Journey | null, now = 0): void {
    const j = journey ?? { place: 0, horizon: 0, swell: 1, tiltX: -0.35, tiltY: 0.42, waves: 0.5, lens: 0.42, hours: 0, day: 0, mint: 0, dusk: 0, glare: 0, sun: 0.42, sunX: 0.55, spin: 0 }
    const { w, h, el, spots } = this
    if (!spots.length) return
    if (!journey) o = { ...STILL, line: 0, sky: 0, lamps: 0, nameUnder: 1 } // sebelum naskah siap: gelap
    const first = spots[0], end = spots[spots.length - 1]
    const horizons = [first.y + first.r * 0.46, h * 1.25, -h * 0.16, h * 1.25, end.y + end.r * 0.04]
    const horizon = along(horizons, j.horizon)
    const buried = o.buried * (horizon + first.r * 1.12 - first.y)
    const disc = (this.disc = {
      x: along(spots.map((s) => s.x), j.place),
      y: along(spots.map((s) => s.y), j.place) + buried,
      r: along(spots.map((s) => s.r), j.place) * j.swell,
    })

    // lapisan halaman: langit, matahari, nama, tanah
    const place = (node: HTMLElement, y: number, opacity: number) => {
      node.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`
      node.style.opacity = opacity.toFixed(3)
    }
    const skyY = horizon - h * SKY_HEIGHT
    place(el.dawn, skyY, o.sky)
    place(el.day, skyY, j.day)
    place(el.mint, skyY, j.mint)
    place(el.dusk, skyY, j.dusk)
    el.glare.style.opacity = (j.glare * o.sky).toFixed(3)
    const sun = j.sun * o.sky
    el.sun.style.transform = `translate3d(${(j.sunX * w).toFixed(1)}px,${horizon.toFixed(2)}px,0)`
    el.sun.style.opacity = sun.toFixed(3)
    const lift = this.options.motion ? -Math.min(window.scrollY, h * 1.2) : j.place > 0.5 ? -h * 1.2 : 0
    const nameY = lift + o.nameUnder * (horizon - this.block.y + 12)
    el.name.style.transform = `translate3d(0,${nameY.toFixed(2)}px,0)`
    el.ground.style.transform = `translate3d(0,${horizon.toFixed(2)}px,0)`
    el.ground.style.setProperty('--garis', o.line.toFixed(3))

    // sikap cakram: naskah + ayunan pelan + jari + kemiringan HP
    const t = now / 1000, sway = this.options.motion && !this.quality.frozen ? 1 : 0
    const rx = j.tiltX + Math.sin(t * 0.55) * 0.05 * sway + this.leanX.x + this.hoverX.x + this.phone.y
    const ry = j.tiltY + Math.sin(t * 0.41 + 1) * 0.075 * sway + this.leanY.x + this.hoverY.x + this.phone.x + o.turn
    this.facing = rotation(rx, ry, 0)

    if (!this.gl) return this.flat(disc, horizon, o)
    this.draw(this.gl, disc, horizon, nameY, j, o, sun, now)
  }

  private flat(disc: Spot, horizon: number, o: Opening): void {
    const { glass, metal } = this.el
    const top = disc.y - disc.r * 1.1, size = disc.r * 2.2
    const cut = clamp((horizon - top) / size) * 100
    for (const node of [glass, metal]) node.style.transform = `translate3d(${(disc.x - disc.r * 1.1).toFixed(1)}px,${top.toFixed(1)}px,0) scale(${(size / 440).toFixed(4)})`
    glass.style.clipPath = `inset(0 0 ${(100 - cut).toFixed(2)}% 0)`
    metal.style.clipPath = `inset(${cut.toFixed(2)}% 0 0 0)`
    glass.style.opacity = o.sky.toFixed(3)
    metal.style.opacity = o.lamps.toFixed(3)
  }

  private draw(gl: WebGL2RenderingContext, disc: Spot, horizon: number, nameY: number, j: Journey, o: Opening, sun: number, now: number): void {
    const { u, w, h } = this, { canvas } = this.el
    const scale = Math.min(1.85, window.devicePixelRatio || 1) * this.quality.value
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale))
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    }
    const px = cw / w
    gl.viewport(0, 0, cw, ch)
    gl.disable(gl.SCISSOR_TEST)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    // hanya kotak di sekitar cakram yang dihitung
    const reach = disc.r * 1.5
    const left = Math.max(0, Math.floor((disc.x - reach) * px)), right = Math.min(cw, Math.ceil((disc.x + reach) * px))
    const top = Math.max(0, Math.floor((disc.y - reach) * px)), bottom = Math.min(ch, Math.ceil((disc.y + reach) * px))
    if (right <= left || bottom <= top) return
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(left, ch - bottom, right - left, bottom - top)

    const skies = (part: 'top' | 'bottom'): Rgb => {
      const c = mix(mix(mix(mix(DAWN[part], DAY[part], j.day), MINT[part], j.mint), DUSK[part], j.dusk), GLARE, j.glare)
      return mix([0, 0, 0], c, o.sky)
    }
    const one = (name: string, value: number) => gl.uniform1f(u[name], value)
    gl.uniform2f(u.uKanvas, cw, ch)
    gl.uniform2f(u.uLayar, w, h)
    gl.uniform2f(u.uPos, disc.x, disc.y)
    gl.uniform2f(u.uBalok, this.block.y + nameY, this.block.height)
    gl.uniform3f(u.uUdara, ...skies('top'))
    gl.uniform3f(u.uUdara2, ...skies('bottom'))
    gl.uniform3f(u.uSurya, j.sunX, 0, sun)
    gl.uniform3f(u.uPendar, ...mix([0, 0, 0], GLOW, o.line))
    gl.uniformMatrix3fv(u.uRot, false, this.facing)
    one('uPx', px)
    one('uJari', disc.r * (1 + this.flash * 0.018))
    one('uHor', horizon)
    one('uPutar', this.turned)
    one('uAlir', this.flow)
    one('uDalam', j.waves)
    one('uCembung', j.lens)
    one('uTerang', o.lamps * (1 + this.flash * 0.75))
    one('uUkir', j.hours)
    one('uTitik', this.playhead)
    gl.uniform1fv(u.uJam, this.hours)
    this.ripples = this.ripples.filter((r) => now - r.born < 2600)
    const rings = new Float32Array(20)
    this.ripples.forEach((r, i) => rings.set([r.x, r.y, Math.max(0, now - r.born) / 1000, r.power], i * 4))
    gl.uniform4fv(u.uRiak, rings)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
