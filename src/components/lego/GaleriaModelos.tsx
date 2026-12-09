'use client'

/**
 * Galería de modelos para armar (LEGO EV3 y WeDo 2.0): título grande, tarjetas amplias con la
 * imagen real del modelo y tres acciones claras.
 */
import { useEffect, useState } from 'react'
import { Hammer, Hand, Loader2, Play } from 'lucide-react'
import { miniatura } from './miniaturas'

export interface TarjetaModelo {
  id: string
  nombre: string
  descripcion: string
  equipo: string
  archivo: string
  pasos: number
  /** Clases de programación que tiene el modelo (0 = no se muestra). */
  clases: number
  /** Se puede programar en el simulador. */
  programable: boolean
}

interface Props {
  marca: string
  titulo: string
  ayuda: string
  color: string
  modelos: TarjetaModelo[]
  onVer: (id: string) => void
  onConstruir?: (id: string) => void
  onProgramar?: (id: string) => void
}

function Tarjeta({ m, color, onVer, onConstruir, onProgramar }: { m: TarjetaModelo; color: string; onVer: () => void; onConstruir?: () => void; onProgramar?: () => void }) {
  const [foto, setFoto] = useState('')
  useEffect(() => {
    let vivo = true
    miniatura(m.archivo).then(u => { if (vivo) setFoto(u) }).catch(() => { /* queda el indicador de carga */ })
    return () => { vivo = false }
  }, [m.archivo])
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <button onClick={onVer} title="Ver cómo se arma" className="relative grid aspect-[4/3] w-full place-items-center bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {foto ? <img src={foto} alt={m.nombre} className="h-full w-full object-contain p-3 transition group-hover:scale-[1.03]" /> : <Loader2 className="h-7 w-7 animate-spin text-slate-300" />}
        <span className="absolute left-3 top-3 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800">{m.pasos} pasos</span>
        {m.clases > 0 && <span className="absolute right-3 top-3 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-extrabold text-slate-700">{m.clases} {m.clases === 1 ? 'clase' : 'clases'}</span>}
      </button>
      <div className="flex flex-1 flex-col gap-2 border-t border-slate-100 p-5">
        <h3 className="text-xl font-black tracking-tight text-slate-900">{m.nombre}</h3>
        <p className="text-sm leading-relaxed text-slate-600">{m.descripcion}</p>
        <p className="text-xs font-semibold text-slate-400">{m.equipo}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <button onClick={onVer} className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white hover:brightness-95" style={{ background: color }}><Hammer className="h-4 w-4" /> Paso a paso</button>
          {onConstruir && <button onClick={onConstruir} className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-extrabold text-slate-700 hover:bg-slate-50"><Hand className="h-4 w-4" /> Armarlo yo</button>}
          {m.programable && onProgramar && <button onClick={onProgramar} className="flex items-center gap-1.5 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm font-extrabold text-green-700 hover:bg-green-100"><Play className="h-4 w-4" /> Programar</button>}
        </div>
      </div>
    </article>
  )
}

export default function GaleriaModelos({ marca, titulo, ayuda, color, modelos, onVer, onConstruir, onProgramar }: Props) {
  const pasos = modelos.reduce((n, m) => n + m.pasos, 0)
  const clases = modelos.reduce((n, m) => n + m.clases, 0)
  const chip = 'rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700'
  return (
    <div className="h-full min-h-[520px] overflow-y-auto bg-[#f2f7f8] text-slate-900">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700">{marca} · aprende y construye</p>
        <h2 className="mt-2 text-4xl font-black leading-none tracking-tight text-emerald-950 sm:text-5xl">{titulo}</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">{ayuda}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className={chip}>{modelos.length} modelos</span>
          <span className={chip}>{pasos} pasos de armado</span>
          {clases > 0 && <span className={chip}>{clases} clases de programación</span>}
          <span className={chip}>Modelos giratorios 360°</span>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {modelos.map(m => (
            <Tarjeta key={m.id} m={m} color={color} onVer={() => onVer(m.id)}
              onConstruir={onConstruir ? () => onConstruir(m.id) : undefined}
              onProgramar={onProgramar ? () => onProgramar(m.id) : undefined} />
          ))}
        </div>
      </div>
    </div>
  )
}
