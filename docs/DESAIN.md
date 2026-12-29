# mikasa.me: desain dan cara mengubahnya

**Gagasan.** Satu cakram melintasi garis cakrawala. Di atas garis: udara, cakramnya kaca beriak (Mikasa Wireless).
Di bawah garis: tanah, cakramnya logam beralur yang mengurai cahaya jadi pelangi (UNDERGROUND).
Menggulir berarti menggerakkan garis itu. "Satu di udara, satu di bawah tanah."

**Lima adegan, masing-masing satu layar:** Depan (langit pagi), Jaringan (langit siang), Musik (bawah tanah), Bot (hijau mint, cakram rebah seperti kolam dan link jatuh ke dalamnya), Kontak (senja).

| Mau mengubah | Buka |
|---|---|
| Tautan, sosial media, teks "Tentang saya" | `src/data/site.ts` |
| Kalimat di tiap adegan | `src/components/Front.tsx`, `NetworkScene.tsx`, `Music.tsx`, `BotScene.tsx`, `Contact.tsx` |
| Warna langit dan cahaya | `src/stage/palette.ts` (dipakai CSS dan shader sekaligus) |
| Waktu dan gerak (pembuka, perpindahan) | `src/stage/score.ts` (Theatre.js) |
| Rupa cakram | `src/stage/shader.ts` |
| Bunyi riff | `src/stage/riff.ts` |

**Angka langsung** dibaca dari `/api/showcase.php` tiap 30 detik. Hanya angka agregat: jumlah titik, jumlah orang, dan keramaian per jam.
Garis di tepi cakram adalah rata-rata orang terhubung tiap jam; jam 0 di atas, searah jarum jam. Data yang sama dimainkan sebagai riff bila tombol di cakram ditekan.

**Aturan yang dijaga**
- Satu warna aksen (`terbit`), sisanya hitam, putih, dan warna langit. Pelangi hanya muncul dari cakram.
- Huruf Poppins 400, 500, 600, disimpan sendiri di `src/assets/fonts` (lisensi OFL). Ikon Phosphor (MIT).
- CSP `script-src 'self'`: tanpa skrip sebaris dan tanpa sumber luar.
- Tidak ada nama perangkat, IP, MAC, nomor seri, SSID, atau tautan admin.
- Perangkat yang meminta gerak dikurangi mendapat halaman diam, dengan tombol "Nyalakan gerak". Tanpa WebGL2 dipakai gambar `public/media/cakram`.
- Mutu gambar cakram turun naik sendiri mengikuti kemampuan HP (`src/stage/quality.ts`); saat diam digambar 30 kali per detik.

**Perintah:** `npm run dev`, `npm test`, `npm run build`.
