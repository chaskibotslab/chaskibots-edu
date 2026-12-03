'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useAuth } from './AuthProvider'
import {
  ExternalLink, Puzzle, Cat, Gamepad2, Zap, CircuitBoard, Code, Terminal,
  Cpu, Bot, Cog, Eye, Box, GitBranch, Network, Joystick, Wrench, Sparkles,
  Loader2, AlertCircle, RefreshCw, Shield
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

  return (
    <div className="max-w-6xl mx-auto">
      {/* Category Tabs */}
      <div className="flex gap-2 justify-center mb-4 flex-wrap">
        {categories.map((cat) => {
          const Icon = cat.icon
          const hasSimulators = simulators.some(s => (s.category || 'bloques') === cat.id)
          if (!hasSimulators) return null
          
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id)
                const firstInCategory = simulators.find(s => (s.category || 'bloques') === cat.id)
                if (firstInCategory) setActiveSimulator(firstInCategory)
              }}
              className={`px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all ${
                activeCategory === cat.id 
                  ? 'bg-chaski-primary text-white shadow-md shadow-chaski-primary/25' 
                  : 'bg-white text-slate-600 hover:bg-chaski-primary/10 hover:text-chaski-primary border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {cat.name}
            </button>
          )
        })}
      </div>

      {/* Simulator Tabs within Category */}
      <div className="flex gap-2 justify-center mb-6 flex-wrap">
        {filteredSimulators.map((sim) => {
          const Icon = getIcon(sim.icon)
          return (
            <button
              key={sim.id}
              onClick={() => setActiveSimulator(sim)}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs font-semibold transition-all ${
                activeSimulator?.id === sim.id 
                  ? 'bg-chaski-primary text-white shadow-md shadow-chaski-primary/25 border border-chaski-primary' 
                  : 'bg-white text-slate-600 hover:bg-chaski-primary/10 hover:text-chaski-primary border border-slate-200'
              }`}
            >
              <Icon className="w-3 h-3" />
              {sim.name}
            </button>
          )
        })}
      </div>

      {/* Active Simulator Panel */}
      {activeSimulator?.id === 'chaskiblocks-ia' ? (
        <div style={{ height: 'clamp(560px, calc(100vh - 120px), 860px)' }}>
          <ChaskiBlocksIA />
        </div>
      ) : activeSimulator?.id === 'chaskiblocks' ? (
        <div className="h-[700px]">
          <BlocklyEditor userId={user?.id} userName={user?.name} />
        </div>
      ) : activeSimulator && INTERNAL_TOOL_IDS.includes(activeSimulator.id) ? (
        <div>
          {activeSimulator.id === 'python-ide' && <PythonIDE toolMode={!!levelId} />}
          {activeSimulator.id === 'hacking-terminal' && <HackingTerminal levelId={levelId || ''} userId={user?.id} userName={user?.name} toolMode={!!levelId} />}
          {activeSimulator.id === 'linux-terminal' && <LinuxTerminal levelId={levelId || ''} userId={user?.id} toolMode={!!levelId} />}
          {activeSimulator.id === 'roblox-editor' && <RobloxEditor levelId={levelId || ''} />}
          {activeSimulator.id === 'ai-terminal' && <AITerminal levelId={levelId || ''} userId={user?.id} userName={user?.name} toolMode={!!levelId} />}
          {activeSimulator.id === 'ai-lab' && <AILab />}
          {activeSimulator.id === 'cad-lab' && <CADLab />}
          {activeSimulator.id === 'lego-ev3' && <div style={{ height: 'clamp(560px, calc(100vh - 160px), 820px)' }}><LegoEV3 /></div>}
          {activeSimulator.id === 'lego-wedo' && <div style={{ height: 'clamp(560px, calc(100vh - 160px), 820px)' }}><LegoWeDo /></div>}
          {activeSimulator.id === 'microbit' && <div style={{ height: 'clamp(560px, calc(100vh - 160px), 860px)' }}><MicrobitLab /></div>}
        </div>
      ) : activeSimulator ? (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xl shadow-chaski-primary/5">
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-chaski-primary/5 to-chaski-primary/5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-chaski-primary to-chaski-primary flex items-center justify-center shadow-sm">
                {(() => {
                  const Icon = getIcon(activeSimulator.icon)
                  return <Icon className="w-5 h-5 text-white" />
                })()}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800 leading-tight">{activeSimulator.name}</h3>
                <p className="text-slate-500 text-xs">{activeSimulator.description}</p>
              </div>
            </div>
            <a
              href={activeSimulator.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 border border-slate-200 rounded-lg hover:border-chaski-primary/40 hover:text-chaski-primary transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Abrir externo
            </a>
          </div>

          {/* Iframe embebido — tamaño principal */}
          <div className="relative bg-slate-50">
            <iframe
              src={activeSimulator.url}
              className="w-full border-0"
              style={{ height: 'min(680px, 70vh)' }}
              title={activeSimulator.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals"
            />
          </div>

          {/* Footer tip */}
          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Sparkles className="w-4 h-4 text-chaski-primary" />
              <span>Practica lo aprendido en las lecciones usando este simulador</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-600">
          Selecciona un simulador para comenzar
        </div>
      )}
    </div>
  )
}
