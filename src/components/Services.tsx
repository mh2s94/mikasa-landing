type ServiceItemProps = {
  number: string
  title: string
  description: string
}

const SERVICES: ServiceItemProps[] = [
  {
    number: '01',
    title: '3D Modeling',
    description:
      'Transforming ideas into tangible 3D models with meticulous attention to detail, ready for any application.',
  },
  {
    number: '02',
    title: 'Rendering',
    description:
      'Bringing 3D creations to life with photorealistic rendering, showcasing products and environments with stunning visual fidelity.',
  },
  {
    number: '03',
    title: 'Motion Design',
    description:
      'Adding dynamic movement and life to 3D scenes, creating engaging animations and visual narratives that capture attention.',
  },
  {
    number: '04',
    title: 'Branding',
    description:
      'Developing unique visual identities for brands, ensuring a cohesive and impactful presence across all platforms.',
  },
  {
    number: '05',
    title: 'Web Design',
    description:
      'Crafting immersive and interactive web experiences that perfectly align with brand goals and user needs.',
  },
]

function ServiceItem({ number, title, description }: ServiceItemProps) {
  return (
    <div className="flex w-full flex-col items-center gap-4 border-b border-[rgba(12,12,12,0.15)] py-8 sm:gap-5 sm:py-10 md:gap-6 md:py-12">
      <span
        className="font-black uppercase leading-none text-[#0C0C0C]"
        style={{ fontSize: 'clamp(3rem, 10vw, 140px)' }}
      >
        {number}
      </span>
      <h3
        className="font-bold uppercase text-[#0C0C0C]"
        style={{ fontSize: 'clamp(1rem, 2.2vw, 2.1rem)' }}
      >
        {title}
      </h3>
      <p
        className="max-w-2xl text-center leading-relaxed text-[#0C0C0C] opacity-60"
        style={{ fontSize: 'clamp(0.85rem, 1.6vw, 1.25rem)' }}
      >
        {description}
      </p>
    </div>
  )
}

export default function Services() {
  return (
    <section
      id="services"
      className="rounded-t-[40px] bg-white px-5 py-20 sm:rounded-t-[50px] sm:px-8 sm:py-24 md:rounded-t-[60px] md:px-10 md:py-32"
    >
      <h2
        className="mb-16 text-center font-black uppercase leading-none tracking-tight text-[#0C0C0C] sm:mb-20 md:mb-28"
        style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
      >
        Services
      </h2>
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        {SERVICES.map((service) => (
          <ServiceItem key={service.number} {...service} />
        ))}
      </div>
    </section>
  )
}
