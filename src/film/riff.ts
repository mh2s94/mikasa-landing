// Sehari di jaringan, dimainkan sebagai riff. Tiap jam satu ketukan: makin ramai jamnya, makin tinggi nadanya dan makin rapat pukulannya.
// Semua bunyi dibuat di sini (senar Karplus-Strong ke ampli tanh, drum dari derau dan sinus), jadi tidak ada berkas audio yang diunduh.

export interface Riff {
  stop(): void
}

export interface RiffEvents {
  /** 0..1 sepanjang hari */
  onMove(at: number): void
  onHour(hour: number, power: number): void
  onEnd(): void
}

export const BEAT = 0.5 // detik per jam, 120 ketukan per menit
const ROOT = 73.42 // D2
const SCALE = [0, 1, 3, 5, 6, 7, 8, 10] // tangga nada gelap: setengah nada dari dasar
const TAIL = 2.4

export interface Hit {
  at: number
  /** setengah nada di atas dasar */
  note: number
  muted: boolean
  power: number
}
export interface Plan {
  guitar: Hit[]
  kick: number[]
  snare: number[]
  hat: number[]
  crash: number[]
}

/** Dari 24 tinggi jam (0..1) ke daftar pukulan. Terpisah dari bunyinya supaya bisa diuji. */
export function compose(hours: readonly number[]): Plan {
  const plan: Plan = { guitar: [], kick: [], snare: [], hat: [], crash: [] }
  const top = Math.max(...hours), low = Math.min(...hours)
  const peak = hours.indexOf(top)
  hours.map((v) => (top > low ? (v - low) / (top - low) : 0.5)).forEach((h, i) => {
    const at = i * BEAT
    const note = SCALE[Math.round(h * (SCALE.length - 1))]
    const accent = { at, note, muted: false, power: 0.42 + h * 0.58 }
    const chugs = h < 0.12 ? [] : h < 0.4 ? [2] : h < 0.74 ? [2, 3] : [1, 2, 3] // seperenambelasan
    plan.guitar.push(accent, ...chugs.map((s) => ({ at: at + (s * BEAT) / 4, note: 0, muted: true, power: 0.5 + h * 0.4 })))
    plan.kick.push(at, ...chugs.map((s) => at + (s * BEAT) / 4))
    if (h >= 0.25 && i % 2 === 1) plan.snare.push(at)
    plan.hat.push(at, at + BEAT / 2)
    if (i === peak || i === 0) plan.crash.push(at)
  })
  const end = hours.length * BEAT
  plan.guitar.push({ at: end, note: 0, muted: false, power: 1 })
  plan.kick.push(end)
  plan.crash.push(end)
  return plan
}

/** Senar yang dipetik: derau pendek berputar di garis tunda dan makin redup. */
function string(ctx: BaseAudioContext, hz: number, seconds: number, muted: boolean, seed: number): Float32Array {
  const rate = ctx.sampleRate, out = new Float32Array(Math.ceil(rate * seconds))
  const period = rate / hz - 0.5, size = Math.floor(period), rest = period - size
  const line = new Float32Array(size + 1)
  let random = seed, soft = 0
  for (let i = 0; i <= size; i++) {
    random = (random * 16807) % 2147483647
    soft += ((random / 1073741823.5 - 1) - soft) * (muted ? 0.35 : 0.6) // petikan lebih tumpul saat diredam
    line[i] = soft
  }
  const keep = muted ? 0.89 : 0.9955
  let last = 0, at = 0
  for (let i = 0; i < out.length; i++) {
    const a = line[at], b = line[(at + 1) % (size + 1)]
    const now = a + (b - a) * rest
    out[i] = now
    line[at] = ((now + last) / 2) * keep
    last = now
    at = (at + 1) % (size + 1)
  }
  return out
}

function noise(ctx: BaseAudioContext, seconds: number, shape: (t: number) => number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate), data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / ctx.sampleRate)
  return buffer
}

function filter(ctx: BaseAudioContext, type: BiquadFilterType, hz: number, q = 0.707, gain = 0): BiquadFilterNode {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = hz
  node.Q.value = q
  node.gain.value = gain
  return node
}

const chain = (...nodes: AudioNode[]) => nodes.reduce((a, b) => (a.connect(b), b))

/** Pasang semua bunyi ke garis waktu mulai dari `start`; mengembalikan lamanya. */
export function schedule(ctx: BaseAudioContext, out: AudioNode, hours: readonly number[], start: number): number {
  const plan = compose(hours)
  const master = ctx.createGain()
  const limit = ctx.createDynamicsCompressor() // penahan terakhir, supaya tidak pernah pecah
  limit.threshold.value = -9
  limit.knee.value = 4
  limit.ratio.value = 14
  limit.attack.value = 0.002
  limit.release.value = 0.09
  const level = ctx.createGain()
  level.gain.value = 0.9
  chain(master, limit, level, out)

  // ruang kecil supaya drum tidak kering
  const room = ctx.createConvolver()
  room.buffer = noise(ctx, 0.55, (t) => Math.exp(-t * 9) * 0.5)
  const wet = ctx.createGain()
  wet.gain.value = 0.16
  chain(room, filter(ctx, 'highpass', 260), wet, master)

  // ampli: gigit dulu, potong rendahnya, distorsi, lalu kabinet
  const curve = new Float32Array(2049)
  for (let i = 0; i < curve.length; i++) {
    const x = (i / 1024 - 1) * 1.05 + 0.04
    curve[i] = Math.tanh(x * 3.1) * 0.92
  }
  const amp = (pan: number, presence: number) => {
    const drive = ctx.createGain()
    drive.gain.value = 3.1
    const shaper = ctx.createWaveShaper()
    shaper.curve = curve
    shaper.oversample = '4x'
    const side = ctx.createStereoPanner()
    side.pan.value = pan
    const volume = ctx.createGain()
    volume.gain.value = 0.23
    chain(drive, filter(ctx, 'highpass', 115), filter(ctx, 'peaking', 850, 0.8, 5), shaper, filter(ctx, 'highpass', 78), filter(ctx, 'peaking', 430, 0.9, -4), filter(ctx, 'peaking', presence, 1, 3), filter(ctx, 'lowpass', 5200, 0.8), filter(ctx, 'lowpass', 6400, 0.6), side, volume, master)
    return drive
  }
  const amps = [amp(-0.82, 2500), amp(0.82, 2950)]

  // tiap nada dibuat sekali lalu dipakai ulang; dua rekaman berbeda untuk kiri dan kanan
  const shelf = new Map<string, AudioBuffer>()
  const chord = (note: number, muted: boolean, take: number): AudioBuffer => {
    const key = `${note}|${muted}|${take}`
    const found = shelf.get(key)
    if (found) return found
    const seconds = muted ? 0.2 : 2.2, detune = take ? 1.0032 : 0.9978
    const strings = [0, 7, 12].map((step, i) => string(ctx, ROOT * 2 ** ((note + step) / 12) * detune, seconds, muted, 9001 + take * 577 + i * 131 + note * 17))
    const buffer = ctx.createBuffer(1, strings[0].length, ctx.sampleRate), data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = strings[0][i] * 0.5 + strings[1][i] * 0.36 + strings[2][i] * (muted ? 0.1 : 0.26)
    shelf.set(key, buffer)
    return buffer
  }
  const play = (buffer: AudioBuffer, at: number, gain: number, to: AudioNode, end?: number) => {
    const source = ctx.createBufferSource(), volume = ctx.createGain()
    source.buffer = buffer
    volume.gain.setValueAtTime(gain, at)
    if (end !== undefined) {
      volume.gain.setValueAtTime(gain, Math.max(at, end - 0.018))
      volume.gain.linearRampToValueAtTime(0, end) // tangan menutup senar sebelum pukulan berikutnya
    }
    chain(source, volume, to)
    source.start(at)
    if (end !== undefined) source.stop(end + 0.01)
  }

  const bassBus = ctx.createGain()
  bassBus.gain.value = 0.42
  const bassShape = ctx.createWaveShaper()
  bassShape.curve = curve
  const bassLevel = ctx.createGain()
  bassLevel.gain.value = 0.3
  chain(bassBus, bassShape, filter(ctx, 'highpass', 42), filter(ctx, 'lowpass', 900), bassLevel, master)
  const bass = new Map<number, AudioBuffer>()

  plan.guitar.forEach((hit, i) => {
    const next = plan.guitar[i + 1]
    const at = start + hit.at, end = next ? start + next.at : at + 2.2
    amps.forEach((to, take) => play(chord(hit.note, hit.muted, take), at + take * 0.009, hit.power, to, end + take * 0.009))
    if (!bass.has(hit.note)) {
      const data = string(ctx, (ROOT / 2) * 2 ** (hit.note / 12), 2.2, false, 4242)
      const buffer = ctx.createBuffer(1, data.length, ctx.sampleRate)
      buffer.getChannelData(0).set(data)
      bass.set(hit.note, buffer)
    }
    play(bass.get(hit.note)!, at, hit.power, bassBus, end)
  })

  for (const t of plan.kick) {
    const at = start + t, tone = ctx.createOscillator(), body = ctx.createGain()
    tone.frequency.setValueAtTime(170, at)
    tone.frequency.exponentialRampToValueAtTime(52, at + 0.055)
    body.gain.setValueAtTime(0.0001, at)
    body.gain.exponentialRampToValueAtTime(0.85, at + 0.002)
    body.gain.exponentialRampToValueAtTime(0.001, at + 0.17)
    chain(tone, body, master)
    tone.start(at)
    tone.stop(at + 0.2)
  }
  const click = noise(ctx, 0.012, (t) => Math.exp(-t * 420))
  const clickIn = filter(ctx, 'bandpass', 3800, 0.8)
  clickIn.connect(master)
  plan.kick.forEach((t) => play(click, start + t, 0.55, clickIn))

  const rattle = noise(ctx, 0.26, (t) => Math.exp(-t * 19))
  const snareIn = filter(ctx, 'highpass', 900)
  chain(snareIn, filter(ctx, 'peaking', 2400, 0.9, 5), master)
  snareIn.connect(room)
  for (const t of plan.snare) {
    const at = start + t
    play(rattle, at, 0.5, snareIn)
    for (const [hz, gain] of [[188, 0.42], [331, 0.2]]) {
      const tone = ctx.createOscillator(), body = ctx.createGain()
      tone.type = 'triangle'
      tone.frequency.setValueAtTime(hz * 1.25, at)
      tone.frequency.exponentialRampToValueAtTime(hz, at + 0.03)
      body.gain.setValueAtTime(gain, at)
      body.gain.exponentialRampToValueAtTime(0.001, at + 0.13)
      chain(tone, body, master)
      tone.start(at)
      tone.stop(at + 0.15)
    }
  }

  // simbal: derau tinggi yang dicampur enam gelombang kotak tak selaras
  const metal = (seconds: number, fade: number) => {
    const buffer = noise(ctx, seconds, (t) => Math.exp(-t * fade)), data = buffer.getChannelData(0)
    const parts = [2053, 3079, 4177, 5437, 6313, 8089]
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate
      let ring = 0
      for (const hz of parts) ring += Math.sin(t * hz * 6.2832) > 0 ? 1 : -1
      data[i] = data[i] * 0.62 + (ring / 6) * 0.3 * Math.exp(-t * fade)
    }
    return buffer
  }
  const cymbals = filter(ctx, 'highpass', 6200)
  cymbals.connect(master)
  cymbals.connect(room)
  const tick = metal(0.09, 58), wash = metal(2.2, 2.3)
  plan.hat.forEach((t, i) => play(tick, start + t, i % 2 ? 0.1 : 0.17, cymbals))
  plan.crash.forEach((t) => play(wash, start + t, 0.34, cymbals))

  return hours.length * BEAT + TAIL
}

/** `ctx` dibuat langsung saat tombol ditekan (syarat peramban), lalu diserahkan ke sini. */
export function startRiff(ctx: AudioContext, hours: readonly number[], events: RiffEvents): Riff {
  const out = ctx.createGain()
  out.connect(ctx.destination)
  const start = ctx.currentTime + 0.08
  const length = schedule(ctx, out, hours, start)
  const day = hours.length * BEAT
  let raf = 0, last = -1, done = false

  const stop = () => {
    if (done) return
    done = true
    cancelAnimationFrame(raf)
    out.gain.cancelScheduledValues(ctx.currentTime)
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
    setTimeout(() => void ctx.close(), 260)
  }
  const follow = () => {
    if (done) return
    const t = ctx.currentTime - start
    if (t >= length) {
      stop()
      return events.onEnd()
    }
    const hour = Math.floor(t / BEAT)
    if (t >= 0 && t < day) {
      events.onMove(t / day)
      if (hour !== last) events.onHour((last = hour), 0.35 + hours[hour] * 0.65)
    } else if (t >= day && last !== hours.length) {
      last = hours.length
      events.onMove(-1)
      events.onHour(0, 1)
    }
    raf = requestAnimationFrame(follow)
  }
  raf = requestAnimationFrame(follow)
  return { stop }
}
