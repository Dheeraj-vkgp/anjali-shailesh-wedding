import { config } from '../config'

const { dateTime, timeZone, durationHours } = config.event

export const eventDate = new Date(dateTime)

function part(opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, ...opts }).format(eventDate)
}

export const dateParts = {
  day: part({ day: 'numeric' }),
  day2: part({ day: '2-digit' }),
  month: part({ month: 'long' }),
  monthShort: part({ month: 'short' }),
  month2: part({ month: '2-digit' }),
  weekday: part({ weekday: 'long' }),
  year: part({ year: 'numeric' }),
  time: new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true })
    .format(eventDate)
    .replace(/\s?(AM|PM)/i, ''),
  ampm: new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', hour12: true }).format(eventDate).replace(/[^APM]/gi, ''),
}

export const dottedDate = `${dateParts.day2} · ${dateParts.month2} · ${dateParts.year}`

function icsStamp(d: Date) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

const end = new Date(eventDate.getTime() + durationHours * 3600_000)
const { groom, bride } = config.couple
const title = `${bride.firstName} & ${groom.firstName} · Wedding and Reception`
const location = [config.venue.addressTitle, ...config.venue.addressLines].join(', ')
const details = `Wedding of ${bride.fullName} (${bride.nickname}) and ${groom.fullName} (${groom.nickname}). From 7:00 PM onwards. Map: ${config.venue.mapsLink}`

export function googleCalendarUrl() {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${icsStamp(eventDate)}/${icsStamp(end)}`,
    details,
    location,
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}

export function downloadIcs() {
  const esc = (s: string) => s.replace(/[,;\\]/g, (m) => '\\' + m)
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${icsStamp(eventDate)}-invitation@wedding`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(eventDate)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(details)}`,
    `LOCATION:${esc(location)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'wedding-invitation.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** The exact pin the family shared. */
export const mapsUrl = config.venue.mapsLink
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(config.venue.mapQuery)}`
export const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(config.venue.mapQuery)}&z=15&output=embed`
