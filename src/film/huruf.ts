// Judul: huruf logam raksasa yang berdiri di lautan awan.
import * as T from 'three'
import { shapes } from './bentuk'
import { JUDUL } from './judul'

const TEBAL = 0.3

export function buildTitle() {
  const group = new T.Group()
  const face = new T.MeshPhysicalMaterial({ color: 0x564f4b, metalness: 1, roughness: 0.13, clearcoat: 0.5, clearcoatRoughness: 0.06 })
  const edge = new T.MeshStandardMaterial({ color: 0xffc26b, metalness: 1, roughness: 0.18 })
  const letters = JUDUL.map(({ baris, d }) => {
    const bevel = baris === 0 ? 0.011 : 0.016
    const geometry = new T.ExtrudeGeometry(shapes(d), { depth: TEBAL - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 10 })
    geometry.computeBoundingBox()
    const mesh = new T.Mesh(geometry, [face, edge])
    mesh.position.z = -7 - TEBAL + bevel
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return { mesh, row: baris, z: mesh.position.z, x: (geometry.boundingBox!.min.x + geometry.boundingBox!.max.x) / 2 }
  })
  return { group, face, edge, letters }
}
