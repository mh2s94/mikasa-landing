import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef, type CSSProperties } from 'react'
import type { Project } from './data/projects'
import { projects } from './data/projects'
import LiveProjectButton from './LiveProjectButton'

const STICKY_CONTAINER_HEIGHT = '85vh'
const CARD_TOP_SPACING = '28px' // Gap between sticky cards
const CARD_BULK_OFFSET = 0.03 // Scale reduction per card

const PROJECTS_PER_CARD = 3 // Images per project card

// Helper to generate staggered animation delays
function getStaggerDelay(baseDelay: number, index: number, maxItems: number): number {
  return baseDelay + index * (0.1 / maxItems)
}

// Component for a single project card
function ProjectCard({
  project,
  index,
  totalCards,
  scrollYProgress,
  scrollYProgressBase,
}: {
  project: Project
  index: number
  totalCards: number
  scrollYProgress: MotionValue<number>
  scrollYProgressBase: MotionValue<number> // For stagger
}) {
  const cardRef = useRef<HTMLDivElement>(null)

  // Staggered scale and position for sticky cards
  const targetScale = useTransform(
    scrollYProgress,
    [0, scrollYProgressBase as any], // Scroll range for this card's "stickiness"
    [1, 1 - CARD_BULK_OFFSET * (totalCards - 1 - index)],
  )
  const cardY = useTransform(
    scrollYProgressBase,
    [0, (totalCards - 1) * parseFloat(CARD_TOP_SPACING)], // Scroll range for total card stacking
    [index * parseFloat(CARD_TOP_SPACING), 0],
  )

  // Staggered opacity and position for elements within the card
  const numberOpacity = useTransform(scrollYProgressBase, [0, 100], [1, 0])
  const elementsOpacity = useTransform(scrollYProgressBase, [0, 100], [1, 0])

  const cardStyle: CSSProperties = {
    scale: targetScale,
    y: cardY,
    // Ensure the card doesn't collapse when scaled down
    transformOrigin: 'top center',
  }

  const headerStyle: CSSProperties = {
    opacity: numberOpacity as any,
  }

  const bodyStyle: CSSProperties = {
    opacity: elementsOpacity as any,
  }

  const imageCardStyle: CSSProperties = {
    // Base style for images, will be overridden by stagger if needed
  }

  return (
    <motion.div
      ref={cardRef}
      key={project.number}
      style={cardStyle}
      className="sticky top-24 md:top-32 z-10 mx-auto w-full max-w-xl px-4 pb-4 sm:max-w-lg md:max-w-xl"
    >
      <div
        className="flex flex-col items-center rounded-6xl border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 sm:p-6 md:p-8"
        style={{
          // Apply additional styles based on the sticky effect
        }}
      >
        {/* Header: Number, Category, Name, Live Project Button */}
        <motion.div
          style={headerStyle}
          className="flex w-full items-end justify-between pb-4 sm:pb-6 md:pb-8"
        >
          <div className="flex flex-col items-start">
            <span
              className="text-[10vw] font-black leading-none -tracking-tight text-[#D7E2EA] sm:text-[8vw] md:text-[10vw] lg:text-[120px]"
              style={{ fontSize: 'clamp(4rem, 10vw, 120px)' }}
            >
              {project.number}
            </span>
            <span className="ml-1 mt-[-0.5rem] text-xs font-medium uppercase tracking-widest text-[#D7E2EA]/80 sm:text-sm">
              {project.category}
            </span>
            <h3 className="ml-1 text-lg font-bold uppercase tracking-wider text-[#D7E2EA] sm:text-xl md:text-2xl">
              {project.name}
            </h3>
          </div>
          <LiveProjectButton href="#" />
        </motion.div>

        {/* Body: Images */}
        <motion.div style={bodyStyle} className="flex w-full flex-col gap-4 sm:flex-row">
          {/* Left Column: Stacked Images */}
          <div className="flex w-full flex-col gap-4 sm:w-1/2">
            {project.images.left.map((src, idx) => (
              <img
                key={idx}
                src={src}
                alt={`${project.name} image ${idx + 1}`}
                loading="lazy"
                className="h-auto w-full rounded-4xl object-cover"
                style={{
                  height: 'clamp(130px, 16vw, 230px)',
                  animationDelay: `${getStaggerDelay(0.3, idx, PROJECTS_PER_CARD)}s`,
                }}
              />
            ))}
          </div>

          {/* Right Column: Tall Image */}
          <div className="w-full sm:w-1/2">
            <img
              src={project.images.right}
              alt={`${project.name} main image`}
              loading="lazy"
              className="h-auto w-full rounded-4xl object-cover"
              style={{
                height: 'clamp(160px, 22vw, 340px)',
                animationDelay: `${getStaggerDelay(0.3, project.images.left.length, PROJECTS_PER_CARD)}s`,
              }}
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default function Projects() {
  const containerRef = useRef<HTMLDivElement>(null)

  // Scroll progress for the entire projects section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.1', 'end 1.5'], // Adjust offset to control scroll range
  })

  // Base scroll progress for staggering card animations
  const scrollYProgressBase = useTransform(scrollYProgress, [0, 1], [0, 500]) // Arbitrary value for stagger control

  const totalCards = projects.length

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen bg-[#0C0C0C] py-24 sm:py-32 md:py-40"
      style={{
        // Ensure content doesn't overflow while cards are sticky
        height: `calc(100vh + ${totalCards * 150}px)`,
      }}
    >
      <h2
        className="sticky top-14 z-20 mx-auto mb-[-10vh] w-full text-center font-black uppercase leading-none tracking-tight text-[#646973] sm:top-20 sm:mb-[-15vh] md:top-24 md:mb-[-20vh]"
        style={{ fontSize: `clamp(3rem, 12vw, 160px)` }}
      >
        Projects
      </h2>

      <div className="h-[85vh] lg:h-[90vh]">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.number}
            project={project}
            index={index}
            totalCards={totalCards}
            scrollYProgress={scrollYProgressBase}
            scrollYProgressBase={scrollYProgressBase} // Pass for base calculation
          />
        ))}
      </div>
    </section>
  )
}
