export type Project = {
  number: string
  category: string
  name: string
  /** 2 gambar kolom kiri (bertumpuk) + 1 gambar kolom kanan (tinggi). */
  images: {
    left: [string, string]
    right: string
  }
}

export const projects: Project[] = [
  {
    number: '01',
    category: 'Client',
    name: 'Nextlevel Studio',
    images: {
      left: ['/media/projects/p1a.webp', '/media/projects/p1b.webp'],
      right: '/media/projects/p1c.webp',
    },
  },
  {
    number: '02',
    category: 'Personal',
    name: 'Aura Brand Identity',
    images: {
      left: ['/media/projects/p2a.webp', '/media/projects/p2b.webp'],
      right: '/media/projects/p2c.webp',
    },
  },
  {
    number: '03',
    category: 'Client',
    name: 'Solaris Digital',
    images: {
      left: ['/media/projects/p3a.webp', '/media/projects/p3b.webp'],
      right: '/media/projects/p3c.webp',
    },
  },
]
