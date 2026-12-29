/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Manrope', 'system-ui', 'sans-serif'], judul: ['Saira Judul', 'Manrope', 'system-ui', 'sans-serif'] },
      colors: {
        emas: '#FFC873', // cahaya matahari terbit di tepi huruf, satu-satunya warna aksen
        malam: '#0A0E1A', // dasar menu, tombol kedua, dan lembar
      },
      transitionTimingFunction: { gerak: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      screens: { lebar: { raw: '(min-width: 640px) and (min-aspect-ratio: 11/10)' }, besar: { raw: '(min-width: 1600px) and (min-height: 860px)' }, mepet: { raw: '(min-width: 640px) and (max-width: 739px) and (min-aspect-ratio: 11/10)' }, ceper: { raw: '(max-height: 520px) and (min-aspect-ratio: 11/10)' }, pendek: { raw: '(max-height: 640px) and (max-aspect-ratio: 11/10)' }, sempit: { raw: '(max-width: 359px)' } },
      zIndex: { film: '0', isi: '10', menu: '20' },
    },
  },
  plugins: [],
}
