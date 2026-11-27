import { AnimatePresence, motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { config } from '../config'
import { dottedDate } from '../lib/date'
import { loadOwnResponse, submitRsvp, whatsappLink, type RsvpResponse } from '../lib/rsvp'
import { img } from '../assets'
import { PhysicalCard, Reveal } from './common'
import { Divider } from './Ornaments'

type Status = 'idle' | 'sending' | 'done' | 'error'

export default function Rsvp() {
  const saved = loadOwnResponse()
  const [name, setName] = useState(saved?.name ?? '')
  const [attending, setAttending] = useState<boolean | null>(saved ? saved.attending : null)
  const [guests, setGuests] = useState(saved?.guests ?? 1)
  const [wish, setWish] = useState(saved?.wish ?? '')
  const [status, setStatus] = useState<Status>(saved ? 'done' : 'idle')
  const [errors, setErrors] = useState<{ name?: string; attending?: string }>({})
  const [last, setLast] = useState<RsvpResponse | null>(saved)
  const max = config.rsvp.maxGuestsButtons
  const r = config.rsvp

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (name.trim().length < 2) errs.name = 'Please tell us your name'
    if (attending === null) errs.attending = 'Please choose one'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const resp: RsvpResponse = { name: name.trim(), attending: !!attending, guests: attending ? guests : 0, wish: wish.trim(), submittedAt: new Date().toISOString() }
    setStatus('sending')
    try {
      await submitRsvp(resp)
      setLast(resp)
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  const wa = last ? whatsappLink(last) : null

  return (
    <section className="rsvp" id="rsvp">
      <img className="rsvp__plate" src={img.aisle} alt="" loading="lazy" />
      <div className="rsvp__shade" aria-hidden />
      <div className="rsvp__col">
        <Reveal>
          <img className="seal" src={img.seal} alt="" />
          <p className="kicker kicker--gold">{r.kicker}</p>
          <h2 className="rsvp__title">
            Kindly <em className="foil">RSVP</em>
          </h2>
          <p className="rsvp__msg">
            {r.message[0]}
            <br />
            {r.message[1]}
          </p>
        </Reveal>

        <PhysicalCard className="card card--paper rsvp__card">
          <AnimatePresence mode="wait">
            {status === 'done' && last ? (
              <motion.div key="thanks" className="rsvp__done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                <motion.div className="rsvp__wax" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 12, delay: 0.15 }}>
                  <svg viewBox="0 0 80 80" width="78" height="78" aria-hidden>
                    <path d="M40 4c6 0 8 5 13 6s10-1 13 4-1 9 1 14 7 7 6 13-6 7-8 12 1 10-4 13-9-1-14 1-7 7-13 7-8-5-13-6-10 1-13-4 1-9-1-14-7-7-6-13 6-7 8-12-1-10 4-13 9 1 14-1 7-7 13-7z" fill="#7d1020" />
                    <circle cx="40" cy="40" r="22" fill="none" stroke="#b42a3a" strokeWidth="2" />
                    <path d="M29 41l8 8 15-17" fill="none" stroke="#f3dca0" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </motion.div>
                <h3 className="rsvp__done-title">{last.attending ? `Thank you, ${last.name.split(' ')[0]}!` : `We'll miss you, ${last.name.split(' ')[0]}`}</h3>
                <p className="rsvp__done-msg">
                  {last.attending
                    ? `Your reply is received — we can't wait to celebrate with you${last.guests > 1 ? ` and your party of ${last.guests}` : ''}.`
                    : 'Thank you for letting us know. Your love and blessings mean the world to us.'}
                </p>
                <Divider width={90} />
                {!config.rsvp.endpoint && <p className="rsvp__note">Preview mode: this reply is saved on this device only.</p>}
                <div className="rsvp__done-actions">
                  {wa && (
                    <a className="btn-burgundy" href={wa} target="_blank" rel="noreferrer">
                      Send on WhatsApp ↗
                    </a>
                  )}
                  <button className="btn-link" onClick={() => setStatus('idle')}>
                    Change my reply
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="rsvp__head">
                  <span>Your reply</span>
                  <span>{dottedDate}</span>
                </div>
                <label className="field">
                  <span className="field__label">Your full name</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name of guest or family"
                    autoComplete="name"
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && <span className="field__err">{errors.name}</span>}
                </label>

                <fieldset className="field">
                  <legend className="field__label">Will you be joining us?</legend>
                  {[
                    { v: true, t: 'Joyfully accepts', s: "We'll be there to celebrate" },
                    { v: false, t: 'Regretfully declines', s: 'Sending our love & blessings' },
                  ].map((o) => (
                    <label key={String(o.v)} className={`choice ${attending === o.v ? 'is-on' : ''}`}>
                      <input type="radio" name="attending" checked={attending === o.v} onChange={() => setAttending(o.v)} />
                      <span className="choice__dot" />
                      <span className="choice__text">
                        <strong>{o.t}</strong>
                        <small>{o.s}</small>
                      </span>
                      <span className="choice__tick" aria-hidden>
                        ✓
                      </span>
                    </label>
                  ))}
                  {errors.attending && <span className="field__err">{errors.attending}</span>}
                </fieldset>

                <AnimatePresence initial={false}>
                  {attending !== false && (
                    <motion.fieldset className="field" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                      <legend className="field__label">Guests, including you</legend>
                      <div className="guests" role="radiogroup">
                        {Array.from({ length: max }).map((_, i) => {
                          const n = i + 1
                          return (
                            <button type="button" key={n} role="radio" aria-checked={guests === n} className={guests === n ? 'is-on' : ''} onClick={() => setGuests(n)}>
                              {n === max ? `${n}+` : n}
                            </button>
                          )
                        })}
                      </div>
                    </motion.fieldset>
                  )}
                </AnimatePresence>

                <label className="field">
                  <span className="field__label">
                    A wish for the couple <em>(optional)</em>
                  </span>
                  <textarea value={wish} onChange={(e) => setWish(e.target.value.slice(0, 400))} rows={3} placeholder="May your life together be filled with…" />
                  <span className="field__count">{wish.length}/400</span>
                </label>

                <button className="btn-burgundy btn-burgundy--block btn-submit" disabled={status === 'sending'}>
                  {status === 'sending' ? <span className="spinner" aria-label="Sending" /> : <>Submit RSVP ↗</>}
                </button>
                {status === 'error' && <p className="field__err center">Couldn't send just now — please try again.</p>}
                <p className="rsvp__foot">{r.footnote}</p>
                {r.contactLine && <p className="rsvp__foot">{r.contactLine}</p>}
              </motion.form>
            )}
          </AnimatePresence>
        </PhysicalCard>
      </div>
    </section>
  )
}
