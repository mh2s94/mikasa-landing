# Pembuat langit dan awan

Semua langit, lautan awan, gua, dan dinding awan di mikasa.me dihitung oleh program ini, bukan foto dan bukan gambar buatan AI. Hasil jadinya sudah ada di `public/media/film`; folder ini hanya dipakai kalau suasananya mau diubah, dan tidak ikut diunggah ke situs.

```bash
./render.sh fajar       # satu dunia: fajar, biru, gua, siang, malam, atau kabut
./render.sh             # semuanya, beberapa jam
KECIL=6 ./render.sh     # uji cepat, hasil kecil di ./uji
```

Perlu `g++` dengan OpenMP, dan Python dengan `numpy`, `scipy`, `Pillow`.

| Berkas | Isi |
|---|---|
| `awan.cpp` | Atmosfer (Rayleigh, Mie, ozon) dan awan volumetrik. `az` dan `sun` = arah dan tinggi matahari, `seed` = bentuk awan, `D` = jarak benda |
| `pasang.py` | Membagi hasilnya jadi awan di belakang dan di depan benda, lalu menyimpan terang aslinya |
| `kabut.py` | Dua dinding awan yang ditembus kamera |
| `lampu.py`, `siap.py` | Peta pantulan di logam dan kaca (`-pantul.webp`) |
| `topeng/` | Bayangan huruf, ponsel, dan gitar yang jatuh ke awan |
| `gitar.py` | Memahat bentuk gitar, menghasilkan `gitar.bin` |

Jendela sudut (`lebar`, `bawah`, `atas`) harus sama dengan `tall` dan `wide` di `src/film/dunia.ts`.
Setelah mengganti gambar, ambil ulang juga gambar cadangan `diam-*.webp`.
