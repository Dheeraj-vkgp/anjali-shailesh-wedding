import { motion, useMotionValue, useSpring, useTransform, type HTMLMotionProps } from 'framer-motion'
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
 * A piece of physical stationery: it rises out of depth when it enters the
 * viewport, then tilts gently under the finger / mouse / phone tilt with a
 * shadow that moves the opposite way, as a real card on a table would.
 */
export function PhysicalCard({
  children,
  className = '',
  style,
  enter = 'rise',
  tilt = true,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  enter?: 'rise' | 'none'
  /** false holds the card still, e.g. while it is being scratched */
  tilt?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const rx = useSpring(useTransform(ty, [-1, 1], [5, -5]), { stiffness: 80, damping: 14 })
  const ry = useSpring(useTransform(tx, [-1, 1], [-6, 6]), { stiffness: 80, damping: 14 })
  const sx = useTransform(ry, (v) => -v * 1.6)
  const sy = useTransform(rx, (v) => 18 + v * 1.6)
  const shadow = useTransform([sx, sy] as never, ([x, y]: number[]) => `drop-shadow(${x}px ${y}px 18px rgba(30,5,5,.45)) drop-shadow(${x / 3}px ${y / 3 - 4}px 4px rgba(30,5,5,.35))`)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!tilt) {
      tx.set(0)
      ty.set(0)
      return
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tx.set(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)))
      ty.set(Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)))
    }
    const leave = () => {
      tx.set(0)
      ty.set(0)
    }
    const orient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      tx.set(Math.max(-1, Math.min(1, e.gamma / 30)))
      ty.set(Math.max(-1, Math.min(1, (e.beta - 50) / 30)))
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    window.addEventListener('deviceorientation', orient)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      window.removeEventListener('deviceorientation', orient)
    }
  }, [tx, ty, tilt])

  return (
    <motion.div
      className={`pcard-enter ${className}`}
      style={style}
      initial={enter === 'rise' ? { opacity: 0, y: 70, rotateX: 24, scale: 0.94 } : false}
      whileInView={enter === 'rise' ? { opacity: 1, y: 0, rotateX: 0, scale: 1 } : undefined}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      transformTemplate={(_, generated) => `perspective(1200px) ${generated}`}
    >
      <motion.div ref={ref} className="pcard" style={{ rotateX: rx, rotateY: ry, filter: shadow, transformPerspective: 1100 }}>
        {children}
      </motion.div>
    </motion.div>
  )
}
