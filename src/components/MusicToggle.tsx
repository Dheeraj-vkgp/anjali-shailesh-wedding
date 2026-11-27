import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { music } from '../lib/music'

export default function MusicToggle() {
  const [on, setOn] = useState(music.playing)
  useEffect(() => {
    const off = music.onChange(setOn)
    return () => {
      off()
    }
  }, [])
  return (
    <motion.button
      className={`music ${on ? 'is-on' : ''}`}
      onClick={() => music.toggle()}
      aria-label={on ? 'Pause music' : 'Play music'}
      aria-pressed={on}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.8 }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        {on ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path className="wave1" d="M16 9.5a3.5 3.5 0 010 5" />
            <path className="wave2" d="M18.5 7a7 7 0 010 10" />
          </g>
        ) : (
          <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        )}
      </svg>
    </motion.button>
  )
}
