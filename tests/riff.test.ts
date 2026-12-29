import assert from 'node:assert/strict'
import test from 'node:test'
import { BEAT, compose } from '../src/stage/riff.ts'

const day = [74, 51, 33, 24, 21, 28, 52, 71, 83, 88, 94, 101, 112, 106, 103, 110, 124, 148, 176, 198, 209, 196, 163, 121].map((v) => v / 209)

test('satu nada utama tiap jam, ditutup satu pukulan akhir', () => {
  const open = compose(day).guitar.filter((h) => !h.muted)
  assert.equal(open.length, 25)
  assert.deepEqual(open.map((h) => h.at), Array.from({ length: 25 }, (_, i) => i * BEAT))
})

test('jam paling ramai nadanya tertinggi, jam paling sepi nada dasar', () => {
  const open = compose(day).guitar.filter((h) => !h.muted)
  assert.equal(open[20].note, Math.max(...open.map((h) => h.note)))
  assert.equal(open[4].note, 0)
  assert.ok(open[20].power > open[4].power)
})

test('pukulan selalu berurutan dan makin rapat saat ramai', () => {
  const { guitar } = compose(day)
  assert.ok(guitar.every((h, i) => i === 0 || h.at > guitar[i - 1].at))
  const hits = (hour: number) => guitar.filter((h) => Math.floor(h.at / BEAT + 1e-6) === hour).length
  assert.ok(hits(20) > hits(8) && hits(8) > hits(4))
})

test('hari yang rata tidak menghasilkan angka rusak', () => {
  const { guitar } = compose(Array(24).fill(1))
  assert.ok(guitar.every((h) => Number.isFinite(h.note) && Number.isFinite(h.power)))
})
