// Mesin gambar: latar jauh, benda 3D, awan dekat, kabut, lalu kilau dan warna film.
import * as T from 'three'
import { AKHIR, ARAH, DEKAT, JAUH, KABUT, LAYAR, NAIK, TURUN } from './shaders'

export interface Plate {
  /** jendela sudut yang dicakup gambar latar, dalam derajat: tengah, lebar, bawah, atas */
  window: readonly [number, number, number, number]
  far: T.Texture
  near: T.Texture | null
}

/** lensa: f = panjang fokus dalam piksel, (cx, cy) = titik yang ditatap lurus oleh kamera */
export interface Lens { f: number; cx: number; cy: number }

const quad = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
const flat = new T.Camera()

const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>, vertexShader = LAYAR, extra: T.ShaderMaterialParameters = {}) =>
  new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra })

const sheet = (material: T.Material, order: number) => {
  const mesh = new T.Mesh(quad, material)
  mesh.frustumCulled = false
  mesh.renderOrder = order
  return mesh
}

/** derau awan yang bisa disambung tepinya: rg = arus, b = gumpalan, a = serat halus */
export function noiseTexture(size = 256): T.DataTexture {
  const hash = (x: number, y: number, s: number) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 2147483647)
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296
  }
  const wrap = (v: number, n: number) => ((v % n) + n) % n
  const value = (x: number, y: number, n: number, s: number) => {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b)
    const g = (p: number, q: number) => hash(wrap(i + p, n), wrap(j + q, n), s)
    return (g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v
  }
  const cell = (x: number, y: number, n: number, s: number) => {
    const i = Math.floor(x), j = Math.floor(y)
    let m = 9
    for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) {
      const dx = i + p + hash(wrap(i + p, n), wrap(j + q, n), s) - x, dy = j + q + hash(wrap(i + p, n), wrap(j + q, n), s + 1) - y
      m = Math.min(m, dx * dx + dy * dy)
    }
    return 1 - Math.sqrt(m)
  }
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, o = (y * size + x) * 4
    data[o] = 255 * (value(u * 4, v * 4, 4, 1) * 0.65 + value(u * 9, v * 9, 9, 2) * 0.35)
    data[o + 1] = 255 * (value(u * 4, v * 4, 4, 3) * 0.65 + value(u * 9, v * 9, 9, 4) * 0.35)
    data[o + 2] = 255 * Math.min(1, Math.max(0, cell(u * 4, v * 4, 4, 5) * 0.55 + cell(u * 9, v * 9, 9, 7) * 0.3 + cell(u * 21, v * 21, 21, 9) * 0.15))
    data[o + 3] = 255 * (cell(u * 14, v * 14, 14, 11) * 0.6 + value(u * 40, v * 40, 40, 13) * 0.4)
  }
  const t = new T.DataTexture(data, size, size, T.RGBAFormat)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

const BLOOM = 5

export class Film {
  readonly renderer: T.WebGLRenderer
  readonly scene = new T.Scene()
  readonly camera = new T.PerspectiveCamera(50, 1, 0.05, 200)
  readonly noise = noiseTexture()
  private readonly target: T.WebGLRenderTarget
  private readonly chain: T.WebGLRenderTarget[] = []
  private readonly screen = new T.Mesh(quad)
  private readonly lens = { value: new T.Vector4(1, 1, 0, 0) }
  private readonly facing = { value: new T.Matrix3() }
  private readonly time = { value: 0 }
  readonly far = pass(JAUH, { ...this.plateUniforms(), uBintang: { value: 0 }, uBulan: { value: new T.Vector3(0, 1, 0) } }, ARAH)
  readonly near = pass(DEKAT, { ...this.plateUniforms(), uMata: { value: new T.Vector3() }, uJari: { value: 4.6 } }, ARAH, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })
  readonly mist = pass(KABUT, { uAwan: { value: null }, uLalu: { value: 0 }, uLaju: { value: 0 }, uRasio: { value: 1 }, uGeser: { value: 0 }, uTerang: { value: new T.Vector3() }, uTeduh: { value: new T.Vector3() }, uTerang2: { value: new T.Vector3() }, uTeduh2: { value: new T.Vector3() } }, LAYAR, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })
  private readonly down = pass(TURUN, { uAsal: { value: null }, uPx: { value: new T.Vector2() }, uAmbang: { value: 0 } })
  private readonly up = pass(NAIK, { uAsal: { value: null }, uPx: { value: new T.Vector2() } }, LAYAR, { transparent: true, blending: T.AdditiveBlending })
  readonly grade = pass(AKHIR, { uAdegan: { value: null }, uKilau: { value: null }, uKuatKilau: { value: 0.1 }, uJenuh: { value: 1.25 }, uPajanan: { value: 1 }, uSudut: { value: 0.35 }, uButir: { value: 0 }, uTeduhDi: { value: new T.Vector4(0, -1, -0.5, 0) }, uTeduhkan: { value: new T.Vector3(1, 1, 1) }, uRedam: { value: 0 }, uUkuran: { value: new T.Vector2() } })
  private readonly farSheet = sheet(this.far, -100)
  private readonly nearSheet = sheet(this.near, 100)
  private readonly mistSheet = sheet(this.mist, 110)
  /** penghalus tepi yang didukung kartu grafis ini, paling banyak 4 */
  private readonly smooth: number
  private w = 1
  private h = 1

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' })
    const gl = this.renderer.getContext() as WebGL2RenderingContext
    if (!this.renderer.capabilities.isWebGL2 || !(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('Kartu grafis ini tidak bisa menggambar terang HDR')
    this.smooth = Math.min(4, (gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) as Int32Array | null)?.[0] ?? 0)
    this.renderer.outputColorSpace = T.LinearSRGBColorSpace
    this.renderer.toneMapping = T.NoToneMapping
    this.renderer.autoClear = false
    this.renderer.info.autoReset = false
    this.target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: this.smooth, depthBuffer: true })
    for (let i = 0; i < BLOOM; i++) this.chain.push(new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }))
    this.scene.add(this.farSheet, this.nearSheet, this.mistSheet)
    this.scene.matrixWorldAutoUpdate = true
  }

  private plateUniforms(): Record<string, T.IUniform> {
    return { uLensa: this.lens, uHadap: this.facing, uPeta: { value: null }, uDerau: { value: this.noise }, uJendela: { value: new T.Vector4() }, uJam: this.time, uGerak: { value: 1 }, uTampil: { value: 1 } }
  }

  size(width: number, height: number, ratio: number): void {
    const w = Math.max(2, Math.round(width * ratio)), h = Math.max(2, Math.round(height * ratio))
    this.mist.uniforms.uRasio.value = width / height
    if (w === this.w && h === this.h) return
    this.w = w
    this.h = h
    this.renderer.setPixelRatio(1)
    this.renderer.setSize(w, h, false)
    this.target.setSize(w, h)
    this.chain.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))))
    this.grade.uniforms.uUkuran.value.set(w, h)
  }

  /** arahkan lensa: ukuran layar dalam piksel css */
  aim(lens: Lens, width: number, height: number): void {
    const m = this.camera.projectionMatrix.elements, near = this.camera.near, far = this.camera.far
    const px = (2 * lens.f) / width, py = (2 * lens.f) / height, ox = 1 - (2 * lens.cx) / width, oy = (2 * lens.cy) / height - 1
    m.fill(0)
    m[0] = px; m[5] = py; m[8] = ox; m[9] = oy; m[10] = -(far + near) / (far - near); m[11] = -1; m[14] = (-2 * far * near) / (far - near)
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert()
    this.lens.value.set(px, py, ox, oy)
  }

  show(plate: Plate | null): void {
    this.farSheet.visible = !!plate
    this.nearSheet.visible = !!plate?.near
    if (!plate) return
    const rad = Math.PI / 180, [c, w, b, a] = plate.window
    for (const [m, map] of [[this.far, plate.far], [this.near, plate.near]] as const) {
      m.uniforms.uPeta.value = map
      m.uniforms.uJendela.value.set(c * rad, w * rad, b * rad, a * rad)
    }
  }

  render(seconds: number): void {
    const { renderer, camera, target, chain, screen } = this
    this.time.value = seconds
    camera.updateMatrixWorld()
    this.mistSheet.visible = this.mist.uniforms.uLalu.value > 0 && this.mist.uniforms.uLalu.value < 1 // tidak digambar bila tidak ada awan yang ditembus
    this.facing.value.setFromMatrix4(camera.matrixWorld)
    this.near.uniforms.uMata.value.copy(camera.position)
    this.grade.uniforms.uButir.value = (seconds * 13.7) % 7
    renderer.setRenderTarget(target)
    renderer.setClearColor(0x000000, 1)
    renderer.clear()
    renderer.render(this.scene, camera)
    // kilau: diperkecil berjenjang, lalu dibesarkan sambil dijumlahkan
    let from: T.WebGLRenderTarget = target
    screen.material = this.down
    chain.forEach((to, i) => {
      this.down.uniforms.uAsal.value = from.texture
      this.down.uniforms.uPx.value.set(1 / from.width, 1 / from.height)
      this.down.uniforms.uAmbang.value = i === 0 ? 0.9 : 0
      renderer.setRenderTarget(to)
      renderer.render(screen, flat)
      from = to
    })
    screen.material = this.up
    for (let i = chain.length - 1; i > 0; i--) {
      this.up.uniforms.uAsal.value = chain[i].texture
      this.up.uniforms.uPx.value.set(0.5 / chain[i].width, 0.5 / chain[i].height)
      renderer.setRenderTarget(chain[i - 1])
      renderer.render(screen, flat)
    }
    screen.material = this.grade
    this.grade.uniforms.uAdegan.value = target.texture
    this.grade.uniforms.uKilau.value = chain[0].texture
    renderer.setRenderTarget(null)
    renderer.render(screen, flat)
  }

  dispose(): void {
    this.target.dispose()
    this.chain.forEach((t) => t.dispose())
    this.noise.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }
}
