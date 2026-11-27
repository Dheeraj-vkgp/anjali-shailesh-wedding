import { config } from '../config'

/**
 * Background music controller.
 * - If config.music.src is set, plays that file (looped).
 * - Otherwise generates a soft tanpura drone with an occasional temple bell
 *   using the Web Audio API — no copyrighted audio is shipped.
 * Always started from a user gesture (the "Open the invitation" tap).
 */
class Music {
  private audio: HTMLAudioElement | null = null
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private timer: number | null = null
  private nextTime = 0
  private step = 0
  playing = false
  private listeners = new Set<(p: boolean) => void>()

  onChange(fn: (p: boolean) => void) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
  private emit() {
    this.listeners.forEach((f) => f(this.playing))
  }

  async play() {
    if (this.playing) return
    const vol = config.music.volume
    if (config.music.src) {
      if (!this.audio) {
        this.audio = new Audio(config.music.src)
        this.audio.loop = true
        this.audio.volume = 0
      }
      try {
        await this.audio.play()
        this.fadeElement(vol)
      } catch {
        return
      }
    } else {
      this.startSynth(vol)
    }
    this.playing = true
    this.emit()
  }

  pause() {
    if (!this.playing) return
    this.playing = false
    if (this.audio) this.fadeElement(0, () => this.audio?.pause())
    if (this.ctx && this.master) {
      const t = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(t)
      this.master.gain.setTargetAtTime(0, t, 0.25)
      if (this.timer) clearInterval(this.timer)
      this.timer = null
      setTimeout(() => !this.playing && this.ctx?.suspend(), 900)
    }
    this.emit()
  }

  toggle() {
    if (this.playing) this.pause()
    else this.play()
  }

  private fadeElement(to: number, done?: () => void) {
    const a = this.audio!
    const from = a.volume
    const start = performance.now()
    const tick = () => {
      const k = Math.min(1, (performance.now() - start) / 1200)
      a.volume = from + (to - from) * k
      if (k < 1) requestAnimationFrame(tick)
      else done?.()
    }
    tick()
  }

  /* ───────── generated tanpura ───────── */

  private startSynth(vol: number) {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new AC()
      const comp = this.ctx.createDynamicsCompressor()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0
      const rev = this.ctx.createConvolver()
      rev.buffer = this.impulse(3.2)
      const wet = this.ctx.createGain()
      wet.gain.value = 0.45
      this.master.connect(comp)
      this.master.connect(rev)
      rev.connect(wet)
      wet.connect(comp)
      comp.connect(this.ctx.destination)
    }
    const ctx = this.ctx
    ctx.resume()
    const t = ctx.currentTime
    this.master!.gain.cancelScheduledValues(t)
    this.master!.gain.setTargetAtTime(vol * 0.55, t, 1.2)
    this.nextTime = t + 0.1
    if (this.timer) clearInterval(this.timer)
    this.timer = window.setInterval(() => this.schedule(), 200)
    this.schedule()
  }

  private impulse(seconds: number) {
    const ctx = this.ctx!
    const len = ctx.sampleRate * seconds
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    }
    return buf
  }

  private wave: PeriodicWave | null = null
  private pluck(freq: number, when: number, gain: number) {
    const ctx = this.ctx!
    if (!this.wave) {
      const n = 24
      const real = new Float32Array(n)
      const imag = new Float32Array(n)
      for (let i = 1; i < n; i++) imag[i] = (1 / Math.pow(i, 0.75)) * (i % 2 ? 1 : 0.8)
      this.wave = ctx.createPeriodicWave(real, imag)
    }
    const out = ctx.createGain()
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.Q.value = 6
    lp.frequency.setValueAtTime(5200, when)
    lp.frequency.exponentialRampToValueAtTime(900, when + 3.5)
    out.gain.setValueAtTime(0.0001, when)
    out.gain.exponentialRampToValueAtTime(gain, when + 0.03)
    out.gain.exponentialRampToValueAtTime(0.0001, when + 4.6)
    for (const det of [-3, 0, 3]) {
      const o = ctx.createOscillator()
      o.setPeriodicWave(this.wave)
      o.frequency.value = freq
      o.detune.value = det
      o.connect(lp)
      o.start(when)
      o.stop(when + 4.8)
    }
    lp.connect(out)
    out.connect(this.master!)
  }

  private bell(when: number) {
    const ctx = this.ctx!
    const base = 880
    for (const [ratio, g, d] of [
      [1, 0.05, 4],
      [2.76, 0.025, 2.5],
      [5.4, 0.012, 1.6],
      [8.93, 0.006, 1],
    ]) {
      const o = ctx.createOscillator()
      const gn = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = base * ratio
      gn.gain.setValueAtTime(0.0001, when)
      gn.gain.exponentialRampToValueAtTime(g, when + 0.005)
      gn.gain.exponentialRampToValueAtTime(0.0001, when + d)
      o.connect(gn)
      gn.connect(this.master!)
      o.start(when)
      o.stop(when + d + 0.1)
    }
  }

  private schedule() {
    const ctx = this.ctx!
    const SA = 146.83 // D3
    // classic tanpura cycle: Pa – Sa – Sa – low Sa
    const cycle = [SA * 0.75, SA, SA, SA * 0.5]
    const gap = 1.05
    while (this.nextTime < ctx.currentTime + 0.6) {
      const i = this.step % 4
      this.pluck(cycle[i], this.nextTime, i === 3 ? 0.16 : 0.12)
      if (this.step % 16 === 6) this.bell(this.nextTime + 0.4)
      this.nextTime += i === 3 ? gap * 1.6 : gap
      this.step++
    }
  }
}

export const music = new Music()
