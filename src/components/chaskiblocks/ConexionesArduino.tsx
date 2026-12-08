'use client'

/**
 * Panel «Conexiones» de ChaskiBlocks Robótica: se elige un componente y se ven los cables
 * (animados, uno por uno) entre ese componente y el Arduino. Los pines son los mismos que
 * traen por defecto los bloques, para que el programa cargado funcione sin cambiar nada.
 */
import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'

type Pin = '13' | '12' | '11' | '10' | '9' | '8' | '6' | '5' | '3' | '2' | '5V' | 'GND'
interface Cable { de: string; a: Pin; color: string; nota?: string }
interface Componente { id: string; nombre: string; emoji: string; bloque: string; cables: Cable[]; aviso?: string; extra?: string }

const ROJO = '#dc2626', NEGRO = '#1f2937', AMARILLO = '#d97706', VERDE = '#16a34a', AZUL = '#2563eb', MORADO = '#7c3aed'

const COMPONENTES: Componente[] = [
  {
    id: 'led', nombre: 'LED', emoji: '💡', bloque: '«encender LED en pin 13»',
    cables: [
      { de: 'Pata larga (+)', a: '13', color: AMARILLO, nota: 'con una resistencia de 220 Ω en medio' },
      { de: 'Pata corta (−)', a: 'GND', color: NEGRO },
    ],
    extra: 'El pin 13 también enciende el LED pequeño que ya viene en la placa: puedes probar el programa sin conectar nada.',
  },
  {
    id: 'ultra', nombre: 'Sensor ultrasónico', emoji: '🦇', bloque: '«distancia ultrasónico trig 9 echo 10»',
    cables: [
      { de: 'VCC', a: '5V', color: ROJO },
      { de: 'Trig', a: '9', color: AZUL },
      { de: 'Echo', a: '10', color: VERDE },
      { de: 'GND', a: 'GND', color: NEGRO },
    ],
    aviso: 'Si tu robot también usa motores (pines 5, 6, 9 y 10), cambia el bloque a Trig 11 y Echo 12 y mueve esos dos cables.',
  },
  {
    id: 'ir', nombre: 'Sensor infrarrojo', emoji: '👁️', bloque: '«sensor IR en pin 2»',
    cables: [
      { de: 'VCC', a: '5V', color: ROJO },
      { de: 'OUT', a: '2', color: MORADO },
      { de: 'GND', a: 'GND', color: NEGRO },
    ],
    extra: 'Gira el tornillito azul del sensor hasta que su luz cambie justo cuando acercas la mano.',
  },
  {
    id: 'servo', nombre: 'Servomotor', emoji: '🦾', bloque: '«mover servo en pin 9»',
    cables: [
      { de: 'Naranja (señal)', a: '9', color: AMARILLO },
      { de: 'Rojo (+)', a: '5V', color: ROJO },
      { de: 'Marrón (−)', a: 'GND', color: NEGRO },
    ],
    aviso: 'Si tu robot también usa motores, cambia el bloque al pin 3: el servo y los motores no pueden compartir los pines 9 y 10.',
  },
  {
    id: 'zumbador', nombre: 'Zumbador', emoji: '🔊', bloque: '«tocar tono en pin 8»',
    cables: [
      { de: 'Pata larga (+)', a: '8', color: AZUL },
      { de: 'Pata corta (−)', a: 'GND', color: NEGRO },
    ],
  },
  {
    id: 'motores', nombre: 'Motores (puente H L298N)', emoji: '⚙️', bloque: '«avanzar», «girar», «motor A / B»',
    cables: [
      { de: 'IN1', a: '5', color: AMARILLO, nota: 'motor A' },
      { de: 'IN2', a: '6', color: VERDE, nota: 'motor A' },
      { de: 'IN3', a: '9', color: AZUL, nota: 'motor B' },
      { de: 'IN4', a: '10', color: MORADO, nota: 'motor B' },
      { de: 'GND', a: 'GND', color: NEGRO, nota: 'también al negativo de las pilas' },
    ],
    aviso: 'Los motores se alimentan con sus propias pilas, conectadas al borne de 12 V del puente H. Nunca los conectes directo al Arduino.',
    extra: 'Cada motor va a un par de bornes azules del puente H (OUT1–OUT2 y OUT3–OUT4). Si una rueda gira al revés, intercambia sus dos cables.',
  },
]

// Pines del Arduino que se dibujan, de arriba hacia abajo
const PINES: Pin[] = ['13', '12', '11', '10', '9', '8', '6', '5', '3', '2', '5V', 'GND']
const Y0 = 46, PASO = 23
const yPin = (p: Pin) => Y0 + PINES.indexOf(p) * PASO
const X_PLACA = 132, X_COMP = 268

export default function ConexionesArduino({ placa }: { placa: 'uno' | 'nano' }) {
  const [id, setId] = useState(COMPONENTES[0].id)
  const [activo, setActivo] = useState<number | null>(null)
  const comp = COMPONENTES.find(c => c.id === id) || COMPONENTES[0]
  const n = comp.cables.length
  const yTerminal = (i: number) => 180 + (i - (n - 1) / 2) * 46

  return (
    <div className="flex flex-1 flex-col overflow-auto bg-white">
      <style>{`
        @keyframes cb-cable { from { stroke-dashoffset: 400; } to { stroke-dashoffset: 0; } }
        @keyframes cb-flujo { to { stroke-dashoffset: -28; } }
        .cb-cable { stroke-dasharray: 400; animation: cb-cable 0.9s ease-out backwards; }
        .cb-flujo { stroke-dasharray: 4 10; animation: cb-flujo 1.1s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .cb-cable, .cb-flujo { animation: none; } .cb-flujo { display: none; } }
      `}</style>

      <div className="flex flex-wrap gap-1.5 border-b border-gray-200 p-2">
        {COMPONENTES.map(c => (
          <button key={c.id} onClick={() => { setId(c.id); setActivo(null) }}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${c.id === id ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            {c.emoji} {c.nombre}
          </button>
        ))}
      </div>

      <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>Desconecta el cable USB antes de mover cables. Cuando todo esté conectado, vuelve a enchufarlo.</span>
      </div>

      <svg key={comp.id} viewBox="0 0 400 350" className="w-full" role="img" aria-label={`Conexión de ${comp.nombre} al Arduino`}>
        {/* Placa */}
        <rect x="18" y="20" width="114" height="310" rx="10" fill="#0e7490" />
        <rect x="18" y="20" width="114" height="310" rx="10" fill="none" stroke="#155e75" strokeWidth="2" />
        <rect x="30" y="8" width="34" height="26" rx="3" fill="#9ca3af" />
        <text x="62" y="170" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ecfeff" transform="rotate(-90 62 170)">{placa === 'uno' ? 'ARDUINO UNO' : 'ARDUINO NANO'}</text>
        {PINES.map(p => {
          const usado = comp.cables.some(c => c.a === p)
          return (
            <g key={p} opacity={usado ? 1 : 0.45}>
              <rect x={X_PLACA - 12} y={yPin(p) - 6} width="12" height="12" rx="2" fill={usado ? '#fde68a' : '#164e63'} stroke="#083344" />
              <text x={X_PLACA - 17} y={yPin(p) + 4} textAnchor="end" fontSize="11" fontWeight={usado ? 700 : 500} fill="#ecfeff">{p}</text>
            </g>
          )
        })}

        {/* Componente */}
        <rect x={X_COMP} y={yTerminal(0) - 34} width="118" height={(n - 1) * 46 + 68} rx="10" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
        <text x={X_COMP + 92} y={180} textAnchor="middle" fontSize="30">{comp.emoji}</text>
        {comp.cables.map((c, i) => (
          <g key={c.de}>
            <rect x={X_COMP} y={yTerminal(i) - 6} width="12" height="12" rx="2" fill={c.color} />
            <text x={X_COMP + 17} y={yTerminal(i) + 4} fontSize="10" fontWeight="600" fill="#334155">{c.de.split(' (')[0]}</text>
          </g>
        ))}

        {/* Cables */}
        {comp.cables.map((c, i) => {
          const y1 = yPin(c.a), y2 = yTerminal(i)
          const d = `M ${X_PLACA} ${y1} C ${X_PLACA + 70} ${y1}, ${X_COMP - 70} ${y2}, ${X_COMP} ${y2}`
          const tenue = activo !== null && activo !== i
          return (
            <g key={c.de} opacity={tenue ? 0.18 : 1} style={{ transition: 'opacity 0.2s' }}>
              <path d={d} fill="none" stroke={c.color} strokeWidth="4" strokeLinecap="round" className="cb-cable" style={{ animationDelay: `${i * 0.35}s` }} />
              <path d={d} fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" className="cb-flujo" style={{ animationDelay: `${i * 0.35 + 0.9}s` }} />
            </g>
          )
        })}
      </svg>

      <ol className="space-y-1 px-3 pb-2 text-xs text-gray-800">
        {comp.cables.map((c, i) => (
          <li key={c.de} onMouseEnter={() => setActivo(i)} onMouseLeave={() => setActivo(null)} onFocus={() => setActivo(i)} onBlur={() => setActivo(null)} tabIndex={0}
            className="flex cursor-default items-center gap-2 rounded-md px-2 py-1 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none">
            <span className="h-2.5 w-5 shrink-0 rounded-full" style={{ background: c.color }} />
            <span><b>{c.de}</b> → pin <b>{c.a}</b>{c.nota ? <span className="text-gray-500"> ({c.nota})</span> : null}</span>
          </li>
        ))}
      </ol>

      <div className="space-y-1.5 border-t border-gray-200 px-3 py-2 text-xs">
        <p className="text-gray-600">Bloque que lo usa: <b className="text-gray-900">{comp.bloque}</b></p>
        {comp.aviso && <p className="rounded-md bg-amber-50 px-2 py-1.5 text-amber-900">{comp.aviso}</p>}
        {comp.extra && <p className="text-gray-600">{comp.extra}</p>}
      </div>
    </div>
  )
}
