// 12 klip motion graphic untuk marquee (6 jaringan + 6 musik, animated WebP).
// Dua baris: baris atas bergeser ke kanan, baris bawah ke kiri.
// Klip 01-06 bertema jaringan (cyan), 07-12 bertema musik (amber); diacak
// agar tiap baris bervariasi.
const clip = (n: number) =>
  `/media/marquee/${String(n).padStart(2, '0')}.webp`

export const marqueeRow1 = [1, 7, 2, 8, 3, 9].map(clip)
export const marqueeRow2 = [4, 10, 5, 11, 6, 12].map(clip)
