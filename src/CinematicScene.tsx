import { Canvas, useFrame } from '@react-three/fiber'
import { Float, RoundedBox, Html } from '@react-three/drei'
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { useMemo, useRef, useState, useEffect } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'

function seeded(index: number) {
  const value = Math.sin(index * 12.9898 + 78.233) * 43758.5453
  return value - Math.floor(value)
}

function ParticleField({ count = 900 }: { count?: number }) {
  const points = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const radius = 2.2 + seeded(i * 3) * 5
      const theta = seeded(i * 3 + 1) * Math.PI * 2
      const phi = Math.acos(2 * seeded(i * 3 + 2) - 1)
      values[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      values[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      values[i * 3 + 2] = radius * Math.cos(phi)
    }
    return values
  }, [count])

  useFrame((state, delta) => {
    if (!points.current) return
    points.current.rotation.y += delta * 0.025
    points.current.rotation.x = THREE.MathUtils.lerp(points.current.rotation.x, state.pointer.y * 0.08, 0.03)
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color="#00d9ff" transparent opacity={0.38} sizeAttenuation depthWrite={false} />
    </points>
  )
}

function Monitor({ intro = false, progress = 0, powered = true, onPower, onEnter }: { intro?: boolean; progress?: number; powered?: boolean; onPower?: () => void; onEnter?: () => void }) {
  const group = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!group.current) return
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, state.pointer.x * 0.018, 0.025)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * -0.012, 0.025)
  })

  return (
    <group ref={group} position={[0, 0.15, 0]}>
      <RoundedBox args={[3.7, 2.35, 0.16]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color="#111927" metalness={0.72} roughness={0.24} />
      </RoundedBox>
      <mesh
        position={[0, 0.08, 0.095]}
        onClick={(event) => { event.stopPropagation(); if (powered && onEnter) onEnter() }}
        onPointerEnter={() => { document.body.style.cursor = powered ? 'zoom-in' : 'default' }}
        onPointerLeave={() => { document.body.style.cursor = 'default' }}
      >
        <planeGeometry args={[3.35, 1.82]} />
        <meshBasicMaterial color={powered ? '#07111d' : '#02040a'} toneMapped={false} />
      </mesh>
      {intro && (
        <Html
          transform
          position={[0, 0.08, 0.105]}
          distanceFactor={1.22}
          style={{ width: '330px', height: '180px', pointerEvents: 'none' }}
        >
          <div className="monitor-loader-ui">
            <div className="monitor-loader-grid" />
            <span className="monitor-loader-kicker">BEYOND THE SCREEN</span>
            <div className="monitor-ds">DS</div>
            <strong>DEVAKKUMAR S N</strong>
            <div className="monitor-loading">
              <i style={{ width: `${progress}%` }} />
              <b>{progress.toString().padStart(3, '0')}%</b>
            </div>
          </div>
        </Html>
      )}
      <mesh position={[0, -1.42, -0.02]}>
        <cylinderGeometry args={[0.16, 0.24, 0.72, 32]} />
        <meshStandardMaterial color="#1a2638" metalness={0.82} roughness={0.18} />
      </mesh>
      <mesh position={[0, -1.82, 0.12]}>
        <boxGeometry args={[1.55, 0.09, 0.82]} />
        <meshStandardMaterial color="#1c2a3d" metalness={0.78} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.76, 0.12]}>
        <boxGeometry args={[1.05, 0.018, 0.55]} />
        <meshStandardMaterial color="#00d9ff" emissive="#00d9ff" emissiveIntensity={0.35} metalness={0.5} roughness={0.2} />
      </mesh>
      <mesh position={[0, -2.28, 0.42]}>
        <boxGeometry args={[5.6, 0.12, 2.2]} />
        <meshStandardMaterial color="#151d2a" metalness={0.55} roughness={0.28} />
      </mesh>
      <mesh
        position={[1.58, -1.02, 0.105]}
        onClick={(event) => { event.stopPropagation(); onPower?.() }}
        onPointerEnter={() => { document.body.style.cursor = 'pointer' }}
        onPointerLeave={() => { document.body.style.cursor = 'default' }}
      >
        <cylinderGeometry args={[0.09, 0.09, 0.035, 24]} />
        <meshStandardMaterial color={powered ? '#4e8795' : '#273247'} emissive={powered ? '#277c91' : '#000000'} emissiveIntensity={powered ? 0.28 : 0} metalness={0.55} roughness={0.32} />
      </mesh>
    </group>
  )
}

function Keyboard() {
  return (
    <Float speed={1.1} floatIntensity={0.12} rotationIntensity={0.04}>
      <group position={[0, -2.02, 1.28]} rotation={[0.22, 0, 0]}>
        <RoundedBox args={[3.55, 0.14, 1.05]} radius={0.06} smoothness={4}>
          <meshStandardMaterial color="#121b29" metalness={0.8} roughness={0.22} />
        </RoundedBox>
        {Array.from({ length: 30 }).map((_, i) => (
          <mesh key={i} position={[-1.35 + (i % 10) * 0.29, 0.075, -0.32 + Math.floor(i / 10) * 0.29]}>
            <boxGeometry args={[0.22, 0.04, 0.22]} />
            <meshStandardMaterial color={i % 9 === 0 ? '#00d9ff' : '#526178'} emissive={i % 9 === 0 ? '#00d9ff' : '#000000'} emissiveIntensity={i % 9 === 0 ? 0.8 : 0} />
          </mesh>
        ))}
      </group>
    </Float>
  )
}

function CameraRig({ introMode, progress, onComplete, websiteMode, onScreenProjection, powered = true, bootProgress = 0, booting = false, onPower, onEnterScreen, screenZoomed = false }: { introMode: boolean; progress: number; onComplete?: () => void; websiteMode?: boolean; onScreenProjection?: (points: { x: number; y: number }[]) => void; powered?: boolean; bootProgress?: number; booting?: boolean; onPower?: () => void; onEnterScreen?: () => void; screenZoomed?: boolean }) {
  const { camera, size } = useThree()
  const [screenVisible, setScreenVisible] = useState(false)
  const completed = useRef(false)
  const screenZoomRef = useRef(false)

  const enterScreen = () => {
    if (!websiteMode || !powered || screenZoomRef.current || booting) return
    screenZoomRef.current = true
    gsap.to(camera.position, { z: 2.85, y: 0.12, duration: 2.4, ease: 'power2.inOut', onUpdate: () => camera.lookAt(0, 0, 0) })
    onEnterScreen?.()
  }

  useEffect(() => {
    if (!introMode) return
    const isMobile = size.width < 760
    camera.position.set(0, isMobile ? 0.12 : 0.16, isMobile ? 13.8 : 13.2)
    camera.lookAt(0, 0, 0)

    const timeline = gsap.timeline({ onComplete: () => setScreenVisible(true) })
    timeline.to(camera.position, { z: isMobile ? 8.6 : 8.2, duration: 5.2, ease: 'power2.inOut', onUpdate: () => camera.lookAt(0, 0, 0) })
    timeline.to(camera.position, { y: isMobile ? 0.18 : 0.28, duration: 1.8, ease: 'sine.inOut', onUpdate: () => camera.lookAt(0, 0, 0) }, '-=.9')

    return () => { timeline.kill() }
  }, [camera, introMode, size.width])

  useEffect(() => {
    if (!introMode || !screenVisible || progress < 100 || completed.current) return
    completed.current = true
    const isMobile = size.width < 760
    const timeline = gsap.timeline({ onComplete: () => onComplete?.() })
    timeline.to(camera.position, { z: 3.35, y: 0.16, duration: 2.1, ease: 'power2.inOut', onUpdate: () => camera.lookAt(0, 0, 0) })
    timeline.to(camera, { fov: 43, duration: 1.2, ease: 'sine.inOut', onUpdate: () => camera.updateProjectionMatrix() })
    timeline.to(camera.position, { z: isMobile ? -0.8 : -1.2, y: 0.08, duration: 1.25, ease: 'power2.inOut', onUpdate: () => camera.lookAt(0, 0, 0) })
    return () => { timeline.kill() }
  }, [camera, introMode, onComplete, progress, screenVisible, size.width])

  useEffect(() => {
    if (!websiteMode) return
    const isMobile = size.width < 760
    const targetZ = screenZoomed ? (isMobile ? 3.25 : 2.85) : (isMobile ? 5.7 : 5.1)
    const targetY = screenZoomed ? 0.12 : (isMobile ? 0.16 : 0.2)
    gsap.to(camera.position, { z: targetZ, y: targetY, duration: 2.2, ease: 'power2.inOut', onUpdate: () => camera.lookAt(0, 0, 0) })
  }, [camera, screenZoomed, size.width, websiteMode])

  useEffect(() => {
    if (!powered || booting) screenZoomRef.current = false
  }, [powered, booting])

  useFrame(() => {
    if (!websiteMode || !onScreenProjection) return
    const points = [
      new THREE.Vector3(-1.675, 1.14, 0.245),
      new THREE.Vector3(1.675, 1.14, 0.245),
      new THREE.Vector3(1.675, -0.68, 0.245),
      new THREE.Vector3(-1.675, -0.68, 0.245),
    ].map((point) => {
      point.project(camera)
      return { x: (point.x * 0.5 + 0.5) * size.width, y: (-point.y * 0.5 + 0.5) * size.height }
    })
    onScreenProjection(points)
  })

  return (
    <group>
      <Monitor intro={booting || (screenVisible && !websiteMode)} progress={booting ? bootProgress : progress} powered={powered} onPower={onPower} onEnter={enterScreen} />
    </group>
  )
}

export default function CinematicScene({ introMode = false, introProgress = 0, onCanvasReady, onComplete, websiteMode = false, onScreenProjection, powered = true, booting = false, bootProgress = 0, onPower, onEnterScreen, screenZoomed = false }: { introMode?: boolean; introProgress?: number; onCanvasReady?: () => void; onComplete?: () => void; websiteMode?: boolean; onScreenProjection?: (points: { x: number; y: number }[]) => void; powered?: boolean; booting?: boolean; bootProgress?: number; onPower?: () => void; onEnterScreen?: () => void; screenZoomed?: boolean }) {
  const [lite] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  const count = lite ? 140 : 520

  return (
    <Canvas
      className="cinematic-canvas"
      dpr={[1, lite ? 1 : 1.5]}
      gl={{ antialias: !lite, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0.2, 7.2], fov: 38 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.15
        onCanvasReady?.()
      }}
    >
      <fog attach="fog" args={["#05070d", 7, 14]} />
      <ambientLight intensity={0.22} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} color="#dcecff" />
      <pointLight position={[-3, 1, 3]} intensity={18} distance={8} color="#536dff" />
      <pointLight position={[3, -1, 2]} intensity={12} distance={7} color="#00d9ff" />
      <ParticleField count={count} />
      <CameraRig introMode={introMode} progress={introProgress} onComplete={onComplete} websiteMode={websiteMode} onScreenProjection={onScreenProjection} powered={powered} booting={booting} bootProgress={bootProgress} onPower={onPower} onEnterScreen={onEnterScreen} screenZoomed={screenZoomed} />
      <Keyboard />
      {!lite && (
        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.25} intensity={0.65} mipmapBlur />
          <Noise opacity={0.018} />
          <Vignette darkness={0.52} offset={0.2} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
