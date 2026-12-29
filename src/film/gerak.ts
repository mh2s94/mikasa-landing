// Data gerak film: semua waktu dan lengkungnya ada di sini, supaya mudah diubah. Diputar oleh naskah.ts (Theatre.js).
// "Fajar" = pembuka, sekali main, dalam detik. "Turun" = perjalanan mengikuti gulir, 0 Depan .. 4 Kontak.

export type Curve = readonly [number, number, number, number]
export const ALIR: Curve = [0.45, 0, 0.55, 1]
const LEMBUT: Curve = [0.16, 1, 0.3, 1]
const LEPAS: Curve = [0.5, 0, 0.9, 0.5]
export type Key = readonly [at: number, value: number, curve?: Curve]

export const AKHIR_PEMBUKA = 4.2
export const FAJAR = {
  /** kamera naik menembus awan: 1 = masih di dalam awan, 0 = sudah di atasnya */
  dalam: [[0, 1], [0.3, 1], [2.3, 0, [0.42, 0, 0.3, 1]]],
  /** matahari: dari redup kebiruan ke terang keemasan */
  terang: [[0, 0.3], [0.5, 0.34], [2.8, 1, ALIR]],
  /** huruf muncul dari awan, dihitung per huruf dari nilai ini */
  huruf: [[1.0, 0], [3.2, 1, [0.33, 0, 0.67, 1]]],
  /** kilau sesaat ketika matahari lepas dari ufuk */
  silau: [[1.6, 0], [2.3, 1, ALIR], [3.9, 0, ALIR]],
  isi: [[2.3, 0], [2.6, 1]],
} satisfies Record<string, readonly Key[]>

// tiap perpindahan: kamera jatuh, kabut menutup, dunia berganti saat tertutup, lalu kabut membuka
const pindah = <V extends number>(diam: V, keluar: V, masuk: V): Key[] =>
  [0, 1, 2, 3, 4].flatMap((n) => [...(n > 0 ? [[n - 0.4999, masuk] as Key] : []), [n, diam, LEMBUT] as Key, ...(n < 4 ? [[n + 0.4999, keluar, LEPAS] as Key] : [])])
export const TURUN = {
  /** ketinggian kamera terhadap tempat berhentinya */
  tinggi: pindah(0, -1.5, 1.7),
  /** lapisan awan yang ditembus: 0 di bawah layar, 0,5 menutup penuh, 1 sudah lewat */
  awan: [0, 1, 2, 3].flatMap<Key>((n) => [[n, 0], [n + 0.05, 0], [n + 0.5, 0.5, [0.42, 0.1, 0.8, 0.7]], [n + 0.95, 1, [0.2, 0.3, 0.58, 0.9]], [n + 0.9999, 1]]).concat([[4, 0]]),
  /** kamera menunduk sedikit saat jatuh */
  tunduk: pindah(0, 0.1, -0.05),
} satisfies Record<string, readonly Key[]>

export type Fajar = Record<keyof typeof FAJAR, number>
export type Turun = Record<keyof typeof TURUN, number>
export const TERBIT: Fajar = { dalam: 0, terang: 1, huruf: 1, silau: 0, isi: 1 }
