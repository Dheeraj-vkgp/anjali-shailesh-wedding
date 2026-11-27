import { AnimatePresence, motion } from 'framer-motion'
import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { img, plate, preload } from '../assets'
import { config } from '../config'
import { music } from '../lib/music'
import { dateParts } from '../lib/date'
import { Monogram } from './Ornaments'

const IntroScene = lazy(() => import('../three/IntroScene'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** No-WebGL fallback: the same photographs, doors swung with CSS 3D. */
function FallbackStage({ opening }: { opening: boolean }) {
  const D = plate.door
  const pct = (v: number, of: number) => `${(v / of) * 100}%`
  return (
    <div className={`fb-stage ${opening ? 'is-open' : ''}`}>
      <div className="fb-stage__plate" style={{ aspectRatio: `${plate.w}/${plate.h}` }}>
        <img src={img.venueInterior} alt="" className="fb-stage__interior" style={{ left: pct(plate.interior.x0, plate.w), top: pct(plate.interior.y0, plate.h), width: pct(plate.interior.x1 - plate.interior.x0, plate.w) }} />
        <img src={img.venuePlate} alt="" className="fb-stage__img" />
        <div className="fb-stage__doors" style={{ left: pct(D.x0, plate.w), top: pct(D.y0, plate.h), width: pct(D.x1 - D.x0, plate.w), height: pct(D.y1 - D.y0, plate.h) }}>
          <img src={img.doorLeft} alt="" className="fb-stage__leaf fb-stage__leaf--l" />
          <img src={img.doorRight} alt="" className="fb-stage__leaf fb-stage__leaf--r" />
        </div>
      </div>
    </div>
  )
}

export default function Intro({ onOpenStart, onOpened }: { onOpenStart: () => void; onOpened: () => void }) {
  const [loaded, setLoaded] = useState(false)
  const [ready, setReady] = useState(false)
  const [opening, setOpening] = useState(false)
  const [through, setThrough] = useState(false)
  const webgl = useMemo(hasWebGL, [])

  useEffect(() => {
    // the opening must never show a half-loaded frame: decode its photographs first
    preload([img.venuePlate, img.venueInterior, img.doorLeft, img.doorRight, img.curtain]).then(() => setLoaded(true))
    // and warm up the first card's photographs in the background
    preload([img.heroArch, img.cardArch, img.kalash, img.goldfoil, img.paper])
    music.preload()
  }, [])

  useEffect(() => {
    if (loaded && !webgl) {
      const t = setTimeout(() => setReady(true), 900)
      return () => clearTimeout(t)
    }
  }, [loaded, webgl])

  const open = () => {
    if (opening) return
    onOpenStart()
    setOpening(true)
    if (!webgl) setTimeout(() => goThrough(), 2600)
  }
  const goThrough = () => {
    setThrough(true)
    setTimeout(onOpened, 900)
  }

  const { groom, bride } = config.couple
  return (
    <motion.section className="intro" aria-label="Invitation cover" exit={{ opacity: 0, transition: { duration: 0.01 } }}>
      <div className="intro__stage">
        {loaded &&
          (webgl ? (
            <Suspense fallback={null}>
              <IntroScene opening={opening} onReady={() => setReady(true)} onThrough={goThrough} />
            </Suspense>
          ) : (
            <FallbackStage opening={opening} />
          ))}
      </div>
      <div className={`intro__vignette ${ready && !opening ? 'is-on' : ''}`} />

      <AnimatePresence>
        {ready && !opening && (
          <motion.div
            className="intro__content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -16, transition: { duration: 0.7 } }}
            transition={{ duration: 1.4 }}
          >
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, delay: 0.2 }}>
              <Monogram size="lg" />
            </motion.div>
            <p className="kicker kicker--light">You are invited</p>
            <h1 className="intro__title">{config.event.ceremonyName}</h1>
            <p className="intro__names foil">
              <span>{bride.fullName}</span>
              <span className="amp">&amp;</span>
              <span>{groom.fullName}</span>
            </p>
            <p className="intro__date">
              {dateParts.weekday}, {dateParts.day} {dateParts.month} {dateParts.year}
            </p>
            <motion.button className="btn-open" onClick={open} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.9 }}>
              <span className="btn-open__shine" />
              Open the invitation
            </motion.button>
            <p className="intro__hint">{music.available ? 'Tap to open · best with sound on' : 'Tap to open'}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!loaded && (
          <motion.div className="intro__loader" exit={{ opacity: 0, transition: { duration: 1 } }}>
            <span className="intro__loader-flame" />
            <span className="intro__loader-text">Lighting the lamps…</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* warm light of the room beyond, carried into the first card */}
      <div className={`intro__through ${through ? 'is-on' : ''}`} style={{ background: `radial-gradient(ellipse at 50% 45%, #fbeccc 0%, ${plate.glow} 60%, #e6c48f 100%)` }} />
    </motion.section>
  )
}
