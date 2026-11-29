import type { CSSProperties } from 'react'

type ServiceItemProps = {
  number: string
  title: string
  description: string
  index: number
}

function ServiceItem({ number, title, description, index }: ServiceItemProps) {
  return (
    <div
      className="relative flex flex-col items-center gap-4 py-8 sm:gap-5 sm:py-10 md:gap-6 md:py-12"
      style={{
        borderBottom: '2px solid rgba(12, 12, 12, 0.15)',
        animationDelay: `${index * 0.1}s`,
      }}
    >
      <span
        className="font-black uppercase leading-none text-[#0C0C0C]"
        style={{ fontSize: `clamp(3rem, 10vw, 140px)` }}
      >
        {number}
      </span>
      <h3
        className="font-bold uppercase text-[#0C0C0C]"
        style={{ fontSize: `clamp(1rem, 2.2vw, 2.1rem)` }}
      >
        {title}
      </h3>
      <p
        className="max-w-2xl text-center opacity-60"
        style={{ fontSize: `clamp(0.85rem, 1.6vw, 1.25rem)` }}
      >
        {description}
      </p>
    </div>
  )
}

export default function Services() {
  const services = [
    {
      number: '01',
      title: '3D Modeling',
      description: 'Transforming ideas into tangible 3D models with meticulous attention to detail, ready for any application.'
    },
    {
      number: '02',
      title: 'Rendering',
      description: 'Bringing 3D creations to life with photorealistic rendering, showcasing products and environments with stunning visual fidelity.'
    },
    {
      number: '03',
      title: 'Motion Design',
      description: 'Adding dynamic movement and life to 3D scenes, creating engaging animations and visual narratives that capture attention.'
    },
    {
      number: '04',
      title: 'Branding',
      description: 'Developing unique visual identities for brands, ensuring a cohesive and impactful presence across all platforms.'
    },
    {
      number: '05',
      title: 'Web Design',
      description: 'Crafting immersive and interactive web experiences that perfectly align with brand goals and user needs.'
    },
  ]

  return (
    <section className="rounded-t-[40px] bg-white px-5 py-20 sm:px-8 sm:py-24 md:px-10 md:py-32 md:rounded-t-[60px]">
      <h2
        className="mb-16 text-center font-black uppercase leading-none tracking-tight text-[#0C0C0C] sm:mb-20 md:mb-28"
        style={{ fontSize: `clamp(3rem, 12vw, 160px)` }}
      >
        Services
      </h2>
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        {services.map((service, index) => (
          <ServiceItem
            key={index}
            number={service.number}
            title={service.title}
            description={service.description}
            index={index}
          />
        ))}
      </div>
    </section>
  )
}
