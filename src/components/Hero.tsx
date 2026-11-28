import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { img } from '../assets'
import { config } from '../config'
import { dateParts } from '../lib/date'
import { PhysicalCard } from './common'
import { Chevron, Divider } from './Ornaments'

export default function Hero({ entered }: { entered: boolean }) {
  const { groom, bride } = config.couple
  const inv = config.invitation
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const plateY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const plateScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12])
  const line = (i: number) => ({
    initial: { opacity: 0, y: 8 },
    animate: entered ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1.1, delay: 1.5 + i * 0.14, ease: [0.22, 1, 0.36, 1] as const },
  })
  return (
    <section className="hero" id="invitation" ref={ref}>
      <motion.img className="plate" src={img.heroArch} alt="" style={{ y: plateY, scale: plateScale }} />
      <div className="hero__haze" aria-hidden />

      {/* the invitation is carried forward out of the light */}
      <motion.div
        className="hero__card-wrap"
        initial={{ opacity: 0, y: 140, scale: 0.72, rotateX: 38 }}
        animate={entered ? { opacity: 1, y: 0, scale: 1, rotateX: 0 } : {}}
        transition={{ duration: 2.3, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        transformTemplate={(_, g) => `perspective(1300px) ${g}`}
      >
        <PhysicalCard enter="none" tilt={false} className="card card--arch">
          <img className="card__stock" src={img.cardArch} alt="" />
          <div className="card__content card__content--arch">
            <motion.img className="card__kalash" src={img.kalash} alt="" {...line(0)} />
            <motion.p className="verse ink" {...line(1)}>
              {inv.blessingLines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </motion.p>
            <motion.div {...line(2)}>
              <Divider width={90} />
            </motion.div>
            <motion.p className="blessing ink-soft" {...line(3)}>
              {inv.blessingSubline}
            </motion.p>
            <motion.h2 className="hero__names" {...line(4)}>
              <span className="script foil">{bride.firstName}</span>
              <span className="hero__amp ink-soft">&amp;</span>
              <span className="script foil">{groom.firstName}</span>
            </motion.h2>
            <motion.div {...line(5)}>
              <Divider width={120} />
            </motion.div>
            <motion.p className="hero__trad ink" {...line(6)}>
              {config.event.traditionalTitle}
            </motion.p>
            <motion.p className="hero__eng ink-soft" {...line(7)}>
              {dateParts.weekday}, {dateParts.day} {dateParts.month} {dateParts.year}
            </motion.p>
          </div>
        </PhysicalCard>
      </motion.div>

      <motion.a href="#date" className="hero__cue" {...line(9)}>
        <span>Reveal our date</span>
        <Chevron />
      </motion.a>
    </section>
  )
}
