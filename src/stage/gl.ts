// Pembungkus kecil WebGL2: kompilasi, tekstur, dan matriks putar.

export type Uniforms = Record<string, WebGLUniformLocation | null>

const jeda = (ms: number) => new Promise((selesai) => setTimeout(selesai, ms))

/** Kompilasi di latar bila kartu grafis mendukung, supaya halaman tidak tersendat. */
export async function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string): Promise<Uniforms> {
  const program = gl.createProgram()!
  const shaders = ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, `#version 300 es\n${source.trim()}`)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    return shader
  })
  gl.bindAttribLocation(program, 0, 'a')
  gl.linkProgram(program)
  const parallel = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null
  if (parallel) {
    for (let i = 0; i < 500 && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR); i++) await jeda(16)
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`shader: ${shaders.map((s) => gl.getShaderInfoLog(s) ?? '').join(' ')} ${gl.getProgramInfoLog(program) ?? ''}`.slice(0, 600))
  }
  gl.useProgram(program)

  // satu segitiga yang menutup seluruh kanvas
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const uniforms: Uniforms = {}
  for (let i = 0, n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number; i < n; i++) {
    const { name } = gl.getActiveUniform(program, i)!
    uniforms[name.replace(/\[0\]$/, '')] = gl.getUniformLocation(program, name)
  }
  return uniforms
}

/** Tekstur baru di slot tertentu; isinya menyusul. */
export function texture(gl: WebGL2RenderingContext, unit: number): WebGLTexture {
  const id = gl.createTexture()!
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, id)
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) gl.texParameteri(gl.TEXTURE_2D, key, value)
  return id
}

/** Putaran X lalu Y lalu Z, kolom dulu (siap untuk uniformMatrix3fv). */
export function rotation(x: number, y: number, z: number): Float32Array {
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z)
  return new Float32Array([
    c * e, a * f + b * d * e, b * f - a * d * e,
    -c * f, a * e - b * d * f, b * e + a * d * f,
    d, -b * c, a * c,
  ])
}

/**
 * Tabel pelangi: warna yang dipantulkan alur piringan untuk setiap sudut cahaya (0..4), empat orde pertama.
 * Dihitung sekali di sini supaya tiap piksel cukup membaca satu titik tekstur.
 */
export function rainbow(size = 512): Uint8Array {
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  const bump = (x: number, a: number, b: number, c: number, d: number, e: number, f: number) =>
    clamp(1 - (a * (x - b)) ** 2 - c) + clamp(1 - (d * (x - e)) ** 2 - f)
  const wave = (x: number): number[] =>
    x <= 0 || x >= 1
      ? [0, 0, 0]
      : [
          bump(x, 3.54585104, 0.69549072, 0.02312639, 3.9030714, 0.11748627, 0.8489713),
          bump(x, 2.93225262, 0.49228336, 0.15225084, 3.21182957, 0.86755042, 0.88445281),
          bump(x, 2.41593945, 0.2769988, 0.52607955, 3.96587128, 0.6607786, 0.73949448),
        ]
  const out = new Uint8Array(size * 4)
  for (let i = 0; i < size; i++) {
    const sum = [0, 0, 0]
    for (let blur = -3; blur <= 3; blur++) {
      const angle = (i / size) * 4 + blur * 0.02
      for (let order = 1; order <= 4; order++) {
        const color = wave((angle / order - 0.39) / 0.37)
        for (let c = 0; c < 3; c++) sum[c] += (color[c] * (1.2 - 0.22 * order)) / 7
      }
    }
    for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.min(255, sum[c] * 127.5)
    out[i * 4 + 3] = 255
  }
  return out
}
