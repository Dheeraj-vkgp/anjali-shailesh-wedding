import { useEffect, useRef, useState, type ReactNode } from 'react'
import { img } from '../assets'

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((ok, bad) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = bad
    i.src = src
  })
}

/**
 * Real gold-leaf scratch panel cut to the shape of the arched card. Guests rub
 * the leaf away to reveal the date printed underneath; once ~45% of the leaf is cleared
 * the rest lifts away. Keyboard / assistive users get a "Reveal" button.
 */
function clearRatio(c: HTMLCanvasElement) {
  const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
  let clear = 0
  let total = 0
  for (let i = 3; i < data.length; i += 4 * 24) {
    total++
    if (data[i] < 10) clear++
  }
  return total ? clear / total : 0
}

export default function ScratchCard({ children, onReveal }: { children: ReactNode; onReveal?: () => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  const [revealed, setRevealed] = useState(false)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const checks = useRef(0)
  const base = useRef(0)

  useEffect(() => {
    let cancelled = false
    const paint = async () => {
      const c = cvs.current
      const el = wrap.current
      if (!c || !el) return
      const [foil, stock] = await Promise.all([loadImage(img.goldfoil), loadImage(img.cardArch)])
      await document.fonts?.ready
      if (cancelled) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      // layout size, not the on-screen box (the card may be mid-entrance or tilted)
      const width = el.offsetWidth
      const height = el.offsetHeight
      c.width = width * dpr
      c.height = height * dpr
      const ctx = c.getContext('2d')!
      ctx.scale(dpr, dpr)
      // gold leaf, slightly darkened at the edges for depth
      const pat = ctx.createPattern(foil, 'repeat')!
      ctx.fillStyle = pat
      ctx.save()
      ctx.scale(0.55, 0.55)
      ctx.fillRect(0, 0, width / 0.55, height / 0.55)
      ctx.restore()
      const v = ctx.createRadialGradient(width / 2, height * 0.45, height * 0.1, width / 2, height / 2, height * 0.7)
      v.addColorStop(0, 'rgba(255,240,200,0.12)')
      v.addColorStop(1, 'rgba(60,30,0,0.35)')
      ctx.fillStyle = v
      ctx.fillRect(0, 0, width, height)
      // engraved lettering on the leaf
      ctx.textAlign = 'center'
      const engrave = (text: string, font: string, y: number) => {
        ctx.font = font
        ctx.fillStyle = 'rgba(255,245,215,0.55)'
        ctx.fillText(text, width / 2, y + 1)
        ctx.fillStyle = 'rgba(70,35,5,0.82)'
        ctx.fillText(text, width / 2, y)
      }
      engrave('Reveal', `500 ${Math.round(width * 0.14)}px "Cormorant Garamond", serif`, height * 0.5)
      engrave('our date', `italic 500 ${Math.round(width * 0.12)}px "Cormorant Garamond", serif`, height * 0.6)
      engrave('S C R A T C H   G E N T L Y', `500 ${Math.round(width * 0.042)}px "Cinzel", serif`, height * 0.72)
      // cut the leaf to the card's inner arch (the stock's own silhouette, inset)
      ctx.globalCompositeOperation = 'destination-in'
      const inset = 0.075
      ctx.drawImage(stock, width * inset, height * inset * 0.62, width * (1 - inset * 2), height * (1 - inset * 1.24))
      ctx.globalCompositeOperation = 'source-over'
      base.current = clearRatio(c)
    }
    paint()
    return () => {
      cancelled = true
    }
  }, [])

  const finish = () => {
    if (revealed) return
    setRevealed(true)
    onReveal?.()
  }

  const scratchAt = (clientX: number, clientY: number) => {
    const c = cvs.current!
    const rect = c.getBoundingClientRect()
    const sx = c.offsetWidth / (rect.width || 1)
    const sy = c.offsetHeight / (rect.height || 1)
    const x = (clientX - rect.left) * sx
    const y = (clientY - rect.top) * sy
    const ctx = c.getContext('2d')!
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = c.offsetWidth * 0.17
    ctx.beginPath()
    const p = last.current ?? { x, y }
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.globalCompositeOperation = 'source-over'
    last.current = { x, y }
    if (++checks.current % 6 === 0) {
      // share of the gold leaf itself that has been rubbed away (the arch cut-out starts transparent)
      const b = base.current
      if ((clearRatio(c) - b) / (1 - b) > 0.45) finish()
    }
  }

  return (
    <div className={`scratch ${revealed ? 'is-revealed' : ''}`} ref={wrap}>
      <div className="scratch__content">{children}</div>
      <canvas
        ref={cvs}
        className="scratch__foil"
        onPointerDown={(e) => {
          drawing.current = true
          last.current = null
          ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
          scratchAt(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => drawing.current && scratchAt(e.clientX, e.clientY)}
        onPointerUp={() => {
          drawing.current = false
          last.current = null
        }}
        onPointerCancel={() => (drawing.current = false)}
      />
      {!revealed && (
        <button className="sr-only-focusable scratch__a11y" onClick={finish}>
          Reveal the date
        </button>
      )}
    </div>
  )
}
