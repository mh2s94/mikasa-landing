import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AKHIR_PEMBUKA, FAJAR, TERBIT, TURUN, type Key } from '../src/film/gerak.ts'

/** nilai pada saat t, tanpa lengkung: cukup untuk memeriksa susunan kuncinya */
const at = (keys: readonly Key[], t: number): number => {
  const i = keys.findIndex(([when]) => when >= t)
  if (i <= 0) return keys[i === 0 ? 0 : keys.length - 1][1]
  const [t0, a] = keys[i - 1], [t1, b] = keys[i]
  return a + ((b - a) * (t - t0)) / (t1 - t0)
}
const berurutan = (keys: readonly Key[]) => keys.every(([t], i) => i === 0 || t > keys[i - 1][0])

test('semua kunci berurutan waktunya', () => {
  for (const [nama, keys] of Object.entries({ ...FAJAR, ...TURUN })) assert.ok(berurutan(keys), nama)
})

test('awan menutup layar penuh tepat saat dunia berganti, dan hilang di setiap perhentian', () => {
  for (const n of [0, 1, 2, 3]) {
    assert.equal(at(TURUN.awan, n + 0.5), 0.5)
    assert.equal(at(TURUN.awan, n + 0.04), 0)
    assert.equal(at(TURUN.awan, n + 0.96), 1)
  }
  for (const n of [0, 1, 2, 3, 4]) assert.equal(at(TURUN.awan, n), 0)
})

test('kamera tepat di tempat di setiap perhentian', () => {
  for (const n of [0, 1, 2, 3, 4]) {
    assert.equal(at(TURUN.tinggi, n), 0)
    assert.equal(at(TURUN.tunduk, n), 0)
  }
})

test('pembuka berakhir sama persis dengan keadaan diam, jadi tidak ada lompatan', () => {
  for (const [nama, keys] of Object.entries(FAJAR)) {
    assert.equal(keys[keys.length - 1][1], TERBIT[nama as keyof typeof TERBIT], nama)
    assert.ok(keys[keys.length - 1][0] <= AKHIR_PEMBUKA, nama)
  }
})
