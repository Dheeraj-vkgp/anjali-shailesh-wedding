import { config } from '../config'

export type RsvpResponse = {
  name: string
  attending: boolean
  guests: number
  wish: string
  submittedAt: string
}

const KEY = 'wedding-rsvp-v1'

/** The guest's own last response (kept on their device so they can see / edit it). */
export function loadOwnResponse(): RsvpResponse | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as RsvpResponse) : null
  } catch {
    return null
  }
}

/**
 * Sends the RSVP.
 * - With `config.rsvp.endpoint` set: POSTs JSON to it (Google Apps Script, Formspree, your API…).
 * - Without: prototype mode — the response is stored on this device only.
 */
export async function submitRsvp(r: RsvpResponse): Promise<void> {
  const endpoint = config.rsvp.endpoint.trim()
  if (endpoint) {
    const isAppsScript = endpoint.includes('script.google.com')
    const res = await fetch(endpoint, {
      method: 'POST',
      // Apps Script web apps reject CORS preflight; text/plain avoids it.
      headers: isAppsScript ? { 'Content-Type': 'text/plain;charset=utf-8' } : { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(r),
      mode: isAppsScript ? 'no-cors' : 'cors',
    })
    if (!isAppsScript && !res.ok) throw new Error(`RSVP failed (${res.status})`)
  } else {
    await new Promise((ok) => setTimeout(ok, 900)) // feel of a real send
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(r))
  } catch {
    /* private mode: ignore */
  }
}

export function whatsappLink(r: RsvpResponse) {
  const n = config.rsvp.whatsappNumber.replace(/\D/g, '')
  if (!n) return null
  const { groom, bride } = config.couple
  const text = r.attending
    ? `Hello! This is ${r.name}. Joyfully accepting the invitation to ${bride.firstName} & ${groom.firstName}'s wedding — ${r.guests} guest${r.guests > 1 ? 's' : ''}.${r.wish ? `\n\nOur wish: ${r.wish}` : ''}`
    : `Hello! This is ${r.name}. Regretfully I can't attend ${bride.firstName} & ${groom.firstName}'s wedding, but sending all my love & blessings.${r.wish ? `\n\n${r.wish}` : ''}`
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`
}
