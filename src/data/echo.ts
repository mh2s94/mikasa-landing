// Konten persis dari prompt "Echo — 3D Studio" (docs/specs/source-prompt.md).

const higgs = (file: string, w = true) =>
  `https://images.higgs.ai/?default=1&output=webp${w ? '&w=1280&q=85' : ''}&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2F${file}.png${w ? '' : '&w=1280&q=85'}`

export const HERO_PRODUCT = higgs('hf_20261202_120347_761e3b66-ccfc-4148-a142-9bc403999233')
export const ABOUT_SPRITE = higgs('hf_20261202_120358_e96a18a0-5bf3-4499-92e9-fd867776567c')

const gif = (name: string) => `https://motionsites.ai/assets/${name}.gif`

export const MARQUEE: string[] = [
  'hero-space-voyage-preview-eECLH3Yc',
  'hero-codenest-preview-Cgppc2qV',
  'hero-vex-ventures-preview-BczMFIiw',
  'hero-stellar-ai-v2-preview-DjvxjG3C',
  'hero-asme-preview-B_nGDnTP',
  'hero-transform-data-preview-Cx5OU29N',
  'hero-vitara-preview-Cjz2QYyU',
  'hero-terra-preview-BFjrCr7T',
  'hero-skyelite-preview-DHaZIgUv',
  'hero-aethera-preview-DknSlcTa',
  'hero-designpro-preview-D8c5_een',
  'hero-stellar-ai-preview-D3HL6bw1',
  'hero-xportfolio-preview-D4A8maiC',
  'hero-orbit-web3-preview-BXt4OttD',
  'hero-nexora-preview-cx5HmUgo',
  'hero-evr-ventures-preview-DZxeVFEX',
  'hero-planet-orbit-preview-DWAP8Z1P',
  'hero-new-era-preview-CocuDUm9',
  'hero-wealth-preview-B70idl_u',
  'hero-luminex-preview-CxOP7ce6',
  'hero-celestia-preview-0yO3jXO8',
].map(gif)

export const ABOUT_TEXT =
  "With more than five years of experience in design, i focus on branding, web design, and user experience, i truly enjoy working with businesses that aim to stand out and present their best image. Let's build something incredible together!"

/** Kotak potongan sprite (piksel lembar 2048 x 2048). */
export type Prop = {
  alt: string
  box: { w: number; h: number; x: number; y: number }
  className: string
  fade: { delay: number; x: number }
}

export const ABOUT_PROPS: Prop[] = [
  {
    alt: 'Vinyl record',
    box: { w: 808, h: 816, x: 108, y: 104 },
    className: 'top-[4%] left-[1%] w-[120px] sm:left-[2%] sm:w-[160px] md:left-[4%] md:w-[210px]',
    fade: { delay: 0.1, x: -80 },
  },
  {
    alt: 'Yellow portable speaker',
    box: { w: 784, h: 860, x: 120, y: 1112 },
    className: 'bottom-[8%] left-[3%] w-[100px] sm:left-[6%] sm:w-[140px] md:left-[10%] md:w-[180px]',
    fade: { delay: 0.25, x: -80 },
  },
  {
    alt: 'Yellow music note',
    box: { w: 816, h: 804, x: 1100, y: 120 },
    className: 'top-[4%] right-[1%] w-[120px] sm:right-[2%] sm:w-[160px] md:right-[4%] md:w-[210px]',
    fade: { delay: 0.15, x: 80 },
  },
  {
    alt: 'Yellow pointer arrow',
    box: { w: 632, h: 828, x: 1200, y: 1124 },
    className: 'bottom-[8%] right-[3%] w-[130px] sm:right-[6%] sm:w-[170px] md:right-[10%] md:w-[220px]',
    fade: { delay: 0.3, x: 80 },
  },
]

export const SERVICES = [
  { name: '3D Modeling', text: 'Creation of detailed objects, characters, or environments tailored to specific client needs, ideal for games, products, and visualizations.' },
  { name: 'Rendering', text: 'High-quality, photorealistic renders that showcase designs with custom lighting, textures, and materials to bring concepts to life.' },
  { name: 'Motion Design', text: 'Dynamic animations and motion graphics that add energy and storytelling to brands, products, and digital experiences.' },
  { name: 'Branding', text: 'Crafting cohesive visual identities -- from logos to full brand systems -- that communicate a clear and memorable presence.' },
  { name: 'Web Design', text: 'Designing clean, modern, and conversion-focused websites with attention to layout, typography, and user experience.' },
]

export type Project = {
  name: string
  category: string
  images: [string, string, string]
  /** Tujuan tombol "Live Project": situs Mikasa yang sebenarnya. */
  href: string
}

export const PROJECTS: Project[] = [
  {
    name: 'Nextlevel Studio',
    category: 'Client',
    images: [
      higgs('hf_20260412_055344_5eff02e0-87a5-41ce-b64f-eb08da8f33db', false),
      higgs('hf_20260412_055431_11d841fd-8b41-46a5-82e4-b04f2407a7d8', false),
      higgs('hf_20260412_055451_e317bf2d-28d4-48cc-86b0-6f72f25b6327', false),
    ],
    href: 'https://monitor.mikasa.me',
  },
  {
    name: 'Aura Brand Identity',
    category: 'Personal',
    images: [
      higgs('hf_20260412_055654_911201c5-36d9-4bc6-bac7-331adfce159f', false),
      higgs('hf_20260412_055723_5ceda0b8-d9c2-4665-b2e3-83ba19ba76d1', false),
      higgs('hf_20260412_055753_adc5dcbd-a8e6-49c0-b43a-9b030d835cea', false),
    ],
    href: 'https://music.mikasa.me',
  },
  {
    name: 'Solaris Digital',
    category: 'Client',
    images: [
      higgs('hf_20260412_055759_963cfb0b-4bd1-4b0f-9d0a-09bd6cf95b2f', false),
      higgs('hf_20260412_060108_438f781a-9846-4dcc-89ab-c4e6cb830f5b', false),
      higgs('hf_20260412_055818_9d062121-ad7e-46b9-999a-1a6a692ef1ee', false),
    ],
    href: '#contact',
  },
]
