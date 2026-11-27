import { config } from '../config'

/**
 * Background music: plays the song file set in config.music.src.
 * - Nothing plays (and no control is shown) until that file is provided:
 *   no substitute track is ever generated.
 * - Started only from the guest's tap on "Open the invitation", so the song's
 *   opening rises with the doors, the lamplight and the first card.
 * - Pauses while the tab is hidden and resumes when the guest returns.
 */
class Music {
  private audio: HTMLAudioElement | null = null
  private wanted = false
  playing = false
  readonly available = !!config.music.src
  private listeners = new Set<(p: boolean) => void>()

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.audio || !this.wanted) return
        if (document.hidden) this.audio.pause()
        else this.audio.play().catch(() => {})
      })
    }
  }

  onChange(fn: (p: boolean) => void) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
  private emit() {
    this.listeners.forEach((f) => f(this.playing))
  }

  /** Start buffering early (while the lamps are lighting) so the tap plays instantly. */
  preload() {
    if (!config.music.src || this.audio) return
    const a = new Audio()
    a.preload = 'auto'
    a.loop = true
    a.volume = 0
    a.src = config.music.src
    a.load()
    this.audio = a
  }

  async play(fadeMs = config.music.fadeInMs) {
    if (!config.music.src || this.playing) return
    this.preload()
    const a = this.audio!
    this.wanted = true
    if (a.currentTime === 0 && config.music.startAt) a.currentTime = config.music.startAt
    try {
      await a.play()
    } catch {
      this.wanted = false
      return
    }
    this.playing = true
    this.emit()
    this.fade(config.music.volume, fadeMs)
  }

  pause() {
    if (!this.playing || !this.audio) return
    this.wanted = false
    this.playing = false
    this.emit()
    this.fade(0, 250, () => !this.playing && this.audio?.pause())
  }

  toggle() {
    if (this.playing) this.pause()
    else this.play(600)
  }

  private fadeId = 0
  private fade(to: number, ms: number, done?: () => void) {
    const a = this.audio!
    const id = ++this.fadeId
    const from = a.volume
    const start = performance.now()
    const tick = () => {
      if (id !== this.fadeId) return
      const k = Math.min(1, (performance.now() - start) / ms)
      a.volume = Math.max(0, Math.min(1, from + (to - from) * (k * k * (3 - 2 * k))))
      if (k < 1) requestAnimationFrame(tick)
      else done?.()
    }
    tick()
  }
}

export const music = new Music()
