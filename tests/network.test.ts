import assert from 'node:assert/strict'
import test from 'node:test'
import { headline, readNetwork } from '../src/lib/network.ts'

const reply = (extra: object = {}) => ({
  ok: true,
  devices: { total: 34, up: 34, down: 0, unknown: 0 },
  busy: { hours: Array.from({ length: 24 }, (_, i) => i * 10), peak_hour: 23, days: 14 },
  clients: { total: 187 },
  ...extra,
})

test('angka dibaca dan tinggi jam dihitung terhadap jam paling ramai', () => {
  const n = readNetwork(reply())!
  assert.equal(n.total, 34)
  assert.equal(n.clients, 187)
  assert.equal(n.peak, 23)
  assert.equal(n.hours![23], 1)
  assert.equal(n.hours![0], 0)
})

test('balasan gagal, kosong, atau bukan bentuk yang dikenal ditolak', () => {
  for (const bad of [null, 'teks', [], {}, { ok: false }, { ok: true }, reply({ devices: { total: 0 } }), reply({ devices: { total: '34' } })]) assert.equal(readNetwork(bad), null)
})

test('data jam yang bolong tidak merusak halaman', () => {
  const hours = Array.from({ length: 24 }, (_, i) => (i === 20 ? 50 : null))
  assert.deepEqual(readNetwork(reply({ busy: { hours, peak_hour: 20 } }))!.hours![20], 1)
  assert.equal(readNetwork(reply({ busy: { hours: Array(24).fill(null), peak_hour: null } }))!.hours, null)
  assert.equal(readNetwork(reply({ busy: { hours: [1, 2, 3], peak_hour: 99 } }))!.hours, null)
  assert.equal(readNetwork(reply({ busy: { hours: [1, 2, 3], peak_hour: 99 } }))!.peak, null)
  assert.equal(readNetwork(reply({ clients: { total: null } }))!.clients, null)
})

test('kalimat status netral saat ada titik yang padam atau tidak terbaca', () => {
  const say = (up: number, down: number) => headline(readNetwork(reply({ devices: { total: 34, up, down, unknown: 34 - up - down } }))!)
  assert.equal(say(34, 0), 'Semua 34 titik menyala')
  assert.equal(say(31, 3), '34 titik dipantau')
  assert.equal(say(32, 0), '34 titik dipantau')
  assert.equal(say(0, 34), '34 titik dipantau')
})
