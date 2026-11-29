# Desain: Section About mikasa.me (portofolio + sosial media)

Tanggal: 2026-11-29
Status: menunggu persetujuan

## Intent

Section `#about` di `mikasa.me` harus menampilkan profil Mauliyadi Hamsa
(bio + sosial media) yang diambil dari `monitor.mikasa.me/tentang`, lalu
diterapkan dengan tema gelap `mikasa.me` yang sekarang. Nuansa dinamis,
sesuai konsep `mikasa.me` sebagai portofolio.

## Goals

- Membawa bio (3 paragraf) + 3 poin (Terbuka soal jaringan, Privasi
  dijaga, Mudah dihubungi) + atribusi dari `/tentang`.
- Menampilkan deretan sosial media: Instagram, TikTok, Facebook Page,
  Facebook pribadi, Telegram.
- Mengganti 4 ikon 3D lama (`moon`, `lego`, `p59`, `group`) dengan
  visual baru bertema jaringan & musik yang dinamis.
- Tetap satu halaman (scroll), konsisten dengan situs sekarang.

## Non-goals

- Tidak membuat halaman `/about` terpisah atau routing baru.
- Tidak mengubah `monitor.mikasa.me`, `music.mikasa.me`, `admin.mikasa.me`.
- Tidak menampilkan data sensitif jaringan (IP/MAC/serial) — konten justru
  menegaskan bahwa data itu tidak ditampilkan.

## Constraints

- Warna tetap: latar `#0C0C0C`, teks `#D7E2EA`; aksen cyan `#22D3EE`
  (jaringan) & amber `#F59E0B` (musik).
- Font Kanit. Tidak menambah dependensi JS baru (framer-motion sudah dipakai).
- Ukuran tetap wajar (tanpa aset biner besar; visual dibuat inline SVG).

## Approaches

- **A. Perkaya section `#about` (dipilih).** Satu halaman, isi lama
  diperluas. Paling ringan dan konsisten.
- **B. Halaman `/about` terpisah.** Butuh routing baru; berlebihan untuk
  situs satu halaman.
- **C. Overlay/modal.** Menyembunyikan konten di balik interaksi; tidak
  ideal untuk SEO dan alur baca.

## Keputusan (panggilan saya)

1. **Paragraf ke-3** yang di monitor berbunyi "Situs ini saya buat supaya
   kondisi jaringan bisa dilihat siapa saja…" → diadaptasi jadi kalimat
   umum soal keterbukaan saya terhadap kondisi jaringan (tanpa kata
   "situs ini").
2. **Sisi musik dipertahankan**: satu kalimat soal UNDERGROUND tetap ada,
   supaya identitas ganda (network + music) terjaga.
3. **Visual baru = komponen SVG inline beranimasi** (bukan WebP): tajam di
   segala ukuran, ringan, benar-benar dinamis. 2 motif jaringan (topologi
   node, sinyal Wi-Fi) + 2 motif musik (equalizer, vinyl), cyan/amber.
4. **Ikon sosial = SVG inline** (Instagram, TikTok, Facebook, Telegram),
   tanpa pustaka ikon eksternal.
5. **Judul section** tetap "About me" (konsisten dengan nav "About").
6. **URL sosial dibersihkan** dari parameter pelacak:
   - Instagram: https://www.instagram.com/mh2s___
   - TikTok: https://www.tiktok.com/@mh2s___
   - Facebook Page: https://www.facebook.com/share/1DRzKqCRbp/
   - Facebook pribadi: https://www.facebook.com/share/1J4FuCdB3c/
   - Telegram: https://t.me/mh2s94

## Struktur section baru

```
#about
  [4 motif SVG beranimasi mengambang, kiri/kanan]
  "About me"
  bio (3 paragraf)
  atribusi: "Mauliyadi Hamsa · pemilik & pengelola Mikasa Wireless"
  [3 kartu poin: Terbuka / Privasi / Mudah dihubungi]
  [deret sosial media: ikon + nama]
  tombol Contact (tetap)
```

## Serah terima ke builder

- Isi bio final (redaksi) dan pemilihan ikon SVG final.
- Efek dinamis: hover/parallax pada kartu & sosial; animasi loop pada motif.
- Verifikasi: build, DOM, ukuran, tanpa data sensitif, tema konsisten.
