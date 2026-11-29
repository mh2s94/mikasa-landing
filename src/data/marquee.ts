// 20 klip preview untuk marquee (dioptimalkan ke WebP, ~7 MB total).
// Dua baris: baris atas bergeser ke kanan, baris bawah ke kiri.
const all = Array.from(
  { length: 20 },
  (_, i) => `/media/marquee/${String(i + 1).padStart(2, '0')}.webp`,
)

export const marqueeRow1 = all.slice(0, 10)
export const marqueeRow2 = all.slice(10)
