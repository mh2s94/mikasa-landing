/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Poppins', 'system-ui', 'sans-serif'] },
      colors: {
        terbit: '#EC9563', // langit pagi, satu-satunya warna aksen
        krem: '#FFD9AE', // langit di cakrawala
        arang: { 900: '#181818', 800: '#1F1F1F', 700: '#272727', 600: '#313131' },
      },
      transitionTimingFunction: { gerak: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      screens: { lebar: { raw: '(min-width: 640px) and (min-aspect-ratio: 11/10)' }, besar: { raw: '(min-width: 1600px) and (min-height: 860px)' }, mepet: { raw: '(min-width: 640px) and (max-width: 739px) and (min-aspect-ratio: 11/10)' }, ceper: { raw: '(max-height: 520px) and (min-aspect-ratio: 11/10)' }, pendek: { raw: '(max-height: 600px) and (max-aspect-ratio: 11/10)' }, sempit: { raw: '(max-width: 379px)' } },
      zIndex: { panggung: '0', isi: '10', menu: '20' },
    },
  },
  plugins: [],
}
