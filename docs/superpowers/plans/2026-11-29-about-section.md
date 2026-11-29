# Section About mikasa.me — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Memperkaya section `#about` di `mikasa.me` dengan profil (bio + 3 poin + sosial media) dari `monitor.mikasa.me/tentang`, plus 4 motif SVG beranimasi bertema jaringan & musik menggantikan ikon 3D lama.

**Architecture:** Satu halaman. Konten dipisah ke `src/data/about.ts`; presentasi ke komponen kecil (`AboutMotifs`, `SocialLinks`); `About.tsx` merangkai semuanya. Semua ikon/visual berupa SVG inline beranimasi (framer-motion + CSS), tanpa aset biner baru.

**Tech Stack:** React 18, TypeScript, Vite 5, Tailwind 3, framer-motion 12.

**Spec:** `docs/superpowers/specs/2026-11-29-about-section-design.md`

## Global Constraints

- Tanpa dependensi JS baru (framer-motion & React sudah ada).
- Warna: latar `#0C0C0C`, teks `#D7E2EA`; aksen cyan `#22D3EE` (jaringan), amber `#F59E0B` (musik).
- Font Kanit. Judul section tetap "About me".
- Tidak menampilkan data sensitif jaringan (IP/MAC/serial).
- Tidak menyentuh `monitor.`/`music.`/`admin.mikasa.me`.
- URL sosial (verbatim): Instagram `https://www.instagram.com/mh2s___`, TikTok `https://www.tiktok.com/@mh2s___`, Facebook Page `https://www.facebook.com/share/1DRzKqCRbp/`, Facebook `https://www.facebook.com/share/1J4FuCdB3c/`, Telegram `https://t.me/mh2s94`.
- Semua tautan keluar: `target="_blank" rel="noopener noreferrer"`.
- Animasi motif & hover harus menghormati `prefers-reduced-motion: reduce`.
- Verifikasi tiap task: `npm run build` exit 0 (tsc + vite). Tidak ada test runner di repo.

## Review Focus

- **Viewport sempit (≤360px):** bio, kartu poin, dan deret sosial tidak boleh overflow horizontal; motif tidak menutupi teks.
- **prefers-reduced-motion:** saat aktif, animasi loop & parallax berhenti; konten tetap terbaca.
- **Tautan luar:** semua sosial membuka tab baru dengan `rel="noopener noreferrer"`; tidak ada tautan admin/login.
- **Kontras & keterbacaan:** teks `#D7E2EA` di atas `#0C0C0C` tetap kontras setelah penambahan elemen.
- **Atribusi & 3 poin:** teks persis sesuai spec (tanpa data sensitif), muncul sekali di DOM.

---

### Task 1: Data konten About

**Files:**
- Create: `src/data/about.ts`

**Interfaces:**
- Produces:
  - `export type AboutPoint = { title: string; body: string }`
  - `export type SocialId = 'instagram' | 'tiktok' | 'facebookPage' | 'facebook' | 'telegram'`
  - `export type SocialLink = { id: SocialId; label: string; handle: string; href: string }`
  - `export const aboutParagraphs: string[]`
  - `export const aboutAttribution: string`
  - `export const aboutPoints: AboutPoint[]`
  - `export const socialLinks: SocialLink[]`

- [ ] **Step 1: Tulis `src/data/about.ts`** dengan nilai berikut.

```ts
export type AboutPoint = { title: string; body: string }
export type SocialId =
  | 'instagram'
  | 'tiktok'
  | 'facebookPage'
  | 'facebook'
  | 'telegram'
export type SocialLink = {
  id: SocialId
  label: string
  handle: string
  href: string
}

export const aboutParagraphs: string[] = [
  'Halo, saya Mauliyadi Hamsa.',
  'Saya pemilik dan pengelola Mikasa Wireless — jaringan Wi-Fi dengan dua jalur internet Starlink, dibangun dari perangkat Ruijie. Saya sendiri yang menangani pemasangan, pemantauan, dan perbaikannya.',
  'Kondisi jaringan saya tampilkan terbuka: mana yang aktif, mana yang bermasalah, dan kapan terakhir ada gangguan — supaya tak ada yang perlu ditebak.',
  'Di sisi lain, saya Founder & Editor-in-Chief UNDERGROUND, majalah independen yang fokus pada musik extreme.',
]

export const aboutAttribution =
  'Mauliyadi Hamsa · pemilik & pengelola Mikasa Wireless'

export const aboutPoints: AboutPoint[] = [
  {
    title: 'Terbuka soal kondisi jaringan',
    body: 'Status, gangguan, dan jam ramai ditampilkan apa adanya di monitor.mikasa.me.',
  },
  {
    title: 'Privasi dijaga',
    body: 'Alamat IP, MAC, dan nomor seri perangkat tidak pernah ditampilkan; nama perangkat pelanggan disamarkan.',
  },
  {
    title: 'Mudah dihubungi',
    body: 'Ada kendala voucher atau koneksi? Hubungi saya lewat Telegram atau media sosial di bawah.',
  },
]

export const socialLinks: SocialLink[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@mh2s___',
    href: 'https://www.instagram.com/mh2s___',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    handle: '@mh2s___',
    href: 'https://www.tiktok.com/@mh2s___',
  },
  {
    id: 'facebookPage',
    label: 'Facebook Page',
    handle: 'Halaman resmi',
    href: 'https://www.facebook.com/share/1DRzKqCRbp/',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'Pribadi',
    href: 'https://www.facebook.com/share/1J4FuCdB3c/',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: '@mh2s94',
    href: 'https://t.me/mh2s94',
  },
]
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0, tanpa error.

- [ ] **Step 3: Commit**

```bash
git add src/data/about.ts
git commit -m "feat(about): data konten profil & sosial media"
```

---

### Task 2: Komponen SocialLinks

**Files:**
- Create: `src/components/SocialLinks.tsx`

**Interfaces:**
- Consumes: `socialLinks`, `SocialId`, `SocialLink` dari `../data/about` (Task 1).
- Produces: `export default function SocialLinks(): JSX.Element` — deret tautan sosial dengan ikon SVG inline.

- [ ] **Step 1: Tulis `src/components/SocialLinks.tsx`.**

Ikon dirender oleh map `SocialId -> JSX` (SVG inline, `viewBox="0 0 24 24"`, `fill="currentColor"`), termasuk TikTok. Tiap item:

```tsx
<a
  href={link.href}
  target="_blank"
  rel="noopener noreferrer"
  className="group flex items-center gap-3 rounded-2xl border border-[#D7E2EA]/20 px-4 py-3 transition-colors duration-200 hover:border-[#D7E2EA]/60"
>
  <span className="text-[#D7E2EA] transition-transform duration-200 group-hover:scale-110">
    {ICONS[link.id]}
  </span>
  <span className="flex flex-col text-left leading-tight">
    <span className="text-xs uppercase tracking-widest text-[#D7E2EA]/60">
      {link.label}
    </span>
    <span className="text-sm font-medium text-[#D7E2EA]">{link.handle}</span>
  </span>
</a>
```

Grid responsif: `grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3` (atau `flex flex-wrap justify-center`).

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/SocialLinks.tsx
git commit -m "feat(about): komponen tautan sosial media"
```

---

### Task 3: Komponen AboutMotifs (4 motif SVG beranimasi)

**Files:**
- Create: `src/components/AboutMotifs.tsx`

**Interfaces:**
- Produces: `export default function AboutMotifs(): JSX.Element` — 4 motif mengambang di tepi section, diposisikan absolut.
- Consumes: `framer-motion`, `Magnet` (`./Magnet`), `FadeIn` (`./FadeIn`).

- [ ] **Step 1: Tulis `src/components/AboutMotifs.tsx`.**

Empat motif, dua jaringan (cyan) & dua musik (amber):

1. **Topologi node** (cyan) — 5–6 node + garis penghubung, paket bergerak via `<animateMotion>` atau animasi framer-motion; sudut kiri-atas.
2. **Sinyal Wi-Fi** (cyan) — 3 busur konsentris berdenyut; kiri-bawah.
3. **Equalizer** (amber) — batang naik-turun (CSS `@keyframes` atau framer-motion); kanan-atas.
4. **Vinyl/waveform** (amber) — piringan berputar atau garis gelombang; kanan-bawah.

Persyaratan:
- Hormati `prefers-reduced-motion`: gunakan hook `useReducedMotion()` dari framer-motion; bila `true`, render versi statis (tanpa animasi).
- Posisi & lebar meniru pola lama (mis. `absolute left-[2%] top-[4%] w-[120px] sm:w-[160px]`), dan `pointer-events-none` agar tidak menghalangi klik.
- Di viewport sempit, motif boleh mengecil (`w-[80px] sm:w-[140px] md:w-[180px]`) dan tidak menutupi kolom teks.

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/AboutMotifs.tsx
git commit -m "feat(about): motif SVG beranimasi jaringan & musik"
```

---

### Task 4: Rangkai ulang About.tsx + hapus aset lama

**Files:**
- Modify: `src/components/About.tsx`
- Delete: `public/media/about/moon.webp`, `lego.webp`, `p59.webp`, `group.webp`

**Interfaces:**
- Consumes: `aboutParagraphs`, `aboutAttribution`, `aboutPoints` (Task 1); `SocialLinks` (Task 2); `AboutMotifs` (Task 3).

- [ ] **Step 1: Tulis ulang `src/components/About.tsx`.**

Struktur: `<AboutMotifs />`; heading `About me`; `aboutParagraphs` via `AnimatedText` (atau `<p>` terpisah); `aboutAttribution`; grid `aboutPoints` (judul + body); `<SocialLinks />`; `ContactButton` (tetap). Hapus array `FLOATING` dan impor `Magnet` yang tak lagi dipakai di file ini.

- [ ] **Step 2: Hapus aset ikon 3D lama**

```bash
git rm public/media/about/moon.webp public/media/about/lego.webp public/media/about/p59.webp public/media/about/group.webp
```

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: exit 0, `✓ built in …`.

- [ ] **Step 4: Verifikasi DOM**

Serve `dist/` lalu dump DOM dengan Chrome headless (pola sama seperti verifikasi sebelumnya). Periksa:
- Teks muncul: "Mikasa Wireless", "UNDERGROUND", "Terbuka soal kondisi jaringan", "Privasi dijaga", "Mudah dihubungi".
- 5 tautan sosial ada dengan `target="_blank"` + `rel="noopener noreferrer"`.
- Tidak ada `moon.webp`/`lego.webp`/`p59.webp`/`group.webp`.
- Tidak ada tautan `admin.mikasa.me`/login, dan tidak ada IPv4/MAC/serial.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(about): profil + 3 poin + sosial media, ganti ikon 3D lama"
```

---

### Task 5: Verifikasi akhir, push, deploy

**Files:** —

- [ ] **Step 1: Build bersih + cek ukuran dist**

Run: `npm run build`
Expected: exit 0; `dist/media/about` tidak ada (aset lama hilang).

- [ ] **Step 2: Push**

Run: `git push origin revisi-identitas`
Expected: sukses.

- [ ] **Step 3: Deploy**

Run: `gh workflow run "Deploy mikasa.me (landing)" -R mh2s94/mikasa-landing --ref revisi-identitas -f konfirmasi=DEPLOY`
Lalu `gh run watch <id> --exit-status`.
Expected: `success`.

- [ ] **Step 4: Verifikasi live**

Periksa `https://mikasa.me`:
- HTML/JS memuat teks bio & sosial; hash aset baru.
- `https://mikasa.me/media/about/moon.webp` → 404 (aset lama terhapus).
- Subdomain monitor/music tetap 200.

---

## Self-Review

- **Spec coverage:** bio ✓ (Task 1/4), 3 poin ✓, sosial media ✓ (Task 2), ganti ikon 3D → motif SVG ✓ (Task 3/4), adaptasi paragraf ke-3 ✓ (Task 1 nilai), UNDERGROUND dipertahankan ✓, tanpa halaman terpisah ✓, hapus aset lama ✓ (Task 4).
- **Step scan:** tiap step satu aksi dengan hasil terperiksa; tidak ada "TBD".
- **Type consistency:** `SocialId`/`SocialLink`/`AboutPoint` dipakai konsisten Task 1→2→4.
- **Review Focus:** viewport sempit (Task 4 Step 4), reduced-motion (Task 3 Step 1), tautan luar (Task 4 Step 4), kontras (Task 4), teks persis (Task 4 Step 4).
- **Proportion:** plan lebih pendek dari kode yang dihasilkan; hanya data yang menentukan ditulis penuh.
