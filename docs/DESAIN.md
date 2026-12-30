# mikasa.me: desain dan cara mengubahnya

**Gagasan.** "Satu di udara, satu di bawah tanah" dibuat sungguhan: halaman ini satu film 3D langsung.
Menggulir berarti kamera turun menembus awan, dari atas lautan awan sampai ke bawah tanah, lalu naik lagi ke langit.

| Bagian | Dunia | Benda 3D | Yang hidup di sana |
|---|---|---|---|
| Depan | `fajar`, matahari terbit | Nama sebagai huruf logam raksasa | Pembuka: kamera naik dari dalam awan, huruf muncul satu per satu |
| Jaringan | `biru`, langit senja | Menara dengan lengkung Wi-Fi | Satu titik cahaya untuk tiap perangkat, kerlip untuk tiap orang yang terhubung; titik yang padam diredupkan dan judulnya jadi netral ("14 titik dipantau") |
| Musik | `gua`, asap menyala | Gitar krom | 24 fret = 24 jam. Riff memainkan keramaian jaringan, fretnya menyala dan asapnya ikut membara |
| Bot | `siang`, awan putih | Ponsel | Layarnya memutar contoh percakapan dengan bot, berkas beterbangan di sekitarnya |
| Kontak | `malam`, bulan dan bintang | Pesawat kertas | Terbang ke arah bulan dengan jejak cahaya |

Memiringkan HP, menggeser jari, atau menggerakkan tetikus menggeser kamera; gitar dan ponsel bisa diputar.

## Mau mengubah apa

| Mau mengubah | Buka |
|---|---|
| Tautan, sosial media, teks "Tentang saya" | `src/data/site.ts` |
| Kalimat di tiap bagian | `src/components/Front.tsx`, `NetworkScene.tsx`, `Music.tsx`, `BotScene.tsx`, `Contact.tsx` |
| Ukuran tulisan, tombol, jarak | `src/index.css`, `src/components/Scene.tsx`, `tailwind.config.js` |
| Cahaya, warna, dan letak benda tiap dunia | `src/film/dunia.ts` |
| Waktu dan lengkung gerak (pembuka, perpindahan) | `src/film/gerak.ts` (diputar Theatre.js lewat `naskah.ts`) |
| Bentuk benda | `src/film/huruf.ts`, `menara.ts`, `gitar.ts`, `ponsel.ts`, `pesawat.ts` |
| Percakapan di layar ponsel | `src/film/ponsel.ts` (`CHATS`) |
| Bunyi riff | `src/film/riff.ts` |

## Cara kerjanya

- Langit dan awan dihitung di luar halaman dengan perender awan volumetrik (`alat/langit`), lalu disimpan sebagai sepasang gambar per dunia di `public/media/film`:
  `-jauh` (langit dan awan di belakang benda) dan `-dekat` (awan di depan benda, tembus pandang). `-lebar` untuk layar mendatar, `-pantul` untuk pantulan di logam dan kaca.
  Isinya terang asli yang disandikan `e = (x / (1 + x)) ^ (1 / 2,2)`, dibuka lagi di shader.
- Benda 3D (three.js) berdiri di antara kedua gambar itu, jadi awannya benar-benar menutupi kaki benda dan bergeser wajar saat kamera bergerak.
- `kabut.webp` berisi dua dinding awan yang ditembus kamera saat pindah dunia. Dunianya diganti tepat saat layar tertutup awan.
- `src/film/panggung.ts` mengatur ukuran, gulir, sentuhan, dan pemuatan. Dunia pertama dimuat dulu, yang lain menyusul satu per satu.
- Kerapatan gambar turun naik sendiri mengikuti kemampuan HP (`quality.ts`); saat diam digambar 30 kali per detik.

**Angka langsung** dibaca dari `/api/showcase.php` tiap 30 detik. Hanya angka agregat: jumlah titik, jumlah orang, dan keramaian per jam.

## Aturan yang dijaga

- Huruf Manrope untuk semua tulisan, Saira hanya untuk judul UNDERGROUND dan huruf 3D. Disimpan sendiri di `src/assets/fonts` (lisensi OFL). Ikon Phosphor (MIT).
- Satu warna aksen (`emas`), sisanya putih, hitam, dan warna dunianya. Tombol utama putih penuh, tombol kedua gelap.
- Tulisan hanya tampil saat awannya sudah terbuka, dan sisi tempat tulisan diteduhkan supaya selalu terbaca (paling rendah 4,5:1, judul besar 3:1).
- CSP `script-src 'self'`, `font-src 'self'`: tanpa skrip sebaris, tanpa sumber luar.
- Tidak ada nama perangkat, IP, MAC, nomor seri, SSID, atau tautan admin.
- Perangkat yang meminta gerak dikurangi mendapat film yang diam, dengan tombol "Nyalakan gerak". Tanpa WebGL2 dipakai gambar `diam-*.webp`.

**Perintah:** `npm run dev`, `npm test`, `npm run build`.
