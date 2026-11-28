import { motion, useScroll, useTransform } from 'framer-motion'
import { useCallback, useRef, useState } from 'react'
import { img } from '../assets'
import { config } from '../config'
import { dateParts, googleCalendarUrl } from '../lib/date'
import { PhysicalCard, Reveal } from './common'
import { Divider } from './Ornaments'
import ScratchCard from './ScratchCard'
import Celebration from './Celebration'

export default function DateReveal() {
  const [shown, setShown] = useState(false)
  const [party, setParty] = useState(false)
  const endParty = useCallback(() => setParty(false), [])
  const inv = config.invitation
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const plateY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  return (
    <section className="date" id="date" ref={ref}>
      <motion.img className="plate plate--left" src={img.hallLeft} alt="" style={{ y: plateY }} />
      <div className="date__veil" aria-hidden />
      <div className="date__col">
        <Reveal>
          <p className="kicker">{config.event.kicker}</p>
          <Divider width={80} />
          <h2 className="title-serif ink">
            {inv.promiseTitle[0]}
            <br />
            {inv.promiseTitle[1]}
          </h2>
          <p className="italic-line ink-soft">{inv.promiseLine}</p>
          <p className="date__blessing ink-soft">
            {inv.promiseBlessing[0]} {inv.promiseBlessing[1]}
          </p>
        </Reveal>

        <PhysicalCard className="card card--arch card--date" tilt={shown}>
          <img className="card__stock" src={img.cardArch} alt="" />
          <ScratchCard
            onReveal={() => {
              setShown(true)
              setParty(true)
            }}
          >
            <div className="date__face">
              <p className="date__month ink-soft">{dateParts.month}</p>
              <p className="date__day ink">{dateParts.day}</p>
              <p className="date__weekday ink-soft">
                {dateParts.weekday} · {dateParts.year}
              </p>
              <Divider width={70} />
              <p className="date__time ink">
                {dateParts.time} <small>{dateParts.ampm}</small>
              </p>
              <p className="date__onwards ink-soft">{config.event.timeNote}</p>
            </div>
          </ScratchCard>
          <div className={`date__shine ${shown ? 'is-on' : ''}`} aria-hidden />
        </PhysicalCard>

        <motion.a
          className="btn-burgundy"
          href={googleCalendarUrl()}
          target="_blank"
          rel="noreferrer"
          initial={{ opacity: 0, y: 10 }}
          animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          style={{ pointerEvents: shown ? 'auto' : 'none' }}
          aria-hidden={!shown}
          tabIndex={shown ? 0 : -1}
        >
          Save the date <span aria-hidden>→</span>
        </motion.a>
      </div>
      {party && <Celebration onDone={endParty} />}
    </section>
  )
}
