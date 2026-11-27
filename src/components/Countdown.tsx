import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { config } from '../config'
import { dottedDate, downloadIcs, eventDate, googleCalendarUrl } from '../lib/date'
import { Reveal } from './common'
import { Divider, Monogram } from './Ornaments'

function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const diff = Math.max(0, target.getTime() - now)
  return {
    done: diff === 0,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  }
}

function Cell({ value, label }: { value: number; label: string }) {
  const v = String(value).padStart(2, '0')
  return (
    <div className="cd__cell">
      <div className="cd__num">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={v}
            className="foil"
            initial={{ y: '-60%', opacity: 0, rotateX: 70 }}
            animate={{ y: 0, opacity: 1, rotateX: 0 }}
            exit={{ y: '60%', opacity: 0, rotateX: -70 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            {v}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="cd__label">{label}</span>
    </div>
  )
}

export default function Countdown() {
  const c = useCountdown(eventDate)
  const [menu, setMenu] = useState(false)
  const inv = config.invitation
  return (
    <section className="tradition velvet-scene velvet-scene--alt" id="countdown">
      <div className="tradition__frame foil-frame">
        <Reveal>
          <Monogram />
          <p className="kicker kicker--gold">{inv.traditionKicker}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="tradition__title">
            <span>{inv.traditionTitle[0]}</span>
            <span className="foil">{inv.traditionTitle[1]}</span>
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="tradition__msg">
            {inv.traditionMessage.map((l) => (
              <span key={l}>
                {l}
                <br />
              </span>
            ))}
          </p>
        </Reveal>
        <Reveal delay={0.25}>
          {c.done ? (
            <p className="tradition__today foil">Today is the day!</p>
          ) : (
            <div className="cd" role="timer" aria-label={`${c.days} days, ${c.hours} hours, ${c.minutes} minutes to go`}>
              <Cell value={c.days} label="Days" />
              <Cell value={c.hours} label="Hours" />
              <Cell value={c.minutes} label="Minutes" />
              <Cell value={c.seconds} label="Seconds" />
            </div>
          )}
          <Divider width={120} />
          <p className="tradition__date">{dottedDate}</p>
        </Reveal>
        <Reveal delay={0.3} className="cal">
          <button className="btn-outline-gold" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
            Add to calendar
          </button>
          <AnimatePresence>
            {menu && (
              <motion.div className="cal__menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                <a href={googleCalendarUrl()} target="_blank" rel="noreferrer" onClick={() => setMenu(false)}>
                  Google Calendar
                </a>
                <button
                  onClick={() => {
                    downloadIcs()
                    setMenu(false)
                  }}
                >
                  Apple / Outlook (.ics)
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  )
}
