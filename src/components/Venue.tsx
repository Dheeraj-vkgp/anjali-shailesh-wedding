import { config } from '../config'
import { dateParts, directionsUrl, mapsEmbedUrl, mapsUrl } from '../lib/date'
import { img } from '../assets'
import { PhysicalCard, Reveal, useNearViewport } from './common'
import { Divider } from './Ornaments'

export default function Venue() {
  const v = config.venue
  const { ref, near } = useNearViewport<HTMLDivElement>('400px')
  return (
    <section className="venue" id="venue">
      <img className="venue__plate" src={img.mandap} alt="" loading="lazy" />
      <div className="venue__shade" aria-hidden />
      <p className="venue__caption">{v.plateCaption}</p>
      <div className="venue__col">
        <Reveal>
          <p className="kicker">Where we celebrate</p>
          <h2 className="venue__name">{v.name[0]}</h2>
          <p className="venue__script">{v.name[1]}</p>
          <p className="venue__details">{v.details.join('  ·  ')}</p>
          <Divider width={90} />
          <p className="venue__tagline">
            {v.tagline[0]}
            <br />
            <em>{v.tagline[1]}</em>
          </p>
        </Reveal>

        <PhysicalCard className="card card--paper venue__card">
          <div className="venue__when">
            <div>
              <p className="kicker kicker--muted">The day</p>
              <p className="venue__big">
                {dateParts.day} <small>{dateParts.monthShort}</small>
              </p>
              <p className="venue__sub">
                {dateParts.weekday} · {dateParts.year}
              </p>
            </div>
            <span className="venue__sep" />
            <div>
              <p className="kicker kicker--muted">The time</p>
              <p className="venue__big">
                {dateParts.time} <small>{dateParts.ampm}</small>
              </p>
              <p className="venue__sub">{config.event.timeNote}</p>
            </div>
          </div>
          <div className="venue__addr">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
              <path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <div>
              <p className="venue__addr-title">{v.addressTitle}</p>
              {v.addressLines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </div>
          </div>
          <div className="venue__map" ref={ref}>
            <a className="venue__map-fallback" href={mapsUrl} target="_blank" rel="noreferrer">
              <span>Open map ↗</span>
            </a>
            {near && (
              <iframe
                title={`Map to ${v.addressTitle}`}
                src={mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
          <p className="venue__journey">
            <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
              <path d="M3 11l18-8-8 18-2-8z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            {v.journeyNote}
          </p>
          <div className="venue__actions">
            <a className="btn-burgundy btn-burgundy--block" href={mapsUrl} target="_blank" rel="noreferrer">
              View Venue on Google Maps <span aria-hidden>↗</span>
            </a>
            <a className="btn-ghost btn-ghost--block" href={directionsUrl} target="_blank" rel="noreferrer">
              Get Directions <span aria-hidden>↗</span>
            </a>
          </div>
        </PhysicalCard>
      </div>
    </section>
  )
}
