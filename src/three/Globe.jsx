import { Html, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import landPoints from '../data/land-points.json'
import { hubs, lanes } from '../data/site'

const CAM_DIST = 4.15
const SIGNAL = new THREE.Color('#ff5a1f')

export function latLngToVec3(lat, lng, r = 1) {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lng + 180) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

/* ---------------- Planet body + atmosphere ---------------- */

const bodyShader = {
  uniforms: { uBase: { value: new THREE.Color('#0b1119') }, uRim: { value: new THREE.Color('#2a3a52') } },
  vertexShader: /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uBase;
    uniform vec3 uRim;
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.4);
      float light = smoothstep(-0.4, 1.0, dot(vNormal, normalize(vec3(-0.6, 0.7, 0.6))));
      vec3 col = uBase * (0.65 + 0.5 * light) + uRim * fres;
      gl_FragColor = vec4(col, 1.0);
    }`,
}

const atmoShader = {
  uniforms: { uColor: { value: new THREE.Color('#4a6286') } },
  vertexShader: /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      float i = pow(max(0.6 - dot(vNormal, vView), 0.0), 3.2);
      gl_FragColor = vec4(uColor, 1.0) * i * 1.35;
    }`,
}

function Planet() {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.995, 96, 96]} />
        <shaderMaterial args={[bodyShader]} />
      </mesh>
      <mesh scale={1.12}>
        <sphereGeometry args={[1, 64, 64]} />
        <shaderMaterial args={[atmoShader]} side={THREE.BackSide} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  )
}

/* ---------------- Land as instanced dots ---------------- */

function LandDots() {
  const mesh = useRef(null)
  const count = landPoints.length / 2

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    const target = new THREE.Vector3()
    for (let i = 0; i < count; i++) {
      const p = latLngToVec3(landPoints[i * 2], landPoints[i * 2 + 1], 1.002)
      dummy.position.copy(p)
      dummy.lookAt(target.copy(p).multiplyScalar(2))
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
      const shade = 0.55 + Math.random() * 0.45
      color.setRGB(0.55 * shade, 0.6 * shade, 0.67 * shade)
      mesh.current.setColorAt(i, color)
    }
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.instanceColor.needsUpdate = true
  }, [count])

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <circleGeometry args={[0.0058, 6]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}

/* ---------------- Shipping lanes with travelling pulses ---------------- */

const arcShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uOffset;
    uniform float uSpeed;
    uniform vec3 uColor;
    uniform float uHighlight;
    varying vec2 vUv;
    void main() {
      float head = fract(uTime * uSpeed + uOffset);
      float d = vUv.x - head;
      float trail = smoothstep(-0.28, 0.0, d) * (1.0 - step(0.0, d));
      float a = 0.1 + uHighlight * 0.25 + trail * 0.95;
      gl_FragColor = vec4(uColor * (0.7 + trail * 0.8), a);
    }`,
}

function Arc({ from, to, index, highlight }) {
  const material = useRef(null)
  const geometry = useMemo(() => {
    const a = latLngToVec3(from.lat, from.lng, 1.003)
    const b = latLngToVec3(to.lat, to.lng, 1.003)
    const alt = 0.08 + a.distanceTo(b) * 0.24
    const c1 = a.clone().lerp(b, 0.25).normalize().multiplyScalar(1 + alt)
    const c2 = a.clone().lerp(b, 0.75).normalize().multiplyScalar(1 + alt)
    return new THREE.TubeGeometry(new THREE.CubicBezierCurve3(a, c1, c2, b), 96, 0.0028, 6, false)
  }, [from, to])
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOffset: { value: (index * 0.137) % 1 },
      uSpeed: { value: 0.16 + (index % 4) * 0.035 },
      uColor: { value: SIGNAL.clone() },
      uHighlight: { value: 0 },
    }),
    [index],
  )
  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uHighlight.value = THREE.MathUtils.lerp(uniforms.uHighlight.value, highlight ? 1 : 0, 0.08)
  })
  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        ref={material}
        args={[{ ...arcShader, uniforms }]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

/* ---------------- Hubs ---------------- */

function Hub({ hub, active, onSelect, onHover }) {
  const ring = useRef(null)
  const label = useRef(null)
  const pos = useMemo(() => latLngToVec3(hub.lat, hub.lng, 1.004), [hub])
  const quat = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.copy(pos)
    o.lookAt(pos.clone().multiplyScalar(2))
    return o.quaternion.clone()
  }, [pos])
  const { camera } = useThree()
  const normal = useMemo(() => pos.clone().normalize(), [pos])
  const camDir = useMemo(() => new THREE.Vector3(), [])

  useFrame((state) => {
    const t = (state.clock.elapsedTime * 0.6 + hub.lat * 0.01) % 1
    const s = (active ? 2.2 : 1) * (0.6 + t * 1.8)
    ring.current.scale.setScalar(s)
    ring.current.material.opacity = (1 - t) * (active ? 0.9 : 0.55)
    if (label.current) {
      camDir.copy(camera.position).normalize()
      const facing = normal.dot(camDir)
      label.current.style.opacity = facing > 0.25 ? '1' : '0'
    }
  })

  return (
    <group position={pos} quaternion={quat}>
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          onSelect(hub.id)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          onHover(hub.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          onHover(null)
          document.body.style.cursor = ''
        }}
      >
        <circleGeometry args={[0.045, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[active ? 0.016 : 0.011, 24]} />
        <meshBasicMaterial color={active ? '#ffffff' : '#ff5a1f'} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.014, 0.017, 40]} />
        <meshBasicMaterial color="#ff5a1f" transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {active && (
        <Html center position={[0, 0, 0.02]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div ref={label} className="transition-opacity duration-300">
            <div className="label-mono -translate-y-9 whitespace-nowrap rounded-full border border-white/15 bg-ink-950/80 px-3 py-1.5 text-bone-50 backdrop-blur-md">
              {hub.city} <span className="text-signal-400">{hub.code}</span>
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

/* ---------------- Camera focusing ---------------- */

function CameraRig({ focus, controls }) {
  const { camera } = useThree()
  useEffect(() => {
    if (!focus) return
    const hub = hubs.find((h) => h.id === focus)
    const from = camera.position.clone().normalize()
    const to = latLngToVec3(hub.lat + 8, hub.lng, 1).normalize()
    const q0 = new THREE.Quaternion()
    const q1 = new THREE.Quaternion().setFromUnitVectors(from, to)
    const proxy = { t: 0 }
    const tween = gsap.to(proxy, {
      t: 1,
      duration: 1.6,
      ease: 'power3.inOut',
      onUpdate: () => {
        const q = q0.clone().slerp(q1, proxy.t)
        camera.position.copy(from).applyQuaternion(q).multiplyScalar(CAM_DIST)
        camera.lookAt(0, 0, 0)
        controls.current?.update()
      },
    })
    return () => tween.kill()
  }, [focus, camera, controls])
  return null
}

const Y_AXIS = new THREE.Vector3(0, 1, 0)

function AutoSpin({ enabled }) {
  useFrame(({ camera }, dt) => {
    if (!enabled) return
    camera.position.applyAxisAngle(Y_AXIS, dt * 0.08)
    camera.lookAt(0, 0, 0)
  })
  return null
}

function Scene({ focus, onSelect }) {
  const controls = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const hubById = useMemo(() => Object.fromEntries(hubs.map((h) => [h.id, h])), [])

  const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, [])

  useEffect(() => {
    if (focus) setAutoRotate(false)
  }, [focus])

  return (
    <>
      <group>
        <Planet />
        <LandDots />
        {lanes.map(([a, b], i) => (
          <Arc key={`${a}-${b}`} from={hubById[a]} to={hubById[b]} index={i} highlight={[a, b].includes(focus) || [a, b].includes(hovered)} />
        ))}
        {hubs.map((h) => (
          <Hub key={h.id} hub={h} active={focus === h.id || hovered === h.id} onSelect={onSelect} onHover={setHovered} />
        ))}
      </group>
      {coarse ? (
        // Touch: no OrbitControls (it would block page scrolling); spin the camera instead.
        <AutoSpin enabled={autoRotate} />
      ) : (
        <OrbitControls
          ref={controls}
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.55}
          autoRotate={autoRotate}
          autoRotateSpeed={0.45}
          minPolarAngle={0.35}
          maxPolarAngle={Math.PI - 0.35}
          onStart={() => setAutoRotate(false)}
        />
      )}
      <CameraRig focus={focus} controls={controls} />
    </>
  )
}

export default function Globe({ focus, onSelect, active = true }) {
  const start = useMemo(() => latLngToVec3(30, 25, CAM_DIST), [])
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: start.toArray(), fov: 35, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <Scene focus={focus} onSelect={onSelect} />
    </Canvas>
  )
}
