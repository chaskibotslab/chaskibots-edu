'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { RANURA_SIMULADOR } from '@/hooks/useRanuraSimulador'
import dynamic from 'next/dynamic'
import { useAuth } from './AuthProvider'
import {
  ExternalLink, Puzzle, Cat, Gamepad2, Zap, CircuitBoard, Code, Terminal,
  Cpu, Bot, Cog, Eye, Box, GitBranch, Network, Joystick, Wrench, Sparkles,
  Loader2, AlertCircle, RefreshCw, Shield, ArrowLeft, Play
} from 'lucide-react'

const ChaskiBlocksIA = dynamic(() => import('./ChaskiBlocksIA'), { ssr: false })

const BlocklyEditor = dynamic(() => import('./BlocklyEditor'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[600px] bg-slate-50 rounded-xl">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-chaski-primary mx-auto mb-4"></div>
        <p className="text-slate-600">Cargando ChaskiBlocks...</p>
      </div>
    </div>
  )
})

// Herramientas internas del sitio, asignables por nivel/programa igual que
// cualquier simulador externo (a diferencia de ChaskiBlocks, que es fijo).
const PythonIDE = dynamic(() => import('./PythonIDE'), { ssr: false })
const HackingTerminal = dynamic(() => import('./activities/HackingTerminal'), { ssr: false })
const LinuxTerminal = dynamic(() => import('./activities/LinuxTerminal'), { ssr: false })
const RobloxEditor = dynamic(() => import('./activities/RobloxEditor'), { ssr: false })
const AITerminal = dynamic(() => import('./activities/AITerminal'), { ssr: false })
const AILab = dynamic(() => import('./AILab'), { ssr: false })
const CADLab = dynamic(() => import('./CADLab'), { ssr: false })
const LegoEV3 = dynamic(() => import('./lego/LegoEV3'), { ssr: false })
const LegoWeDo = dynamic(() => import('./lego/wedo/LegoWeDo'), { ssr: false })
const MicrobitLab = dynamic(() => import('./microbit/MicrobitLab'), { ssr: false })

const INTERNAL_TOOL_IDS = ['python-ide', 'hacking-terminal', 'linux-terminal', 'roblox-editor', 'ai-terminal', 'ai-lab', 'cad-lab', 'lego-ev3', 'lego-wedo', 'microbit']

interface Simulator {
  id: string
  name: string
  description: string
  icon: string
  url: string
  levels: string[]
  programs: string[]
  category?: string
  enabled: boolean
}

const categories = [
  { id: 'bloques', name: 'Bloques', icon: Puzzle },
  { id: 'python', name: 'Python', icon: Code },
  { id: 'micropython', name: 'MicroPython', icon: Cpu },
  { id: 'electronica', name: 'Electrónica', icon: Zap },
  { id: 'robotica', name: 'Robótica', icon: Bot },
  { id: 'ia', name: 'Inteligencia Artificial', icon: Eye },
  { id: 'hacking', name: 'Hacking', icon: Shield },
  { id: 'roblox', name: 'Roblox', icon: Gamepad2 },
  { id: 'cnc', name: 'CNC/Industrial', icon: Cog },
  { id: '3d', name: 'Diseño 3D', icon: Box },
  { id: 'logica', name: 'Lógica Digital', icon: GitBranch },
]

/** Fondo de la tarjeta de cada categoría. */
/** Simuladores con portada real (captura de su pantalla) en public/portadas/<id>.webp. */
const PORTADAS = new Set(['chaskiblocks', 'chaskiblocks-ia', 'lego-ev3', 'lego-wedo', 'microbit', 'ai-lab', 'ai-terminal', 'cad-lab', 'python-ide', 'hacking-terminal', 'linux-terminal', 'roblox-editor'])

/** Herramientas internas con tema claro (el resto son editores y terminales oscuros). */
const CLAROS = new Set(['ai-lab', 'cad-lab', 'lego-ev3', 'lego-wedo', 'microbit'])

const FONDOS: Record<string, string> = {
  bloques: 'linear-gradient(135deg,#f97316,#f59e0b)',
  python: 'linear-gradient(135deg,#2563eb,#06b6d4)',
  micropython: 'linear-gradient(135deg,#0f766e,#22c55e)',
  electronica: 'linear-gradient(135deg,#eab308,#f97316)',
  robotica: 'linear-gradient(135deg,#dc2626,#f97316)',
  ia: 'linear-gradient(135deg,#7c3aed,#ec4899)',
  hacking: 'linear-gradient(135deg,#0f172a,#16a34a)',
  roblox: 'linear-gradient(135deg,#334155,#ef4444)',
  cnc: 'linear-gradient(135deg,#475569,#0ea5e9)',
  '3d': 'linear-gradient(135deg,#0891b2,#6366f1)',
  logica: 'linear-gradient(135deg,#4f46e5,#0ea5e9)',
}

const iconMap: Record<string, any> = {
  puzzle: Puzzle,
  cat: Cat,
  gamepad: Gamepad2,
  gamepad2: Gamepad2,
  zap: Zap,
  circuitboard: CircuitBoard,
  code: Code,
  code2: Code,
  terminal: Terminal,
  cpu: Cpu,
  microchip: Cpu,
  bot: Bot,
  cog: Cog,
  eye: Eye,
  box: Box,
  boxes: Box,
  gitbranch: GitBranch,
  network: Network,
  joystick: Joystick,
  wrench: Wrench,
  sparkles: Sparkles,
  activity: Zap,
  cable: CircuitBoard,
  scissors: Cog,
}

const getIcon = (iconName: string) => {
  const normalized = iconName.toLowerCase().replace(/[^a-z0-9]/g, '')
  return iconMap[normalized] || Code
}

// ChaskiBlocks interno (siempre disponible)
const chaskiBlocks: Simulator = {
  id: 'chaskiblocks',
  name: 'ChaskiBlocks Robótica',
  description: 'Editor de bloques para robótica - ¡Exclusivo ChaskiBots!',
  url: '',
  icon: 'sparkles',
  category: 'bloques',
  levels: [],
  programs: [],
  enabled: true
}

// ChaskiBlocks IA interno: escenario con personaje y bloques de inteligencia artificial
const chaskiBlocksIA: Simulator = {
  id: 'chaskiblocks-ia',
  name: 'ChaskiBlocks IA (tipo Scratch)',
  description: 'Programa un personaje y enséñale con tu cámara y tu voz',
  url: '',
  icon: 'sparkles',
  category: 'bloques',
  levels: [],
  programs: [],
  enabled: true
}

// Laboratorios propios de ChaskiBots (no externos): se muestran en el hub como un simulador más.
const aiLab: Simulator = {
  id: 'ai-lab', name: 'Laboratorio de IA', description: 'Entrena un modelo con tu cámara, voz y visión — ¡hecho por ChaskiBots!',
  url: '', icon: 'eye', category: 'ia', levels: [], programs: [], enabled: true
}
const aiTerminal: Simulator = {
  id: 'ai-terminal', name: 'Terminal de IA (Python)', description: 'Programa inteligencia artificial con Python real: redes neuronales, OpenCV y más',
  url: '', icon: 'sparkles', category: 'ia', levels: [], programs: [], enabled: true
}
const cadLab: Simulator = {
  id: 'cad-lab', name: 'Laboratorio CAD 3D', description: 'Visor 3D, constructor paramétrico y texto a 3D',
  url: '', icon: 'box', category: '3d', levels: [], programs: [], enabled: true
}
const legoEV3: Simulator = {
  id: 'lego-ev3', name: 'LEGO EV3', description: 'Programa un robot EV3 por bloques y míralo en 3D — misiones + modo libre',
  url: '', icon: 'bot', category: 'robotica', levels: [], programs: [], enabled: true
}
// Orden de nuestras herramientas propias al inicio del hub.
const legoWeDo: Simulator = {
  id: 'lego-wedo', name: 'LEGO WeDo 2.0', description: 'Arma con piezas reales y programa por bloques a Milo, el ventilador, la compuerta y la alarma. Conecta un hub real por Bluetooth',
  url: '', icon: 'bot', category: 'robotica', levels: [], programs: [], enabled: true
}
const microbit: Simulator = {
  id: 'microbit', name: 'micro:bit', description: 'Programa una micro:bit por bloques: LEDs, botones, gestos, sensores y música — clases + modo libre, con el código en MicroPython',
  url: '', icon: 'cpu', category: 'bloques', levels: [], programs: [], enabled: true
}
const NUESTROS: Simulator[] = [chaskiBlocksIA, chaskiBlocks, microbit, aiLab, aiTerminal, cadLab, legoEV3, legoWeDo]

interface SimulatorTabsDynamicProps {
  levelId?: string
  programId?: string
}

export default function SimulatorTabsDynamic({ levelId, programId }: SimulatorTabsDynamicProps) {
  const { user } = useAuth()
  const [simulators, setSimulators] = useState<Simulator[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState('bloques')
  const [activeSimulator, setActiveSimulator] = useState<Simulator | null>(null)
  // Simulador abierto a pantalla completa (null = se ve la lista)
  const [abiertoId, setAbiertoId] = useState<string | null>(null)

  useEffect(() => {
    if (!abiertoId) return
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = antes }
  }, [abiertoId])

  useEffect(() => {
    loadSimulators()
  }, [levelId, programId])

  const loadSimulators = async () => {
    setLoading(true)
    setError(null)
    try {
      let url = '/api/simulators'
      const params = new URLSearchParams()
      if (levelId) params.append('levelId', levelId)
      if (programId) params.append('programId', programId)
      if (params.toString()) url += `?${params.toString()}`

      const response = await fetch(url)
      if (!response.ok) throw new Error('Error cargando simuladores')
      
      const data = await response.json()
      const list = Array.isArray(data) ? data : (Array.isArray(data.simulators) ? data.simulators : [])
      const enabledSimulators = list.filter((s: Simulator) => s.enabled)
      
      // Agregar ChaskiBlocks al inicio
      setSimulators([...NUESTROS, ...enabledSimulators])
      
      // Seleccionar el primero de la categoría activa
      const firstInCategory = [...NUESTROS, ...enabledSimulators].find(
        s => (s.category || 'bloques') === activeCategory
      )
      setActiveSimulator(firstInCategory || chaskiBlocksIA)
      // enlace directo: …?sim=lego-wedo abre ese simulador a pantalla completa
      const pedido = new URLSearchParams(window.location.search).get('sim')
      const directo = pedido ? [...NUESTROS, ...enabledSimulators].find(s => s.id === pedido) : undefined
      if (directo) { setActiveCategory(directo.category || 'bloques'); setActiveSimulator(directo); setAbiertoId(directo.id) }
    } catch (err) {
      console.error('Error loading simulators:', err)
      setError('No se pudieron cargar los simuladores')
      // Usar ChaskiBlocks como fallback
      setSimulators([...NUESTROS])
      setActiveSimulator(chaskiBlocksIA)
    }
    setLoading(false)
  }

  const filteredSimulators = simulators.filter(
    sim => (sim.category || 'bloques') === activeCategory
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-chaski-primary animate-spin" />
        <span className="ml-3 text-slate-600">Cargando simuladores...</span>
      </div>
    )
  }

  if (error && simulators.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
        <p className="text-slate-600 mb-4">{error}</p>
        <button
          onClick={loadSimulators}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-900 rounded-lg hover:bg-slate-200"
        >
          <RefreshCw className="w-4 h-4" />
          Reintentar
        </button>
      </div>
    )
  }

  const abierto = activeSimulator && abiertoId === activeSimulator.id ? activeSimulator : null

  return (
    <div className="mx-auto max-w-7xl">
      {/* Categorías */}
      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon
          const hasSimulators = simulators.some(s => (s.category || 'bloques') === cat.id)
          if (!hasSimulators) return null
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
                activeCategory === cat.id
                  ? 'bg-chaski-primary text-white shadow-md shadow-chaski-primary/25'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-chaski-primary/40 hover:text-chaski-primary'
              }`}
            >
              <Icon className="h-4 w-4" />
              {cat.name}
            </button>
          )
        })}
      </div>

      {/* Simuladores de la categoría: una tarjeta grande por cada uno */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSimulators.map((sim) => {
          const Icon = getIcon(sim.icon)
          const propio = NUESTROS.some(n => n.id === sim.id) || INTERNAL_TOOL_IDS.includes(sim.id)
          return (
            <button
              key={sim.id}
              onClick={() => { setActiveSimulator(sim); setAbiertoId(sim.id) }}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <div className="relative grid aspect-[40/21] place-items-center overflow-hidden border-b border-slate-200" style={{ background: FONDOS[sim.category || 'bloques'] || FONDOS.bloques }}>
                {PORTADAS.has(sim.id)
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={`/portadas/${sim.id}.webp`} alt={`Pantalla de ${sim.name}`} loading="lazy" className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]" />
                  : <Icon className="h-14 w-14 text-white drop-shadow transition group-hover:scale-110" />}
                {propio && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-slate-800">Hecho por ChaskiBots</span>}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <h3 className="text-xl font-black tracking-tight text-slate-900">{sim.name}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{sim.description}</p>
                <span className="mt-auto inline-flex w-max items-center gap-2 rounded-xl bg-chaski-primary px-4 py-2.5 text-sm font-extrabold text-white group-hover:brightness-95">
                  <Play className="h-4 w-4" /> Abrir simulador
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Simulador abierto: ocupa toda la pantalla */}
      {abierto && createPortal(
        <div className="fixed inset-0 z-[150] flex flex-col bg-white text-slate-900">
          <header className="flex h-12 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-3">
            <button onClick={() => setAbiertoId(null)} title="Volver a la lista de simuladores" className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50">
              <ArrowLeft className="h-4 w-4" /> Simuladores
            </button>
            <p className="min-w-0 truncate text-base font-black tracking-tight">{abierto.name}</p>
            {/* hueco para las pestañas propias del simulador (Armar / Construir / Programar…) */}
            <div id={RANURA_SIMULADOR} className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" />
            {abierto.url && (
              <a href={abierto.url} target="_blank" rel="noopener noreferrer" className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-bold text-slate-600 hover:border-chaski-primary/40 hover:text-chaski-primary">
                <ExternalLink className="h-4 w-4" /> Abrir en su web
              </a>
            )}
          </header>
          <div className={`min-h-0 flex-1 overflow-auto ${INTERNAL_TOOL_IDS.includes(abierto.id) && !CLAROS.has(abierto.id) ? 'bg-[#0b1020]' : 'bg-slate-50'}`}>
            {abierto.id === 'chaskiblocks-ia' ? <div className="h-full min-h-[560px]"><ChaskiBlocksIA /></div>
              : abierto.id === 'chaskiblocks' ? <div className="h-full min-h-[560px]"><BlocklyEditor userId={user?.id} userName={user?.name} /></div>
              : abierto.id === 'lego-ev3' ? <div className="h-full min-h-[560px]"><LegoEV3 /></div>
              : abierto.id === 'lego-wedo' ? <div className="h-full min-h-[560px]"><LegoWeDo /></div>
              : abierto.id === 'microbit' ? <div className="h-full min-h-[560px]"><MicrobitLab /></div>
              : INTERNAL_TOOL_IDS.includes(abierto.id) ? (
                <div className="mx-auto max-w-[1600px] p-3 sm:p-4">
                  {abierto.id === 'python-ide' && <PythonIDE toolMode={!!levelId} />}
                  {abierto.id === 'hacking-terminal' && <HackingTerminal levelId={levelId || ''} userId={user?.id} userName={user?.name} toolMode={!!levelId} />}
                  {abierto.id === 'linux-terminal' && <LinuxTerminal levelId={levelId || ''} userId={user?.id} toolMode={!!levelId} />}
                  {abierto.id === 'roblox-editor' && <RobloxEditor levelId={levelId || ''} />}
                  {abierto.id === 'ai-terminal' && <AITerminal levelId={levelId || ''} userId={user?.id} userName={user?.name} toolMode={!!levelId} />}
                  {abierto.id === 'ai-lab' && <AILab />}
                  {abierto.id === 'cad-lab' && <CADLab />}
                </div>
              ) : (
                <iframe
                  src={abierto.url}
                  className="h-full w-full border-0"
                  title={abierto.name}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals"
                />
              )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
