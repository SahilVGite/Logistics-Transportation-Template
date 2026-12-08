import { ContactShadows, Environment, Grid, Html, Lightformer, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

/* ------------------------------------------------------------------
   Geometry helpers
   ------------------------------------------------------------------ */

/** Trapezoidal corrugated sheet in the XY plane, extruded along Z by `height`. */
function corrugatedGeometry(length, height, { pitch = 0.278, depth = 0.036, thickness = 0.012 } = {}) {
  const waves = Math.max(1, Math.round(length / pitch))
  const p = length / waves
  const outer = []
  for (let i = 0; i < waves; i++) {
    const x = i * p
    outer.push([x, 0], [x + p * 0.14, depth], [x + p * 0.5, depth], [x + p * 0.64, 0])
  }
  outer.push([length, 0])
  const shape = new THREE.Shape()
  shape.moveTo(outer[0][0], outer[0][1])
  outer.slice(1).forEach(([x, y]) => shape.lineTo(x, y))
  for (let i = outer.length - 1; i >= 0; i--) shape.lineTo(outer[i][0], outer[i][1] - thickness)
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 1 })
  geo.rotateX(-Math.PI / 2) // extrude axis -> +Y, corrugation -> -Z
  geo.computeVertexNormals()
  return geo
}

/** Text decal (brand + ISO code) drawn to a canvas texture. */
function useDecal({ lines, dark, width = 2048, height = 512 }) {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = dark ? '#1a2230' : '#f6f4f0'
    ctx.textBaseline = 'top'
    lines.forEach(({ text, size, x, y, weight = 800, stretch = 'expanded', spacing = 0 }) => {
      ctx.font = `${weight} ${size}px "Archivo Variable", "Arial Black", sans-serif`
      if ('fontStretch' in ctx) ctx.fontStretch = stretch
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`
      ctx.fillText(text, x, y, width - x * 2)
    })
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    return tex
  }, [dark, JSON.stringify(lines)])
}

/* ------------------------------------------------------------------
   Container model (x = length, y = up, z = width). Doors at +x.
   ------------------------------------------------------------------ */

const RAIL = 0.16

function Container({ spec, doorsOpen }) {
  const { length: L, width: W, height: H, color, reefer } = spec
  const leftDoor = useRef(null)
  const rightDoor = useRef(null)

  const paint = useMemo(
    () => new THREE.MeshStandardMaterial({ color, metalness: 0.38, roughness: 0.52, side: THREE.DoubleSide }),
    [color],
  )
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.82), metalness: 0.4, roughness: 0.5 }), [color])
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2f36', metalness: 0.7, roughness: 0.4 }), [])
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7a5636', roughness: 0.85 }), [])
  const unitBody = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cfd3d6', metalness: 0.5, roughness: 0.45 }), [])
  const unitPanel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1d242c', roughness: 0.6 }), [])

  const sideGeo = useMemo(() => corrugatedGeometry(L - 2 * RAIL, H - 2 * RAIL, { depth: reefer ? 0.018 : 0.036, pitch: reefer ? 0.12 : 0.278 }), [L, H, reefer])
  const endGeo = useMemo(() => corrugatedGeometry(W - 2 * RAIL, H - 2 * RAIL, { depth: 0.03 }), [W, H])

  const light = new THREE.Color(color).getHSL({}).l > 0.6
  const brand = useDecal({
    dark: light,
    lines: [
      { text: 'NORTHVANE', size: 205, x: 60, y: 130, spacing: 16 },
      { text: 'LOGISTICS', size: 56, x: 70, y: 370, weight: 600, spacing: 30 },
    ],
  })
  const code = useDecal({
    dark: light,
    width: 1024,
    height: 512,
    lines: [
      { text: 'NVLU 204816 5', size: 92, x: 40, y: 40, weight: 700, stretch: 'normal' },
      { text: { '20dry': '22G1', '40dry': '42G1', '40hc': '45G1', '20rf': '22R1' }[spec.id], size: 92, x: 40, y: 150, weight: 700, stretch: 'normal' },
      { text: 'MAX GROSS 30,480 KG', size: 44, x: 40, y: 300, weight: 500, stretch: 'normal' },
      { text: 'TARE      ' + (spec.specs.find(([k]) => k === 'Tare')?.[1] ?? '3,080 kg').toUpperCase(), size: 44, x: 40, y: 360, weight: 500, stretch: 'normal' },
    ],
  })

  // Door swing
  useEffect(() => {
    const angle = doorsOpen ? 2.15 : 0
    gsap.to(leftDoor.current.rotation, { y: angle, duration: 1.6, ease: 'power3.inOut' })
    gsap.to(rightDoor.current.rotation, { y: -angle, duration: 1.6, ease: 'power3.inOut', delay: doorsOpen ? 0.12 : 0 })
  }, [doorsOpen])

  const posts = [
    [-L / 2 + 0.08, -W / 2 + 0.08],
    [-L / 2 + 0.08, W / 2 - 0.08],
    [L / 2 - 0.08, -W / 2 + 0.08],
    [L / 2 - 0.08, W / 2 - 0.08],
  ]
  const leafW = W / 2 - 0.08
  const leafH = H - 2 * RAIL

  // Pivot sits on the hinge; the leaf extends toward the centre line.
  const doorLeaf = (side) => (
    <group>
      <mesh material={paint} position={[0, leafH / 2, side * (leafW / 2)]}>
        <boxGeometry args={[0.05, leafH, leafW]} />
      </mesh>
      {[0.18, 0.4, 0.62, 0.84].map((f) => (
        <mesh key={f} material={frame} position={[0.035, leafH * f, side * (leafW / 2)]}>
          <boxGeometry args={[0.03, 0.06, leafW - 0.08]} />
        </mesh>
      ))}
      {[0.3, 0.75].map((f) => (
        <group key={f} position={[0.075, 0, side * leafW * f]}>
          <mesh material={steel} position={[0, leafH / 2, 0]}>
            <cylinderGeometry args={[0.024, 0.024, leafH + 0.18, 10]} />
          </mesh>
          <mesh material={steel} position={[0.05, leafH * 0.42, side * -0.08]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.04, 0.05, 0.22]} />
          </mesh>
        </group>
      ))}
    </group>
  )

  // Pallets visible when the doors open
  const pallets = useMemo(() => {
    const out = []
    const cols = Math.floor((L - 0.6) / 1.25)
    for (let i = 0; i < cols; i++)
      for (const z of [-0.56, 0.56]) out.push([-L / 2 + 0.7 + i * 1.22, z, 0.7 + ((i * 7 + (z > 0 ? 3 : 0)) % 5) * 0.08])
    return out
  }, [L])

  return (
    <group>
      {/* frame */}
      {posts.map(([x, z]) => (
        <mesh key={`${x}${z}`} material={frame} position={[x, H / 2, z]}>
          <boxGeometry args={[0.16, H, 0.16]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={frame} position={[0, 0.08, s * (W / 2 - 0.06)]}>
            <boxGeometry args={[L, RAIL, 0.12]} />
          </mesh>
          <mesh material={frame} position={[0, H - 0.06, s * (W / 2 - 0.05)]}>
            <boxGeometry args={[L, 0.12, 0.1]} />
          </mesh>
          <mesh material={frame} position={[s * (L / 2 - 0.08), H - 0.1, 0]}>
            <boxGeometry args={[0.16, 0.2, W]} />
          </mesh>
          <mesh material={frame} position={[s * (L / 2 - 0.08), 0.1, 0]}>
            <boxGeometry args={[0.16, 0.2, W]} />
          </mesh>
        </group>
      ))}
      {/* corner castings */}
      {posts.flatMap(([x, z]) =>
        [0.06, H - 0.06].map((y) => (
          <mesh key={`${x}${z}${y}`} material={steel} position={[x + Math.sign(x) * 0.012, y, z + Math.sign(z) * 0.012]}>
            <boxGeometry args={[0.18, 0.12, 0.18]} />
          </mesh>
        )),
      )}

      {/* corrugated side walls */}
      <mesh geometry={sideGeo} material={paint} position={[-L / 2 + RAIL, RAIL, -W / 2 + 0.04]} />
      <mesh geometry={sideGeo} material={paint} position={[L / 2 - RAIL, RAIL, W / 2 - 0.04]} rotation={[0, Math.PI, 0]} />

      {/* front end: corrugated wall or reefer machinery */}
      {reefer ? (
        <group position={[-L / 2 + 0.02, H / 2, 0]}>
          <mesh material={unitBody}>
            <boxGeometry args={[0.2, H - 0.3, W - 0.3]} />
          </mesh>
          <mesh position={[-0.11, 0.35, -0.45]} rotation={[0, 0, Math.PI / 2]} material={steel}>
            <cylinderGeometry args={[0.34, 0.34, 0.04, 40]} />
          </mesh>
          {[0.1, 0.2, 0.28].map((r) => (
            <mesh key={r} position={[-0.135, 0.35, -0.45]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[r, 0.012, 8, 48]} />
              <meshStandardMaterial color="#9aa1a8" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[-0.12, -0.55, 0.45]} material={unitPanel}>
            <boxGeometry args={[0.04, 0.5, 0.6]} />
          </mesh>
          <mesh position={[-0.145, -0.47, 0.45]}>
            <boxGeometry args={[0.01, 0.12, 0.3]} />
            <meshBasicMaterial color="#3ddc97" toneMapped={false} />
          </mesh>
        </group>
      ) : (
        <mesh geometry={endGeo} material={paint} position={[-L / 2 + 0.04, RAIL, W / 2 - RAIL]} rotation={[0, Math.PI / 2, 0]} />
      )}

      {/* roof + floor */}
      <mesh material={paint} position={[0, H - 0.03, 0]}>
        <boxGeometry args={[L - 0.12, 0.03, W - 0.12]} />
      </mesh>
      <mesh material={wood} position={[0, RAIL + 0.02, 0]}>
        <boxGeometry args={[L - 0.2, 0.04, W - 0.2]} />
      </mesh>

      {/* cargo */}
      {pallets.map(([x, z, h], i) => (
        <group key={i} position={[x, RAIL + 0.04, z]}>
          <mesh material={wood} position={[0, 0.07, 0]}>
            <boxGeometry args={[1.15, 0.14, 0.95]} />
          </mesh>
          <mesh position={[0, 0.14 + (h + 0.9) / 2, 0]}>
            <boxGeometry args={[1.1, h + 0.9, 0.9]} />
            <meshStandardMaterial color={i % 3 ? '#b88e5e' : '#a87f52'} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* doors */}
      <group ref={leftDoor} position={[L / 2 - 0.02, RAIL, -W / 2 + 0.08]}>
        {doorLeaf(1)}
      </group>
      <group ref={rightDoor} position={[L / 2 - 0.02, RAIL, W / 2 - 0.08]}>
        {doorLeaf(-1)}
        <mesh position={[0.054, leafH * 0.74, -leafW / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[leafW * 0.8, leafW * 0.4]} />
          <meshStandardMaterial map={code} transparent roughness={0.6} />
        </mesh>
      </group>

      {/* side decals */}
      <mesh position={[0, H * 0.58, W / 2 + 0.003]}>
        <planeGeometry args={[Math.min(L * 0.62, 6.2), Math.min(L * 0.62, 6.2) / 4]} />
        <meshStandardMaterial map={brand} transparent roughness={0.6} />
      </mesh>
      <mesh position={[0, H * 0.58, -W / 2 - 0.003]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[Math.min(L * 0.62, 6.2), Math.min(L * 0.62, 6.2) / 4]} />
        <meshStandardMaterial map={brand} transparent roughness={0.6} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------
   Crane spreader used for the swap animation
   ------------------------------------------------------------------ */

function Spreader({ length, width, refObj }) {
  return (
    <group ref={refObj}>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[length, 0.24, 0.3]} />
        <meshStandardMaterial color="#ffc53d" metalness={0.4} roughness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (length / 2 - 0.15), 0.12, 0]}>
          <boxGeometry args={[0.3, 0.24, width]} />
          <meshStandardMaterial color="#ffc53d" metalness={0.4} roughness={0.5} />
        </mesh>
      ))}
      {[
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ].map(([a, b]) => (
        <mesh key={`${a}${b}`} position={[a * length * 0.3, 8.2, b * 0.4]}>
          <cylinderGeometry args={[0.02, 0.02, 16, 6]} />
          <meshStandardMaterial color="#2a2f36" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------
   Hotspots (HTML), hidden when facing away from the camera
   ------------------------------------------------------------------ */

function Hotspot({ position, normal, title, text }) {
  const el = useRef(null)
  const n = useMemo(() => new THREE.Vector3(...normal).normalize(), [normal])
  const v = useMemo(() => new THREE.Vector3(), [])
  const p = useMemo(() => new THREE.Vector3(...position), [position])
  useFrame(({ camera }) => {
    if (!el.current) return
    v.copy(camera.position).sub(p).normalize()
    el.current.style.opacity = n.dot(v) > 0.1 ? '1' : '0'
    el.current.style.pointerEvents = n.dot(v) > 0.1 ? 'auto' : 'none'
  })
  return (
    <Html position={position} center zIndexRange={[30, 0]}>
      <div ref={el} className="group/hs relative transition-opacity duration-300">
        <button
          type="button"
          className="relative grid size-7 place-items-center rounded-full bg-ink-950 text-bone-50 shadow-lg ring-4 ring-bone-50/60"
          aria-label={title}
        >
          <span className="absolute inset-0 animate-pulse-ring rounded-full bg-signal-500/60" />
          <span className="relative text-sm leading-none">+</span>
        </button>
        <div className="pointer-events-none absolute top-1/2 left-9 w-56 -translate-y-1/2 rounded-xl bg-ink-950/90 p-3 text-left text-bone-50 opacity-0 shadow-xl backdrop-blur transition-all duration-300 group-hover/hs:opacity-100 group-focus-within/hs:opacity-100">
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-xs text-bone-50/70">{text}</p>
        </div>
      </div>
    </Html>
  )
}

/* ------------------------------------------------------------------
   Scene
   ------------------------------------------------------------------ */

function Rig({ spec, doorsOpen, autoRotate, onSwapState }) {
  const [shown, setShown] = useState(spec)
  const load = useRef(null)
  const spreader = useRef(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    spreader.current.position.y = 30
  }, [])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (spec.id === shown.id) return
    onSwapState(true)
    const rest = shown.height + 0.02
    const tl = gsap.timeline({ onComplete: () => onSwapState(false) })
    tl.set(spreader.current.position, { y: rest + 12 })
      .to(spreader.current.position, { y: rest, duration: 0.55, ease: 'power2.out' })
      .to([load.current.position, spreader.current.position], { y: '+=9', duration: 0.7, ease: 'power2.in' })
      .call(() => setShown(spec))
      .to(load.current.position, { y: 0, duration: 1.05, ease: 'power3.out' }, '+=0.05')
      .to(spreader.current.position, { y: spec.height + 0.02, duration: 1.05, ease: 'power3.out' }, '<')
      .to(spreader.current.position, { y: spec.height + 14, duration: 0.7, ease: 'power2.in' }, '+=0.1')
    return () => {
      // Interrupted by another switch: settle the box back on the ground first.
      tl.kill()
      load.current.position.y = 0
      spreader.current.position.y = 30
      onSwapState(false)
    }
  }, [spec])

  const L = shown.length
  const H = shown.height
  const W = shown.width

  return (
    <>
      <group ref={load}>
        <Container spec={shown} doorsOpen={doorsOpen} />
        <Hotspot
          position={[-L / 2 + 0.1, H - 0.05, W / 2 + 0.05]}
          normal={[-0.5, 0.4, 1]}
          title="ISO corner castings"
          text="Eight forged castings take the full stacking load, up to 9 high on a vessel."
        />
        <Hotspot
          position={[L / 2 + 0.12, H * 0.45, W / 4]}
          normal={[1, 0.2, 0.3]}
          title="Lockbars & seal"
          text="Four cam lockbars with a high-security bolt seal, logged at every hand-off."
        />
        {shown.reefer && (
          <Hotspot
            position={[-L / 2 - 0.15, H * 0.62, -0.45]}
            normal={[-1, 0.3, -0.2]}
            title="Reefer unit"
            text="Holds −30 °C to +30 °C and streams temperature and power data in real time."
          />
        )}
      </group>
      <Spreader length={shown.length} width={shown.width} refObj={spreader} />
      <OrbitControls
        makeDefault
        target={[0, 1.2, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        minPolarAngle={0.55}
        maxPolarAngle={1.42}
        autoRotate={autoRotate}
        autoRotateSpeed={0.6}
      />
    </>
  )
}

function ResponsiveCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = size.width / size.height
    const dist = aspect < 1 ? 28 : aspect < 1.4 ? 21 : 18
    const dir = camera.position.clone().sub(new THREE.Vector3(0, 1.2, 0)).normalize()
    camera.position.copy(dir.multiplyScalar(dist).add(new THREE.Vector3(0, 1.2, 0)))
    camera.updateProjectionMatrix()
  }, [camera, size])
  return null
}

export default function ContainerScene({ spec, doorsOpen, autoRotate, onSwapState = () => {}, active = true }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [10.5, 5.2, 11.5], fov: 30, near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <ResponsiveCamera />
      <hemisphereLight args={['#ffffff', '#b8ad9c', 0.6]} />
      <directionalLight position={[8, 12, 6]} intensity={2.2} />
      <directionalLight position={[-6, 4, -8]} intensity={0.6} color="#c8d6ff" />
      <Environment resolution={256}>
        <Lightformer intensity={3} position={[0, 6, 6]} scale={[14, 4, 1]} />
        <Lightformer intensity={1.5} position={[-8, 3, -2]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer intensity={1} position={[8, 2, -4]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} color="#ffd8c4" />
      </Environment>
      <Rig spec={spec} doorsOpen={doorsOpen} autoRotate={autoRotate} onSwapState={onSwapState} />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={30} blur={2.2} far={6} resolution={1024} color="#2a2118" />
      <Grid
        position={[0, 0, 0]}
        args={[60, 60]}
        cellSize={0.6}
        cellThickness={0.6}
        cellColor="#c9c1b4"
        sectionSize={3}
        sectionThickness={1}
        sectionColor="#a99f8f"
        fadeDistance={34}
        fadeStrength={1.6}
        infiniteGrid
      />
    </Canvas>
  )
}
