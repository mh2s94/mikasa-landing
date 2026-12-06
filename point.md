# Catatan diskusi — mikasa-landing

## 2026-12-06 · Rombak bagian Showcase

**Permintaan:** saran rombak Showcase + artefak mockup, pakai skill yang ada
(dipakai: `design-taste-frontend`, tipe artefak Design canvas).

**Mockup:** https://claude.ai/artifact/RDuhXTnKdj9pq32yCdGVpy (privat, artboard `Main.dc.html`)

### Masalah di Showcase sekarang (`src/components/Showcase.tsx`)
1. Hanya Mikasa Wireless yang punya gambar; Underground & Panel Admin cuma kartu teks.
2. HUD ungu-navy (`showcase/Art.tsx`) bertabrakan dengan palet situs (hitam #0C0C0C + baja #D7E2EA).
3. Teks HUD 7–9px, tak terbaca; saat API gagal yang tampil "DATA TIDAK TERSEDIA" + tanda "—" → terlihat rusak.
4. Angka besar 01/02/03 tidak memberi informasi; dua tombol "Kunjungi Situs" kembar.
5. Tombol mati "Tampilan Saja" terlihat seperti error.
6. Judul "SHOWCASE" generik, tidak menyebut apa yang ditampilkan.
7. Section kurang lebih 1,7 layar; FadeIn di semua elemen.

### Usulan rombak (yang ada di mockup)
- Judul kiri: "Tiga sistem yang saya bangun dan jalankan sendiri" + label kecil "Showcase".
- **Mikasa Wireless = kartu utama lebar**: teks + 3 angka besar (node aktif, uptime 30 hari, trafik 14 hari)
  + frame browser `monitor.mikasa.me` berisi grafik uptime 30 batang, status per grup, jam sibuk 24 jam. Indikator "Langsung · segar tiap 30 detik".
- **Underground**: pratinjau sampul majalah (kertas krem, masthead besar, 3 rubrik) + tombol "Baca majalahnya".
- **Panel Admin**: kerangka panel yang diburamkan + lencana gembok "Akses tim internal" (ganti tombol mati) + chip stack.
- Palet tetap situs (hitam + baja), hijau hanya untuk status "up", oranye untuk "di bawah 99%". Tanpa ungu.
- Tombol beda: utama solid (monitor), kedua outline (majalah), admin tanpa tombol.
- Hover: kartu naik 2px, tombol naik; animasi dimatikan saat reduced-motion.

### Catatan teknis untuk implementasi nanti
- Data tetap dari `/api/showcase.php` (field `devices`, `uptime.series`, `groups`, `busy.hours`, `traffic`).
- State gagal/loading: tampilkan kerangka abu + "Data sedang dimuat" — jangan "—" di mana-mana.
- Angka di mockup (58 node, 99,8%, 3,4 TB, nama grup) adalah **contoh**, bukan data nyata.
- Belum ada perubahan kode di repo; menunggu persetujuan desain.

### Langkah berikut (menunggu keputusan user)
- Setuju arah ini? Lalu: implementasi di `Showcase.tsx` (+ versi mobile 390px), atau
- Minta varian lain (mis. tetap gaya HUD tapi palet baja & teks lebih besar).
