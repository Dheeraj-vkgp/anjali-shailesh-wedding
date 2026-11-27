import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { img, plate } from '../assets'

/**
 * Cinematic opening built from photographic plates:
 *  - venue-plate: the decorated temple doorway (doorway cut out to alpha)
 *  - venue-interior: the glowing room beyond, placed deeper for real parallax
 *  - two carved-door leaves hinged in the opening, swinging inward in 3D
 *  - velvet curtains as a live cloth mesh that gathers into folds as it parts
 */

const FOV = 35
const CAM_Z = 10
const INTERIOR_Z = -2.6
const CURTAIN_START = 1.3
const CURTAIN_DUR = 3.0
const DOOR_DUR = 3.2

/** Dev aid: ?doors=0.5 freezes the door animation; ?curtains=0.5 freezes curtains. */
const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '')
const DEBUG_DOORS = q.get('doors') === null ? null : Number(q.get('doors'))
const DEBUG_CURT = q.get('curtains') === null ? null : Number(q.get('curtains'))

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

function useLayout() {
  const { size } = useThree()
  const aspect = size.width / size.height
  const Hv = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
  const Wv = Hv * aspect
  // plate always fills the height; on phones it is wider than the screen
  const H = Hv * 1.04
  const W = H * (plate.w / plate.h)
  const px = (x: number) => (x / plate.w - 0.5) * W
  const py = (y: number) => (0.5 - y / plate.h) * H
  return { Hv, Wv, H, W, px, py, aspect }
}

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,236,200,1)')
  r.addColorStop(0.3, 'rgba(255,190,110,0.35)')
  r.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

type Timeline = { t: number; light: number; curtains: number; doors: number }

function Plate({ tl }: { tl: React.MutableRefObject<Timeline> }) {
  const { H, W, px, py } = useLayout()
  const [plateTex, interiorTex] = useLoader(THREE.TextureLoader, [img.venuePlate, img.venueInterior])
  useMemo(() => {
    for (const t of [plateTex, interiorTex]) {
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
    }
  }, [plateTex, interiorTex])
  const plateMat = useRef<THREE.MeshBasicMaterial>(null)
  const interiorMat = useRef<THREE.MeshBasicMaterial>(null)
  const k = (CAM_Z - INTERIOR_Z) / CAM_Z
  const I = plate.interior
  const icx = px((I.x0 + I.x1) / 2) * k
  const icy = py((I.y0 + I.y1) / 2) * k
  const iw = ((I.x1 - I.x0) / plate.w) * W * k
  const ih = ((I.y1 - I.y0) / plate.h) * H * k
  useFrame(() => {
    const { light, doors } = tl.current
    // light spills from the room as the doors open and warms the whole entrance
    const spill = 1 + easeOut(clamp01(doors * 1.3)) * 0.18
    plateMat.current?.color.setScalar(light * spill)
    interiorMat.current?.color.setScalar(light * (1 + doors * 0.25))
  })
  return (
    <group>
      <mesh position={[icx, icy, INTERIOR_Z]}>
        <planeGeometry args={[iw * 1.35, ih * 1.08]} />
        <meshBasicMaterial ref={interiorMat} map={interiorTex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial ref={plateMat} map={plateTex} transparent alphaTest={0.02} toneMapped={false} />
      </mesh>
    </group>
  )
}

function DoorLeaf({ side, tl }: { side: -1 | 1; tl: React.MutableRefObject<Timeline> }) {
  const { H, W, px, py } = useLayout()
  const tex = useLoader(THREE.TextureLoader, side === -1 ? img.doorLeft : img.doorRight)
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
  }, [tex])
  const D = plate.door
  const leafW = (((D.x1 - D.x0) / 2) / plate.w) * W
  const leafH = ((D.y1 - D.y0) / plate.h) * H
  const hingeX = side === -1 ? px(D.x0) : px(D.x1)
  const cy = py((D.y0 + D.y1) / 2)
  const thick = leafW * 0.07
  const pivot = useRef<THREE.Group>(null)
  const face = useRef<THREE.MeshBasicMaterial>(null)
  const edge = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    const { doors, light } = tl.current
    // heavy doors: slow start, a long swing, a soft settle
    const a = easeInOut(clamp01(doors / 0.9)) * 1.62
    if (pivot.current) pivot.current.rotation.y = side === -1 ? a : -a
    // the face turns away from the lamps and darkens, the inner edge catches light
    const shade = (0.92 - Math.sin(a) * 0.5) * light
    face.current?.color.setRGB(shade * 1.02, shade, shade * 0.96)
    edge.current?.color.setScalar((0.25 + Math.sin(a) * 0.35) * light)
  })
  const off = -side * (leafW / 2)
  return (
    <group ref={pivot} position={[hingeX, cy, 0.01]}>
      <group position={[off, 0, -thick / 2]}>
        <mesh position={[0, 0, thick / 2 + 0.001]}>
          <planeGeometry args={[leafW, leafH]} />
          <meshBasicMaterial ref={face} map={tex} toneMapped={false} />
        </mesh>
        {/* timber thickness on the meeting edge */}
        <mesh position={[off, 0, 0]}>
          <boxGeometry args={[0.012, leafH, thick]} />
          <meshBasicMaterial ref={edge} color="#3a1d0e" toneMapped={false} />
        </mesh>
        {/* back of the leaf, seen once it has swung */}
        <mesh position={[0, 0, -thick / 2]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[leafW, leafH]} />
          <meshBasicMaterial color="#2b130a" toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Curtain({ side, tl }: { side: -1 | 1; tl: React.MutableRefObject<Timeline> }) {
  const { Hv, Wv, W } = useLayout()
  const base = useLoader(THREE.TextureLoader, img.curtain)
  const tex = useMemo(() => {
    const t = base.clone()
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.repeat.set(0.5, 1)
    t.offset.set(side === -1 ? 0 : 0.5, 0)
    t.needsUpdate = true
    return t
  }, [base, side])
  const SEG_X = 72
  const SEG_Y = 24
  const geom = useMemo(() => new THREE.PlaneGeometry(1, 1, SEG_X, SEG_Y), [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0, side: THREE.DoubleSide }), [tex])
  const halfW = Wv / 2
  const closedW = halfW + 0.15
  const openW = Math.max(0.38, halfW - W / 2 + 0.42)
  const outerX = side * (halfW + 0.06)
  const Hc = Hv * 1.08
  useFrame(({ clock }) => {
    const p = tl.current.curtains
    const pos = geom.attributes.position as THREE.BufferAttribute
    const t = clock.elapsedTime
    for (let iy = 0; iy <= SEG_Y; iy++) {
      const yn = iy / SEG_Y // 0 top → 1 bottom (PlaneGeometry rows go top→bottom)
      // the rail pulls the top first; the hem follows a beat later
      const pY = easeInOut(clamp01(p * 1.18 - yn * 0.18))
      const w = THREE.MathUtils.lerp(closedW, openW, pY)
      const gather = 1 - w / closedW
      for (let ix = 0; ix <= SEG_X; ix++) {
        const i = iy * (SEG_X + 1) + ix
        const u = side === -1 ? ix / SEG_X : 1 - ix / SEG_X // 0 outer edge → 1 inner edge
        const x = outerX - side * u * w
        const folds = Math.sin(u * 9 * Math.PI * 2 + side) * (0.025 + gather * 0.16)
        const breathe = Math.sin(t * 0.7 + yn * 2.2 + u * 3) * 0.012 * (0.4 + yn)
        const swing = Math.sin((p * Math.PI)) * Math.sin(yn * Math.PI) * 0.08 * u
        const y = (0.5 - yn) * Hc
        pos.setXYZ(i, x, y, 0.9 + folds + breathe + swing)
      }
    }
    pos.needsUpdate = true
    geom.computeVertexNormals()
  })
  return <mesh geometry={geom} material={mat} />
}

function Flames({ tl }: { tl: React.MutableRefObject<Timeline> }) {
  const { px, py } = useLayout()
  const tex = useMemo(glowTexture, [])
  const refs = useRef<(THREE.Sprite | null)[]>([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((s, i) => {
      if (!s) return
      const f = 1 + Math.sin(t * 9.1 + i * 3) * 0.06 + Math.sin(t * 13.7 + i) * 0.05 + Math.sin(t * 3.3) * 0.04
      s.scale.set(0.95 * f, 0.55 * f, 1)
      ;(s.material as THREE.SpriteMaterial).opacity = 0.42 * f * tl.current.light
    })
  })
  return (
    <>
      {plate.flames.map((f, i) => (
        <sprite key={i} ref={(s) => (refs.current[i] = s)} position={[px(f.x), py(f.y), 0.05]}>
          <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      ))}
    </>
  )
}

function LightBurst({ tl }: { tl: React.MutableRefObject<Timeline> }) {
  const { px, py } = useLayout()
  const tex = useMemo(glowTexture, [])
  const ref = useRef<THREE.Sprite>(null)
  const D = plate.door
  useFrame(() => {
    const d = tl.current.doors
    if (!ref.current) return
    const o = easeOut(clamp01(d * 1.4))
    ref.current.scale.set(1.2 + o * 2.4, 2.4 + o * 3, 1)
    ;(ref.current.material as THREE.SpriteMaterial).opacity = o * 0.55
  })
  return (
    <sprite ref={ref} position={[px((D.x0 + D.x1) / 2), py((D.y0 + D.y1) / 2), -0.6]}>
      <spriteMaterial map={tex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  )
}

function Director({
  tl,
  opening,
  onReady,
  onThrough,
}: {
  tl: React.MutableRefObject<Timeline>
  opening: boolean
  onReady: () => void
  onThrough: () => void
}) {
  const { camera } = useThree()
  const { px, py, Wv, W } = useLayout()
  const lights = useRef<{ spot: THREE.SpotLight | null; amb: THREE.AmbientLight | null }>({ spot: null, amb: null })
  const flags = useRef({ ready: false, through: false })
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const m = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / innerWidth - 0.5) * 2
      pointer.current.y = (e.clientY / innerHeight - 0.5) * 2
    }
    addEventListener('pointermove', m)
    return () => removeEventListener('pointermove', m)
  }, [])
  const D = plate.door
  const target = new THREE.Vector3(px((D.x0 + D.x1) / 2), py((D.y0 + D.y1) / 2 + 40), 0)
  // on phones the doorway is narrow: start a little closer so the doors read
  const startZ = Wv < W ? CAM_Z * 0.86 : CAM_Z
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const s = tl.current
    s.t += dt
    s.light = clamp01(s.t / 1.6)
    s.curtains = DEBUG_CURT ?? easeOut(clamp01((s.t - CURTAIN_START) / CURTAIN_DUR))
    if (DEBUG_DOORS !== null) s.doors = DEBUG_DOORS
    else if (opening) s.doors = Math.min(1, s.doors + dt / DOOR_DUR)
    if (!flags.current.ready && (s.t > CURTAIN_START + CURTAIN_DUR * 0.7 || DEBUG_CURT !== null || DEBUG_DOORS !== null)) {
      flags.current.ready = true
      onReady()
    }
    if (!flags.current.through && s.doors > 0.86 && DEBUG_DOORS === null) {
      flags.current.through = true
      onThrough()
    }
    if (lights.current.spot) lights.current.spot.intensity = 90 * s.light
    if (lights.current.amb) lights.current.amb.intensity = 0.35 * s.light
    // camera: slow push while the curtains part, then walk through the doorway
    const push = easeInOut(clamp01((s.t - 0.4) / (CURTAIN_START + CURTAIN_DUR)))
    const walk = easeInOut(clamp01((s.doors - 0.25) / 0.75))
    const z0 = THREE.MathUtils.lerp(startZ * 1.06, startZ, push)
    const z = THREE.MathUtils.lerp(z0, INTERIOR_Z + 1.2, walk)
    const sway = 1 - walk
    camera.position.x += (target.x * walk + pointer.current.x * 0.12 * sway - camera.position.x) * 0.08
    camera.position.y += (target.y * walk - pointer.current.y * 0.08 * sway - camera.position.y) * 0.08
    camera.position.z = z
    camera.lookAt(target.x * walk, target.y * walk, INTERIOR_Z)
  })
  return (
    <>
      <ambientLight ref={(l) => (lights.current.amb = l)} intensity={0} color="#ffd9b0" />
      <spotLight
        ref={(l) => (lights.current.spot = l)}
        position={[0, 6, 9]}
        angle={0.55}
        penumbra={0.9}
        distance={30}
        decay={1.2}
        color="#ffcf9a"
        intensity={0}
      />
      <pointLight position={[0, -2.6, 2.5]} color="#ff9a4a" intensity={6} distance={6} />
    </>
  )
}

function Scene(props: { opening: boolean; onReady: () => void; onThrough: () => void }) {
  const tl = useRef<Timeline>({ t: 0, light: 0, curtains: 0, doors: 0 })
  return (
    <>
      <color attach="background" args={['#120306']} />
      <Plate tl={tl} />
      <DoorLeaf side={-1} tl={tl} />
      <DoorLeaf side={1} tl={tl} />
      <LightBurst tl={tl} />
      <Flames tl={tl} />
      <Curtain side={-1} tl={tl} />
      <Curtain side={1} tl={tl} />
      <Director tl={tl} {...props} />
    </>
  )
}

export default function IntroScene({ opening, onReady, onThrough }: { opening: boolean; onReady: () => void; onThrough: () => void }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 0.05, far: 60, position: [0, 0, CAM_Z] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping
        gl.outputColorSpace = THREE.SRGBColorSpace
      }}
    >
      <Scene opening={opening} onReady={onReady} onThrough={onThrough} />
    </Canvas>
  )
}
