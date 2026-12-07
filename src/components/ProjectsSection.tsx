import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef } from 'react'
import { PROJECTS, type Project } from '../data/echo'
import LiveProjectButton from './LiveProjectButton'

const IMG_ROUND = 'rounded-[40px] sm:rounded-[50px] md:rounded-[60px]'

function Card({ project, index, total, progress }: { project: Project; index: number; total: number; progress: MotionValue<number> }) {
  const targetScale = 1 - (total - 1 - index) * 0.03
  const scale = useTransform(progress, [index / total, 1], [1, targetScale])
  const [a, b, c] = project.images

  return (
    <div className="sticky top-24 h-[85vh] md:top-32">
      <motion.div
        className="relative rounded-[40px] border-2 border-[#F4F0D8] bg-[#120D02] p-4 sm:rounded-[50px] sm:p-6 md:rounded-[60px] md:p-8"
        style={{ top: index * 28, scale, transformOrigin: 'top center' }}
      >
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4 sm:mb-6">
          <div className="flex items-end gap-4 sm:gap-6">
            <span className="font-black leading-none text-[#F4F0D8]" style={{ fontSize: 'clamp(3rem, 8vw, 120px)' }}>
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-col text-[#F4F0D8]">
              <span className="text-xs uppercase tracking-widest opacity-70 sm:text-sm">{project.category}</span>
              <h3 className="text-lg font-medium uppercase sm:text-2xl md:text-3xl">{project.name}</h3>
            </div>
          </div>
          <LiveProjectButton href={project.href} />
        </div>
        <div className="flex gap-3 sm:gap-4">
          <div className="flex w-[40%] flex-col gap-3 sm:gap-4">
            <img src={a} alt={`${project.name} 1`} loading="lazy" className={`w-full object-cover ${IMG_ROUND}`} style={{ height: 'clamp(130px, 16vw, 230px)' }} />
            <img src={b} alt={`${project.name} 2`} loading="lazy" className={`w-full object-cover ${IMG_ROUND}`} style={{ height: 'clamp(160px, 22vw, 340px)' }} />
          </div>
          <img src={c} alt={`${project.name} 3`} loading="lazy" className={`w-[60%] object-cover ${IMG_ROUND}`} />
        </div>
      </motion.div>
    </div>
  )
}

export default function ProjectsSection() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <section
      id="projects"
      className="relative z-10 -mt-10 rounded-t-[40px] bg-[#120D02] px-5 pb-20 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pt-24 md:-mt-14 md:rounded-t-[60px] md:px-10 md:pt-32"
    >
      <h2 className="hero-heading mb-12 text-center font-black uppercase leading-none tracking-tight sm:mb-16" style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}>
        Project
      </h2>
      <div ref={ref} className="mx-auto max-w-6xl">
        {PROJECTS.map((p, i) => (
          <Card key={p.name} project={p} index={i} total={PROJECTS.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  )
}
