import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import Celebrations from './components/Celebrations'
import Countdown from './components/Countdown'
import DateReveal from './components/DateReveal'
import Families from './components/Families'
import Gratitude from './components/Gratitude'
import Hero from './components/Hero'
import Intro from './components/Intro'
import MusicToggle from './components/MusicToggle'
import ThankYou from './components/ThankYou'
import MadeWith from './components/MadeWith'
import Venue from './components/Venue'
import { config } from './config'
import { music } from './lib/music'
import { plate } from './assets'

export default function App() {
  const [opened, setOpened] = useState(false)
  const [flash, setFlash] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    document.title = config.siteTitle
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('locked', !opened)
    if (opened) window.scrollTo(0, 0)
  }, [opened])

  return (
    <>
      {started && (
      <main className="site" aria-hidden={!opened}>
        <Hero entered={opened} />
        <DateReveal />
        <Families />
        <Gratitude />
        <Countdown />
        <Celebrations />
        <Venue />
        <ThankYou />
        <MadeWith />
      </main>
      )}

      <AnimatePresence>
        {!opened && (
          <Intro
            onOpenStart={() => {
              music.play()
              setStarted(true)
            }}
            onOpened={() => {
              setFlash(true)
              setOpened(true)
            }}
          />
        )}
      </AnimatePresence>

      {/* the warm light from beyond the doors, fading into the main card */}
      <AnimatePresence>
        {flash && (
          <motion.div
            className="flash"
            style={{ background: `radial-gradient(ellipse at 50% 45%, #fbeccc 0%, ${plate.glow} 60%, #e6c48f 100%)` }}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: [0.4, 0, 0.2, 1] }}
            onAnimationComplete={() => setFlash(false)}
          />
        )}
      </AnimatePresence>

      {started && <MusicToggle />}
    </>
  )
}
