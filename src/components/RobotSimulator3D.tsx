'use client'

import { useRef, useState, useCallback, useEffect, Suspense } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import * as THREE from 'three'
import { 
  RotateCcw, ArrowUp, ArrowDown, Play, Pause,
  ArrowLeft, ArrowRight, Square, Map, Trophy, ChevronLeft, ChevronRight,
  Maximize2, Minimize2, Lightbulb, Eye, Gauge, Send, Route, Star, Target, Waypoints, BrainCircuit, type LucideIcon
} from 'lucide-react'
import Image from 'next/image'
import { useAuth } from '@/components/AuthProvider'
import { CHALLENGES, CATEGORY_INFO, RADIO_ROBOT, type Challenge, type ChallengeCategory, type Collectible, type PushableObject } from './robotica/retos'

// Tipos
interface RobotState {
  x: number
  z: number
  angle: number
  speed: number
  leftMotor: number
  rightMotor: number
  leds: { [pin: number]: boolean }
  buzzerFreq: number
  ultrasonicDistance: number
  irSensor: boolean
  servoAngle: number
  isMoving: boolean
}

interface SimulatorCommand {
  type: 'move_forward' | 'move_backward' | 'turn_left' | 'turn_right' | 'stop' | 
        'led_on' | 'led_off' | 'buzzer' | 'servo' | 'delay' | 'motor'
  params: any
  duration?: number
}

interface RobotSimulator3DProps {
  commands?: SimulatorCommand[]
  onStateChange?: (state: RobotState) => void
  onRequestCommands?: () => SimulatorCommand[]
  studentName?: string
  studentEmail?: string
  courseId?: string
  schoolId?: string
}

const ICONO_CATEGORIA: Record<ChallengeCategory, LucideIcon> = { laberinto: Route, coleccionables: Star, minisumo: Target, seguidor: Waypoints, ia: BrainCircuit }


// Componente del Robot 3D
function Robot({ state, obstacles }: { state: RobotState, obstacles: Array<{x: number, z: number, w: number, h: number}> }) {
  const robotRef = useRef<THREE.Group>(null)
  const wheelLeftFrontRef = useRef<THREE.Mesh>(null)
  const wheelLeftBackRef = useRef<THREE.Mesh>(null)
  const wheelRightFrontRef = useRef<THREE.Mesh>(null)
  const wheelRightBackRef = useRef<THREE.Mesh>(null)
  const servoArmRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (robotRef.current) {
      // Convertir coordenadas 2D a 3D (escala: 1 unidad = 0.025 en 3D)
      const scale = 0.025
      robotRef.current.position.x = (state.x - 200) * scale
      robotRef.current.position.z = (state.z - 200) * scale
      robotRef.current.rotation.y = -state.angle * (Math.PI / 180)
    }

    // Animar ruedas si el robot se mueve
    if (state.isMoving) {
      const wheelSpeed = 0.1
      if (wheelLeftFrontRef.current) wheelLeftFrontRef.current.rotation.x += wheelSpeed * (state.leftMotor / 150)
      if (wheelLeftBackRef.current) wheelLeftBackRef.current.rotation.x += wheelSpeed * (state.leftMotor / 150)
      if (wheelRightFrontRef.current) wheelRightFrontRef.current.rotation.x += wheelSpeed * (state.rightMotor / 150)
      if (wheelRightBackRef.current) wheelRightBackRef.current.rotation.x += wheelSpeed * (state.rightMotor / 150)
    }

    // Animar servo
    if (servoArmRef.current) {
      servoArmRef.current.rotation.z = (state.servoAngle - 90) * (Math.PI / 180)
    }
  })

  // Escala del robot reducida al 55% para pasar por pasillos
  const robotScale = 0.55
  
  return (
    <group ref={robotRef} position={[0, 0.2, 0]} scale={[robotScale, robotScale, robotScale]}>
      {/* Cuerpo principal del robot */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.8, 0.3, 1]} />
        <meshStandardMaterial color="#1a1a3e" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Tapa superior */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <boxGeometry args={[0.7, 0.05, 0.9]} />
        <meshStandardMaterial color="#2a2a5e" metalness={0.4} roughness={0.6} />
      </mesh>

      {/* Sensor ultrasónico (frente) */}
      <group position={[0, 0.25, -0.55]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.15, 0.1]} />
          <meshStandardMaterial color="#9333ea" metalness={0.5} roughness={0.5} />
        </mesh>
        {/* Ojos del sensor */}
        <mesh position={[-0.08, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
          <meshStandardMaterial color="#c084fc" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0.08, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
          <meshStandardMaterial color="#c084fc" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>

      {/* LEDs */}
      {[
        { pin: 13, x: -0.2, color: '#ef4444' },
        { pin: 12, x: -0.07, color: '#22c55e' },
        { pin: 11, x: 0.07, color: '#3b82f6' },
        { pin: 10, x: 0.2, color: '#eab308' }
      ].map((led) => (
        <mesh key={led.pin} position={[led.x, 0.36, -0.2]} castShadow>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial 
            color={state.leds[led.pin] ? led.color : '#3a3a5a'} 
            emissive={state.leds[led.pin] ? led.color : '#000000'}
            emissiveIntensity={state.leds[led.pin] ? 2 : 0}
          />
        </mesh>
      ))}

      {/* Ruedas izquierdas */}
      <mesh ref={wheelLeftFrontRef} position={[-0.45, 0, -0.3]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.08, 16]} />
        <meshStandardMaterial color={state.leftMotor > 0 ? '#00f5d4' : '#3a3a5a'} />
      </mesh>
      <mesh ref={wheelLeftBackRef} position={[-0.45, 0, 0.3]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.08, 16]} />
        <meshStandardMaterial color={state.leftMotor > 0 ? '#00f5d4' : '#3a3a5a'} />
      </mesh>

      {/* Ruedas derechas */}
      <mesh ref={wheelRightFrontRef} position={[0.45, 0, -0.3]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.08, 16]} />
        <meshStandardMaterial color={state.rightMotor > 0 ? '#00f5d4' : '#3a3a5a'} />
      </mesh>
      <mesh ref={wheelRightBackRef} position={[0.45, 0, 0.3]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.08, 16]} />
        <meshStandardMaterial color={state.rightMotor > 0 ? '#00f5d4' : '#3a3a5a'} />
      </mesh>

      {/* Servo y brazo */}
      <group position={[0, 0.35, 0.2]}>
        <mesh castShadow>
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
        <mesh ref={servoArmRef} position={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.04, 0.25, 0.04]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      </group>

      {/* Flecha de dirección */}
      <mesh position={[0, 0.4, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.08, 0.15, 8]} />
        <meshStandardMaterial color="#00f5d4" emissive="#00f5d4" emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}

// Componente de Obstáculo 3D
function Obstacle({ position, size }: { position: [number, number, number], size: [number, number, number] }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#4a4a6a" metalness={0.2} roughness={0.8} />
    </mesh>
  )
}

// Componente de Punto de Inicio - INICIO visible
function StartPoint({ position }: { position: [number, number, number] }) {
  const ringRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.5
    }
  })
  
  return (
    <group position={position}>
      {/* Texto INICIO - Cartel */}
      <group position={[0, 0.7, 0]}>
        <mesh>
          <boxGeometry args={[0.8, 0.25, 0.05]} />
          <meshStandardMaterial 
            color="#3b82f6"
            emissive="#3b82f6"
            emissiveIntensity={0.5}
          />
        </mesh>
      </group>
      
      {/* Base azul - INICIO */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.6, 32]} />
        <meshStandardMaterial 
          color="#3b82f6" 
          transparent 
          opacity={0.7}
          emissive="#3b82f6"
          emissiveIntensity={0.4}
        />
      </mesh>
      
      {/* Anillo animado */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.55, 0.7, 32]} />
        <meshStandardMaterial 
          color="#60a5fa" 
          transparent 
          opacity={0.5} 
          side={THREE.DoubleSide}
          emissive="#60a5fa"
          emissiveIntensity={0.3}
        />
      </mesh>
      
      {/* Bandera de inicio */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.7, 8]} />
        <meshStandardMaterial color="#1d4ed8" />
      </mesh>
      <mesh position={[0.2, 0.55, 0]}>
        <boxGeometry args={[0.35, 0.25, 0.02]} />
        <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.4} />
      </mesh>
      
      {/* Luz puntual */}
      <pointLight 
        position={[0, 0.8, 0]} 
        intensity={1.5} 
        color="#3b82f6" 
        distance={3}
      />
    </group>
  )
}

// Componente del modelo 3D de ChaskiBots cargando el OBJ
function ChaskiOBJModel({ reached }: { reached: boolean }) {
  const obj = useLoader(OBJLoader, '/models/tinker.obj')
  const modelRef = useRef<THREE.Group>(null)
  
  useEffect(() => {
    if (obj) {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.material = new THREE.MeshStandardMaterial({
            color: reached ? '#fbbf24' : '#00f5d4',
            metalness: 0.6,
            roughness: 0.3,
            emissive: reached ? '#fbbf24' : '#00f5d4',
            emissiveIntensity: reached ? 0.5 : 0.2
          })
        }
      })
    }
  }, [obj, reached])
  
  useFrame((state) => {
    if (modelRef.current) {
      modelRef.current.rotation.y = state.clock.elapsedTime * 0.5
      modelRef.current.position.y = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.05
    }
  })
  
  return (
    <group ref={modelRef}>
      <primitive object={obj.clone()} scale={[0.006, 0.006, 0.006]} />
    </group>
  )
}

// Componente de Meta/Goal con modelo 3D de ChaskiBots
function GoalPoint({ position, reached }: { position: [number, number, number], reached: boolean }) {
  return (
    <group position={position}>
      {/* Texto FINAL */}
      <group position={[0, 0.8, 0]}>
        <mesh>
          <boxGeometry args={[0.8, 0.2, 0.05]} />
          <meshStandardMaterial 
            color={reached ? "#fbbf24" : "#22c55e"}
            emissive={reached ? "#fbbf24" : "#22c55e"}
            emissiveIntensity={0.5}
          />
        </mesh>
      </group>
      
      {/* Base con glow - META */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.8, 32]} />
        <meshStandardMaterial 
          color={reached ? "#fbbf24" : "#22c55e"} 
          transparent 
          opacity={0.6}
          emissive={reached ? "#fbbf24" : "#22c55e"}
          emissiveIntensity={0.5}
        />
      </mesh>
      
      {/* Anillo exterior */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.75, 0.9, 32]} />
        <meshStandardMaterial 
          color={reached ? "#fcd34d" : "#4ade80"} 
          transparent 
          opacity={0.5} 
          side={THREE.DoubleSide}
          emissive={reached ? "#fcd34d" : "#4ade80"}
          emissiveIntensity={0.4}
        />
      </mesh>
      
      {/* Modelo 3D de ChaskiBots */}
      <Suspense fallback={null}>
        <ChaskiOBJModel reached={reached} />
      </Suspense>
      
      {/* Luz puntual para destacar */}
      <pointLight 
        position={[0, 1, 0]} 
        intensity={reached ? 4 : 2} 
        color={reached ? "#fbbf24" : "#22c55e"} 
        distance={4}
      />
    </group>
  )
}

// Componente de Coleccionable 3D
function CollectibleItem({ 
  position, 
  type, 
  collected 
}: { 
  position: [number, number, number], 
  type: 'star' | 'gem' | 'coin' | 'key',
  collected: boolean 
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current && !collected) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 2
      meshRef.current.position.y = 0.3 + Math.sin(state.clock.elapsedTime * 3) * 0.1
    }
  })
  
  if (collected) return null
  
  const colors = {
    star: { main: '#fbbf24', emissive: '#f59e0b' },
    gem: { main: '#a855f7', emissive: '#9333ea' },
    coin: { main: '#fcd34d', emissive: '#eab308' },
    key: { main: '#ef4444', emissive: '#dc2626' }
  }
  
  const color = colors[type]
  
  return (
    <group position={position}>
      <mesh ref={meshRef} position={[0, 0.3, 0]}>
        {type === 'star' && (
          <>
            <octahedronGeometry args={[0.25, 0]} />
            <meshStandardMaterial 
              color={color.main}
              emissive={color.emissive}
              emissiveIntensity={0.8}
              metalness={0.8}
              roughness={0.2}
            />
          </>
        )}
        {type === 'gem' && (
          <>
            <octahedronGeometry args={[0.2, 2]} />
            <meshStandardMaterial 
              color={color.main}
              emissive={color.emissive}
              emissiveIntensity={0.6}
              metalness={0.9}
              roughness={0.1}
              transparent
              opacity={0.9}
            />
          </>
        )}
        {type === 'coin' && (
          <>
            <cylinderGeometry args={[0.2, 0.2, 0.05, 32]} />
            <meshStandardMaterial 
              color={color.main}
              emissive={color.emissive}
              emissiveIntensity={0.5}
              metalness={1}
              roughness={0.2}
            />
          </>
        )}
        {type === 'key' && (
          <>
            <boxGeometry args={[0.15, 0.35, 0.08]} />
            <meshStandardMaterial 
              color={color.main}
              emissive={color.emissive}
              emissiveIntensity={0.6}
              metalness={0.7}
              roughness={0.3}
            />
          </>
        )}
      </mesh>
      <pointLight 
        position={[0, 0.5, 0]} 
        intensity={1.5} 
        color={color.main} 
        distance={2}
      />
    </group>
  )
}

// Componente de Objeto Empujable 3D (para Mini Sumo)
function PushableItem({ 
  position, 
  type,
  isOut
}: { 
  position: [number, number, number], 
  type: 'cup' | 'box' | 'cylinder',
  isOut: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  const colors = {
    cup: { main: '#ef4444', emissive: '#dc2626' },
    box: { main: '#3b82f6', emissive: '#2563eb' },
    cylinder: { main: '#22c55e', emissive: '#16a34a' }
  }
  
  const color = colors[type]
  
  return (
    <group position={position}>
      <mesh ref={meshRef} position={[0, type === 'cup' ? 0.25 : 0.2, 0]} castShadow>
        {type === 'cup' && (
          <>
            <cylinderGeometry args={[0.35, 0.25, 0.5, 16]} />
            <meshStandardMaterial 
              color={isOut ? '#666666' : color.main}
              emissive={isOut ? '#333333' : color.emissive}
              emissiveIntensity={isOut ? 0.1 : 0.4}
              metalness={0.3}
              roughness={0.7}
            />
          </>
        )}
        {type === 'box' && (
          <>
            <boxGeometry args={[0.5, 0.4, 0.5]} />
            <meshStandardMaterial 
              color={isOut ? '#666666' : color.main}
              emissive={isOut ? '#333333' : color.emissive}
              emissiveIntensity={isOut ? 0.1 : 0.4}
              metalness={0.2}
              roughness={0.8}
            />
          </>
        )}
        {type === 'cylinder' && (
          <>
            <cylinderGeometry args={[0.3, 0.3, 0.45, 20]} />
            <meshStandardMaterial 
              color={isOut ? '#666666' : color.main}
              emissive={isOut ? '#333333' : color.emissive}
              emissiveIntensity={isOut ? 0.1 : 0.4}
              metalness={0.4}
              roughness={0.6}
            />
          </>
        )}
      </mesh>
      {!isOut && (
        <pointLight 
          position={[0, 0.6, 0]} 
          intensity={1} 
          color={color.main} 
          distance={1.5}
        />
      )}
    </group>
  )
}

// Componente del Dohyo (ring de sumo) con objetos decorativos
function Dohyo({ position, radius }: { position: [number, number, number], radius: number }) {
  const scale = 0.025
  const r = radius * scale
  
  return (
    <group position={position}>
      {/* Base del dohyo - círculo negro */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[r, 64]} />
        <meshStandardMaterial 
          color="#1a1a1a"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>
      {/* Borde blanco del dohyo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[r - 0.15, r, 64]} />
        <meshStandardMaterial 
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.3}
          roughness={0.5}
        />
      </mesh>
      {/* Líneas de inicio */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.3, 0.025, 0]}>
        <planeGeometry args={[0.08, 0.6]} />
        <meshStandardMaterial color="#8b4513" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.025, 0]}>
        <planeGeometry args={[0.08, 0.6]} />
        <meshStandardMaterial color="#8b4513" />
      </mesh>
      
      {/* Objetos decorativos alrededor del dohyo */}
      {/* Postes de esquina */}
      {[0, 90, 180, 270].map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        const x = Math.cos(rad) * (r + 0.4)
        const z = Math.sin(rad) * (r + 0.4)
        return (
          <group key={i} position={[x, 0, z]}>
            {/* Poste */}
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.1, 0.8, 8]} />
              <meshStandardMaterial color="#8b4513" roughness={0.8} />
            </mesh>
            {/* Bandera/decoración superior */}
            <mesh position={[0.1, 0.75, 0]}>
              <boxGeometry args={[0.15, 0.1, 0.02]} />
              <meshStandardMaterial 
                color={i % 2 === 0 ? '#ef4444' : '#3b82f6'} 
                emissive={i % 2 === 0 ? '#ef4444' : '#3b82f6'}
                emissiveIntensity={0.3}
              />
            </mesh>
          </group>
        )
      })}
      
      {/* Luces decorativas en el borde */}
      {[45, 135, 225, 315].map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        const x = Math.cos(rad) * (r + 0.2)
        const z = Math.sin(rad) * (r + 0.2)
        return (
          <pointLight 
            key={`light-${i}`}
            position={[x, 0.3, z]} 
            intensity={0.5} 
            color={['#ef4444', '#22c55e', '#3b82f6', '#eab308'][i]} 
            distance={1.5}
          />
        )
      })}
    </group>
  )
}

// Componente para renderizar la línea del seguidor de línea
function LinePath({ points }: { points: Array<{x: number, z: number}> }) {
  const scale = 0.025
  const lineRef = useRef<THREE.Group>(null)
  
  if (!points || points.length < 2) return null
  
  // Convertir puntos 2D a 3D
  const points3D = points.map(p => ({
    x: (p.x - 200) * scale,
    z: (p.z - 200) * scale
  }))
  
  return (
    <group ref={lineRef}>
      {/* Línea principal negra */}
      {points3D.map((point, i) => {
        if (i === points3D.length - 1) return null
        const next = points3D[i + 1]
        const dx = next.x - point.x
        const dz = next.z - point.z
        const length = Math.sqrt(dx * dx + dz * dz)
        const angle = Math.atan2(dx, dz)
        const midX = (point.x + next.x) / 2
        const midZ = (point.z + next.z) / 2
        
        return (
          <mesh 
            key={i} 
            position={[midX, 0.015, midZ]} 
            rotation={[-Math.PI / 2, 0, angle]}
          >
            <planeGeometry args={[0.12, length + 0.05]} />
            <meshStandardMaterial 
              color="#1a1a1a"
              emissive="#000000"
              roughness={0.9}
            />
          </mesh>
        )
      })}
      
      {/* Puntos de referencia en la línea */}
      {points3D.map((point, i) => (
        <mesh 
          key={`dot-${i}`} 
          position={[point.x, 0.02, point.z]} 
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.08, 16]} />
          <meshStandardMaterial 
            color={i === 0 ? '#22c55e' : i === points3D.length - 1 ? '#ef4444' : '#1a1a1a'}
            emissive={i === 0 ? '#22c55e' : i === points3D.length - 1 ? '#ef4444' : '#000000'}
            emissiveIntensity={i === 0 || i === points3D.length - 1 ? 0.5 : 0}
          />
        </mesh>
      ))}
    </group>
  )
}

// Componente del Grid manual
function CustomGrid() {
  const gridRef = useRef<THREE.Group>(null)
  
  useEffect(() => {
    if (gridRef.current) {
      // Crear líneas del grid manualmente
      const size = 10
      const divisions = 20
      const step = size / divisions
      
      const material = new THREE.LineBasicMaterial({ color: '#2a2a4a', transparent: true, opacity: 0.5 })
      
      for (let i = -size/2; i <= size/2; i += step) {
        // Líneas horizontales
        const pointsH = [new THREE.Vector3(-size/2, 0, i), new THREE.Vector3(size/2, 0, i)]
        const geometryH = new THREE.BufferGeometry().setFromPoints(pointsH)
        const lineH = new THREE.Line(geometryH, material)
        gridRef.current.add(lineH)
        
        // Líneas verticales
        const pointsV = [new THREE.Vector3(i, 0, -size/2), new THREE.Vector3(i, 0, size/2)]
        const geometryV = new THREE.BufferGeometry().setFromPoints(pointsV)
        const lineV = new THREE.Line(geometryV, material)
        gridRef.current.add(lineV)
      }
    }
  }, [])
  
  return <group ref={gridRef} position={[0, 0.01, 0]} />
}

// Componente del Piso con logo
function Floor() {
  const logoTexture = useRef<THREE.Texture | null>(null)
  const [textureLoaded, setTextureLoaded] = useState(false)
  
  useEffect(() => {
    const loader = new THREE.TextureLoader()
    loader.load('/chaski.png', (texture) => {
      texture.wrapS = THREE.ClampToEdgeWrapping
      texture.wrapT = THREE.ClampToEdgeWrapping
      logoTexture.current = texture
      setTextureLoaded(true)
    })
  }, [])
  
  return (
    <group>
      {/* Piso principal - más claro */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#2a2a4e" />
      </mesh>
      
      {/* Área de juego circular - más visible */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[5, 64]} />
        <meshStandardMaterial color="#3a3a6e" />
      </mesh>
      
      {/* Logo como fondo en el piso */}
      {textureLoaded && logoTexture.current && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <planeGeometry args={[4, 4]} />
          <meshBasicMaterial 
            map={logoTexture.current} 
            transparent 
            opacity={0.15}
            depthWrite={false}
          />
        </mesh>
      )}
      
      {/* Grid manual */}
      <CustomGrid />

      {/* Borde del área de juego - más brillante */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.85, 5, 64]} />
        <meshStandardMaterial color="#00f5d4" transparent opacity={0.6} side={THREE.DoubleSide} emissive="#00f5d4" emissiveIntensity={0.3} />
      </mesh>
    </group>
  )
}

// Escena 3D
/** Aleja la cámara lo justo para que la pista entera se vea, sea ancha o estrecha la ventana. */
function EncuadrePista() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspecto = size.width / Math.max(1, size.height)
    const mitadV = (50 / 2) * Math.PI / 180
    const mitadH = Math.atan(Math.tan(mitadV) * aspecto)
    const distancia = Math.min(22, Math.max(9.8, 5.6 / Math.sin(Math.min(mitadV, mitadH))))
    camera.position.set(6, 5, 6).setLength(distancia)
    camera.lookAt(0, 0, 0)
  }, [camera, size.width, size.height])
  return null
}

function Scene({ 
  robotState, 
  obstacles, 
  challenge,
  goalReached,
  collectedItems,
  pushablePositions,
  objectsOutOfDohyo
}: { 
  robotState: RobotState, 
  obstacles: Array<{x: number, z: number, w: number, h: number}>,
  challenge: Challenge,
  goalReached: boolean,
  collectedItems: Set<string>,
  pushablePositions: {[key: string]: {x: number, z: number}},
  objectsOutOfDohyo: Set<string>
}) {
  // Convertir obstáculos 2D a posiciones 3D
  const scale = 0.025
  const obstacles3D = obstacles.map(obs => ({
    position: [(obs.x + obs.w/2 - 200) * scale, 0.25, (obs.z + obs.h/2 - 200) * scale] as [number, number, number],
    size: [obs.w * scale, 0.5, obs.h * scale] as [number, number, number]
  }))

  // Posiciones de inicio y meta
  const startPos: [number, number, number] = [
    (challenge.start.x - 200) * scale, 
    0, 
    (challenge.start.z - 200) * scale
  ]
  const goalPos: [number, number, number] = [
    (challenge.goal.x - 200) * scale, 
    0, 
    (challenge.goal.z - 200) * scale
  ]

  return (
    <>
      <PerspectiveCamera makeDefault position={[6, 5, 6]} fov={50} />
      <EncuadrePista />
      <OrbitControls 
        enablePan={true} 
        enableZoom={true} 
        enableRotate={true}
        minDistance={3}
        maxDistance={24}
        maxPolarAngle={Math.PI / 2.1}
      />
      
      {/* Iluminación mejorada - más brillante */}
      <ambientLight intensity={0.8} />
      <directionalLight 
        position={[5, 10, 5]} 
        intensity={1.5} 
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight 
        position={[-5, 8, -5]} 
        intensity={0.8} 
      />
      <pointLight position={[-3, 4, -3]} intensity={1} color="#9333ea" />
      <pointLight position={[3, 4, 3]} intensity={1} color="#00f5d4" />
      <pointLight position={[0, 6, 0]} intensity={0.8} color="#ffffff" />
      {/* Luz hemisférica para iluminación general */}
      <hemisphereLight args={['#87ceeb', '#1a1a2e', 0.6]} />

      <Floor />
      
      {/* Punto de inicio */}
      <StartPoint position={startPos} />
      
      {/* Meta - FINAL con modelo ChaskiBots */}
      <GoalPoint position={goalPos} reached={goalReached} />
      
      {/* Obstáculos */}
      {obstacles3D.map((obs, i) => (
        <Obstacle key={i} position={obs.position} size={obs.size} />
      ))}

      {/* Coleccionables */}
      {challenge.collectibles?.map((item) => (
        <CollectibleItem
          key={item.id}
          position={[(item.x - 200) * scale, 0, (item.z - 200) * scale]}
          type={item.type}
          collected={collectedItems.has(item.id)}
        />
      ))}

      {/* Dohyo para niveles Mini Sumo */}
      {challenge.dohyo && (
        <Dohyo 
          position={[(challenge.dohyo.x - 200) * scale, 0, (challenge.dohyo.z - 200) * scale]}
          radius={challenge.dohyo.radius}
        />
      )}

      {/* Línea para seguidor de línea */}
      {challenge.linePath && (
        <LinePath points={challenge.linePath} />
      )}

      {/* Objetos empujables */}
      {challenge.pushableObjects?.map((obj) => {
        const pos = pushablePositions[obj.id] || { x: obj.x, z: obj.z }
        return (
          <PushableItem
            key={obj.id}
            position={[(pos.x - 200) * scale, 0, (pos.z - 200) * scale]}
            type={obj.type}
            isOut={objectsOutOfDohyo.has(obj.id)}
          />
        )
      })}

      <Robot state={robotState} obstacles={obstacles} />
    </>
  )
}

// Componente principal
export default function RobotSimulator3D({ 
  commands = [], 
  onStateChange, 
  onRequestCommands,
  studentName = '',
  studentEmail = '',
  courseId = '',
  schoolId = ''
}: RobotSimulator3DProps) {
  const { user } = useAuth()
  const [isRunning, setIsRunning] = useState(false)
  const [programCommands, setProgramCommands] = useState<SimulatorCommand[]>([])
  const runningRef = useRef(false)
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0)
  const [goalReached, setGoalReached] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [collectedItems, setCollectedItems] = useState<Set<string>>(new Set())
  const [pushablePositions, setPushablePositions] = useState<{[key: string]: {x: number, z: number}}>({})
  const [objectsOutOfDohyo, setObjectsOutOfDohyo] = useState<Set<string>>(new Set())
  const [selectedCategory, setSelectedCategory] = useState<ChallengeCategory>('laberinto')
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)
  const [nombreManual, setNombreManual] = useState('')
  
  // Filtrar desafíos por categoría
  const filteredChallenges = CHALLENGES.filter(c => c.category === selectedCategory)
  const currentChallengeInCategory = filteredChallenges.findIndex(c => c.id === CHALLENGES[currentChallengeIndex]?.id)
  const currentChallenge = CHALLENGES[currentChallengeIndex]
  
  const [robotState, setRobotState] = useState<RobotState>({
    x: currentChallenge.start.x,
    z: currentChallenge.start.z,
    angle: currentChallenge.start.angle,
    speed: 0,
    leftMotor: 0,
    rightMotor: 0,
    leds: { 13: false, 12: false, 11: false, 10: false },
    buzzerFreq: 0,
    ultrasonicDistance: 100,
    irSensor: false,
    servoAngle: 90,
    isMoving: false
  })

  // Obstáculos del desafío actual
  const obstacles = currentChallenge.obstacles
  
  // Verificar colección de items
  useEffect(() => {
    if (!currentChallenge.collectibles) return
    
    currentChallenge.collectibles.forEach(item => {
      if (collectedItems.has(item.id)) return
      
      const dx = robotState.x - item.x
      const dz = robotState.z - item.z
      const distance = Math.sqrt(dx * dx + dz * dz)
      
      if (distance < 40) {
        setCollectedItems(prev => {
          const newSet = new Set(Array.from(prev))
          newSet.add(item.id)
          return newSet
        })
      }
    })
  }, [robotState.x, robotState.z, currentChallenge.collectibles, collectedItems])
  
  // Verificar si llegó a la meta
  useEffect(() => {
    const dx = robotState.x - currentChallenge.goal.x
    const dz = robotState.z - currentChallenge.goal.z
    const distance = Math.sqrt(dx * dx + dz * dz)
    
    // Verificar si se requieren todos los coleccionables
    const allCollected = !currentChallenge.requireAllCollectibles || 
      !currentChallenge.collectibles ||
      currentChallenge.collectibles.every(item => collectedItems.has(item.id))
    
    if (distance < currentChallenge.goal.radius && !goalReached && allCollected) {
      setGoalReached(true)
      setIsRunning(false)
    }
  }, [robotState.x, robotState.z, currentChallenge.goal, goalReached, collectedItems, currentChallenge.requireAllCollectibles, currentChallenge.collectibles])
  
  // Contar coleccionables
  const totalCollectibles = currentChallenge.collectibles?.length || 0
  const collectedCount = currentChallenge.collectibles?.filter(item => collectedItems.has(item.id)).length || 0
  
  // Contar objetos fuera del dohyo (Mini Sumo)
  const totalPushables = currentChallenge.pushableObjects?.length || 0
  const pushedOutCount = objectsOutOfDohyo.size
  
  // Lógica de empujar objetos
  useEffect(() => {
    if (!currentChallenge.pushableObjects || !currentChallenge.dohyo) return
    
    const robotRadius = 35
    const dohyo = currentChallenge.dohyo
    
    currentChallenge.pushableObjects.forEach(obj => {
      if (objectsOutOfDohyo.has(obj.id)) return
      
      const currentPos = pushablePositions[obj.id] || { x: obj.x, z: obj.z }
      const dx = robotState.x - currentPos.x
      const dz = robotState.z - currentPos.z
      const distance = Math.sqrt(dx * dx + dz * dz)
      
      // Si el robot está cerca del objeto, empujarlo
      if (distance < robotRadius + obj.radius) {
        const pushForce = 8
        const angle = Math.atan2(dz, dx)
        const newX = currentPos.x - Math.cos(angle) * pushForce
        const newZ = currentPos.z - Math.sin(angle) * pushForce
        
        setPushablePositions(prev => ({
          ...prev,
          [obj.id]: { x: newX, z: newZ }
        }))
        
        // Verificar si salió del dohyo
        const distFromCenter = Math.sqrt(
          Math.pow(newX - dohyo.x, 2) + Math.pow(newZ - dohyo.z, 2)
        )
        
        if (distFromCenter > dohyo.radius) {
          setObjectsOutOfDohyo(prev => {
            const newSet = new Set(Array.from(prev))
            newSet.add(obj.id)
            return newSet
          })
        }
      }
    })
  }, [robotState.x, robotState.z, currentChallenge.pushableObjects, currentChallenge.dohyo, pushablePositions, objectsOutOfDohyo])
  
  // Verificar condición de victoria para Mini Sumo
  useEffect(() => {
    if (currentChallenge.winCondition !== 'push_all_out') return
    if (!currentChallenge.pushableObjects) return
    
    const allOut = currentChallenge.pushableObjects.every(obj => objectsOutOfDohyo.has(obj.id))
    
    if (allOut && !goalReached) {
      setGoalReached(true)
      setIsRunning(false)
    }
  }, [objectsOutOfDohyo, currentChallenge.winCondition, currentChallenge.pushableObjects, goalReached])
  
  // Cambiar desafío dentro de la categoría actual
  const changeChallenge = (direction: 'prev' | 'next') => {
    const currentIndexInFiltered = filteredChallenges.findIndex(c => c.id === currentChallenge?.id)
    let newFilteredIndex: number
    
    if (currentIndexInFiltered === -1) {
      newFilteredIndex = 0
    } else {
      newFilteredIndex = direction === 'next' 
        ? (currentIndexInFiltered + 1) % filteredChallenges.length
        : (currentIndexInFiltered - 1 + filteredChallenges.length) % filteredChallenges.length
    }
    
    const newChallenge = filteredChallenges[newFilteredIndex]
    const globalIndex = CHALLENGES.findIndex(c => c.id === newChallenge.id)
    
    setCurrentChallengeIndex(globalIndex)
    setGoalReached(false)
    setCollectedItems(new Set())
    setPushablePositions({})
    setObjectsOutOfDohyo(new Set())
    setRobotState({
      x: newChallenge.start.x,
      z: newChallenge.start.z,
      angle: newChallenge.start.angle,
      speed: 0,
      leftMotor: 0,
      rightMotor: 0,
      leds: { 13: false, 12: false, 11: false, 10: false },
      buzzerFreq: 0,
      ultrasonicDistance: 100,
      irSensor: false,
      servoAngle: 90,
      isMoving: false
    })
  }
  
  // Cambiar categoría
  const changeCategory = (category: ChallengeCategory) => {
    setSelectedCategory(category)
    const firstChallengeInCategory = CHALLENGES.find(c => c.category === category)
    if (firstChallengeInCategory) {
      const globalIndex = CHALLENGES.findIndex(c => c.id === firstChallengeInCategory.id)
      setCurrentChallengeIndex(globalIndex)
      setGoalReached(false)
      setCollectedItems(new Set())
      setPushablePositions({})
      setObjectsOutOfDohyo(new Set())
      setRobotState({
        x: firstChallengeInCategory.start.x,
        z: firstChallengeInCategory.start.z,
        angle: firstChallengeInCategory.start.angle,
        speed: 0,
        leftMotor: 0,
        rightMotor: 0,
        leds: { 13: false, 12: false, 11: false, 10: false },
        buzzerFreq: 0,
        ultrasonicDistance: 100,
        irSensor: false,
        servoAngle: 90,
        isMoving: false
      })
    }
  }
  
  // Enviar reto completado
  const submitChallenge = async () => {
    if (!goalReached) return
    
    // Verificar que hay nombre de estudiante
    const finalStudentName = studentName || localStorage.getItem('studentName') || ''
    const finalStudentEmail = studentEmail || localStorage.getItem('studentEmail') || ''
    const finalCourseId = courseId || localStorage.getItem('courseId') || ''
    const finalSchoolId = schoolId || localStorage.getItem('schoolId') || ''
    const finalLevelId = user?.levelId || ''
    
    if (!finalStudentName) {
      const name = nombreManual.trim()
      if (!name) {
        setAviso({ tipo: 'error', texto: 'Escribe tu nombre para registrar el reto.' })
        return
      }
      localStorage.setItem('studentName', name)
    }
    
    setSubmitting(true)
    try {
      const response = await fetch('/api/simulator-challenges', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          challengeId: currentChallenge.id,
          challengeName: currentChallenge.name,
          challengeCategory: currentChallenge.category,
          challengeDifficulty: currentChallenge.difficulty,
          studentName: finalStudentName || localStorage.getItem('studentName'),
          studentEmail: finalStudentEmail,
          courseId: finalCourseId,
          schoolId: finalSchoolId,
          levelId: finalLevelId
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setAviso({ tipo: 'ok', texto: `Reto «${currentChallenge.name}» enviado. Tu docente ya puede ver tu progreso.` })
        setShowSubmitModal(false)
      } else {
        throw new Error(data.error || 'Error al enviar')
      }
    } catch (error) {
      console.error('Error submitting challenge:', error)
      setAviso({ tipo: 'error', texto: 'No se pudo enviar el reto. Intenta de nuevo.' })
    } finally {
      setSubmitting(false)
    }
  }

  // Función para detectar colisión
  const checkCollision = useCallback((x: number, z: number, robotRadius: number = RADIO_ROBOT): boolean => {
    if (x < robotRadius || x > 400 - robotRadius || z < robotRadius || z > 400 - robotRadius) {
      return true
    }
    
    for (const obs of obstacles) {
      const closestX = Math.max(obs.x, Math.min(x, obs.x + obs.w))
      const closestZ = Math.max(obs.z, Math.min(z, obs.z + obs.h))
      const distanceX = x - closestX
      const distanceZ = z - closestZ
      const distance = Math.sqrt(distanceX * distanceX + distanceZ * distanceZ)
      
      if (distance < robotRadius) {
        return true
      }
    }
    
    return false
  }, [obstacles])

  // Calcular distancia ultrasónica
  const calculateUltrasonicDistance = useCallback((x: number, z: number, angle: number): number => {
    const radAngle = (angle * Math.PI) / 180
    const maxDistance = 150
    
    for (let dist = 0; dist < maxDistance; dist += 5) {
      const checkX = x + Math.sin(radAngle) * dist
      const checkZ = z - Math.cos(radAngle) * dist
      
      if (checkX < 0 || checkX > 400 || checkZ < 0 || checkZ > 400) {
        return dist
      }
      
      for (const obs of obstacles) {
        if (checkX >= obs.x && checkX <= obs.x + obs.w &&
            checkZ >= obs.z && checkZ <= obs.z + obs.h) {
          return dist
        }
      }
    }
    
    return maxDistance
  }, [obstacles])

  // Ejecutar comandos
  const executeCommand = useCallback((cmd: SimulatorCommand) => {
    setRobotState(prev => {
      const newState = { ...prev }
      
      switch (cmd.type) {
        case 'move_forward':
          newState.isMoving = true
          newState.leftMotor = cmd.params.speed || 150
          newState.rightMotor = cmd.params.speed || 150
          const radForward = (prev.angle * Math.PI) / 180
          const newXForward = prev.x + Math.sin(radForward) * 3
          const newZForward = prev.z - Math.cos(radForward) * 3
          
          if (!checkCollision(newXForward, newZForward)) {
            newState.x = newXForward
            newState.z = newZForward
          } else {
            newState.irSensor = true
          }
          break
          
        case 'move_backward':
          newState.isMoving = true
          newState.leftMotor = cmd.params.speed || 150
          newState.rightMotor = cmd.params.speed || 150
          const radBackward = (prev.angle * Math.PI) / 180
          const newXBackward = prev.x - Math.sin(radBackward) * 3
          const newZBackward = prev.z + Math.cos(radBackward) * 3
          
          if (!checkCollision(newXBackward, newZBackward)) {
            newState.x = newXBackward
            newState.z = newZBackward
          } else {
            newState.irSensor = true
          }
          break
          
        case 'turn_left':
          // Usar el ángulo del parámetro, dividido por los pasos de la duración
          const turnLeftAngle = cmd.params.angle || 90
          const turnLeftSteps = Math.ceil((cmd.duration || 500) / 50)
          newState.angle -= turnLeftAngle / turnLeftSteps
          newState.leftMotor = 0
          newState.rightMotor = 150
          newState.isMoving = true
          break
          
        case 'turn_right':
          // Usar el ángulo del parámetro, dividido por los pasos de la duración
          const turnRightAngle = cmd.params.angle || 90
          const turnRightSteps = Math.ceil((cmd.duration || 500) / 50)
          newState.angle += turnRightAngle / turnRightSteps
          newState.leftMotor = 150
          newState.rightMotor = 0
          newState.isMoving = true
          break
          
        case 'stop':
          newState.isMoving = false
          newState.leftMotor = 0
          newState.rightMotor = 0
          break
          
        case 'led_on':
          newState.leds[cmd.params.pin] = true
          break
          
        case 'led_off':
          newState.leds[cmd.params.pin] = false
          break
          
        case 'buzzer':
          newState.buzzerFreq = cmd.params.freq || 1000
          break
          
        case 'servo':
          newState.servoAngle = cmd.params.angle || 90
          break
          
        case 'motor':
          if (cmd.params.motor === 'A') {
            newState.leftMotor = cmd.params.speed
          } else {
            newState.rightMotor = cmd.params.speed
          }
          break
      }
      
      newState.ultrasonicDistance = calculateUltrasonicDistance(newState.x, newState.z, newState.angle)
      
      if (!checkCollision(newState.x, newState.z)) {
        newState.irSensor = false
      }
      
      return newState
    })
  }, [checkCollision, calculateUltrasonicDistance])

  // Ejecutar programa de Blockly
  const runProgram = useCallback(() => {
    if (isRunning || goalReached) return
    
    // Obtener comandos de Blockly
    const cmds = onRequestCommands ? onRequestCommands() : []
    
    if (cmds.length === 0) {
      setAviso({ tipo: 'error', texto: 'No hay bloques de robot para ejecutar. Arrastra bloques de la categoría «Robot» al área de trabajo.' })
      return
    }
    
    setProgramCommands(cmds)
    setIsRunning(true)
    runningRef.current = true
    
    let cmdIndex = 0
    let stepCount = 0
    
    const interval = setInterval(() => {
      if (!runningRef.current || cmdIndex >= cmds.length || goalReached) {
        clearInterval(interval)
        setIsRunning(false)
        runningRef.current = false
        setRobotState(prev => ({
          ...prev,
          isMoving: false,
          leftMotor: 0,
          rightMotor: 0,
          buzzerFreq: 0
        }))
        return
      }
      
      const cmd = cmds[cmdIndex]
      const duration = cmd.duration || 1000
      const stepsNeeded = Math.ceil(duration / 50)
      
      executeCommand(cmd)
      
      stepCount++
      if (stepCount >= stepsNeeded) {
        cmdIndex++
        stepCount = 0
      }
    }, 50)
  }, [isRunning, goalReached, onRequestCommands, executeCommand])
  
  // Pausar programa
  const pauseProgram = useCallback(() => {
    runningRef.current = false
    setIsRunning(false)
    setRobotState(prev => ({
      ...prev,
      isMoving: false,
      leftMotor: 0,
      rightMotor: 0
    }))
  }, [])

  const resetRobot = () => {
    setIsRunning(false)
    setGoalReached(false)
    setCollectedItems(new Set())
    setPushablePositions({})
    setObjectsOutOfDohyo(new Set())
    setRobotState({
      x: currentChallenge.start.x,
      z: currentChallenge.start.z,
      angle: currentChallenge.start.angle,
      speed: 0,
      leftMotor: 0,
      rightMotor: 0,
      leds: { 13: false, 12: false, 11: false, 10: false },
      buzzerFreq: 0,
      ultrasonicDistance: 100,
      irSensor: false,
      servoAngle: 90,
      isMoving: false
    })
  }

  const handleManualControl = (direction: string) => {
    switch (direction) {
      case 'up':
        executeCommand({ type: 'move_forward', params: { speed: 150 } })
        break
      case 'down':
        executeCommand({ type: 'move_backward', params: { speed: 150 } })
        break
      case 'left':
        executeCommand({ type: 'turn_left', params: { angle: 15 } })
        break
      case 'right':
        executeCommand({ type: 'turn_right', params: { angle: 15 } })
        break
      case 'stop':
        executeCommand({ type: 'stop', params: {} })
        break
    }
  }

  const toggleLed = (pin: number) => {
    if (robotState.leds[pin]) {
      executeCommand({ type: 'led_off', params: { pin } })
    } else {
      executeCommand({ type: 'led_on', params: { pin } })
    }
  }

  const dificultad = currentChallenge.difficulty === 'easy' ? { texto: 'Fácil', clase: 'bg-green-50 text-green-700 ring-green-200' }
    : currentChallenge.difficulty === 'medium' ? { texto: 'Medio', clase: 'bg-amber-50 text-amber-700 ring-amber-200' }
    : { texto: 'Difícil', clase: 'bg-red-50 text-red-700 ring-red-200' }
  const indiceReto = filteredChallenges.findIndex(c => c.id === currentChallenge.id)
  const btnFlecha = 'grid h-9 place-items-center rounded-md border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 active:bg-slate-200'
  const tituloPanel = 'mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400'
  const pct = (v: number) => `${Math.min(100, (Math.abs(v) / 255) * 100)}%`

  return (
    <div className={`flex flex-col overflow-hidden bg-white text-slate-900 ${
      isExpanded ? 'fixed inset-3 z-50 rounded-lg border border-slate-300 shadow-2xl' : 'h-full'
    }`}>
      {isExpanded && <div className="fixed inset-0 -z-10 bg-slate-900/70" onClick={() => setIsExpanded(false)} />}

      {/* Barra de ejecución */}
      <div className="flex flex-shrink-0 flex-wrap items-center gap-1.5 border-b border-slate-200 px-2.5 py-1.5">
        {onRequestCommands && (
          <button
            onClick={() => { if (isRunning) pauseProgram(); else runProgram() }}
            disabled={goalReached}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
              goalReached ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : isRunning ? 'bg-amber-500 text-white hover:bg-amber-600'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {isRunning ? 'Pausar' : 'Ejecutar'}
          </button>
        )}
        <button onClick={resetRobot} className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50">
          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
        </button>
        <span className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-slate-600">
          <span className={`h-2 w-2 rounded-full ${goalReached ? 'bg-green-500' : isRunning ? 'animate-pulse bg-green-500' : 'bg-slate-300'}`} />
          {goalReached ? 'Reto completado' : isRunning ? 'En ejecución' : 'Detenido'}
        </span>
        <span className="ml-auto hidden font-mono text-[10.5px] tabular-nums text-slate-500 sm:inline">
          x {Math.round(robotState.x)} · y {Math.round(robotState.z)} · {Math.round(((robotState.angle % 360) + 360) % 360)}°
        </span>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          title={isExpanded ? 'Reducir el simulador' : 'Ampliar el simulador'}
          aria-label={isExpanded ? 'Reducir el simulador' : 'Ampliar el simulador'}
          className="rounded-md border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50"
        >
          {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Categorías de retos */}
      <div className="flex flex-shrink-0 flex-wrap gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-1.5" role="tablist" aria-label="Categoría de retos">
        {(Object.keys(CATEGORY_INFO) as ChallengeCategory[]).map((cat) => {
          const Icono = ICONO_CATEGORIA[cat]
          const activa = selectedCategory === cat
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={activa}
              onClick={() => changeCategory(cat)}
              className={`flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                activa ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <Icono className="h-3.5 w-3.5" />
              {CATEGORY_INFO[cat].name}
              <span className={`tabular-nums ${activa ? 'text-slate-300' : 'text-slate-400'}`}>{CHALLENGES.filter(c => c.category === cat).length}</span>
            </button>
          )
        })}
      </div>

      {/* Reto actual */}
      <div className="flex flex-shrink-0 items-center gap-2 border-b border-slate-200 px-2.5 py-2">
        <button onClick={() => changeChallenge('prev')} aria-label="Reto anterior" className="rounded-md border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-mono text-[10.5px] font-semibold tabular-nums text-slate-400">RETO {indiceReto + 1}/{filteredChallenges.length}</span>
            <span className="truncate text-[13px] font-bold text-slate-900">{currentChallenge.name}</span>
            <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ring-1 ring-inset ${dificultad.clase}`}>{dificultad.texto}</span>
            {totalCollectibles > 0 && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-slate-700" title={currentChallenge.requireAllCollectibles ? 'Hay que recoger todos para completar el reto' : 'Objetos recogidos'}>
                objetos {collectedCount}/{totalCollectibles}{currentChallenge.requireAllCollectibles && collectedCount < totalCollectibles ? ' · obligatorios' : ''}
              </span>
            )}
            {totalPushables > 0 && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-slate-700">fuera del dohyo {pushedOutCount}/{totalPushables}</span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11.5px] text-slate-600" title={currentChallenge.description}>{currentChallenge.description}</p>
          <div className="mt-1 flex gap-1" aria-hidden>
            {filteredChallenges.map(c => <span key={c.id} className={`h-1 w-4 rounded-full ${c.id === currentChallenge.id ? 'bg-slate-900' : 'bg-slate-200'}`} />)}
          </div>
        </div>
        <button onClick={() => changeChallenge('next')} aria-label="Reto siguiente" className="rounded-md border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Reto completado */}
      {goalReached && (
        <div className="flex flex-shrink-0 items-center gap-2 border-b border-green-200 bg-green-50 px-3 py-1.5" role="status">
          <Trophy className="h-4 w-4 text-green-700" />
          <span className="text-xs font-bold text-green-800">Reto completado</span>
          <span className="hidden text-[11px] text-green-700 sm:inline">Envíalo a tu docente o pasa al siguiente.</span>
          <button onClick={() => { setAviso(null); setShowSubmitModal(true) }} className="ml-auto flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-slate-700">
            <Send className="h-3 w-3" /> Enviar al docente
          </button>
        </div>
      )}

      {aviso && !showSubmitModal && (
        <div role={aviso.tipo === 'error' ? 'alert' : 'status'} className={`flex flex-shrink-0 items-start gap-2 border-b px-3 py-1.5 text-xs ${aviso.tipo === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-800'}`}>
          <span className="flex-1">{aviso.texto}</span>
          <button onClick={() => setAviso(null)} aria-label="Cerrar aviso" className="shrink-0 font-bold opacity-60 hover:opacity-100">×</button>
        </div>
      )}

      {/* Ventana de envío */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-2xl">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900"><Trophy className="h-5 w-5 text-green-700" /> Enviar reto completado</h3>
            <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-900">{currentChallenge.name}</p>
              <p className="mt-0.5 text-xs text-slate-600">{currentChallenge.description}</p>
              <p className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
                <span className={`rounded px-1.5 py-0.5 font-bold ring-1 ring-inset ${dificultad.clase}`}>{dificultad.texto}</span>
                {CATEGORY_INFO[selectedCategory].name}
              </p>
            </div>
            <p className="mt-3 text-sm text-slate-600">Se enviará a tu docente como reto completado.</p>
            {!studentName && (
              <label className="mt-3 block text-xs font-semibold text-slate-700">
                Tu nombre
                <input value={nombreManual} onChange={e => setNombreManual(e.target.value)} placeholder="Nombre y apellido"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 focus:border-slate-900 focus:outline-none" />
              </label>
            )}
            {aviso?.tipo === 'error' && <p role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{aviso.texto}</p>}
            <div className="mt-4 flex gap-2">
              <button onClick={() => setShowSubmitModal(false)} className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancelar</button>
              <button onClick={submitChallenge} disabled={submitting} className="flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-50">
                {submitting ? <><div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Enviando…</> : <><Send className="h-4 w-4" /> Enviar</>}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* Vista 3D */}
        <div className="relative min-h-[320px] min-w-0 flex-1 bg-slate-100">
          <Canvas shadows className="h-full w-full">
            <Scene
              robotState={robotState}
              obstacles={obstacles}
              challenge={currentChallenge}
              goalReached={goalReached}
              collectedItems={collectedItems}
              pushablePositions={pushablePositions}
              objectsOutOfDohyo={objectsOutOfDohyo}
            />
          </Canvas>
          <p className="pointer-events-none absolute bottom-1.5 left-2 rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">Arrastra para girar · rueda para acercar</p>
        </div>

        {/* Telemetría y control manual */}
        <div className="w-[188px] flex-shrink-0 space-y-3 overflow-y-auto border-l border-slate-200 bg-white p-2.5">
          <div>
            <p className={tituloPanel}>Control manual</p>
            <div className="grid grid-cols-3 gap-1">
              <div />
              <button onMouseDown={() => handleManualControl('up')} onMouseUp={() => handleManualControl('stop')} onMouseLeave={() => handleManualControl('stop')} aria-label="Avanzar" className={btnFlecha}><ArrowUp className="h-4 w-4" /></button>
              <div />
              <button onMouseDown={() => handleManualControl('left')} onMouseUp={() => handleManualControl('stop')} onMouseLeave={() => handleManualControl('stop')} aria-label="Girar a la izquierda" className={btnFlecha}><ArrowLeft className="h-4 w-4" /></button>
              <button onClick={() => handleManualControl('stop')} aria-label="Detener" className="grid h-9 place-items-center rounded-md border border-red-200 bg-red-50 text-red-600 transition-colors hover:bg-red-100"><Square className="h-3.5 w-3.5 fill-current" /></button>
              <button onMouseDown={() => handleManualControl('right')} onMouseUp={() => handleManualControl('stop')} onMouseLeave={() => handleManualControl('stop')} aria-label="Girar a la derecha" className={btnFlecha}><ArrowRight className="h-4 w-4" /></button>
              <div />
              <button onMouseDown={() => handleManualControl('down')} onMouseUp={() => handleManualControl('stop')} onMouseLeave={() => handleManualControl('stop')} aria-label="Retroceder" className={btnFlecha}><ArrowDown className="h-4 w-4" /></button>
              <div />
            </div>
          </div>

          <div>
            <p className={tituloPanel}>Motores (PWM 0–255)</p>
            <div className="space-y-1.5">
              {([['Izq', robotState.leftMotor], ['Der', robotState.rightMotor]] as const).map(([nombre, v]) => (
                <div key={nombre} className="flex items-center gap-2 text-[11px]">
                  <span className="w-6 font-medium text-slate-500">{nombre}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-sm bg-slate-100"><div className={`h-full rounded-sm transition-all ${v < 0 ? 'bg-amber-500' : 'bg-blue-600'}`} style={{ width: pct(v) }} /></div>
                  <span className="w-8 text-right font-mono tabular-nums text-slate-700">{Math.round(v)}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className={tituloPanel}>Sensores</p>
            <dl className="space-y-1 text-[11px]">
              <div className="flex items-center justify-between rounded-md border border-slate-200 px-2 py-1">
                <dt className="text-slate-600">Ultrasónico</dt>
                <dd className="font-mono font-semibold tabular-nums text-slate-900">{Math.round(robotState.ultrasonicDistance)} cm</dd>
              </div>
              <div className="flex items-center justify-between rounded-md border border-slate-200 px-2 py-1">
                <dt className="text-slate-600">Infrarrojo</dt>
                <dd className={`font-semibold ${robotState.irSensor ? 'text-red-600' : 'text-green-700'}`}>{robotState.irSensor ? 'Obstáculo' : 'Libre'}</dd>
              </div>
            </dl>
          </div>

          <div>
            <p className={tituloPanel}>LEDs (pin)</p>
            <div className="flex gap-1.5">
              {[13, 12, 11, 10].map(pin => {
                const color = pin === 13 ? '#ef4444' : pin === 12 ? '#22c55e' : pin === 11 ? '#3b82f6' : '#eab308'
                const encendido = robotState.leds[pin]
                return (
                  <button key={pin} onClick={() => toggleLed(pin)} aria-pressed={!!encendido} aria-label={`LED del pin ${pin}`}
                    className="grid h-8 w-8 place-items-center rounded-md border font-mono text-[10px] font-bold transition-all"
                    style={encendido ? { background: color, borderColor: color, color: '#fff', boxShadow: `0 0 10px ${color}99` } : { background: '#f8fafc', borderColor: '#cbd5e1', color: '#64748b' }}>
                    {pin}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className={`${tituloPanel} flex items-center`}>Servo <span className="ml-auto font-mono text-[11px] normal-case tracking-normal text-slate-700">{robotState.servoAngle}°</span></p>
            <input
              type="range" min="0" max="180" value={robotState.servoAngle} aria-label="Ángulo del servo"
              onChange={(e) => executeCommand({ type: 'servo', params: { angle: parseInt(e.target.value) } })}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-slate-900"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
