#!/bin/bash
# Menggambar ulang langit dan awan kelima dunia, lalu memasangnya ke public/media/film.
#   ./render.sh            semuanya (beberapa jam di prosesor biasa)
#   ./render.sh fajar      satu dunia: fajar, biru, gua, siang, malam, atau kabut
#   KECIL=6 ./render.sh    uji cepat: ukuran dibagi 6, hasilnya ditaruh di ./uji
# Perlu g++ (OpenMP) dan Python dengan numpy, scipy, serta Pillow.
set -e
cd "$(dirname "$0")"
K=${KECIL:-1}; PILIH=${1:-semua}; TUJU=../../public/media/film; [ "$K" = 1 ] || TUJU=uji
mkdir -p hasil "$TUJU"
g++ -Ofast -march=native -fopenmp awan.cpp -o hasil/awan
python3 - <<'P'
from PIL import Image
for n in ('huruf', 'ponsel', 'gitar'): open(f'topeng/{n}.u8', 'wb').write(Image.open(f'topeng/{n}.png').convert('L').tobytes())
P
FAJAR="D=700 kabut=.00004 cam=2300 gunung=1 az=4 kabutH=120 turun=120 tepi=2 sigd=.22 msb=.6 sun=4.2 menara0=5000 menara1=16000 menara=1300 menaraL=9000 dekat=-150 dkA=105 dkB=56 ufuk=1.7 ufukEl=31 seed=21"
U="D=700 topeng=0 cam=2300 tepi=2 sigd=.22 kabut=.00003 kabutH=120"
BIRU="$U gunung=1 az=-20 sun=-3.2 seed=5 gka=34 gkb=12 gna=12 gnb=36 ufuk=1.7 ufukEl=20 msb=.56 dekat=-142 turun=110 dkA=105 dkB=56 menara0=6000 menara1=16000 menara=1500 menaraL=9000 gtinggi=2600"
SIANG="$U gunung=0 az=66 sun=17 seed=9 msb=.5 msa=.5 dekat=-150 turun=110 dkA=110 dkB=56 menara0=3500 menara1=11000 menara=2600 menaraL=8000 ufuk=.5 ufukEl=30"
MALAM="$U gunung=1 az=0 sun=-24 moonE=.06 mel=26 maz=38 msb=.52 seed=12 dekat=-150 turun=120 dkA=110 dkB=56 menara0=5000 menara1=15000 menara=2100 menaraL=9000 gka=-6 gkb=-24 gna=60 gnb=80"
GUA="gua=1 cam=2300 dekat=-182 turun=20 tepi=2 sigd=.22 dkA=100 dkB=52 seed=9 sun=80 az=170 sorR=100 sorot=13 merah=2.3 nyala=6 awanK=.10 kabut=.00020 kabutH=240 batuK=1.6 tiang=7 dinding=1150 atap=520 mt=170"
KABUT="D=2600 topeng=0 cam=2300 tepi=3 sigd=.12 kabut=0 gunung=0 msb=.52 msa=.45 ufuk=0 lebar=26 bawah=-20 atas=10.3 spp=3 dekat=-205 dkA=200 dkB=120 turun=110 tr1=420"
gambar(){ local n=$1 w=$2 h=$3; shift 3; echo "$n $((w/K))x$((h/K))"; ./hasil/awan "hasil/$n" w=$((w/K)) h=$((h/K)) "$@" 2>/dev/null; }
mau(){ [ "$PILIH" = semua ] || [ "$PILIH" = "$1" ]; }
TEGAK="lebar=40 bawah=-46 atas=26"; LEBAR="lebar=84 bawah=-28 atas=30"   # jendela sudut, harus sama dengan src/film/dunia.ts
# pasang.py: gambar mentah, tujuan, pajanan, mutu jauh, mutu dekat, peredam sorotan (baris mulai, baris penuh, ambang, gambar jauh ikut)
if mau fajar; then
  gambar fajar 1440 2232 lebar=40 bawah=-38 atas=24 spp=3 $FAJAR; python3 pasang.py hasil/fajar $TUJU/fajar .52 95 92 .60,.70,.42
  gambar fajar_l 2464 1320 lebar=56 bawah=-16 atas=14 spp=3 $FAJAR; python3 pasang.py hasil/fajar_l $TUJU/fajar-lebar .52 95 92 .595,.64,.42,1
fi
if mau biru; then gambar biru 960 1728 $TEGAK spp=2 $BIRU; python3 pasang.py hasil/biru $TUJU/biru 8.5,9.5,12.5; gambar biru_l 2016 1392 $LEBAR spp=2 $BIRU yaw=14; python3 pasang.py hasil/biru_l $TUJU/biru-lebar 8.5,9.5,12.5; fi
if mau gua; then gambar gua 960 1728 $TEGAK spp=4 $GUA topeng=3; python3 pasang.py hasil/gua $TUJU/gua 1; gambar gua_l 2016 1392 $LEBAR spp=3 $GUA topeng=3 yaw=-14; python3 pasang.py hasil/gua_l $TUJU/gua-lebar 1; fi
if mau siang; then gambar siang 960 1728 $TEGAK spp=2 $SIANG topeng=2; python3 pasang.py hasil/siang $TUJU/siang .36; gambar siang_l 2016 1392 $LEBAR spp=2 $SIANG topeng=2 yaw=14; python3 pasang.py hasil/siang_l $TUJU/siang-lebar .36; fi
if mau malam; then gambar malam 960 1728 $TEGAK spp=2 $MALAM; python3 pasang.py hasil/malam $TUJU/malam 10,13.5,20; gambar malam_l 2016 1392 $LEBAR spp=2 $MALAM yaw=0; python3 pasang.py hasil/malam_l $TUJU/malam-lebar 10,13.5,20; fi
if mau kabut; then
  gambar satu 640 746 $KABUT seed=31 yaw=6 az=-100 sun=28; gambar dua 640 746 $KABUT seed=9 yaw=-10 az=100 sun=28
  python3 kabut.py hasil/satu hasil/dua $TUJU/kabut.webp
fi
echo selesai
