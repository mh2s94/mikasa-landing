// Naskah gerak (Theatre.js). Dua garis waktu:
//  - "Terbit": pembuka, sekali main, dalam detik.
//  - "Perjalanan": mengikuti gulir, 0 Depan, 1 Jaringan, 2 Musik, 3 Bot, 4 Kontak.
import { getProject, types } from '@theatre/core'

type Curve = readonly [number, number, number, number]
const FLOW: Curve = [0.55, 0, 0.45, 1]
const SOFT: Curve = [0.16, 1, 0.3, 1]
const EVEN: Curve = [0, 0, 1, 1]
type Key = readonly [at: number, value: number, curve?: Curve]

const TURN = Math.PI * 2

const LAST = 4
const JOURNEY = {
  /** letak dan ukuran cakram: berpindah dari tempat ke-n ke tempat berikutnya */
  place: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]],
  /** cakrawala: di Depan, turun ke luar layar, naik melewati layar, turun lagi, lalu di Kontak */
  horizon: [[0, 0], [0.78, 1], [1.2, 1], [1.86, 2], [2.16, 2], [2.84, 3], [3.2, 3], [4, 4]],
  swell: [[0, 1], [1, 1], [1.5, 1.14], [2, 1], [2.5, 1.1], [3, 1], [4, 1]],
  tiltX: [[0, -0.35], [1, -0.16], [2, TURN - 0.24], [3, TURN - 1.02], [4, TURN - 0.1]],
  tiltY: [[0, 0.42], [1, 0.16], [2, 0.3], [3, 0], [4, 0]],
  /** dalamnya gelombang di kaca */
  waves: [[0, 0.5], [1, 0.4], [2, 0.5], [3, 0.46], [4, 0.55]],
  lens: [[0, 0.42], [1, 0.42], [2, 0.42], [3, 0.2], [4, 0.6]],
  /** ukiran 24 jam di tepi cakram */
  hours: [[0, 0], [0.5, 0], [1, 1], [2, 1], [2.5, 0], [4, 0]],
  /** langit siang, mint, dan senja, ditumpuk di atas langit pagi; bergantinya saat tertutup tanah atau lewat putih */
  day: [[0, 0], [0.34, 0], [0.86, 1], [1.88, 1], [1.96, 0], [4, 0]],
  mint: [[0, 0], [1.96, 0], [2.06, 1], [4, 1]],
  dusk: [[0, 0], [3.26, 0], [3.6, 1], [4, 1]],
  /** silau di antara dua langit yang jauh warnanya, supaya peralihannya tidak lewat abu-abu */
  glare: [[0, 0], [0.44, 0.9], [0.92, 0], [3.06, 0], [3.44, 0.92], [3.86, 0], [4, 0]],
  sun: [[0, 0.42], [0.8, 0], [3.2, 0], [4, 0.5]],
  sunX: [[0, 0.55], [2, 0.5], [4, 0.5]],
  /** putaran piringan, radian per detik */
  spin: [[0, 0.25], [1, 0.1], [2, 0.9], [3, 0.2], [4, 0.35]],
} satisfies Record<string, readonly Key[]>

export const OPENING_LENGTH = 3
const OPENING = {
  /** garis cahaya merekah dari tengah */
  line: [[0, 0.16], [0.75, 1, SOFT]],
  /** lampu di bawah tanah menyala */
  lamps: [[0.15, 0], [1.1, 1, FLOW]],
  /** langit dari gelap ke pagi */
  sky: [[0.55, 0], [2.2, 1, FLOW]],
  /** cakram terbit: 1 = masih terkubur */
  buried: [[0.1, 1], [2.1, 0, [0.5, 0, 0.12, 1]]],
  turn: [[0, -2.5], [2.5, 0, SOFT]],
  /** nama keluar dari cakrawala: 1 = masih di bawah tanah */
  nameUnder: [[0.95, 1], [2.15, 0, SOFT]],
  ui: [[1.3, 0], [2.2, 1, EVEN]],
} satisfies Record<string, readonly Key[]>

export type Journey = Record<keyof typeof JOURNEY, number>
export type Opening = Record<keyof typeof OPENING, number>

type Tracks = Record<string, readonly Key[]>

function sheetState(object: string, tracks: Tracks, length: number) {
  const trackData: Record<string, unknown> = {}
  const trackIdByPropPath: Record<string, string> = {}
  for (const [name, keys] of Object.entries(tracks)) {
    trackIdByPropPath[JSON.stringify([name])] = name
    trackData[name] = {
      type: 'BasicKeyframedTrack',
      __debugName: name,
      keyframes: keys.map(([position, value, curve = FLOW], i) => {
        const next = keys[i + 1]?.[2] ?? FLOW
        return { id: `${name}${i}`, position, value, connectedRight: true, handles: [curve[2], curve[3], next[0], next[1]], type: 'bezier' }
      }),
    }
  }
  return {
    staticOverrides: { byObject: {} },
    sequence: { subUnitsPerUnit: 30, length, type: 'PositionalSequence', tracksByObject: { [object]: { trackData, trackIdByPropPath } } },
  }
}

const start = (tracks: Tracks) => Object.fromEntries(Object.entries(tracks).map(([name, keys]) => [name, types.number(keys[0][1])]))

export interface Score {
  journey(at: number): Journey
  opening(seconds: number): Opening
}

export async function loadScore(): Promise<Score> {
  const project = getProject('mikasa.me', {
    state: {
      sheetsById: { Terbit: sheetState('pembuka', OPENING, OPENING_LENGTH), Perjalanan: sheetState('cakram', JOURNEY, LAST) },
      definitionVersion: '0.4.0',
      revisionHistory: ['1'],
    },
  })
  const rise = project.sheet('Terbit')
  const travel = project.sheet('Perjalanan')
  const first = rise.object('pembuka', start(OPENING))
  const disc = travel.object('cakram', start(JOURNEY))
  await project.ready
  return {
    journey(at) {
      travel.sequence.position = Math.min(LAST, Math.max(0, at))
      return disc.value as Journey
    },
    opening(seconds) {
      rise.sequence.position = Math.min(OPENING_LENGTH, Math.max(0, seconds))
      return first.value as Opening
    },
  }
}
