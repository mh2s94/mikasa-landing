import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef } from 'react'
import type { Project } from '../data/projects'
import { projects } from '../data/projects'
import LiveProjectButton from './LiveProjectButton'

type ProjectCardProps = {
  project: Project
  index: number
  total: number
  progress: MotionValue<number>
}

function ProjectCard({ project, index, total, progress }: ProjectCardProps) {
  // Kartu makin mengecil saat kartu berikutnya menumpuk di atasnya.
  const targetScale = 1 - (total - 1 - index) * 0.03
  const scale = useTransform(progress, [index / total, 1], [1, targetScale])

  return (
    <div
      className="sticky flex h-screen items-center justify-center"
      style={{ top: `calc(4rem + ${index * 28}px)` }}
    >
      <motion.div
        style={{ scale, transformOrigin: 'top center' }}
        className="w-full max-w-5xl rounded-[40px] border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 sm:rounded-[50px] sm:p-6 md:rounded-[60px] md:p-8"
      >
        <div className="flex items-end justify-between gap-4 pb-6 sm:pb-8">
          <div className="flex flex-col">
            <span
              className="hero-heading font-black leading-none tracking-tight"
              style={{ fontSize: 'clamp(3rem, 10vw, 140px)' }}
            >
              {project.number}
            </span>
            <span className="mt-2 text-xs font-medium uppercase tracking-widest text-[#D7E2EA]/70 sm:text-sm">
              {project.category}
            </span>
            <h3 className="text-lg font-bold uppercase tracking-wider text-[#D7E2EA] sm:text-xl md:text-2xl">
              {project.name}
            </h3>
          </div>
          <LiveProjectButton href="#" className="shrink-0" />
        </div>

        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex flex-col gap-4 sm:w-2/5">
            <img
              src={project.images.left[0]}
              alt={`${project.name} 1`}
              loading="lazy"
              className="w-full rounded-[30px] object-cover sm:rounded-[40px]"
              style={{ height: 'clamp(130px, 16vw, 230px)' }}
            />
            <img
              src={project.images.left[1]}
              alt={`${project.name} 2`}
              loading="lazy"
              className="w-full rounded-[30px] object-cover sm:rounded-[40px]"
              style={{ height: 'clamp(160px, 22vw, 340px)' }}
            />
          </div>
          <div className="sm:w-3/5">
            <img
              src={project.images.right}
              alt={`${project.name} utama`}
              loading="lazy"
              className="h-full w-full rounded-[30px] object-cover sm:rounded-[40px]"
              style={{ minHeight: 'clamp(160px, 22vw, 340px)' }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default function Projects() {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  return (
    <section
      id="projects"
      ref={containerRef}
      className="relative z-10 -mt-10 rounded-t-[40px] bg-[#0C0C0C] sm:-mt-12 sm:rounded-t-[50px] md:-mt-14 md:rounded-t-[60px]"
    >
      <h2
        className="hero-heading px-5 pt-20 text-center font-black uppercase leading-none tracking-tight sm:px-8 sm:pt-24 md:px-10 md:pt-32"
        style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
      >
        Project
      </h2>

      <div className="px-4 pb-24 sm:px-6 md:px-8">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.number}
            project={project}
            index={index}
            total={projects.length}
            progress={scrollYProgress}
          />
        ))}
      </div>
    </section>
  )
}
