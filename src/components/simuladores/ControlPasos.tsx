'use client'

/** Ritmo del programa en los simuladores de bloques: normal, lento o bloque por bloque. */
import { useEffect, useRef, useState } from 'react'
import { StepForward } from 'lucide-react'
import { masInternos, type PasosBloques, type Ritmo } from '@/lib/pasosBloques'

const RITMOS: { id: Ritmo; nombre: string; ayuda: string }[] = [
  { id: 'normal', nombre: 'Normal', ayuda: 'El programa va a su velocidad' },
  { id: 'lento', nombre: 'Lento', ayuda: 'Una pausa corta antes de cada bloque' },
  { id: 'pasos', nombre: 'Paso a paso', ayuda: 'El programa espera a que pulses «Siguiente»' },
]

interface Props {
  pasos: PasosBloques
  corriendo: boolean
  /** Editor donde se resaltan los bloques. */
  espacio: () => any
  /** Nombre de un bloque que no está en ese editor (íconos, otro personaje). */
  nombreDe?: (id: string) => string | null
  /** Bloques en marcha, para los editores que no son Blockly. */
  onActivos?: (ids: string[]) => void
  /** Con un robot real conectado no se puede congelar el mundo. */
  bloqueado?: string
}

export default function ControlPasos({ pasos, corriendo, espacio, nombreDe, onActivos, bloqueado }: Props) {
  const [ritmo, setRitmo] = useState<Ritmo>(pasos.ritmo)
  const [v, setV] = useState({ cuenta: 0, espera: false, texto: '' })
  const ayudas = useRef({ espacio, nombreDe, onActivos })
  ayudas.current = { espacio, nombreDe, onActivos }

  const elegir = (r: Ritmo) => { pasos.ritmo = r; setRitmo(r) }
  useEffect(() => { if (bloqueado) { pasos.ritmo = 'normal'; setRitmo('normal') } }, [bloqueado, pasos])

  useEffect(() => {
    if (!corriendo) return
    let marcados: Element[] = []
    let previo = ''
    const pintar = (lista: Element[]) => {
      for (const e of marcados) if (!lista.includes(e)) e.classList.remove('bloque-en-marcha')
      for (const e of lista) e.classList.add('bloque-en-marcha')
      marcados = lista
    }
    const reloj = setInterval(() => {
      const { espacio, nombreDe, onActivos } = ayudas.current
      const ids = pasos.activos()
      const ws = espacio()
      pintar(masInternos(ws, ids).map(b => b.getSvgRoot?.()).filter(Boolean))
      const clave = ids.join()
      if (clave !== previo) { previo = clave; onActivos?.(ids) }
      const quien = pasos.esperando
      const nombres = quien.map(id => nombreDe?.(id) ?? ws?.getBlockById(id)?.toString(60) ?? null).filter(Boolean)
      const texto = nombres.length > 1 ? `${nombres[0]} (y ${nombres.length - 1} más)` : nombres[0] || ''
      setV(a => (a.cuenta === pasos.cuenta && a.espera === quien.length > 0 && a.texto === texto ? a : { cuenta: pasos.cuenta, espera: quien.length > 0, texto }))
    }, 60)
    return () => { clearInterval(reloj); pintar([]); ayudas.current.onActivos?.([]) }
  }, [corriendo, pasos])

  return (
    <div className="flex w-full flex-wrap items-center gap-1.5">
      <div role="group" aria-label="Ritmo del programa" className="flex overflow-hidden rounded-lg bg-white ring-1 ring-slate-300">
        {RITMOS.map(r => (
          <button key={r.id} onClick={() => elegir(r.id)} disabled={!!bloqueado} aria-pressed={ritmo === r.id} title={bloqueado || r.ayuda}
            className={`px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${ritmo === r.id ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{r.nombre}</button>
        ))}
      </div>
      {ritmo === 'pasos' && (
        <button onClick={() => pasos.siguiente()} disabled={!corriendo || !v.espera}
          className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-white transition-transform duration-150 active:scale-[0.97] disabled:opacity-40">
          <StepForward className="h-3.5 w-3.5" /> Siguiente
        </button>
      )}
      {ritmo === 'pasos' && (
        <p aria-live="polite" className="w-full min-w-0 truncate text-xs text-slate-600">
          {!corriendo ? 'Ejecuta el programa y avanza bloque por bloque.' : v.espera ? <>Bloque {v.cuenta}. Ahora sigue: <b className="text-slate-900">{v.texto || 'un bloque de otro personaje'}</b></> : 'El bloque resaltado está trabajando…'}
        </p>
      )}
      <style>{`
        .bloque-en-marcha > .blocklyPath { stroke: #facc15; stroke-width: 4px; filter: drop-shadow(0 0 5px rgba(250,204,21,.75)); }
      `}</style>
    </div>
  )
}
