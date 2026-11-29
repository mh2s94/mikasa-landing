# Spec Asli (prompt desain dari user)

Build a 3D Creator portfolio landing page for "Jack" using React, TypeScript, Tailwind CSS, Framer Motion, and Lucide React. The page has a dark theme (#0C0C0C background) with the font Kanit (Google Fonts, weights 300-900). The page title is "Jack -- 3D Creator".

> CATATAN: nama diganti menjadi "Mauliyadi Hamsa" (keputusan user), judul
> "Mauliyadi Hamsa — 3D Creator", heading hero 2 baris.

## GLOBAL STYLES
- Background: #0C0C0C on html, body, #root, main wrapper
- Font family: 'Kanit', sans-serif
- Global reset: box-sizing border-box, margin 0, padding 0
- `.hero-heading`: gradient text `linear-gradient(180deg, #646973 0%, #BBCCD7 100%)` + `-webkit-background-clip:text` + `-webkit-text-fill-color:transparent`
- Main wrapper `overflowX: 'clip'`

## SECTION ORDER
Hero → Marquee → About → Services → Projects

### 1. HERO
- h-screen, flex column, overflowX clip.
- Navbar: 4 link About / Price / Projects / Contact, justify-between, warna #D7E2EA, font-medium, uppercase, tracking-wider, text-sm md:text-lg lg:text-[1.4rem], px-6 md:px-10 pt-6 md:pt-8, hover opacity 70% 200ms.
- Heading: h1 "Hi, i'm jack" (kutip lurus → `&apos;`), `.hero-heading`, font-black, uppercase, tracking-tight, leading-none, whitespace-nowrap, w-full; text-[14vw] sm:text-[15vw] md:text-[16vw] lg:text-[17.5vw]; mt-6 sm:mt-4 md:-mt-5; dalam container overflow-hidden.
- Bottom bar: flex justify-between items-end pb-7 sm:pb-8 md:pb-10.
  - Kiri: "a 3d creator driven by crafting striking and unforgettable projects", #D7E2EA, font-light, uppercase, tracking-wide, leading-snug, clamp(0.75rem,1.4vw,1.5rem), max-w-[160px] sm:max-w-[220px] md:max-w-[260px].
  - Kanan: ContactButton.
- Foto hero: absolute center, dibungkus Magnet. Gambar: hero portrait (figma.site Rectangle_40443). Magnet: padding 150, strength 3, activeTransition "transform 0.3s ease-out", inactiveTransition "transform 0.6s ease-in-out". Posisi: absolute left-1/2 -translate-x-1/2 z-10; w-[280px] sm:w-[360px] md:w-[440px] lg:w-[520px]; mobile top-1/2 -translate-y-1/2, sm+ sm:top-auto sm:translate-y-0 sm:bottom-0.
- FadeIn: Navbar delay 0 y -20; Heading 0.15 y 40; teks kiri 0.35 y 20; ContactButton 0.5 y 20; foto 0.6 y 30.

### 2. MARQUEE
- 2 baris gambar geser horizontal mengikuti scroll. bg #0C0C0C, pt-24 sm:pt-32 md:pt-40 pb-10.
- 21 GIF dari motionsites.ai (lihat `src/data/marquee.ts`).
- Row1 (11 gambar) geser KANAN `translateX(offset-200)`; Row2 (10) geser KIRI `translateX(-(offset-200))`; tiap baris di-triple.
- offset = `(window.scrollY - sectionTop + window.innerHeight) * 0.3`.
- Tile 420×270, rounded-2xl, object-cover, lazy. gap-3 antar tile & antar baris. willChange transform; listener passive.

### 3. ABOUT
- min-h-screen, px-5 sm:px-8 md:px-10 py-20, terpusat.
- 4 gambar 3D di sudut:
  - kiri-atas Moon w-[120px] sm:w-[160px] md:w-[210px], top-[4%] left-[1%] sm:left-[2%] md:left-[4%], FadeIn 0.1 x -80 y 0 d 0.9.
  - kiri-bawah p59 w-[100px] sm:w-[140px] md:w-[180px], bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%], FadeIn 0.25 x -80 d 0.9.
  - kanan-atas Lego w-[120px] sm:w-[160px] md:w-[210px], top-[4%] right-[1%] sm:right-[2%] md:right-[4%], FadeIn 0.15 x 80 d 0.9.
  - kanan-bawah Group w-[130px] sm:w-[170px] md:w-[220px], bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%], FadeIn 0.3 x 80 d 0.9.
- Heading "About me" `.hero-heading`, font-black, uppercase, leading-none, tracking-tight, clamp(3rem,12vw,160px), FadeIn delay 0 y 40.
- Paragraf AnimatedText: "With more than five years of experience in design, i focus on branding, web design, and user experience, i truly enjoy working with businesses that aim to stand out and present their best image. Let's build something incredible together!" #D7E2EA, font-medium, centered, leading-relaxed, max-w-[560px], clamp(1rem,2vw,1.35rem).
- ContactButton di bawah; gap heading/teks gap-10 sm:gap-14 md:gap-16; gap teks/tombol gap-16 sm:gap-20 md:gap-24.

### 4. SERVICES
- bg #FFFFFF, rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px], px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32.
- Heading "Services" #0C0C0C font-black uppercase centered clamp(3rem,12vw,160px) mb-16 sm:mb-20 md:mb-28.
- 5 item max-w-5xl terpusat: 01 3D Modeling, 02 Rendering, 03 Motion Design, 04 Branding, 05 Web Design (deskripsi persis di prompt). Nomor clamp(3rem,10vw,140px) #0C0C0C; nama clamp(1rem,2.2vw,2.1rem); deskripsi clamp(0.85rem,1.6vw,1.25rem) opacity .6 max-w-2xl. Garis rgba(12,12,12,.15) py-8 sm:py-10 md:py-12. Stagger i*0.1.

### 5. PROJECTS
- bg #0C0C0C, rounded-t-[40px..60px], -mt-10 sm:-mt-12 md:-mt-14, z-10.
- Heading "Project" `.hero-heading`.
- 3 kartu sticky bertumpuk (scale turun saat scroll lewat, framer-motion useScroll/useTransform). Kartu sticky top-24 md:top-32 dalam container h-[85vh]. targetScale = 1-(total-1-index)*0.03; top: index*28px.
- Kartu: rounded-[40px..60px], border-2 #D7E2EA, bg #0C0C0C, p-4 sm:p-6 md:p-8.
- Baris atas: nomor besar, label kategori, nama proyek, LiveProjectButton. Baris bawah: grid 2 kolom — kiri 40% 2 gambar tumpuk, kanan 60% 1 gambar tinggi. rounded-[40px..60px]. tinggi kiri-atas clamp(130px,16vw,230px), kiri-bawah clamp(160px,22vw,340px).
- Data: 01 Nextlevel Studio (Client), 02 Aura Brand Identity (Personal), 03 Solaris Digital (Client) — gambar dari images.higgs.ai (lihat `src/data/projects.ts`).

## KOMPONEN
- ContactButton: pill gradient `linear-gradient(123deg,#18011F 7%,#B600A8 37%,#7621B0 72%,#BE4C00 100%)`, inner shadow `0px 4px 4px rgba(181,1,167,.25), 4px 4px 12px #7721B1 inset`, outline putih 2px offset -3px, teks putih font-medium uppercase tracking-widest, px-8 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4, text-xs sm:text-sm md:text-base. Label "Contact Me".
- LiveProjectButton: ghost border-2 #D7E2EA, teks #D7E2EA, font-medium uppercase tracking-widest, px-8 py-3 sm:px-10 sm:py-3.5, text-sm sm:text-base, hover bg #D7E2EA/10. Label "Live Project".
- FadeIn: whileInView viewport {once, margin '50px', amount 0}; props delay, duration=0.7, x=0, y=30; easing [0.25,0.1,0.25,1]; motion.create().
- Magnet: efek magnet kursor; translate3d dibagi strength; aktif bila kursor dalam jarak padding; transisi in 0.3s ease-out, out 0.6s ease-in-out; willChange transform.
- AnimatedText: reveal per-karakter opacity 0.2→1; useScroll target paragraf offset ['start 0.8','end 0.2']; placeholder transparan + span absolute.

## DEPENDENSI
react, react-dom ^18.3.1; framer-motion ^12.38.0; lucide-react ^0.344.0; tailwindcss ^3.4.1; vite; typescript.

## ASET EKSTERNAL (diunduh ke public/media/)
- Hero portrait: figma.site .../Rectangle_40443.81459862.png
- About: moon_icon.11395d36.png, p59_1.4659672e.png, lego_icon-1.703bb594.png, Group_134-1.2e04f3ce.png
- Marquee: 21 GIF motionsites.ai (hero-*-preview-*.gif)
- Projects: 9 gambar images.higgs.ai (w=1280&q=85)
