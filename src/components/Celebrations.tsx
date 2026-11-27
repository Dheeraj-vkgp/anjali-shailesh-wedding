import { config } from '../config'
import { PhysicalCard, Reveal } from './common'
import { Divider } from './Ornaments'

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: config.event.timeZone, ...opts }).format(new Date(`${iso}T12:00:00+05:30`))

/** The three days of ceremonies, as printed on the family's invitation. */
export default function Celebrations() {
  return (
    <section className="celebrations velvet-scene" id="ceremonies">
      <div className="celebrations__col">
        <Reveal>
          <p className="kicker kicker--gold">Three days of celebration</p>
          <h2 className="celebrations__title">
            Wedding <span className="foil">Ceremonies</span>
          </h2>
          <Divider width={90} />
        </Reveal>
        <PhysicalCard className="card card--paper celebrations__card">
          <ol className="events">
            {config.ceremonies.map((c) => (
              <li key={c.date} className="event">
                <div className="event__date">
                  <span className="event__day foil">{fmt(c.date, { day: 'numeric' })}</span>
                  <span className="event__month">{fmt(c.date, { month: 'short' })}</span>
                </div>
                <div className="event__text">
                  <p className="event__weekday">
                    {fmt(c.date, { weekday: 'long' })} · {fmt(c.date, { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                  <p className="event__title ink">{c.title}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="celebrations__foot ink-soft">
            Wedding and Reception at {config.venue.addressTitle}
            <br />
            {config.venue.tagline[1].split(' · ')[1]}, until your arrival
          </p>
        </PhysicalCard>
      </div>
    </section>
  )
}
