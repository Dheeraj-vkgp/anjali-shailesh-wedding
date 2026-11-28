import { useEffect, useRef } from 'react'

/**
 * One-shot wedding celebration over the whole screen: two popper bursts from the
 * lower corners (gold confetti and ribbon), then a shower of rose and marigold
 * petals drifting down from the top. Canvas only, pointer-events none, removes
 * itself when the last petal has fallen. Reduced motion: a few slow petals only.
 */

type Kind = 'rose' | 'marigold' | 'gold' | 'ribbon'
type P = {
  kind: Kind
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  flip: number
  vf: number
  size: number
  color: string
  sway: number
  phase: number
  delay: number
  life: number
}

const ROSE = ['#a3122a', '#b81d36', '#8c0f22', '#c42a44', '#d0445a']
const MARIGOLD = ['#f29a1c', '#f7b52c', '#e8820f', '#ffc640', '#f0a020']
const GOLD = ['#e9cf8a', '#d4b062', '#f5e2a8', '#b8913f', '#fff0c4']

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(a: T[]) => a[(Math.random() * a.length) | 0]

export default function Celebration({ onDone }: { onDone?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let W = 0
    let H = 0
    const resize = () => {
      W = window.innerWidth
      H = window.innerHeight
      c.width = W * dpr
      c.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const ps: P[] = []
    const scale = Math.min(1.25, Math.max(0.8, W / 420))
    const base = (kind: Kind, x: number, y: number, vx: number, vy: number, delay: number): P => ({
      kind,
      x,
      y,
      vx,
      vy,
      rot: rnd(0, Math.PI * 2),
      vr: rnd(-3, 3),
      flip: rnd(0, Math.PI * 2),
      vf: rnd(2, 6),
      size:
        (kind === 'rose' ? rnd(11, 17) : kind === 'marigold' ? rnd(7, 12) : kind === 'ribbon' ? rnd(16, 26) : rnd(3, 6)) * scale,
      color: kind === 'rose' ? pick(ROSE) : kind === 'marigold' ? pick(MARIGOLD) : pick(GOLD),
      sway: rnd(18, 46),
      phase: rnd(0, Math.PI * 2),
      delay,
      life: 0,
    })

    if (reduced) {
      for (let i = 0; i < 14; i++) ps.push(base(Math.random() < 0.6 ? 'rose' : 'marigold', rnd(0, W), rnd(-80, -10), 0, rnd(30, 50), rnd(0, 1.2)))
    } else {
      // poppers: lower-left and lower-right, aimed up and inward
      const burst = (fromLeft: boolean, delay: number) => {
        const x0 = fromLeft ? -6 : W + 6
        const y0 = H * 0.78
        for (let i = 0; i < 46; i++) {
          const ang = rnd(0.2, 0.62) // radians away from vertical, toward the centre
          const sp = rnd(520, 980) * Math.sqrt(H / 800)
          const kind: Kind = Math.random() < 0.55 ? 'gold' : Math.random() < 0.6 ? 'ribbon' : Math.random() < 0.5 ? 'rose' : 'marigold'
          ps.push(base(kind, x0, y0, (fromLeft ? 1 : -1) * Math.sin(ang) * sp, -Math.cos(ang) * sp, delay + rnd(0, 0.08)))
        }
      }
      burst(true, 0)
      burst(false, 0.12)
      // petal shower from the top
      const n = Math.round(90 * scale)
      for (let i = 0; i < n; i++) {
        const kind: Kind = Math.random() < 0.5 ? 'rose' : Math.random() < 0.8 ? 'marigold' : 'gold'
        ps.push(base(kind, rnd(-20, W + 20), rnd(-140, -12), rnd(-20, 20), rnd(40, 110), 0.35 + rnd(0, 1.8)))
      }
    }
    const drawPetal = (p: P) => {
      const s = p.size
      const squash = Math.abs(Math.cos(p.flip)) * 0.75 + 0.25
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.scale(1, squash)
      if (p.kind === 'gold') {
        ctx.fillStyle = p.color
        ctx.fillRect(-s / 2, -s * 0.35, s, s * 0.7)
      } else if (p.kind === 'ribbon') {
        ctx.strokeStyle = p.color
        ctx.lineWidth = 1.6
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(-s / 2, 0)
        ctx.bezierCurveTo(-s / 6, -s / 3, s / 6, s / 3, s / 2, 0)
        ctx.stroke()
      } else {
        const g = ctx.createRadialGradient(-s * 0.2, -s * 0.2, s * 0.1, 0, 0, s)
        g.addColorStop(0, p.kind === 'rose' ? '#e2566c' : '#ffd36a')
        g.addColorStop(1, p.color)
        ctx.fillStyle = g
        ctx.beginPath()
        if (p.kind === 'rose') {
          // rounded heart-ish rose petal
          ctx.moveTo(0, s * 0.55)
          ctx.bezierCurveTo(s * 0.75, s * 0.2, s * 0.6, -s * 0.6, 0, -s * 0.42)
          ctx.bezierCurveTo(-s * 0.6, -s * 0.6, -s * 0.75, s * 0.2, 0, s * 0.55)
        } else {
          // slim marigold petal with a notched tip
          ctx.moveTo(0, s * 0.6)
          ctx.quadraticCurveTo(s * 0.42, 0, s * 0.18, -s * 0.55)
          ctx.lineTo(0, -s * 0.42)
          ctx.lineTo(-s * 0.18, -s * 0.55)
          ctx.quadraticCurveTo(-s * 0.42, 0, 0, s * 0.6)
        }
        ctx.fill()
        ctx.strokeStyle = 'rgba(60,0,0,0.18)'
        ctx.lineWidth = 0.6
        ctx.stroke()
      }
      ctx.restore()
    }

    let raf = 0
    let last = performance.now()
    let t = 0
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      t += dt
      ctx.clearRect(0, 0, W, H)
      let alive = 0
      for (const p of ps) {
        if (t < p.delay) {
          alive++
          continue
        }
        p.life += dt
        const heavy = p.kind === 'gold' || p.kind === 'ribbon'
        // gravity with air drag; petals reach a slow terminal fall and sway
        const drag = heavy ? 1.6 : 2.6
        p.vx -= p.vx * drag * dt
        p.vy += (heavy ? 520 : 300) * dt
        p.vy -= p.vy * drag * dt
        const term = heavy ? 150 : 85
        if (p.vy > term) p.vy = term + (p.vy - term) * 0.9
        p.x += (p.vx + Math.sin(p.life * 1.6 + p.phase) * p.sway * (p.vy > 0 ? 1 : 0.2)) * dt
        p.y += p.vy * dt
        p.rot += p.vr * dt
        p.flip += p.vf * dt
        if (p.y < H + 40) {
          alive++
          const fade = Math.min(1, (H + 40 - p.y) / 120)
          ctx.globalAlpha = fade
          drawPetal(p)
        }
      }
      ctx.globalAlpha = 1
      if (alive > 0 && t < 12) raf = requestAnimationFrame(tick)
      else onDone?.()
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [onDone])

  return <canvas ref={ref} className="celebration" aria-hidden />
}
