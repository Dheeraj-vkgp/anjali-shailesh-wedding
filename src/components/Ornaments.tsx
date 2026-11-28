import { config } from '../config'

/** Hairline + foil diamond divider (the metal comes from the gold-leaf photograph). */
export function Divider({ className = '', width = 140 }: { className?: string; width?: number }) {
  return (
    <span className={`divider ${className}`} style={{ width }} aria-hidden>
      <i />
      <b />
      <i />
    </span>
  )
}

export function Monogram({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const [a, b] = config.couple.monogram
  return (
    <div className={`monogram monogram--${size}`} aria-label={`${a} and ${b}`}>
      <span className="monogram__ring" />
      <span className="monogram__ring monogram__ring--inner" />
      <span className="monogram__gem monogram__gem--top" />
      <span className="monogram__gem monogram__gem--bottom" />
      <span className="monogram__letters" aria-hidden>
        <span className="monogram__a foil">{a}</span>
        <span className="monogram__amp foil">&amp;</span>
        <span className="monogram__b foil">{b}</span>
      </span>
    </div>
  )
}

export function Chevron() {
  return (
    <svg className="chevron" width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path d="M5 7l7 6 7-6M5 13l7 6 7-6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
