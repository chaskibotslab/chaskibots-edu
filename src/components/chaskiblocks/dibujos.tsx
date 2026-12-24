'use client'

/**
 * ChaskiBlocks IA: dibujos de los personajes.
 * Los proyectos guardan cada disfraz como un emoji (o una imagen subida). Aquí se cambia
 * ese emoji por un dibujo propio: robots y vehículos dibujados a mano, luces y fichas con
 * un ícono. Un emoji sin dibujo se sigue viendo como emoji, así los proyectos viejos abren igual.
 */
import type { ReactNode } from 'react'
import {
  RectangleVertical,
  Apple, Banana, Battery, Bike, Bird, Bug, Bus, Camera, Castle, Cat, Check, CircleDot, Cloud, Crown, Dog, Dribbble,
  Fish, Flag, Flame, Gem, Gift, Grab, GraduationCap, Hand, HardHat, Heart, HelpCircle, Highlighter, Home, Key, Lightbulb,
  Moon, Package, Pencil, PiggyBank, Pizza, Plane, Rabbit, Radar, Recycle, Rocket, Sailboat, Scissors, Sparkles, Squirrel,
  Star, Sun, Target, ThumbsDown, ThumbsUp, Tractor, TrainFront, Trash2, TreePine, Turtle, User, X, Zap, type LucideIcon,
} from 'lucide-react'

const sin = (s: string) => s.replace(/️/g, '')

// ── Fichas: un ícono blanco sobre un color ──
const FICHAS: Record<string, [LucideIcon, string]> = {
  '🧒': [User, '#2563eb'], '👧': [User, '#7c3aed'], '🧑‍🚀': [User, '#0f766e'],
  '🚀': [Rocket, '#dc2626'], '✈': [Plane, '#0284c7'], '🚌': [Bus, '#ca8a04'], '🚲': [Bike, '#16a34a'],
  '🚂': [TrainFront, '#475569'], '⛵': [Sailboat, '#0891b2'], '🚜': [Tractor, '#15803d'],
  '✊': [Grab, '#475569'], '✋': [Hand, '#2563eb'], '✌': [Scissors, '#be185d'], '🖐': [Hand, '#0f766e'],
  '👍': [ThumbsUp, '#16a34a'], '👎': [ThumbsDown, '#dc2626'], '🥊': [Zap, '#dc2626'],
  '⭐': [Star, '#d97706'], '🌟': [Sparkles, '#f59e0b'], '💎': [Gem, '#0891b2'], '🍎': [Apple, '#dc2626'], '🍌': [Banana, '#ca8a04'],
  '🍕': [Pizza, '#ea580c'], '🎁': [Gift, '#be185d'], '🔑': [Key, '#b45309'], '💡': [Lightbulb, '#eab308'], '🔥': [Flame, '#ea580c'],
  '☁': [Cloud, '#64748b'], '🌙': [Moon, '#4338ca'], '☀': [Sun, '#f59e0b'], '🌳': [TreePine, '#15803d'], '🏠': [Home, '#b45309'],
  '🏰': [Castle, '#6d28d9'], '🎩': [GraduationCap, '#1e293b'], '👑': [Crown, '#d97706'], '🧢': [HardHat, '#2563eb'],
  '✏': [Pencil, '#ca8a04'], '🖍': [Highlighter, '#be185d'], '⚽': [CircleDot, '#1e293b'], '🏀': [Dribbble, '#ea580c'], '🐽': [PiggyBank, '#db2777'],
  '🐶': [Dog, '#b45309'], '🐱': [Cat, '#ea580c'], '🐰': [Rabbit, '#64748b'], '🦉': [Bird, '#7c2d12'], '🦅': [Bird, '#1e293b'], '🐧': [Bird, '#0f172a'],
  '🐟': [Fish, '#0284c7'], '🐢': [Turtle, '#15803d'], '🐛': [Bug, '#65a30d'], '🐝': [Bug, '#ca8a04'], '🐿': [Squirrel, '#b45309'],
  '❤': [Heart, '#dc2626'], '✅': [Check, '#16a34a'], '❌': [X, '#dc2626'], '❓': [HelpCircle, '#2563eb'], '🗑': [Trash2, '#475569'], '♻': [Recycle, '#16a34a'],
  // Tachos de colores del «Robot reciclador»
  '🏓': [RectangleVertical, '#2563eb'], '🥅': [RectangleVertical, '#16a34a'],
  '🟦': [Trash2, '#2563eb'], '🩶': [Trash2, '#475569'], '⬜': [Trash2, '#94a3b8'], '🟩': [Trash2, '#16a34a'],
  '🎯': [Target, '#dc2626'], '🚩': [Flag, '#16a34a'], '📦': [Package, '#b45309'], '🔋': [Battery, '#16a34a'], '📷': [Camera, '#1e293b'], '📡': [Radar, '#0f766e'],
}

// ── Luces ──
const LUCES: Record<string, string> = { '🔴': '#ef4444', '🟢': '#22c55e', '🟡': '#eab308', '🔵': '#3b82f6', '🟣': '#a855f7' }

// ── Robot con cuatro caras ──
type Cara = 'neutra' | 'feliz' | 'enojada' | 'dormida'
const CARAS: Record<string, Cara> = { '🤖': 'neutra', '😀': 'feliz', '😠': 'enojada', '😴': 'dormida' }

function Robot({ cara }: { cara: Cara }) {
  const pantalla = cara === 'enojada' ? '#f97316' : cara === 'dormida' ? '#64748b' : '#0ea5e9'
  return (
    <svg viewBox="0 0 96 96" width="100%" height="100%" aria-hidden>
      <ellipse cx="48" cy="88" rx="26" ry="4.5" fill="#0f172a" opacity=".14" />
      <path d="M48 28V15" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
      <circle cx="48" cy="12" r="5" fill={cara === 'dormida' ? '#94a3b8' : '#f59e0b'} />
      <rect x="9" y="58" width="13" height="22" rx="5" fill="#334155" />
      <rect x="74" y="58" width="13" height="22" rx="5" fill="#334155" />
      <rect x="18" y="28" width="60" height="50" rx="12" fill="#1e293b" />
      <rect x="24" y="34" width="48" height="26" rx="7" fill={pantalla} />
      {cara === 'neutra' && <><circle cx="38" cy="47" r="4.5" fill="#fff" /><circle cx="58" cy="47" r="4.5" fill="#fff" /></>}
      {cara === 'feliz' && <><path d="M33 48q5-8 10 0M53 48q5-8 10 0" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" /></>}
      {cara === 'enojada' && <><path d="M32 41l11 5M64 41l-11 5" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /><circle cx="39" cy="51" r="3" fill="#fff" /><circle cx="57" cy="51" r="3" fill="#fff" /></>}
      {cara === 'dormida' && <path d="M33 48h10M53 48h10" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />}
      {cara === 'feliz'
        ? <path d="M38 67q10 7 20 0" stroke="#94a3b8" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        : cara === 'enojada'
          ? <path d="M38 70q10-6 20 0" stroke="#94a3b8" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          : <rect x="36" y="66" width="24" height="5" rx="2.5" fill="#64748b" />}
    </svg>
  )
}

function Rover({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 96 96" width="100%" height="100%" aria-hidden>
      <ellipse cx="48" cy="80" rx="34" ry="4" fill="#0f172a" opacity=".14" />
      <path d="M12 58q0-8 8-8h8l8-16q2-4 7-4h18q5 0 7 4l6 16h4q8 0 8 8v10H12z" fill={color} />
      <path d="M40 36h8v14H33zM54 36h8l5 14H54z" fill="#e0f2fe" />
      <rect x="12" y="62" width="74" height="6" fill="#0f172a" opacity=".2" />
      <circle cx="30" cy="70" r="10" fill="#1e293b" /><circle cx="30" cy="70" r="4" fill="#94a3b8" />
      <circle cx="68" cy="70" r="10" fill="#1e293b" /><circle cx="68" cy="70" r="4" fill="#94a3b8" />
      <rect x="80" y="54" width="6" height="5" rx="2" fill="#fde047" />
    </svg>
  )
}

function Dron() {
  return (
    <svg viewBox="0 0 96 96" width="100%" height="100%" aria-hidden>
      <path d="M28 28l40 40M68 28L28 68" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
      {[[24, 24], [72, 24], [24, 72], [72, 72]].map(([x, y]) => (
        <g key={`${x}-${y}`}><circle cx={x} cy={y} r="15" fill="#0ea5e9" opacity=".22" /><circle cx={x} cy={y} r="15" fill="none" stroke="#0284c7" strokeWidth="2" /><circle cx={x} cy={y} r="4" fill="#1e293b" /></g>
      ))}
      <rect x="34" y="34" width="28" height="28" rx="8" fill="#1e293b" />
      <circle cx="48" cy="48" r="6" fill="#0ea5e9" /><circle cx="48" cy="48" r="2.5" fill="#fff" />
    </svg>
  )
}

function Globo() {
  return (
    <svg viewBox="0 0 96 96" width="100%" height="100%" aria-hidden>
      <path d="M48 70q-3 10 2 20" stroke="#64748b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M48 8c15 0 25 12 25 28S58 70 48 70 23 52 23 36 33 8 48 8z" fill="#dc2626" />
      <path d="M38 20q-7 6-7 16" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".55" />
      <path d="M44 69h8l2 6H42z" fill="#b91c1c" />
    </svg>
  )
}

const PROPIOS: Record<string, () => ReactNode> = {
  '🚗': () => <Rover color="#2563eb" />, '🚕': () => <Rover color="#d97706" />, '🚙': () => <Rover color="#15803d" />,
  '🛸': () => <Dron />, '🚁': () => <Dron />, '🎈': () => <Globo />,
}

/** ¿Este disfraz tiene dibujo propio? (si no, se ve como emoji) */
export function tieneDibujo(valor: string) {
  const v = sin(valor)
  return v in CARAS || v in PROPIOS || v in LUCES || v in FICHAS
}

/** Dibujo del disfraz, de `px` de lado; `null` si ese emoji no tiene dibujo. */
export function Dibujo({ valor, px }: { valor: string; px: number }): ReactNode {
  const v = sin(valor)
  const lado = Math.round(px * 1.3)
  const caja = { width: lado, height: lado, display: 'block', flex: 'none' } as const
  if (v in CARAS) return <span style={caja}><Robot cara={CARAS[v]} /></span>
  if (v in PROPIOS) return <span style={caja}>{PROPIOS[v]()}</span>
  if (v in LUCES) {
    const c = LUCES[v]
    return <span style={{ ...caja, borderRadius: '50%', background: `radial-gradient(circle at 34% 30%, #fff 0 8%, ${c} 38%, color-mix(in srgb, ${c} 62%, #0f172a) 100%)`, boxShadow: `0 0 ${Math.round(lado / 5)}px color-mix(in srgb, ${c} 55%, transparent), inset 0 0 0 ${Math.max(1, Math.round(lado / 22))}px rgba(15,23,42,.18)` }} />
  }
  const f = FICHAS[v]
  if (!f) return null
  const [Icono, color] = f
  return (
    <span style={{ ...caja, display: 'grid', placeItems: 'center', borderRadius: '28%', background: `linear-gradient(160deg, color-mix(in srgb, ${color} 86%, #fff), color-mix(in srgb, ${color} 78%, #0f172a))`, boxShadow: `0 ${Math.max(1, Math.round(lado / 16))}px ${Math.round(lado / 6)}px rgba(15,23,42,.22), inset 0 0 0 ${Math.max(1, Math.round(lado / 26))}px rgba(255,255,255,.28)` }}>
      <Icono color="#fff" strokeWidth={2.2} style={{ width: '58%', height: '58%' }} />
    </span>
  )
}

/** Biblioteca de personajes: todos tienen dibujo. */
export const BIBLIOTECA: { grupo: string; items: [string, string][] }[] = [
  { grupo: 'Robots y vehículos', items: [['🤖', 'Robot'], ['😀', 'Robot contento'], ['😠', 'Robot enojado'], ['😴', 'Robot dormido'], ['🛸', 'Dron'], ['🚗', 'Rover azul'], ['🚕', 'Rover naranja'], ['🚙', 'Rover verde'], ['🚀', 'Cohete'], ['✈️', 'Avión'], ['🚌', 'Bus'], ['🚂', 'Tren'], ['🚲', 'Bicicleta'], ['⛵', 'Velero'], ['🚜', 'Tractor']] },
  { grupo: 'Personas y manos', items: [['🧒', 'Persona'], ['👧', 'Persona 2'], ['🧑‍🚀', 'Astronauta'], ['✊', 'Piedra'], ['✋', 'Papel'], ['✌️', 'Tijera'], ['🖐️', 'Mano'], ['👍', 'Bien'], ['👎', 'Mal']] },
  { grupo: 'Señales y sensores', items: [['🟢', 'Luz verde'], ['🔴', 'Luz roja'], ['🟡', 'Luz amarilla'], ['🔵', 'Luz azul'], ['🟣', 'Luz morada'], ['🎯', 'Meta'], ['🚩', 'Bandera'], ['✅', 'Correcto'], ['❌', 'Incorrecto'], ['❓', 'Pregunta'], ['📷', 'Cámara'], ['📡', 'Radar'], ['🔋', 'Batería'], ['📦', 'Caja'], ['🗑️', 'Tacho'], ['♻️', 'Reciclar'], ['❤️', 'Corazón']] },
  { grupo: 'Objetos', items: [['⭐', 'Estrella'], ['🌟', 'Destello'], ['💎', 'Diamante'], ['🔑', 'Llave'], ['💡', 'Foco'], ['🔥', 'Fuego'], ['🎁', 'Regalo'], ['🎈', 'Globo'], ['⚽', 'Balón'], ['🏀', 'Pelota'], ['🍎', 'Manzana'], ['🍌', 'Banana'], ['🍕', 'Pizza'], ['✏️', 'Lápiz'], ['🖍️', 'Marcador'], ['🎩', 'Birrete'], ['👑', 'Corona'], ['🧢', 'Casco']] },
  { grupo: 'Naturaleza', items: [['☀️', 'Sol'], ['🌙', 'Luna'], ['☁️', 'Nube'], ['🌳', 'Árbol'], ['🏠', 'Casa'], ['🏰', 'Castillo'], ['🐶', 'Perro'], ['🐱', 'Gato'], ['🐰', 'Conejo'], ['🦅', 'Cóndor'], ['🦉', 'Búho'], ['🐧', 'Pingüino'], ['🐟', 'Pez'], ['🐢', 'Tortuga'], ['🐝', 'Abeja'], ['🐛', 'Oruga']] },
]
