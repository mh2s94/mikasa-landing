# Mikasa Landing Portfolio — Design

**Tanggal:** 2026-11-29
**Status:** Disetujui (verbal: "lanjut")

## Intent

Ganti total halaman depan `mikasa.me` (kini 1 file statis hub "Mikasa Network")
menjadi **landing page portofolio 3D Creator** memakai desain yang diberikan user.
Pemilik/branding: **Mauliyadi Hamsa**. Halaman berdiri sendiri (tautan lama
Monitor/Admin/Underground dihapus dari halaman depan, sesuai keputusan user).

## Spesifikasi visual

Spec lengkapnya = prompt desain user (disalin ke lampiran repo
`docs/specs/source-prompt.md`). Dokumen ini hanya mencatat **keputusan** dan
**penyesuaian** terhadap spec itu.

## Goals

- Landing page responsif: Hero, Marquee, About, Services, Projects.
- Animasi sesuai spec: magnet kursor, marquee ikut scroll, teks per-huruf, kartu sticky bertumpuk.
- Deploy otomatis dari GitHub Actions; server tidak build.

## Non-goals

- Tidak menambah halaman lain (single page).
- Tidak menyentuh subdomain `monitor.`, `admin.`, `internal.`, `music.`.
- Tidak ada backend/API, tidak ada form pengiriman.

## Anti-goals

- Situs lain rusak karena deploy. (Dicegah: deploy terbatas pada `index.html`,
  `assets/`, `media/` di `public_html`; tanpa `--delete` pada root.)
- Tampilan live rusak tanpa bisa dibalik. (Dicegah: backup 3 lapis.)

## Constraints

- Stack: Vite + React 18 + TypeScript + Tailwind 3.4 + Framer Motion + Lucide React.
- Font Kanit (Google Fonts).
- Aset dari host pihak ketiga diunduh & disimpan di repo (`public/media/`).
- Build hanya di CI; server hanya menerima hasil.

## Keputusan (call)

1. **Nama heading:** "hi, i'm jack" `whitespace-nowrap` 17.5vw tidak muat untuk
   "Mauliyadi Hamsa" → heading besar 2 baris (`Mauliyadi` / `Hamsa`), "hi, i'm"
   kecil di atas. `<title>` = `Mauliyadi Hamsa — 3D Creator`.
2. **Deploy scoped:** `dist/index.html` → `public_html/index.html`;
   `dist/assets/` → `public_html/assets/` dan `dist/media/` → `public_html/media/`
   (hapus-versi-lama hanya di dalam folder itu). Root `public_html` tidak di-`--delete`.
3. **Backup 3 lapis:** branch `original` + tag `v0-original` di repo;
   `~/landing-backups/index.html.<timestamp>` di server; salinan lokal di HP.
4. **Test = build + typecheck + smoke HTML live** (bukan unit test), karena ini
   halaman visual statis; unit test tidak memberi nilai.
5. **Aset besar:** cek ukuran saat unduh; bila GIF total terlalu besar, optimalkan
   (mis. turunkan resolusi) sebelum commit.

## Yang dibangun

Seksi/komponen: Navbar, HeroSection, MarqueeSection, AboutSection, ServicesSection,
ProjectsSection, ContactButton, LiveProjectButton, FadeIn, Magnet, AnimatedText.
Struktur file ada di rencana implementasi.

## Sisa keputusan untuk builder

Detail nilai animasi/ukuran sudah dipatok spec; builder mengikuti spec untuk
ukuran/warna/durasi dan hanya menyelesaikan hal yang spec memang tidak tentukan
(mis. nama file aset, isi array data).
