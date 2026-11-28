import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/** Fade / rise when scrolled into view. */
export function Reveal({ children, delay = 0, y = 24, className, ...rest }: { children: ReactNode; delay?: number; y?: number; className?: string } & HTMLMotionProps<'div'>) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function useNearViewport<T extends HTMLElement>(margin = '200px') {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [margin])
  return { ref, near }
}

/**
 * A piece of physical stationery. Cards always sit perfectly straight: no tilt,
 * rotation or skew, only a soft static shadow for depth.
 * - enter "fade" (default): fades in where it stands when scrolled into view.
 * - enter "royal": descends slowly from above, as an invitation presented at a
 *   palace, sways very slightly, then settles straight and stays still.
 *   Used only for the bride-and-groom family card.
 * - enter "none": no entrance (the parent animates it).
 */
export function PhysicalCard({
  children,
  className = '',
  style,
  enter = 'fade',
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  enter?: 'fade' | 'royal' | 'none'
}) {
  const reduced = useReducedMotion()
  const anim =
    enter === 'royal' && !reduced
      ? {
          initial: { opacity: 0, y: -180, rotate: -1.6 },
          whileInView: {
            opacity: [0, 1, 1, 1, 1],
            y: [-180, -40, 6, -2, 0],
            rotate: [-1.6, 0.9, -0.4, 0.15, 0],
          },
          transition: { duration: 3.2, times: [0, 0.45, 0.75, 0.9, 1], ease: [0.33, 0, 0.2, 1] as const },
        }
      : enter === 'none'
        ? { initial: false as const }
        : {
            initial: { opacity: 0 },
            whileInView: { opacity: 1 },
            transition: { duration: 1.2, ease: 'easeOut' as const },
          }
  return (
    <motion.div className={`pcard-enter ${enter === 'royal' ? 'pcard-enter--royal' : ''} ${className}`} style={style} viewport={{ once: true, amount: 0.25 }} {...anim}>
      <div className="pcard">{children}</div>
    </motion.div>
  )
}
