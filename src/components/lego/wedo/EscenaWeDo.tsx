'use client'

/**
 * Escena 3D del simulador WeDo 2.0 (react-three-fiber). Dibuja el modelo elegido con ladrillos
 * (medidas reales: 0,8 cm por tetón) y hace avanzar la simulación en cada cuadro.
 * Todo está en centímetros.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { LUCES, LARGO_MILO, PASO, CM_POR_UNIDAD, esVehiculo, type MundoWeDo, type WeDoMotor } from './engineWeDo'
import { cargarLDraw, piezasPorPaso, aligerar } from '../ldraw'
import { guiaWeDo, CM_POR_LDU, type GuiaWeDo, type ParteMovil } from './guiasWeDo'

const T = 0.8          // un tetón
const ALTO = 0.96      // alto de un ladrillo
const PLACA = 0.32     // alto de una placa

const COLOR = {
  blanco: '#f4f4f0', azul: '#0e86d4', celeste: '#7fc8ee', lima: '#a5ca18', verde: '#1f9d55', gris: '#9ca3af', oscuro: '#374151',
  negro: '#1f2937', rojo: '#dc2626', amarillo: '#f5c518', naranja: '#f97316', cafe: '#8b5a2b', piel: '#f6c94c',
}

// ─────────────────────────────────────── modelo con piezas reales
const GUIA = { milo: guiaWeDo('milo')!, ventilador: guiaWeDo('ventilador')!, compuerta: guiaWeDo('compuerta')!, alarma: guiaWeDo('alarma')!, bolido: guiaWeDo('bolido')!, condor: guiaWeDo('condor')!, grua: guiaWeDo('grua')!, mono: guiaWeDo('mono')! }

/**
 * Modelo armado con piezas LEGO reales (el mismo .mpd de «Armar»). Sus partes móviles giran según el
 * motor simulado y la luz del hub cambia de color. Mientras carga (o si no se puede cargar) se dibuja
 * `children`: el modelo sencillo hecho con cajas.
 * `x`, `z` y `giroY` lo colocan en la escena (cm); con `sigue` avanza con Milo por la pista.
 */
function ModeloReal({ guia, motor, x = 0, z = 0, giroY = 0, sigue = false, children }: {
  guia: GuiaWeDo; motor: WeDoMotor; x?: number; z?: number; giroY?: number; sigue?: boolean; children?: ReactNode
}) {
  const [raiz, setRaiz] = useState<THREE.Group | null>(null)
  const partes = useRef<{ g: THREE.Group; p: ParteMovil; eje: THREE.Vector3 }[]>([])
  const luz = useRef<THREE.MeshStandardMaterial | null>(null)
  const halo = useRef<THREE.PointLight | null>(null)
  const grupo = useRef<THREE.Group>(null)

  useEffect(() => {
    let vivo = true
    setRaiz(null)
    cargarLDraw(guia.archivo).then(g => {
      if (!vivo) return
      aligerar(g)
      g.traverse((o: any) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
      g.updateMatrixWorld(true)
      const piezas = piezasPorPaso(g)
      partes.current = guia.partes.map(p => {
        const pivote = new THREE.Group()
        pivote.position.set(p.pivote[0], p.pivote[1], p.pivote[2])
        g.add(pivote)
        pivote.updateMatrixWorld(true)
        for (const { obj, paso } of piezas) if (p.pasos.includes(paso)) pivote.attach(obj)
        return { g: pivote, p, eje: new THREE.Vector3(p.eje[0], p.eje[1], p.eje[2]) }
      })
      // la luz del hub: una tapa que brilla sobre el cristal, y su resplandor
      const mat = new THREE.MeshStandardMaterial({ color: '#2563eb', emissive: '#2563eb', emissiveIntensity: 1.6 })
      const tapa = new THREE.Mesh(new THREE.BoxGeometry(20, 2, 20), mat)
      tapa.position.set(guia.luz[0], guia.luz[1], guia.luz[2])
      const resplandor = new THREE.PointLight('#2563eb', 14, 14)
      resplandor.position.set(guia.luz[0], guia.luz[1] - 20, guia.luz[2])
      g.add(tapa, resplandor)
      luz.current = mat; halo.current = resplandor
      const cont = new THREE.Group()
      cont.rotation.x = Math.PI // LDraw usa Y hacia abajo
      cont.scale.setScalar(CM_POR_LDU)
      cont.add(g)
      setRaiz(cont)
    }).catch(() => { /* se queda el modelo sencillo */ })
    return () => { vivo = false }
  }, [guia])

  useFrame(() => {
    if (grupo.current) grupo.current.position.x = x + (sigue ? motor.x : 0)
    for (const { g, p, eje } of partes.current) {
      const v = p.fuente === 'giro' ? motor.giro : p.fuente === 'x' ? motor.x / CM_POR_LDU : p.fuente === 'balanceo' ? motor.balanceo : motor.apertura
      g.setRotationFromAxisAngle(eje, v * p.factor)
    }
    const c = LUCES[motor.luz] || LUCES[0]
    if (luz.current) { luz.current.color.set(c.css); luz.current.emissive.set(c.css); luz.current.emissiveIntensity = motor.luz ? 1.6 : 0 }
    if (halo.current) { halo.current.color.set(c.css); halo.current.intensity = motor.luz ? 14 : 0 }
  })

  if (!raiz) return <>{children}</>
  return <group ref={grupo} position={[x, 0, z]} rotation={[0, giroY, 0]}><primitive object={raiz} /></group>
}

/** Ladrillo de `w`×`d` tetones (x, z) con la base en `pos`. */
function Ladrillo({ pos, w, d, h = ALTO, color, tetones = true }: { pos: [number, number, number]; w: number; d: number; h?: number; color: string; tetones?: boolean }) {
  const puntos: [number, number][] = []
  if (tetones) for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) puntos.push([(i - (w - 1) / 2) * T, (j - (d - 1) / 2) * T])
  return (
    <group position={pos}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * T - 0.02, h, d * T - 0.02]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      {puntos.map(([x, z], i) => (
        <mesh key={i} position={[x, h + 0.085, z]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.17, 14]} />
          <meshStandardMaterial color={color} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}

/** Smart Hub de WeDo 2.0: 8×4 tetones, blanco y azul, con su luz de colores. */
function Hub({ motor, pos, giro = 0 }: { motor: WeDoMotor; pos: [number, number, number]; giro?: number }) {
  const luz = useRef<THREE.MeshStandardMaterial>(null)
  const halo = useRef<THREE.PointLight>(null)
  useFrame(() => {
    const c = LUCES[motor.luz] || LUCES[0]
    if (luz.current) { luz.current.color.set(c.css); luz.current.emissive.set(c.css); luz.current.emissiveIntensity = motor.luz ? 1.6 : 0 }
    if (halo.current) { halo.current.color.set(c.css); halo.current.intensity = motor.luz ? 14 : 0 }
  })
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <Ladrillo pos={[0, 0, 0]} w={8} d={4} h={1.5} color={COLOR.azul} tetones={false} />
      <Ladrillo pos={[0, 1.5, 0]} w={8} d={4} h={1.7} color={COLOR.blanco} />
      {/* botón verde y luz */}
      <mesh position={[1.9, 3.3, 0]}><cylinderGeometry args={[0.55, 0.55, 0.2, 20]} /><meshStandardMaterial color="#22c55e" /></mesh>
      <mesh position={[0.4, 3.3, 0]}>
        <boxGeometry args={[1.1, 0.22, 1.1]} />
        <meshStandardMaterial ref={luz} color="#2563eb" emissive="#2563eb" emissiveIntensity={1.6} />
      </mesh>
      <pointLight ref={halo} position={[0.4, 4.6, 0]} distance={14} intensity={14} />
      {/* puertos */}
      {[-0.8, 0.8].map(z => <mesh key={z} position={[-3.21, 0.8, z]}><boxGeometry args={[0.06, 0.7, 1]} /><meshStandardMaterial color={COLOR.negro} /></mesh>)}
    </group>
  )
}

/** Motor mediano de WeDo: blanco con la punta celeste y el eje naranja (el eje mira a +x). */
function MotorMediano({ motor, pos, giro = 0 }: { motor: WeDoMotor; pos: [number, number, number]; giro?: number }) {
  const eje = useRef<THREE.Mesh>(null)
  useFrame(() => { if (eje.current) eje.current.rotation.x = THREE.MathUtils.degToRad(motor.giro) })
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <Ladrillo pos={[-0.6, 0, 0]} w={4} d={3} h={2.4} color={COLOR.blanco} tetones={false} />
      <mesh position={[1.4, 1.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[1.15, 1.15, 0.9, 24]} /><meshStandardMaterial color={COLOR.celeste} /></mesh>
      <mesh ref={eje} position={[2.05, 1.2, 0]}><boxGeometry args={[0.5, 0.9, 0.3]} /><meshStandardMaterial color={COLOR.naranja} /></mesh>
    </group>
  )
}

/** Sensor de movimiento (dos «ojos») o de inclinación (flecha). Mira hacia +x. */
function Sensor({ pos, tipo, giro = 0 }: { pos: [number, number, number]; tipo: 'movimiento' | 'inclinacion'; giro?: number }) {
  return (
    <group position={pos} rotation={[0, giro, 0]}>
      <Ladrillo pos={[0, 0, 0]} w={2} d={4} h={1.6} color={COLOR.blanco} />
      {tipo === 'movimiento'
        ? [-0.7, 0.7].map(z => <mesh key={z} position={[0.81, 0.85, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.42, 0.42, 0.06, 18]} /><meshStandardMaterial color={COLOR.negro} /></mesh>)
        : <mesh position={[0, 1.62, 0]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.5, 1.1, 3]} /><meshStandardMaterial color={COLOR.celeste} /></mesh>}
    </group>
  )
}

function Rueda({ pos, radio, ancho = 1.4, refRueda }: { pos: [number, number, number]; radio: number; ancho?: number; refRueda?: (g: THREE.Group | null) => void }) {
  return (
    <group position={pos} ref={refRueda}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[radio, radio, ancho, 28]} /><meshStandardMaterial color={COLOR.negro} roughness={0.8} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[radio * 0.62, radio * 0.62, ancho + 0.1, 24]} /><meshStandardMaterial color={COLOR.gris} /></mesh>
      {/* una marca en la llanta para que se vea girar */}
      <mesh position={[0, radio * 0.35, 0]}><boxGeometry args={[0.35, radio * 0.45, ancho + 0.16]} /><meshStandardMaterial color={COLOR.blanco} /></mesh>
    </group>
  )
}

// ─────────────────────────────────────────────────────────── Milo
const RADIO_MILO = 2.2

function Milo({ motor }: { motor: WeDoMotor }) {
  const cuerpo = useRef<THREE.Group>(null)
  const ruedas = useRef<(THREE.Group | null)[]>([])
  useFrame(() => {
    if (cuerpo.current) cuerpo.current.position.x = motor.x
    for (const r of ruedas.current) if (r) r.rotation.z = -motor.x / RADIO_MILO
  })
  return (
    <group ref={cuerpo}>
      {/* chasis */}
      <Ladrillo pos={[2.2, 1.9, 0]} w={16} d={4} h={PLACA} color={COLOR.lima} />
      <Ladrillo pos={[-2, 1.9 + PLACA, 0]} w={6} d={4} color={COLOR.blanco} />
      <Hub motor={motor} pos={[-1.6, 1.9 + PLACA + ALTO, 0]} />
      {/* motor delante del hub */}
      <MotorMediano motor={motor} pos={[3.6, 1.9 + PLACA, 0]} />
      {/* ruedas traseras grandes y patines delanteros */}
      {[1, -1].map((l, i) => <Rueda key={l} pos={[-3.4, RADIO_MILO, l * 2.5]} radio={RADIO_MILO} refRueda={g => { ruedas.current[i] = g }} />)}
      {[1, -1].map(l => <mesh key={l} position={[6.6, 0.95, l * 1.2]} castShadow><sphereGeometry args={[0.95, 18, 14]} /><meshStandardMaterial color={COLOR.gris} /></mesh>)}
      {/* cabeza: sensor de movimiento mirando hacia delante, con los ojos encima */}
      <Sensor pos={[LARGO_MILO - 1.2, 1.9 + PLACA, 0]} tipo="movimiento" />
      {[-0.8, 0.8].map(z => (
        <group key={z} position={[LARGO_MILO - 1.2, 1.9 + PLACA + 1.6 + 0.17, z]}>
          <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.38, 0.38, 1, 16]} /><meshStandardMaterial color={COLOR.blanco} /></mesh>
          <mesh position={[0.32, 0.6, 0]}><sphereGeometry args={[0.2, 12, 10]} /><meshStandardMaterial color={COLOR.negro} /></mesh>
        </group>
      ))}
    </group>
  )
}

function Planta({ x }: { x: number }) {
  return (
    <group position={[x + 1.2, 0, 0]}>
      <Ladrillo pos={[0, 0, 0]} w={3} d={3} color={COLOR.cafe} />
      <mesh position={[0, 2.6, 0]} castShadow><cylinderGeometry args={[0.25, 0.3, 3.4, 10]} /><meshStandardMaterial color={COLOR.verde} /></mesh>
      {[0, 1, 2, 3].map(i => (
        <mesh key={i} position={[Math.cos(i * 1.57) * 0.9, 3 + i * 0.5, Math.sin(i * 1.57) * 0.9]} rotation={[0.5, i * 1.57, 0.4]} castShadow>
          <sphereGeometry args={[0.9, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#34d399' : COLOR.verde} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 5.4, 0]}><sphereGeometry args={[0.7, 12, 10]} /><meshStandardMaterial color="#f472b6" /></mesh>
    </group>
  )
}

function MundoMilo({ motor, mundo }: { motor: WeDoMotor; mundo: MundoWeDo }) {
  const guia = mundo.modelo === 'bolido' ? GUIA.bolido : GUIA.milo
  const largo = mundo.largo ?? 120
  return (
    <>
      {/* pista */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[largo / 2 - 8, 0.01, 0]} receiveShadow>
        <planeGeometry args={[largo + 24, 16]} /><meshStandardMaterial color="#e2e8f0" />
      </mesh>
      {/* marcas cada 10 cm */}
      {Array.from({ length: Math.floor(largo / 10) + 1 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[i * 10, 0.02, 7]}>
          <planeGeometry args={[i % 5 === 0 ? 0.5 : 0.25, i % 5 === 0 ? 2 : 1.2]} /><meshBasicMaterial color="#64748b" />
        </mesh>
      ))}
      {/* base de partida */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}><planeGeometry args={[11, 15]} /><meshBasicMaterial color="#bfdbfe" /></mesh>
      {mundo.meta && mundo.meta.x !== 0 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mundo.meta.x, 0.04, 0]}>
          <ringGeometry args={[mundo.meta.r - 0.8, mundo.meta.r, 40]} /><meshBasicMaterial color="#22c55e" side={THREE.DoubleSide} />
        </mesh>
      )}
      {(mundo.objetos || []).map((o, i) => o.tipo === 'planta' ? <Planta key={i} x={o.x} />
        : <Ladrillo key={i} pos={[o.x + 0.8, 0, 0]} w={2} d={8} h={o.tipo === 'muro' ? 5 : 2} color={COLOR.gris} />)}
      {/* el frente del modelo (z en LDraw) mira hacia +x; la cara del sensor queda a LARGO_MILO del centro */}
      <ModeloReal guia={guia} motor={motor} sigue giroY={-Math.PI / 2} x={LARGO_MILO - guia.medidas.frente * CM_POR_LDU}>
        <Milo motor={motor} />
      </ModeloReal>
    </>
  )
}

// ───────────────────────────────────────── quien se acerca al sensor
/** Figura (o barco) que se acerca al sensor. La mano del usuario manda si está puesta. */
function Visitante({ motor, tipo, x0 = 4.2, z = 0, escala = 1 }: { motor: WeDoMotor; tipo: 'persona' | 'ladron'; x0?: number; z?: number; escala?: number }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!g.current) return
    const cm = motor.mano !== null ? motor.mano * CM_POR_UNIDAD : motor.cmVisita()
    g.current.position.x = x0 + cm
    g.current.visible = cm < 29.5 || motor.mano !== null
  })
  const cuerpo = tipo === 'ladron' ? COLOR.negro : COLOR.rojo
  return (
    <group ref={g} position={[34, 0, z]} scale={escala}>
      {[-0.45, 0.45].map(z => <mesh key={z} position={[0, 0.9, z]} castShadow><boxGeometry args={[0.8, 1.8, 0.75]} /><meshStandardMaterial color={COLOR.azul} /></mesh>)}
      <mesh position={[0, 2.8, 0]} castShadow><boxGeometry args={[1, 2, 1.9]} /><meshStandardMaterial color={cuerpo} /></mesh>
      <mesh position={[0, 4.5, 0]} castShadow><cylinderGeometry args={[0.75, 0.75, 1.3, 18]} /><meshStandardMaterial color={COLOR.piel} /></mesh>
      {tipo === 'ladron' && <mesh position={[0, 4.6, 0]}><cylinderGeometry args={[0.78, 0.78, 0.4, 18]} /><meshStandardMaterial color={COLOR.negro} /></mesh>}
      <mesh position={[0, 5.35, 0]}><cylinderGeometry args={[0.3, 0.3, 0.4, 12]} /><meshStandardMaterial color={COLOR.piel} /></mesh>
    </group>
  )
}

const Piso = ({ color = '#e2e8f0' }: { color?: string }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[8, 0, 0]} receiveShadow><planeGeometry args={[70, 44]} /><meshStandardMaterial color={color} /></mesh>
)

/** Dónde queda la cara del sensor de movimiento en los modelos fijos (cm). */
const X_SENSOR = 4.2

// ─────────────────────────────────────────────────────── Ventilador
function MundoVentilador({ motor }: { motor: WeDoMotor }) {
  const aspas = useRef<THREE.Group>(null)
  useFrame(() => { if (aspas.current) aspas.current.rotation.x = THREE.MathUtils.degToRad(motor.giro) })
  return (
    <>
      <Piso />
      <ModeloReal guia={GUIA.ventilador} motor={motor} x={X_SENSOR - GUIA.ventilador.medidas.frente * CM_POR_LDU} z={2.4}>
      <Ladrillo pos={[-3, 0, 0]} w={8} d={8} h={PLACA} color={COLOR.verde} />
      {[0, 1, 2, 3, 4, 5].map(i => <Ladrillo key={i} pos={[-3.6, PLACA + i * ALTO, 0]} w={4} d={i % 2 ? 2 : 4} color={i % 2 ? COLOR.amarillo : COLOR.azul} />)}
      <MotorMediano motor={motor} pos={[-3, PLACA + 6 * ALTO, 0]} />
      <group ref={aspas} position={[-0.3, PLACA + 6 * ALTO + 1.2, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.7, 0.7, 0.8, 18]} /><meshStandardMaterial color={COLOR.naranja} /></mesh>
        {[0, 1, 2].map(i => (
          <group key={i} rotation={[i * 2.094, 0, 0]}>
            <mesh position={[0, 2.6, 0]} rotation={[0, 0.35, 0]} castShadow><boxGeometry args={[0.18, 4.4, 1.5]} /><meshStandardMaterial color={i === 0 ? COLOR.rojo : COLOR.blanco} /></mesh>
          </group>
        ))}
      </group>
      <Hub motor={motor} pos={[-3, 0, 7.5]} />
      <Sensor pos={[3.4, 0, 0]} tipo="movimiento" />
      </ModeloReal>
      {/* la persona se queda un poco más lejos: delante del sensor giran las aspas */}
      <Visitante motor={motor} tipo="persona" x0={7.6} />
    </>
  )
}

// ──────────────────────────────────────────────────────── Compuerta
/** El canal pasa junto al borde de la base (x = 9,6 cm). La barrera gira sobre z = Z_BARRERA. */
const X_CANAL = 15
const Z_BARRERA = 1.2
const Z_SENSOR = -3.6

function MundoCompuerta({ motor, mundo }: { motor: WeDoMotor; mundo: MundoWeDo }) {
  const barco = useRef<THREE.Group>(null)
  useFrame(() => {
    const b = barco.current
    if (!b) return
    // el barco baja por el canal (eje z): pasa frente al sensor y luego bajo la barrera
    let z: number | null = motor.mano !== null ? Z_SENSOR - motor.mano * CM_POR_UNIDAD : null
    if (z === null) for (const v of mundo.visitas || []) {
      const t = motor.tiempo
      if (t < v.llega - 1 || t > v.sale + 1) continue
      const tramos: [number, number][] = [[v.llega - 1, -40], [v.llega, Z_SENSOR - 4], [v.llega + 3, Z_BARRERA - 6], [v.sale - 1, Z_BARRERA + 6], [v.sale + 1, 40]]
      for (let i = 1; i < tramos.length; i++) if (t <= tramos[i][0]) {
        const [t0, z0] = tramos[i - 1], [t1, z1] = tramos[i]
        z = z0 + (z1 - z0) * (t - t0) / (t1 - t0)
        break
      }
      // barrera cerrada: el barco se queda frenado contra ella
      if (z !== null && z > Z_BARRERA - 6 && z < Z_BARRERA + 6 && motor.apertura < 80) z = Z_BARRERA - 6
    }
    b.visible = z !== null
    if (z !== null) b.position.z = z
  })
  return (
    <>
      <Piso color="#d6d3d1" />
      {/* canal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[X_CANAL, 0.03, 0]}><planeGeometry args={[9, 44]} /><meshStandardMaterial color="#38bdf8" roughness={0.2} /></mesh>
      <ModeloReal guia={GUIA.compuerta} motor={motor} />
      {/* barco */}
      <group ref={barco} position={[X_CANAL, 0.2, -40]} visible={false}>
        <mesh position={[0, 0.7, 0]} castShadow><boxGeometry args={[3.2, 1.4, 7]} /><meshStandardMaterial color={COLOR.cafe} /></mesh>
        <mesh position={[0, 0.7, 4]} rotation={[0, Math.PI / 4, 0]}><boxGeometry args={[2.26, 1.4, 2.26]} /><meshStandardMaterial color={COLOR.cafe} /></mesh>
        <mesh position={[0, 2.3, 0]}><cylinderGeometry args={[0.15, 0.15, 2, 8]} /><meshStandardMaterial color={COLOR.oscuro} /></mesh>
        <mesh position={[0, 2.5, 1]}><boxGeometry args={[0.08, 1.4, 1.8]} /><meshStandardMaterial color={COLOR.blanco} /></mesh>
      </group>
    </>
  )
}

// ────────────────────────────────────────────────────────── Cóndor
/** El cóndor planea en círculos sobre unas montañas; quien se acerca al nido pasa frente al sensor. */
function MundoCondor({ motor }: { motor: WeDoMotor }) {
  return (
    <>
      <Piso color="#dcfce7" />
      {[[-13, -11, 7, '#94a3b8'], [-7, -15, 9.5, '#64748b'], [1, -14, 6, '#94a3b8']].map(([x, z, h, c], i) => (
        <group key={i} position={[x as number, 0, z as number]}>
          <mesh position={[0, (h as number) / 2, 0]} castShadow><coneGeometry args={[(h as number) * 0.62, h as number, 5]} /><meshStandardMaterial color={c as string} flatShading /></mesh>
          <mesh position={[0, (h as number) * 0.86, 0]}><coneGeometry args={[(h as number) * 0.175, (h as number) * 0.285, 5]} /><meshStandardMaterial color="#f8fafc" flatShading /></mesh>
        </group>
      ))}
      <ModeloReal guia={GUIA.condor} motor={motor} />
      <Visitante motor={motor} tipo="persona" x0={4.8} z={Z_SENSOR} escala={0.8} />
    </>
  )
}

// ──────────────────────────────────────────────────────────── Grúa
/** La carga cuelga del torno por un hilo: sube y baja con `motor.altura`. */
function MundoGrua({ motor }: { motor: WeDoMotor }) {
  const guia = GUIA.grua
  const x0 = X_SENSOR - guia.medidas.frente * CM_POR_LDU
  const torno = guia.medidas.torno || [200, -130, 0]
  const tx = x0 + torno[0] * CM_POR_LDU, ty = -torno[1] * CM_POR_LDU, tz = 2.4 - torno[2] * CM_POR_LDU
  const carga = useRef<THREE.Group>(null)
  const hilo = useRef<THREE.Mesh>(null)
  const ALTO_CARGA = 1.7
  useFrame(() => {
    const y = motor.altura
    if (carga.current) carga.current.position.y = y
    if (hilo.current) {
      const largo = Math.max(0.05, ty - (y + ALTO_CARGA))
      hilo.current.scale.y = largo
      hilo.current.position.y = y + ALTO_CARGA + largo / 2
    }
  })
  return (
    <>
      <Piso color="#e7e5e4" />
      {/* zona de carga */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.02, tz]}><ringGeometry args={[1.5, 1.9, 32]} /><meshBasicMaterial color="#f59e0b" side={THREE.DoubleSide} /></mesh>
      <ModeloReal guia={guia} motor={motor} x={x0} z={2.4} />
      <mesh ref={hilo} position={[tx, ty / 2, tz]}><cylinderGeometry args={[0.05, 0.05, 1, 6]} /><meshStandardMaterial color={COLOR.oscuro} /></mesh>
      <group ref={carga} position={[tx, 0, tz]}>
        <Ladrillo pos={[0, 0, 0]} w={2} d={2} h={1.2} color={COLOR.cafe} />
        <mesh position={[0, 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.07, 8, 16]} /><meshStandardMaterial color={COLOR.gris} /></mesh>
      </group>
      <Visitante motor={motor} tipo="persona" x0={9} />
    </>
  )
}

// ──────────────────────────────────────────────────────────── Mono
/** El mono toca sobre un escenario; el público se acerca por delante, frente al sensor. */
function MundoMono({ motor }: { motor: WeDoMotor }) {
  const guia = GUIA.mono
  return (
    <>
      <Piso color="#fef3c7" />
      {/* tarima */}
      <mesh position={[X_SENSOR - 7, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[15, 40]} /><meshStandardMaterial color="#fde68a" /></mesh>
      {/* el modelo mira hacia -z en sus medidas: se gira para que quede de frente al público (+x) */}
      <ModeloReal guia={guia} motor={motor} x={X_SENSOR - guia.medidas.frente * CM_POR_LDU} giroY={Math.PI / 2} />
      <Visitante motor={motor} tipo="persona" />
    </>
  )
}

// ────────────────────────────────────────────────────────── Alarma
function MundoAlarma({ motor }: { motor: WeDoMotor }) {
  return (
    <>
      <Piso color="#e7e5e4" />
      <ModeloReal guia={GUIA.alarma} motor={motor} x={X_SENSOR - GUIA.alarma.medidas.frente * CM_POR_LDU}>
        <Ladrillo pos={[-2, 0, 0]} w={10} d={6} h={PLACA} color={COLOR.oscuro} />
        <Hub motor={motor} pos={[-2.8, PLACA, 0]} />
        <Sensor pos={[3.4, 0, 0]} tipo="movimiento" />
      </ModeloReal>
      {/* el tesoro que se vigila */}
      <Ladrillo pos={[-3, 0, -6.5]} w={4} d={3} h={1.8} color={COLOR.cafe} />
      <Ladrillo pos={[-3, 1.8, -6.5]} w={4} d={3} h={0.9} color={COLOR.amarillo} />
      <Visitante motor={motor} tipo="ladron" />
    </>
  )
}

// ───────────────────────────────────────────────────────── escena
function Mundo({ motor, mundo, velocidad }: { motor: WeDoMotor; mundo: MundoWeDo; velocidad: number }) {
  const pendiente = useRef(0)
  const milo = esVehiculo(mundo.modelo)
  const controles = useRef<any>(null)
  const camara = useThree(s => s.camera)
  const seguido = useRef(0)
  useFrame((_, delta) => {
    pendiente.current += Math.min(delta, 0.1) * velocidad
    let n = 0
    while (pendiente.current >= PASO && n < 16) { motor.tick(PASO); pendiente.current -= PASO; n++ }
    if (n === 16) pendiente.current = 0
    // la cámara acompaña a Milo por la pista (sin quitarle al usuario el giro ni el zoom)
    if (milo && controles.current) {
      const dx = (motor.x - seguido.current) * Math.min(1, delta * 6)
      seguido.current += dx
      camara.position.x += dx
      controles.current.target.x += dx
    }
  })
  const centro: [number, number, number] = milo ? [8, 3, 0] : mundo.modelo === 'compuerta' ? [9, 2, 1] : mundo.modelo === 'ventilador' ? [0, 5, 1] : mundo.modelo === 'condor' ? [8, 4, 1] : mundo.modelo === 'grua' ? [1, 4, 1] : mundo.modelo === 'mono' ? [-3, 5, 0] : [1, 3, 0]
  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[20, 60, 30]} intensity={1.15} castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-70} shadow-camera-right={130} shadow-camera-top={60} shadow-camera-bottom={-60} />
      {milo ? <MundoMilo motor={motor} mundo={mundo} />
        : mundo.modelo === 'ventilador' ? <MundoVentilador motor={motor} />
          : mundo.modelo === 'compuerta' ? <MundoCompuerta motor={motor} mundo={mundo} />
            : mundo.modelo === 'condor' ? <MundoCondor motor={motor} />
              : mundo.modelo === 'grua' ? <MundoGrua motor={motor} />
                : mundo.modelo === 'mono' ? <MundoMono motor={motor} />
                : <MundoAlarma motor={motor} />}
      <OrbitControls ref={controles} target={centro} enablePan={false} minDistance={18} maxDistance={220} maxPolarAngle={Math.PI / 2.05} />
    </>
  )
}

export default function EscenaWeDo({ motor, mundo, version, velocidad = 1 }: { motor: WeDoMotor; mundo: MundoWeDo; version: number; velocidad?: number }) {
  useEffect(() => { motor.cargar(mundo) }, [motor, mundo])
  const milo = esVehiculo(mundo.modelo)
  const camara: [number, number, number] = milo ? [0, 17, 34] : mundo.modelo === 'compuerta' ? [32, 24, -24] : mundo.modelo === 'condor' ? [36, 30, -30]
    : mundo.modelo === 'ventilador' ? [34, 15, 20] : mundo.modelo === 'grua' ? [30, 15, 24] : mundo.modelo === 'mono' ? [30, 17, 16] : [21, 14, 21]
  return (
    <Canvas key={`${mundo.modelo}-${version}`} shadows camera={{ position: camara, fov: milo ? 40 : 38 }} dpr={[1, 1.8]} style={{ background: 'linear-gradient(#e0f2fe,#f1f5f9)' }}>
      <Mundo motor={motor} mundo={mundo} velocidad={velocidad} />
    </Canvas>
  )
}
