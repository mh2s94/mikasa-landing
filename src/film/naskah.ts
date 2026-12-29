// Pemutar naskah gerak (Theatre.js): angka-angkanya ada di gerak.ts.
import { getProject, types } from '@theatre/core'
import { AKHIR_PEMBUKA, ALIR, FAJAR, TURUN, type Fajar, type Key, type Turun } from './gerak'

type Tracks = Record<string, readonly Key[]>
function sheetState(object: string, tracks: Tracks, length: number) {
  const trackData: Record<string, unknown> = {}, trackIdByPropPath: Record<string, string> = {}
  for (const [name, keys] of Object.entries(tracks)) {
    trackIdByPropPath[JSON.stringify([name])] = name
    trackData[name] = {
      type: 'BasicKeyframedTrack',
      __debugName: name,
      keyframes: keys.map(([position, value, curve = ALIR], i) => {
        const next = keys[i + 1]?.[2] ?? ALIR
        return { id: `${name}${i}`, position, value, connectedRight: true, handles: [curve[2], curve[3], next[0], next[1]], type: 'bezier' }
      }),
    }
  }
  return { staticOverrides: { byObject: {} }, sequence: { subUnitsPerUnit: 30, length, type: 'PositionalSequence', tracksByObject: { [object]: { trackData, trackIdByPropPath } } } }
}
const awal = (tracks: Tracks) => Object.fromEntries(Object.entries(tracks).map(([name, keys]) => [name, types.number(keys[0][1])]))

export interface Naskah {
  fajar(detik: number): Fajar
  turun(at: number): Turun
}

export async function muatNaskah(): Promise<Naskah> {
  const project = getProject('mikasa.me', {
    state: { sheetsById: { Fajar: sheetState('kamera', FAJAR, AKHIR_PEMBUKA), Turun: sheetState('kamera', TURUN, 4) }, definitionVersion: '0.4.0', revisionHistory: ['3'] },
  })
  const satu = project.sheet('Fajar'), dua = project.sheet('Turun')
  const a = satu.object('kamera', awal(FAJAR)), b = dua.object('kamera', awal(TURUN))
  await project.ready
  return {
    fajar: (detik) => ((satu.sequence.position = Math.min(AKHIR_PEMBUKA, Math.max(0, detik))), a.value as Fajar),
    turun: (at) => ((dua.sequence.position = Math.min(4, Math.max(0, at))), b.value as Turun),
  }
}
