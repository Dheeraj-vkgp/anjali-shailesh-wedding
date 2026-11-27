/**
 * Photographic assets. Every image was generated specifically for this
 * invitation (Figma AI image generation) and optimised to WebP.
 * Swap any file in src/assets/img/ to change the look without touching code.
 */
import aisle from './assets/img/aisle.webp'
import cardArch from './assets/img/card-arch.webp'
import cardRect from './assets/img/card-rect.webp'
import couple1 from './assets/img/couple-1.webp'
import couple2 from './assets/img/couple-2.webp'
import curtain from './assets/img/curtain.webp'
import doorLeft from './assets/img/door-left.webp'
import doorRight from './assets/img/door-right.webp'
import garlandJasmineRose from './assets/img/g0.webp'
import garlandMarigold from './assets/img/g1.webp'
import garlandJasmineMarigold from './assets/img/g2.webp'
import goldfoil from './assets/img/goldfoil.webp'
import hallLeft from './assets/img/hall-left.webp'
import heroArch from './assets/img/hero-arch.webp'
import kalash from './assets/img/kalash.webp'
import mandap from './assets/img/mandap.webp'
import paper from './assets/img/paper.webp'
import seal from './assets/img/seal.webp'
import velvet from './assets/img/velvet.webp'
import venueInterior from './assets/img/venue-interior.webp'
import venuePlate from './assets/img/venue-plate.webp'

export const img = {
  venuePlate,
  venueInterior,
  curtain,
  doorLeft,
  doorRight,
  heroArch,
  hallLeft,
  velvet,
  mandap,
  aisle,
  couple1,
  couple2,
  cardArch,
  cardRect,
  paper,
  goldfoil,
  kalash,
  seal,
  garlands: [garlandJasmineRose, garlandMarigold, garlandJasmineMarigold],
}

/**
 * Geometry of the doorway inside venue-plate.webp (864×1536 px), measured
 * from the photo, so the 3D door leaves sit exactly in the opening.
 */
export const plate = {
  w: 864,
  h: 1536,
  door: { x0: 298, x1: 562, y0: 475, y1: 1185 },
  /** crop of the plate used as the room seen through the doorway */
  interior: { x0: 270, x1: 592, y0: 300, y1: 1200 },
  /** warm glow colour beyond the doorway — the transition colour into the card */
  glow: '#f2dcb6',
  flames: [
    { x: 90, y: 912 },
    { x: 772, y: 912 },
  ],
}

/** Decode the images the opening needs before it starts, so nothing pops in. */
export function preload(urls: string[]) {
  return Promise.all(
    urls.map(
      (u) =>
        new Promise<void>((ok) => {
          const i = new Image()
          i.onload = () => (i.decode ? i.decode().then(() => ok(), () => ok()) : ok())
          i.onerror = () => ok()
          i.src = u
        }),
    ),
  )
}
