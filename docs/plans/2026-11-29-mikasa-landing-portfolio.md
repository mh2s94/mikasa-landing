# Mikasa Landing Portfolio — Implementation Plan

> **For agentic workers:** Implement task-by-task. Steps use checkbox (`- [ ]`).

**Goal:** Ganti `mikasa.me` dengan landing page portofolio 3D Creator (Mauliyadi Hamsa), dibangun Vite+React+TS+Tailwind, dideploy otomatis via GitHub Actions.

**Architecture:** SPA statis (Vite build → `dist/`). CI build di GitHub, hasil disinkron ke `~/public_html` docroot `mikasa.me` (scoped: `index.html`, `assets/`, `media/`). Server tidak build.

**Tech Stack:** Vite 5, React 18.3, TypeScript, Tailwind 3.4, framer-motion, lucide-react, Node 22 (CI).

**Spec:** `docs/specs/2026-11-29-mikasa-landing-portfolio-design.md` + prompt asli `docs/specs/source-prompt.md`.

## Global Constraints

- Tema gelap `#0C0C0C`; teks `#D7E2EA`; heading gradient `linear-gradient(180deg,#646973,#BBCCD7)`.
- Font Kanit (Google Fonts).
- Semua aset eksternal disimpan lokal di `public/media/`, dirujuk `/media/...`.
- Breakpoint Tailwind default (sm 640, md 768, lg 1024), mobile-first, pakai `clamp()`.
- Nama: judul `Mauliyadi Hamsa — 3D Creator`; heading hero 2 baris.
- Deploy tidak boleh menyentuh subdomain lain (`monitor.`/`admin.`/`internal.`/`music.`).
- Tanpa dependensi Flutter/Ruijie di sini.

## Review Focus

1. Foto hero bermagnet memakai `willChange: transform` → harus tetap mulus di mobile (tanpa layout shift).
2. Marquee menggeser 2 baris mengikuti `scrollY` → event listener `passive` + bersih saat unmount.
3. Aset tidak ditemukan / 404 → gambar harus punya `alt`, dan tidak merusak layout (aspect ratio dijaga).
4. Nama panjang "Mauliyadi Hamsa" → heading tidak overflow di layar sempit (320px).
5. Kartu Projects sticky bertumpuk → tidak saling menutupi tombol/nama saat scroll di iOS Safari.

---

### Task 0: Scaffold + tooling

**Files:** Create `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `.gitignore`

- [ ] Init Vite react-ts (manual package.json), deps sesuai spec.
- [ ] `index.html`: `<title>Mauliyadi Hamsa — 3D Creator</title>`, link Google Fonts Kanit 300–900, `lang="id"`, `theme-color #0C0C0C`.
- [ ] `src/index.css`: Tailwind directives + reset + `.hero-heading` + `body { background:#0C0C0C }`.
- [ ] Verify: `npm ci && npm run build` → sukses, `dist/index.html` ada.
- [ ] Commit.

### Task 1: Shared primitives

**Files:** Create `src/components/FadeIn.tsx`, `src/components/Magnet.tsx`, `src/components/AnimatedText.tsx`, `src/components/ContactButton.tsx`, `src/components/LiveProjectButton.tsx`

**Interfaces:**
- `FadeIn({children, delay?, duration?=0.7, x?=0, y?=30, as?='div'})` — `whileInView`, `viewport={{once:true, margin:'50px', amount:0}}`, easing `[0.25,0.1,0.25,1]`.
- `Magnet({children, padding=100, disabled?, strength=2, activeTransition?, inactiveTransition?})` — translate3d, `willChange:transform`.
- `AnimatedText({text, className?})` — per-karakter opacity 0.2→1, `useScroll` target elemen, `offset:['start 0.8','end 0.2']`.
- `ContactButton` — pill gradient + outline putih offset −3px, label "Contact Me".
- `LiveProjectButton` — ghost `border-2 #D7E2EA`, label "Live Project".

- [ ] Implement kelima komponen.
- [ ] Verify: `npm run build` sukses; typecheck bersih.
- [ ] Commit.

### Task 2: Aset + data

**Files:** Create `public/media/**`, `src/data/marquee.ts`, `src/data/projects.ts`

- [ ] Unduh 1 foto hero, 4 ikon About, 21 GIF marquee, 9 gambar project → `public/media/` (hero/, about/, gifs/, projects/).
- [ ] `marquee.ts`: `row1` (11 URL), `row2` (10 URL) — path `/media/gifs/...`.
- [ ] `projects.ts`: 3 objek `{ index, name, category, col1:[a,b], col2 }`, path `/media/projects/...`.
- [ ] Verify: semua file ada (`ls` count = 1+4+21+9), ukuran total dicatat; bila > ~120 MB, optimalkan GIF.
- [ ] Commit.

### Task 3: HeroSection (+Navbar)

**Files:** Create `src/components/Navbar.tsx`, `src/components/HeroSection.tsx`

- [ ] Navbar: 4 link About/Price/Projects/Contact, `justify-between`, warna/size/hover sesuai spec.
- [ ] Hero: h1 dua baris gradient (`.hero-heading`), teks kiri `clamp(0.75rem,1.4vw,1.5rem)`, ContactButton kanan, foto magnet absolute (mobile center, sm+ bottom-0).
- [ ] FadeIn delays: nav 0, heading 0.15, teks 0.35, tombol 0.5, foto 0.6.
- [ ] Verify: build sukses; di 375px heading tidak overflow.
- [ ] Commit.

### Task 4: MarqueeSection

**Files:** Create `src/components/MarqueeSection.tsx`

- [ ] 2 baris, tile 420×270 `rounded-2xl object-cover` lazy; row1 geser kanan, row2 kiri; offset `(scrollY - sectionTop + innerHeight) * 0.3`; listener passive + cleanup.
- [ ] Verify: build sukses; scroll rapi (preview).
- [ ] Commit.

### Task 5: AboutSection

**Files:** Create `src/components/AboutSection.tsx`

- [ ] 4 ikon 3D di sudut (posisi/ukuran/FadeIn sesuai spec), heading "About me" gradient, paragraf `AnimatedText`, ContactButton bawah.
- [ ] Verify: build sukses.
- [ ] Commit.

### Task 6: ServicesSection

**Files:** Create `src/components/ServicesSection.tsx`

- [ ] Latar putih `rounded-t-[40px..60px]`, heading "Services", 5 item (01–05) dengan nomor besar + nama + deskripsi, garis pemisah `rgba(12,12,12,.15)`, stagger `i*0.1`.
- [ ] Verify: build sukses.
- [ ] Commit.

### Task 7: ProjectsSection

**Files:** Create `src/components/ProjectsSection.tsx`

- [ ] 3 kartu sticky (`top-24 md:top-32`, container `h-[85vh]`), scale `1-(total-1-index)*0.03`, `top: index*28px`; layout 2 kolom (40% 2 gambar tumpuk, 60% 1 gambar tinggi) + LiveProjectButton.
- [ ] Verify: build sukses; tumpukan rapi di scroll (preview).
- [ ] Commit.

### Task 8: Rakit App + polish

**Files:** Modify `src/App.tsx`

- [ ] Susun 5 seksi berurutan; wrapper `overflowX:'clip'`.
- [ ] `npm run build` + `npm run preview`; cek 375 / 768 / 1280 px; pastikan Review Focus lolos.
- [ ] Commit.

### Task 9: Repo GitHub + CI + secrets

**Files:** Create `.github/workflows/deploy.yml`

- [ ] `gh repo create mh2s94/mikasa-landing --private`; set secrets `DEPLOY_HOST/USER/SSH_KEY`, var `DEPLOY_KNOWN_HOSTS`, `SITE_URL=https://mikasa.me`.
- [ ] Workflow: Node 22 → `npm ci` → `npm run build`; SSH key; `retry` 3× + `ConnectionAttempts=3`; backup server lalu rsync scoped (index.html; `--delete` hanya pada `assets/` dan `media/`); verifikasi `curl` + penanda.
- [ ] Push `main` + branch `original` (isi halaman lama) + tag `v0-original`.
- [ ] Verify: workflow sukses (hijau).

### Task 10: Backup + deploy pertama + verifikasi

- [ ] Simpan halaman lama: `v0-original`, `~/landing-backups/`, salinan `/storage/emulated/0/mikasa-backup/landing/`.
- [ ] Deploy pertama → cek `https://mikasa.me` HTTP 200, judul & penanda versi benar, subdomain lain tetap 200.
- [ ] Verifikasi rollback: `cp ~/landing-backups/index.html.<ts> ~/public_html/index.html` → 200; lalu pasang lagi versi baru.

### Task 11: Laporan

- [ ] Tulis laporan singkat ke `/storage/emulated/0/mikasa-backup/` (untuk diteruskan ke Claude).
