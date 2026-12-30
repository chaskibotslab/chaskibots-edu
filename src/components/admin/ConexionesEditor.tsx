'use client'

import { Plus, Trash2 } from 'lucide-react'
import WiringDiagram from '@/components/WiringDiagram'
import { pinoutForConnections } from '@/lib/boardPinouts'
import type { KitFichaConexion } from '@/components/KitFichaContent'

const CAMPO = 'w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-chaski-primary focus:ring-2 focus:ring-chaski-primary/10'

// Tabla de conexiones de un proyecto. El diagrama se dibuja solo a partir de ella.
export default function ConexionesEditor({ id, conexiones, boardName, onChange, onQuitar }: {
  id: string
  conexiones: KitFichaConexion[]
  boardName?: string | null
  onChange: (c: KitFichaConexion[]) => void
  onQuitar: (i: number) => void
}) {
  const poner = (i: number, campo: keyof KitFichaConexion, valor: string) =>
    onChange(conexiones.map((c, j) => (j === i ? { ...c, [campo]: valor } : c)))
  const placa = pinoutForConnections(boardName, conexiones.map(c => c.pinPlaca || ''))
  const pines = Array.from(new Set([...placa.left, ...placa.right]))
  const completas = conexiones.filter(c => c.componente.trim() && c.pinPlaca?.trim()).map(c => ({ ...c, pinComponente: c.pinComponente || '' }))

  return (
    <div className="space-y-3">
      {conexiones.length > 0 && (
        <div className="hidden sm:grid grid-cols-[1.3fr_1fr_1fr_1.3fr_2rem] gap-2 text-[11px] font-semibold text-slate-500">
          <span>Componente</span><span>Pata del componente</span><span>Pin de la placa</span><span>Nota</span><span />
        </div>
      )}
      <datalist id={`pines-${id}`}>{pines.map(p => <option key={p} value={p} />)}</datalist>
      {conexiones.map((c, i) => (
        <div key={i} className="grid grid-cols-2 sm:grid-cols-[1.3fr_1fr_1fr_1.3fr_2rem] gap-2 items-center">
          <input aria-label="Componente" placeholder="LED rojo" value={c.componente} onChange={e => poner(i, 'componente', e.target.value)} className={CAMPO} />
          <input aria-label="Pata del componente" placeholder="Pata larga (+)" value={c.pinComponente || ''} onChange={e => poner(i, 'pinComponente', e.target.value)} className={CAMPO} />
          <input aria-label="Pin de la placa" placeholder="D9" list={`pines-${id}`} value={c.pinPlaca || ''} onChange={e => poner(i, 'pinPlaca', e.target.value)} className={CAMPO} />
          <input aria-label="Nota" placeholder="Nota (opcional)" value={c.nota || ''} onChange={e => poner(i, 'nota', e.target.value)} className={CAMPO} />
          <button type="button" onClick={() => onQuitar(i)} title="Quitar conexión" className="p-1.5 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 justify-self-start">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...conexiones, { componente: conexiones.at(-1)?.componente || '', pinComponente: '', pinPlaca: '', nota: null }])}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-chaski-primary hover:opacity-80">
        <Plus className="w-4 h-4" /> Agregar conexión
      </button>
      {completas.length > 0 && (
        <div className="border border-slate-200 rounded-xl p-3 bg-white overflow-x-auto">
          <WiringDiagram boardName={boardName} conexiones={completas} />
        </div>
      )}
    </div>
  )
}
