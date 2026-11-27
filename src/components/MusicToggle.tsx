import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { music } from '../lib/music'

/** Small transparent gold-outlined control, fixed top-right. Tap to silence, tap again to resume. */
export default function MusicToggle() {
  const [on, setOn] = useState(music.playing)
  useEffect(() => {
    const off = music.onChange(setOn)
    return () => {
      off()
    }
  }, [])
  if (!music.available) return null
  return (
    <motion.button
      className={`music ${on ? 'is-on' : ''}`}
      onClick={() => music.toggle()}
      aria-label={on ? 'Pause music' : 'Play music'}
      aria-pressed={on}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, delay: 0.4 }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18V6l10-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="16.5" cy="16" r="2.5" />
          {!on && <path d="M3 3l18 18" />}
        </g>
      </svg>
      {on && (
        <span className="music__bars" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      )}
    </motion.button>
  )
}
