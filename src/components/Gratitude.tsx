import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { img } from '../assets'
import { config } from '../config'
import { PhysicalCard, Reveal } from './common'
import { Divider } from './Ornaments'

export default function Gratitude() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const photoY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  const photoScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1.03, 1.08])
  const inv = config.invitation
  const src = config.photos.gratitude ?? img.couple1
  return (
    <section className="gratitude" ref={ref} id="gratitude">
      <div className="gratitude__frame">
        <motion.img className="gratitude__photo" src={src} alt="" loading="lazy" style={{ y: photoY, scale: photoScale }} />
        <div className="gratitude__shade" />
        <Reveal className="gratitude__head">
          <p className="kicker kicker--light">{inv.gratitudeKicker}</p>
          <h2 className="gratitude__title">{inv.gratitudeTitle}</h2>
        </Reveal>
      </div>
      <PhysicalCard className="card card--paper gratitude__card">
        <p className="kicker kicker--muted">{inv.gratitudeSalutation}</p>
        <p className="gratitude__msg ink">{inv.gratitudeMessage}</p>
        <Divider width={80} />
      </PhysicalCard>
    </section>
  )
}
