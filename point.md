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

## 2026-12-07 · Rombak total → desain "Echo — 3D Studio"

**Permintaan:** rombak seluruh mikasa landing memakai prompt Echo, tanpa mengubah isi prompt,
fungsi Mikasa dimasukkan, tanpa bekas file desain lama, artefak asli (bukan gambar).
(Arah showcase 06-12 di atas tidak dipakai lagi.)

**Artefak (halaman hidup, privat):** https://claude.ai/artifact/2KzYbspbnwmJ5XskPXYvL2
Prompt disimpan apa adanya: `docs/specs/source-prompt.md`.

### Yang dikerjakan
- Dihapus: semua komponen lama (Hero, About, AboutMotifs, Layanan, Showcase, HUD Art/ArtMobile,
  Marquee, Contact, SocialLinks, dll), `src/data` lama, `public/media` lama, `tools/` perekam video, `docs` lama.
- Ditulis baru sesuai prompt: HeroSection, MarqueeSection, AboutSection, ServicesSection, ProjectsSection,
  ContactButton, LiveProjectButton, FadeIn, Magnet, AnimatedText. Semua teks, warna, ukuran, URL gambar persis prompt.
- Fungsi Mikasa yang dimasukkan (tanpa mengubah prompt, hanya mengisi yang prompt tidak tentukan):
  - Link nav: About→#about, Price→#services, Projects→#projects, Contact→#contact.
  - Tombol "Contact Me" → #contact.
  - "Live Project": 01→monitor.mikasa.me, 02→music.mikasa.me, 03→#contact.
  - Section tambahan **Contact** (setelah Projects, gaya Echo): email hello@mikasa.me, link Mikasa Wireless & UNDERGROUND,
    data jaringan langsung dari `/api/showcase.php` (node aktif, uptime 30 hari, trafik, klien; refresh 30 dtk),
    5 media sosial, © 2026 Mauliyadi Hamsa.
  - `<title>` = "Echo -- 3D Studio"; meta description memuat "Mauliyadi Hamsa" supaya cek live di deploy.yml tetap lolos.
  - `.htaccess` CSP img-src ditambah images.higgs.ai & motionsites.ai (gambar prompt dimuat dari URL aslinya).
  - Dipertahankan: `public/api/showcase.php`, semua workflow (.github), `public/media/.gitkeep` (deploy butuh folder media).
- Environment cloud baru "mikasa-landing" mengizinkan images.higgs.ai & motionsites.ai (untuk unduh aset artefak).

### Catatan
- GIF ke-21 (`hero-celestia-preview-0yO3jXO8.gif`) **404 dari sumbernya** → kotak itu kosong di situs.
- Artefak memakai salinan lokal aset (GIF dikompres jadi WebP animasi 5 dtk), karena artefak memblokir gambar dari host luar.
- Di artefak, data jaringan tampil "belum bisa dimuat" (tidak ada PHP di sana); di mikasa.me berjalan normal.
- Teks hero/about/services/projects masih teks Echo sesuai permintaan "tanpa mengubah sedikit pun".

### Langkah berikut (opsional)
- Ganti teks Echo dengan identitas Mauliyadi/Mikasa? Ganti GIF #21? Deploy via Actions → Deploy (ketik DEPLOY).
