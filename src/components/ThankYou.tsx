import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { config } from '../config'
import { PhysicalCard, Reveal } from './common'
import { Divider } from './Ornaments'
import { img } from '../assets'

export default function ThankYou() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.18, 1])
  const glow = useTransform(scrollYProgress, [0.5, 1], [0, 1])
  const c = config.closing
  const { groom, bride } = config.couple
  const src = config.photos.thankYou ?? img.couple2
  const f = config.family
  const tel = (n: string) => `tel:+91${n}`
  const pretty = (n: string) => `${n.slice(0, 5)} ${n.slice(5)}`
  return (
    <>
    <section className="family-note velvet-scene velvet-scene--alt" id="family">
      <PhysicalCard className="card card--paper family-note__card">
        <p className="kicker kicker--muted">A little message</p>
        <p className="family-note__poem ink">
          {f.poem.map((l) => (
            <span key={l}>
              {l}
              <br />
            </span>
          ))}
        </p>
        <p className="family-note__from ink-soft">With love from</p>
        <p className="family-note__kids ink">{f.poemFrom}</p>
        <Divider width={90} />
        <p className="kicker kicker--muted">{f.greetingKicker}</p>
        <p className="family-note__family script foil">{f.greetingFrom}</p>
        <p className="kicker kicker--muted">{f.invitedByKicker}</p>
        <p className="family-note__host ink">{f.invitedBy}</p>
        <Divider width={90} />
        <p className="kicker kicker--muted">Contact</p>
        <p className="family-note__addr ink-soft">
          {f.contact.name}
          <br />
          {f.contact.address.join(', ')}
        </p>
        <div className="family-note__phones">
          {f.contact.phones.map((n) => (
            <a key={n} href={tel(n)} className="btn-ghost">
              {pretty(n)}
            </a>
          ))}
        </div>
      </PhysicalCard>
    </section>
    <section className="thanks" ref={ref} id="thank-you">
      <motion.div className="thanks__photo" style={{ scale }}>
        <img src={src} alt="" loading="lazy" />
      </motion.div>
      <div className="thanks__shade" />
      <motion.div className="thanks__glow" style={{ opacity: glow }} />
      <div className="thanks__top">
        <Reveal>
          <p className="kicker kicker--gold">{c.kicker}</p>
          <h2 className="thanks__title">
            Thank <span className="script foil">you</span>
          </h2>
          <Divider width={110} />
          <p className="thanks__msg">
            {c.message[0]}
            <br />
            {c.message[1]}
          </p>
        </Reveal>
      </div>
      <div className="thanks__bottom">
        <Reveal delay={0.2}>
          <p className="thanks__signoff">{c.signoff}</p>
          <p className="thanks__names script foil">
            {bride.firstName} <span>&amp;</span> {groom.firstName}
          </p>
        </Reveal>
      </div>
    </section>
    </>
  )
}
