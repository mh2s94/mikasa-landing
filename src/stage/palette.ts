// Warna langit dan cahaya. Dipakai bersama oleh lapisan CSS dan shader supaya keduanya selalu cocok.
export type Rgb = readonly [number, number, number]

export interface Sky {
  top: Rgb
  bottom: Rgb
}

export const DAWN: Sky = { top: [0.95, 0.455, 0.2], bottom: [1, 0.83, 0.64] }
export const DAY: Sky = { top: [0.62, 0.8, 0.95], bottom: [0.97, 0.97, 0.955] }
/** adegan Bot: hijau mint, cakramnya rebah seperti kolam */
export const MINT: Sky = { top: [0.44, 0.81, 0.7], bottom: [0.93, 0.985, 0.935] }
export const DUSK: Sky = { top: [0.87, 0.3, 0.13], bottom: [1, 0.68, 0.38] }

export const GLARE: Rgb = [1, 0.95, 0.88]
export const INK: Rgb = [0, 0, 0]
export const SUN: Rgb = [1, 0.97, 0.9]
export const GLOW: Rgb = [1, 0.86, 0.7]
export const LABEL: Rgb = [0.93, 0.5, 0.27]

/** warna bilah alamat peramban di tiap adegan, sama dengan warna paling atas layar */
export const hex = (c: Rgb): string => `#${c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`

export const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const css = (c: Rgb, alpha = 1): string => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')} / ${alpha})`

/** tinggi lapisan langit terhadap tinggi layar; bagian atasnya cadangan saat cakrawala turun ke luar layar */
export const SKY_HEIGHT = 1.6

/** gradasi langit dari cakrawala (bawah) ke atas, lengkungnya sama dengan fungsi udara() di shader */
export function skyGradient({ top, bottom }: Sky): string {
  const stops = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map((x) => {
    const eased = x * x * (3 - 2 * x)
    return `${css(mix(bottom, top, eased))} ${((x * 0.62) / SKY_HEIGHT) * 100}%`
  })
  return `linear-gradient(to top, ${stops.join(', ')})`
}

/** cahaya matahari di balik cakrawala: exp(-14 l²), l dalam tinggi layar */
export function sunGradient(): string {
  const stops = [0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.5].map((l) => `${css(SUN, +Math.exp(-14 * l * l).toFixed(3))} ${l * 200}%`)
  return `radial-gradient(closest-side, ${stops.join(', ')}, transparent)`
}
