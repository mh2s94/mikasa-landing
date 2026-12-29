// Gitar rancangan sendiri. Papan jarinya 24 fret = 24 jam: terang tiap fret mengikuti keramaian jaringan pada jam itu.
// Ukuran dalam sentimeter; sumbu y searah leher, z menghadap penonton, titik nol di jembatan senar.
import * as T from 'three'

const SKALA = 64.8
const fret = (n: number) => SKALA * Math.pow(2, -n / 12) // jarak fret ke-n dari jembatan
const LEBAR = (y: number) => 5.5 + ((4.3 - 5.5) * (y - 15)) / (SKALA - 15)

const box = (w: number, h: number, d: number, r: number) => {
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r
  s.absarc(x, y, r, 0, Math.PI / 2, false)
  s.absarc(-x, y, r, Math.PI / 2, Math.PI, false)
  s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5, false)
  s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2, false)
  const b = Math.min(0.14, r * 0.6, d * 0.3)
  return new T.ExtrudeGeometry(s, { depth: d - b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 6 })
}

/** bagian: muka, punggung, dan sisi badan, lalu muka, punggung, dan sisi kepala (dipahat lebih dulu, lihat unpack) */
export function buildGuitar(carved: T.BufferGeometry[]) {
  const group = new T.Group()
  const gloss = new T.MeshPhysicalMaterial({ color: 0xc9cbd2, metalness: 1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04 })
  const rim = new T.MeshPhysicalMaterial({ color: 0x9a9ca3, metalness: 1, roughness: 0.17 })
  const chrome = new T.MeshStandardMaterial({ color: 0xe6e7ea, metalness: 1, roughness: 0.1 })
  const dark = new T.MeshStandardMaterial({ color: 0x0b0a0a, metalness: 0.3, roughness: 0.45 })
  const cover = new T.MeshPhysicalMaterial({ color: 0x121214, metalness: 0.4, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.15 })
  const ebony = new T.MeshStandardMaterial({ color: 0x0d0a09, metalness: 0, roughness: 0.42 })
  const add = (g: T.BufferGeometry, m: T.Material | T.Material[], x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(g, m)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }

  // badan yang dipahat: lerengnya tajam seperti bilah
  add(carved[0], gloss)
  add(carved[1], gloss)
  add(carved[2], rim)

  // leher dan papan jari
  const neck: number[] = [], index: number[] = []
  const rows = 14, around = 12
  for (let i = 0; i <= rows; i++) {
    const y = 14 + ((SKALA - 14) * i) / rows, w = LEBAR(y) / 2, d = 2.1 + 0.5 * (1 - i / rows)
    for (let k = 0; k <= around; k++) {
      const a = Math.PI * (k / around)
      neck.push(Math.cos(a) * w, y, 0.55 - Math.pow(Math.sin(a), 0.8) * d)
    }
  }
  for (let i = 0; i < rows; i++) for (let k = 0; k < around; k++) {
    const a = i * (around + 1) + k, b = a + around + 1
    index.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const back = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(neck, 3))
  back.setIndex(index)
  back.computeVertexNormals()
  add(back, dark).material = new T.MeshPhysicalMaterial({ color: 0x060607, metalness: 0.2, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2, side: T.DoubleSide })
  const board = new T.Shape()
  board.moveTo(-LEBAR(14.6) / 2, 14.6)
  board.lineTo(LEBAR(14.6) / 2, 15.8)
  board.lineTo(LEBAR(SKALA) / 2, SKALA)
  board.lineTo(-LEBAR(SKALA) / 2, SKALA)
  add(new T.ExtrudeGeometry(board, { depth: 0.4, bevelThickness: 0.1, bevelSize: 0.05, bevelSegments: 2 }), ebony, 0, 0, 0.5)
  add(box(4.4, 0.55, 0.75, 0.1), new T.MeshStandardMaterial({ color: 0xe8e0cf, roughness: 0.4 }), 0, SKALA + 0.1, 0.5)

  // fret, dan nyala tiap jam di antaranya
  const wire = new T.InstancedMesh(new T.CylinderGeometry(0.12, 0.12, 1, 10).rotateZ(Math.PI / 2), chrome, 24)
  const glow = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 24)
  const m = new T.Matrix4()
  for (let i = 0; i < 24; i++) {
    const y = fret(i + 1), before = fret(i), w = LEBAR(y)
    wire.setMatrixAt(i, m.makeScale(w, 1, 1).setPosition(0, y, 1.02))
    glow.setMatrixAt(i, m.makeScale(w * 0.6, Math.max(0.26, (before - y) * 0.3), 1).setPosition(0, (y + before) / 2, 1.012))
    glow.setColorAt(i, new T.Color(0, 0, 0))
  }
  group.add(wire, glow)

  // kepala, setelan, dan senar
  const head = new T.Group()
  for (const [i, g] of carved.slice(3, 6).entries()) {
    const part = new T.Mesh(g, i === 2 ? rim : gloss)
    part.castShadow = part.receiveShadow = true
    head.add(part)
  }
  const pegs = Array.from({ length: 6 }, (_, i) => new T.Vector3(-2.35 - i * 0.2, 68.4 + i * 2.95, 0.3))
  const post = new T.InstancedMesh(new T.CylinderGeometry(0.42, 0.5, 1.5, 18).rotateX(Math.PI / 2), chrome, 6)
  const ring = new T.InstancedMesh(new T.CylinderGeometry(0.75, 0.82, 0.24, 20).rotateX(Math.PI / 2), chrome, 6)
  const key = new T.InstancedMesh(box(2.2, 1.5, 0.6, 0.55), chrome, 6)
  const shaft = new T.InstancedMesh(new T.CylinderGeometry(0.2, 0.2, 2.2, 10).rotateZ(Math.PI / 2), chrome, 6)
  pegs.forEach((p, i) => {
    post.setMatrixAt(i, m.makeTranslation(p.x, p.y, 0.8))
    ring.setMatrixAt(i, m.makeTranslation(p.x, p.y, 0.42))
    key.setMatrixAt(i, m.makeTranslation(-6.6 - i * 0.1, p.y, -0.95))
    shaft.setMatrixAt(i, m.makeTranslation(-4.9 - i * 0.1, p.y, -0.65))
  })
  for (const part of [post, ring, key, shaft]) part.castShadow = true
  head.add(post, ring, key, shaft)
  // kepala dimiringkan ke belakang dari ujung leher
  head.position.set(0, SKALA, 0.3)
  head.rotation.x = -0.2
  head.children.forEach((c) => c.position.setY(c.position.y - SKALA))
  group.add(head)
  head.updateMatrix()

  const thick = [0.075, 0.068, 0.058, 0.048, 0.04, 0.034]
  const strings = thick.map((r, i) => {
    const u = i / 5 - 0.5
    const a = new T.Vector3(u * 5.2, -0.4, 1.75), b = new T.Vector3(u * 3.5, SKALA + 0.1, 1.32), c = pegs[i].clone().setY(pegs[i].y - SKALA).setZ(0.95).applyMatrix4(head.matrix)
    const cord = (from: T.Vector3, to: T.Vector3, vibrate: boolean) => {
      const long = from.distanceTo(to), g = new T.CylinderGeometry(r, r, long, 6, vibrate ? 24 : 1, true)
      const mesh = new T.Mesh(g, chrome)
      mesh.position.copy(from).add(to).multiplyScalar(0.5)
      mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.clone().sub(from).normalize())
      group.add(mesh)
      return mesh
    }
    cord(b, c, false)
    cord(new T.Vector3(u * 5.2, -5.2, 0.3), a, false)
    const mesh = cord(a, b, true), swing = { value: 0 }, clock = { value: 0 }
    const material = chrome.clone()
    material.onBeforeCompile = (s) => {
      s.uniforms.uAyun = swing
      s.uniforms.uJam = clock
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uAyun, uJam;').replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed.x += uAyun*sin((position.y/${SKALA.toFixed(1)}+.5)*3.14159)*sin(uJam*${(95 + i * 17).toFixed(1)});`)
    }
    mesh.material = material
    return { swing, clock }
  })

  // pikap, jembatan, kenop
  for (const y of [3.6, 11.4]) {
    add(box(9.4, 4.7, 0.5, 0.5), dark, 0, y, 0.15)
    add(box(8, 3.5, 0.9, 0.35), cover, 0, y, 0.35)
    const screws = new T.InstancedMesh(new T.CylinderGeometry(0.24, 0.24, 0.14, 14).rotateX(Math.PI / 2), chrome, 12)
    for (let i = 0; i < 12; i++) screws.setMatrixAt(i, m.makeTranslation(((i % 6) / 5 - 0.5) * 5.4, y + (i < 6 ? 0.85 : -0.85), 1.28))
    group.add(screws)
  }
  add(box(9.2, 1.9, 1.2, 0.5), chrome, 0, -0.6, 0.1)
  const saddles = new T.InstancedMesh(box(0.8, 1.2, 0.5, 0.15), rim, 6)
  for (let i = 0; i < 6; i++) saddles.setMatrixAt(i, m.makeTranslation((i / 5 - 0.5) * 5.2, -0.5, 1.25))
  group.add(saddles)
  add(box(8.6, 1.5, 0.9, 0.6), chrome, 0, -5.2, 0.05)
  const knurl = new T.CylinderGeometry(0.98, 1.12, 1.5, 40, 1)
  const at = knurl.attributes.position
  for (let i = 0; i < at.count; i++) if (Math.hypot(at.getX(i), at.getZ(i)) > 0.5 && i % 2) at.setXYZ(i, at.getX(i) * 0.94, at.getY(i), at.getZ(i) * 0.94)
  knurl.rotateX(Math.PI / 2)
  knurl.computeVertexNormals()
  for (const [x, y] of [[9.4, -3.2], [13.4, -8.4]]) add(knurl, chrome, x, y, 1.0)
  add(new T.CylinderGeometry(0.16, 0.2, 1.6, 10).rotateX(Math.PI / 2 - 0.35), chrome, 8.6, 2.6, 0.9)
  add(new T.CylinderGeometry(0.6, 0.66, 0.24, 6).rotateX(Math.PI / 2), chrome, 8.6, 2.6, 0.36)

  return { group, glow, strings, gloss, rim, chrome }
}
