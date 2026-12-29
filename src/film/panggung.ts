// Pengendali panggung: ukuran, gulir, sentuhan, kemiringan HP, pembuka, dan putaran gambar.
import * as T from 'three'
import { gambar, jeda, siapkan } from './berkas'
import { filesOf, JARAK, lensFor, loadWorld, LOOKS, type Live, type Look, type World } from './dunia'
import { Film } from './film'
import { AKHIR_PEMBUKA, TERBIT, type Fajar, type Turun } from './gerak'
import { muatNaskah, type Naskah } from './naskah'
import { Quality } from './quality'

export interface Options {
  root: HTMLElement
  canvas: HTMLCanvasElement
  scenes: HTMLElement[]
  motion: boolean
  /** putar pembuka: menembus awan sampai matahari terbit */
  opening: boolean
  onReveal(): void
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const DEGREE = Math.PI / 180
const DIAM: Turun = { tinggi: 0, awan: 0, tunduk: 0 }
const LOMPAT = 1.15 // detik, perpindahan lewat menu
const SABAR = 1.6 // detik menunggu dunia yang belum termuat sebelum tulisannya ditampilkan
const LAST = LOOKS.length - 1
const PAGI_BUTA = { light: [0.72, 0.72, 0.98], shade: [0.2, 0.24, 0.44] } as const // warna awan sebelum matahari terbit

/** pegas sederhana: bisa disela kapan saja tanpa patah */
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
}

export class Panggung {
  private film: Film | null = null
  private naskah: Naskah | null = null
  private readonly worlds: (World | null)[] = LOOKS.map(() => null)
  private readonly pending: (Promise<void> | null)[] = LOOKS.map(() => null)
  private readonly live: Live = { up: 34, total: 34, clients: 120, hours: new Float32Array(24).fill(0.35), playhead: -1, pulse: 0 }
  private readonly key = new T.DirectionalLight()
  private readonly fill = new T.DirectionalLight()
  private readonly back = new T.DirectionalLight()
  private readonly quality = new Quality()
  private readonly abort = new AbortController()
  private readonly watcher = new ResizeObserver(() => this.measure())

  private w = 1
  private h = 1
  private tall = true
  private slots: { x: number; y: number; w: number; h: number }[] = []
  private tops: number[] = [0, 1]

  private raf = 0
  private last = 0
  private wasQuiet = true
  private busyUntil = 0
  private time = 0
  /** letak dalam film: 0 Depan .. 4 Kontak */
  private at = 0
  /** perpindahan langsung lewat menu, tanpa melewati dunia di antaranya */
  private jump: { from: number; to: number; u: number } | null = null
  private shown = -1
  private dirty = true
  private age = 0
  /** kabut penunggu, 1 = tertutup penuh selama dunianya belum dimuat */
  private hold = 1
  private waited = 0
  private stuck = 0
  private clock = -1
  private speed = 1
  private revealed = false
  private lit = false
  private passed = 0
  private shaded = 0
  private told = -2
  private dead = false

  private readonly leanX = new Spring(70, 12)
  private readonly leanY = new Spring(70, 12)
  private readonly spin = new Spring(16, 6.4)
  private readonly phone = { base: null as [number, number] | null, x: 0, y: 0 }
  private readonly mouse = { x: 0, y: 0, nowX: 0, nowY: 0 }
  private drag: { id: number; x: number; y: number; from: number } | null = null

  private readonly turn = new T.Quaternion()
  private readonly tip = new T.Quaternion()
  private readonly euler = new T.Euler()
  private readonly step = new T.Vector3()

  constructor(private readonly o: Options) {}

  async start(): Promise<void> {
    const { signal } = this.abort
    this.measure()
    this.o.scenes.forEach((s) => this.watcher.observe(s.querySelector('[data-slot]')!))
    this.watcher.observe(this.o.root)
    this.at = Math.round(this.position())
    try {
      this.film = new Film(this.o.canvas)
    } catch (error) {
      console.warn('Panggung 3D tidak bisa dinyalakan, memakai gambar.', error)
      return this.still()
    }
    const { scene, renderer } = this.film
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    this.key.castShadow = true
    this.key.shadow.mapSize.setScalar(this.tall ? 1024 : 2048)
    this.key.shadow.normalBias = 0.008
    this.key.shadow.radius = 2
    scene.add(this.key, this.key.target, this.fill, this.fill.target, this.back, this.back.target)
    this.o.canvas.addEventListener('webglcontextlost', () => this.still(), { signal })

    const [naskah, cloud] = await Promise.all([muatNaskah(), gambar('kabut.webp')])
    if (this.dead) return
    const mist = new T.Texture(cloud as HTMLImageElement)
    Object.assign(mist, { flipY: false, generateMipmaps: false, minFilter: T.LinearFilter, needsUpdate: true })
    this.film.mist.uniforms.uAwan.value = mist
    this.naskah = naskah
    if (this.o.motion && this.o.opening && this.at === 0) this.clock = 0
    this.resize()
    window.addEventListener('scroll', () => this.wake(), { passive: true, signal })
    window.addEventListener('pointerdown', this.press, { passive: true, signal })
    window.addEventListener('pointermove', this.move, { passive: true, signal })
    for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, this.release, { passive: true, signal })
    const policy = (document as Document & { featurePolicy?: { allowsFeature(name: string): boolean } }).featurePolicy
    if (this.o.motion && (policy?.allowsFeature('accelerometer') ?? true)) window.addEventListener('deviceorientation', this.tilt, { passive: true, signal })
    document.addEventListener('visibilitychange', () => (document.hidden ? this.pause() : this.wake()), { signal })
    this.wake()

    const here = Math.round(this.at)
    await this.ensure(here)
    if (this.dead) return
    // dunia lain menyusul, yang terdekat dulu: berkasnya diunduh sekarang, diolah satu per satu saat gambarnya sedang tenang.
    // Mode hemat data menunggu sampai dunianya dibuka.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    const others = LOOKS.map((_, k) => k).filter((k) => k !== here).sort((a, b) => Math.abs(a - here) - Math.abs(b - here) || b - a)
    for (const i of others) {
      siapkan(filesOf(LOOKS[i], this.tall))
      while (!this.dead && this.stirring) await jeda(120)
      if (this.dead) return
      await this.ensure(i)
      await jeda(200)
    }
  }

  /** sedang ada gerak besar di layar: pekerjaan berat ditunda dulu */
  private get stirring(): boolean {
    return (this.clock >= 0 && this.clock < 3.3) || !!this.jump || Math.abs(this.position() - this.at) > 0.01
  }

  destroy(): void {
    this.dead = true
    this.pause()
    this.abort.abort()
    this.watcher.disconnect()
    this.worlds.forEach((w) => w?.dispose())
    this.film?.dispose()
  }

  setHours(values: readonly number[]): void {
    this.live.hours = Float32Array.from(values)
    this.wake()
  }
  setNetwork(up: number, total: number, clients: number): void {
    const changed = total !== this.live.total || Math.abs(clients - this.live.clients) > 40
    Object.assign(this.live, { up, total, clients })
    if (changed && this.worlds[1]) this.refresh(1)
    this.wake()
  }
  /** letak riff yang sedang dimainkan, 0..1 sepanjang hari; -1 = berhenti */
  setPlayhead(at: number): void {
    this.live.playhead = at
    this.wake()
  }
  beat(power: number): void {
    this.live.pulse = Math.max(this.live.pulse, power)
    this.busy(600)
  }

  // ---- memuat ----

  private ensure(i: number): Promise<void> {
    if (!this.film || this.worlds[i]) return Promise.resolve()
    return (this.pending[i] ??= this.load(i))
  }

  private async load(i: number): Promise<void> {
    const film = this.film!, { tall } = this
    try {
      const world = await loadWorld(film, LOOKS[i], tall, this.live)
      if (this.dead) return world.dispose()
      if (tall !== this.tall) {
        // layar diputar saat memuat: ambil gambar yang sesuai
        world.dispose()
        return await this.load(i)
      }
      film.scene.environment ??= world.sky
      await film.renderer.compileAsync(world.group, film.camera, film.scene).catch(() => undefined)
      if (this.dead) return world.dispose()
      film.renderer.initTexture(world.plate.far)
      await jeda()
      if (world.plate.near) film.renderer.initTexture(world.plate.near)
      this.worlds[i] = world
      this.dirty = true
      this.wake()
    } catch (error) {
      console.warn(`Dunia ${LOOKS[i].name} tidak termuat.`, error)
      window.setTimeout(() => (this.pending[i] = null), 4000) // jaringan terputus: coba lagi nanti, tulisannya tetap tampil di atas awan
      if (!this.worlds.some(Boolean)) this.still()
    }
  }

  /** muat ulang satu dunia; yang lama tetap tampil sampai penggantinya siap */
  private refresh(i: number): void {
    const old = this.worlds[i]
    this.pending[i] = (async () => {
      await this.load(i)
      if (this.worlds[i] !== old) old?.dispose()
    })()
  }

  /** gambar latar yang jauh dari tempat berhenti dilepas dari memori grafis; dipasang lagi sendiri saat dipakai */
  private trim(here: number): void {
    this.worlds.forEach((w, k) => {
      if (!w || Math.abs(k - here) <= 1) return
      w.plate.far.dispose()
      w.plate.near?.dispose()
    })
  }

  /** tanpa WebGL2: gambar jadi, bergantian menurut gulir */
  private still(): void {
    this.pause()
    this.film = null
    document.documentElement.dataset.flat = ''
    const paint = () => {
      const i = Math.round(this.position())
      this.o.root.dataset.dunia = LOOKS[i].name
      this.tell(i)
    }
    paint()
    window.addEventListener('scroll', paint, { passive: true, signal: this.abort.signal })
    this.reveal()
  }

  // ---- ukuran ----

  private measure(): void {
    const { root, scenes } = this.o
    this.w = root.clientWidth || 1
    this.h = root.clientHeight || 1
    const tall = this.w / this.h < 0.86
    this.tops = scenes.map((s) => s.offsetTop)
    this.slots = scenes.map((s) => {
      const a = s.getBoundingClientRect(), b = s.querySelector<HTMLElement>('[data-slot]')!.getBoundingClientRect()
      return { x: b.left, y: b.top - a.top, w: Math.max(40, b.width), h: Math.max(40, b.height) }
    })
    if (tall !== this.tall) {
      this.tall = tall
      this.worlds.forEach((w, i) => {
        w?.dispose()
        this.worlds[i] = null
        if (w) this.pending[i] = null
      })
      this.shown = -1
      this.hold = 1
    }
    this.dirty = true
    this.resize()
    this.wake()
  }

  private get ratio(): number {
    return Math.min(this.tall ? 1.7 : 1.5, window.devicePixelRatio || 1) * this.quality.value
  }
  private resize(): void {
    this.film?.size(this.w, this.h, this.ratio)
  }

  // ---- masukan ----

  private position(): number {
    const y = window.scrollY, { tops } = this
    let i = 0
    while (i < tops.length - 2 && y >= tops[i + 1]) i++
    return clamp(i + (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]), 0, tops.length - 1)
  }

  private readonly press = (e: PointerEvent): void => {
    if (this.clock >= 0) this.speed = 3.5 // ketukan saat pembuka: percepat
    if (!e.isPrimary || (e.target as Element).closest?.('a,button,dialog')) return
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: LOOKS[Math.round(this.at)].turns ? this.spin.x : this.leanX.x }
  }

  private readonly move = (e: PointerEvent): void => {
    if (!this.o.motion) return
    const { drag } = this
    if (drag?.id === e.pointerId) {
      const dx = (e.clientX - drag.x) / Math.min(this.w, 520)
      if (LOOKS[Math.round(this.at)].turns) {
        const x = drag.from + dx * 4.2
        this.spin.v = (x - this.spin.x) * 28
        this.spin.goal = x
      } else this.leanX.goal = Math.tanh(drag.from + dx * 1.7)
      if (e.pointerType === 'mouse') this.leanY.goal = Math.tanh(((e.clientY - drag.y) / this.h) * 1.6)
      this.busy(900)
    } else if (e.pointerType === 'mouse') {
      this.mouse.x = clamp(e.clientX / this.w - 0.5, -0.5, 0.5)
      this.mouse.y = clamp(e.clientY / this.h - 0.5, -0.5, 0.5)
      this.busy(700)
    }
  }

  private readonly release = (e: PointerEvent): void => {
    if (this.drag?.id !== e.pointerId) return
    this.drag = null
    // putaran diteruskan oleh dorongan jari, lalu benda kembali menghadap depan
    const full = Math.PI * 2, ahead = this.spin.x + clamp(this.spin.v * 0.22, -full, full)
    this.spin.goal = Math.round(ahead / full) * full
    this.leanX.goal = this.leanY.goal = 0
    this.busy(2400)
  }

  /** HP dimiringkan: kamera bergeser, jadi benda, awan, dan langit bergerak dengan jarak berbeda */
  private readonly tilt = (e: DeviceOrientationEvent): void => {
    if (e.gamma === null || e.beta === null) return
    const { phone } = this
    phone.base ??= [e.gamma, e.beta]
    phone.base[0] += (e.gamma - phone.base[0]) * 0.012
    phone.base[1] += (e.beta - phone.base[1]) * 0.012
    phone.x += (clamp((e.gamma - phone.base[0]) / 26, -1, 1) - phone.x) * 0.14
    phone.y += (clamp((e.beta - phone.base[1]) / 26, -1, 1) - phone.y) * 0.14
  }

  // ---- putaran gambar ----

  private busy(ms: number): void {
    this.busyUntil = Math.max(this.busyUntil, performance.now() + ms)
    this.wake()
  }
  private wake(): void {
    if (!this.raf && !this.dead && !document.hidden && this.film && this.naskah) this.raf = requestAnimationFrame(this.tick)
  }
  private pause(): void {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.last = 0
  }

  /** letak film mengikuti gulir; lompatan lewat menu diputar sebagai satu perpindahan, sejauh apa pun jaraknya */
  private travel(target: number, dt: number): void {
    if (!this.o.motion) {
      const next = Math.round(target)
      if (next !== this.at) this.hold = 1
      this.at = next
      return
    }
    if (!this.jump && Math.abs(target - this.at) > 0.98) this.jump = { from: Math.round(this.at), to: Math.round(target), u: 0 }
    const { jump } = this
    if (!jump) {
      this.at += (target - this.at) * (1 - Math.exp(-dt * 7))
      if (Math.abs(this.at - target) < 0.0005) this.at = target
      return
    }
    if (jump.u < 0.5) jump.to = Math.round(target) // berubah pikiran sebelum kabut menutup
    // dunia tujuannya belum siap: tunggu di dalam awan; bila terlalu lama, tulisannya tampil dulu di atas awan yang masih tertutup
    const next = Math.min(1, jump.u + dt / LOMPAT), blocked = jump.u <= 0.5 && next > 0.5 && !this.worlds[jump.to]
    jump.u = blocked ? 0.5 : next
    this.stuck = blocked ? this.stuck + dt : 0
    const late = this.stuck >= SABAR
    if (late) {
      this.hold = 1
      this.waited = SABAR
    }
    if (jump.u < 1 && !late) return
    this.at = jump.to
    this.jump = null
    this.stuck = 0
  }

  private readonly tick = (now: number): void => {
    this.raf = 0
    const { film, naskah } = this
    if (this.dead || !film || !naskah) return
    const { motion } = this.o
    const gap = this.last ? now - this.last : 16.7, dt = Math.min(gap / 1000, 0.1)
    const target = this.position()
    // saat diam cukup 30 gambar per detik: HP tidak cepat panas
    const quiet = !this.jump && this.at === target && this.hold < 0.002 && this.clock < 0 && now > this.busyUntil && this.live.playhead < 0
    if (motion && quiet && this.last && gap < 30) return void (this.raf = requestAnimationFrame(this.tick))
    if (!quiet && !this.wasQuiet && this.worlds.some(Boolean)) {
      const before = this.quality.value
      this.quality.note(gap)
      if (before !== this.quality.value) this.resize()
    }
    if (quiet && !this.wasQuiet) this.trim(Math.round(this.at))
    this.wasQuiet = quiet
    this.last = now
    if (motion) this.time += dt

    this.travel(target, dt)
    const { jump } = this
    const i = jump ? (jump.u < 0.5 ? jump.from : jump.to) : clamp(Math.round(this.at), 0, LAST), ready = !!this.worlds[i]
    if (!ready) void this.ensure(i)
    if (jump) void this.ensure(jump.to)
    this.hold = ready ? Math.max(0, this.hold - dt / (motion ? 0.7 : 0.35)) : Math.min(1, this.hold + dt / 0.25)
    this.waited = ready ? 0 : this.waited + dt

    let fajar: Fajar = TERBIT
    if (this.clock >= 0) {
      if (ready) this.clock += (gap / 1000) * this.speed
      fajar = naskah.fajar(this.clock)
      if (this.clock >= AKHIR_PEMBUKA || i !== 0) this.clock = -1
    }
    const open = this.hold < 0.45 || this.waited >= SABAR // tulisan muncul begitu kabutnya terbuka, atau bila menunggu terlalu lama
    if ((this.clock < 0 && open) || fajar.isi > 0.5) this.reveal()
    if (this.revealed) this.tell(!open ? -1 : jump ? (jump.u > 0.8 ? jump.to : jump.u < 0.06 ? jump.from : -1) : Math.abs(this.at - i) < 0.09 && Math.abs(target - i) < 0.3 ? i : -1)

    for (const s of [this.leanX, this.leanY, this.spin]) s.step(dt)
    this.mouse.nowX += (this.mouse.x - this.mouse.nowX) * (1 - Math.exp(-dt * 5))
    this.mouse.nowY += (this.mouse.y - this.mouse.nowY) * (1 - Math.exp(-dt * 5))
    this.live.pulse *= Math.exp(-dt * 5.5)
    const turun = !motion ? DIAM : jump ? naskah.turun(jump.to > jump.from ? jump.u : 1 - jump.u) : naskah.turun(this.at)
    this.paint(i, turun, fajar, dt)
    if (!this.lit) {
      this.lit = true
      this.o.root.dataset.nyala = ''
    }

    if (motion || !quiet || !ready) this.raf = requestAnimationFrame(this.tick)
  }

  private reveal(): void {
    if (this.revealed) return
    this.revealed = true
    this.o.onReveal()
  }

  /** tulisan hanya tampil di dunia yang kabutnya sudah terbuka */
  private tell(i: number): void {
    if (this.told === i) return
    this.told = i
    this.o.scenes.forEach((s, k) => s.toggleAttribute('data-tampil', k === i))
  }

  /** teduhkan sisi tempat tulisan: di bawah bendanya (HP) atau di sampingnya (laptop) */
  private shadeText(look: Look, slot: { x: number; y: number; w: number; h: number }): void {
    const g = this.film!.grade.uniforms, at = g.uTeduhDi.value as T.Vector4
    g.uRedam.value = this.tall ? 0 : 0.8 // layar lebar: tulisannya lebih dekat ke benda yang terang
    if (this.tall || look.text === 'bawah') {
      const edge = 1 - (slot.y + slot.h) / this.h, [above, below] = this.tall ? look.soft ?? [0.05, 0.2] : [0.15, 0.01]
      at.set(0, -1, -edge - above, -edge + below)
    } else if (look.text === 'kanan') at.set(1, 0, (slot.x + slot.w) / this.w - 0.2, (slot.x + slot.w) / this.w + 0.25)
    else at.set(-1, 0, -slot.x / this.w - 0.2, -slot.x / this.w + 0.25)
  }

  private stageLights(i: number, world: World): void {
    this.dirty = false
    const film = this.film!, look = LOOKS[i]
    this.worlds.forEach((w, k) => w && (w.group.visible = k === i))
    film.show(world.plate)
    film.scene.environment = world.sky
    film.scene.environmentIntensity = look.sky ?? 1
    this.shadeText(look, this.slots[i])
    for (const [lamp, p] of [[this.key, look.key], [this.fill, look.fill], [this.back, look.back]] as const) {
      lamp.target.position.set(0, look.box.cy * 0.85, -JARAK)
      lamp.position.set(...p.from).normalize().multiplyScalar(9).add(lamp.target.position)
      lamp.color.setRGB(...p.colour)
      lamp.intensity = p.power
    }
    const s = look.shadow, eye = this.key.shadow.camera
    Object.assign(eye, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 18 })
    eye.updateProjectionMatrix()
    const g = film.grade.uniforms
    g.uJenuh.value = look.grade.saturation
    g.uSudut.value = look.grade.vignette + (this.tall ? 0 : 0.34) // layar lebar: sudutnya lebih teduh, karena di situ letak nama situs
    film.far.uniforms.uBintang.value = look.stars ? 1 : 0
    if (look.stars) film.far.uniforms.uBulan.value.set(...look.stars)
  }

  private paint(i: number, turun: Turun, fajar: Fajar, dt: number): void {
    const film = this.film!, look = LOOKS[i], world = this.worlds[i], calm = this.o.motion ? 1 : 0, { jump } = this
    if (!world) {
      this.shown = -1
      this.worlds.forEach((w) => w && (w.group.visible = false))
      film.show(null)
    } else {
      if (this.shown !== i) {
        this.shown = i
        this.age = 0
        this.dirty = true
      }
      if (this.dirty) this.stageLights(i, world)
    }

    // awan yang ditembus: naik dari bawah saat turun, dan sebaliknya; selama dunianya belum dimuat, awannya menutup penuh
    const m = film.mist.uniforms, floor = clamp(Math.floor(this.at), 0, LAST), opening = this.clock >= 0
    const down = !jump || jump.to > jump.from, from = LOOKS[jump ? (down ? jump.from : jump.to) : floor].mist, to = LOOKS[jump ? (down ? jump.to : jump.from) : Math.min(LAST, floor + 1)].mist
    let pass = opening ? fajar.dalam * 0.5 : turun.awan
    if (!opening && this.hold > 0) pass = (pass || 1) + (0.5 - (pass || 1)) * smooth(this.hold)
    if (opening && this.hold > 0.5) pass = 0.5
    if (!calm) pass = world ? 0 : 0.5 // gerak dikurangi: tanpa awan yang lewat, gambarnya cukup memudar masuk
    m.uLalu.value = pass
    m.uLaju.value = clamp(pass - this.passed, -0.04, 0.04) * 0.4
    m.uGeser.value = (jump ? jump.from + jump.to * 2 : floor) * 0.37 + this.time * 0.006
    this.passed = pass
    const here = !opening && this.hold > 0 && !turun.awan ? look.mist : null
    for (const [name, c] of [['uTerang', (here ?? from).light], ['uTeduh', (here ?? from).shade], ['uTerang2', (here ?? to).light], ['uTeduh2', (here ?? to).shade]] as const) m[name].value.set(...c)
    if (opening) {
      // sebelum matahari terbit awannya kebiruan, lalu menghangat; dibagi terangnya film supaya kabutnya sendiri tidak ikut gelap
      const warm = clamp((fajar.terang - 0.3) / 0.7, 0, 1), dim = (0.55 + 0.45 * warm) / fajar.terang
      m.uTerang.value.set(...PAGI_BUTA.light).lerp(this.step.set(...look.mist.light), warm).multiplyScalar(dim)
      m.uTeduh.value.set(...PAGI_BUTA.shade).lerp(this.step.set(...look.mist.shade), warm).multiplyScalar(dim)
      m.uTerang2.value.copy(m.uTerang.value)
      m.uTeduh2.value.copy(m.uTeduh.value)
    }

    // kamera: mengorbit bendanya sedikit, dan jatuh saat berpindah dunia
    const c = look.box.cy, { mouse, phone } = this
    const yaw = (clamp(this.leanX.x, -1, 1) * -5.5 + (phone.x * -3.4 + mouse.nowX * -5 + Math.sin(this.time * 0.21) * 0.7) * calm) * DEGREE
    const pitch = (clamp(this.leanY.x, -1, 1) * -2.4 + (phone.y * -1.8 + mouse.nowY * -2.2 + Math.sin(this.time * 0.17 + 1) * 0.35) * calm) * DEGREE
    this.turn.setFromEuler(this.euler.set(pitch, yaw, 0, 'YXZ'))
    film.camera.position.set(0, -c, JARAK).applyQuaternion(this.turn).add(this.step.set(0, c, -JARAK))
    film.camera.position.y += turun.tinggi - (this.clock >= 0 ? fajar.dalam * 1.5 : 0)
    film.camera.quaternion.copy(this.turn).multiply(this.tip.setFromEuler(this.euler.set(-turun.tunduk, 0, 0)))

    const g = film.grade.uniforms
    this.shaded += ((this.told === i ? 1 : 0.25) - this.shaded) * (this.o.motion ? 1 - Math.exp(-dt * 6) : 1)
    g.uTeduhkan.value.set(...look.grade.shade).lerp(this.step.set(1, 1, 1), 1 - this.shaded) // hanya diteduhkan selama tulisannya tampil
    if (world) {
      film.aim(lensFor(look, this.slots[i], world.plate.window, this.w, this.h), this.w, this.h)
      if (Math.abs(pass - 0.5) > 0.05) this.age += dt // jam dunia ini baru jalan setelah awannya mulai terbuka
      world.update({ t: this.time, dt, age: this.age, motion: this.o.motion, spin: this.spin.x, lean: yaw * 2.4, huruf: fajar.huruf, ratio: this.ratio, height: this.h })
      film.renderer.shadowMap.needsUpdate = true
      film.far.uniforms.uGerak.value = film.near.uniforms.uGerak.value = calm
      film.far.uniforms.uTampil.value = 1 + this.live.pulse * 0.45 // tiap pukulan riff menyalakan asapnya
      film.near.uniforms.uTampil.value = 1 + this.live.pulse * 1.1
    }
    g.uPajanan.value = (world ? fajar.terang + fajar.silau * 0.35 : 1) * (calm || !world ? 1 : 1 - smooth(this.hold))
    g.uKuatKilau.value = look.grade.bloom * (1 + fajar.silau * 1.6 + this.live.pulse * 0.6)
    film.render(this.time)
  }
}
