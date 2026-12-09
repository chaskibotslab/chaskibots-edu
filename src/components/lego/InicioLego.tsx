'use client'

/**
 * Pantalla de inicio de los simuladores LEGO (WeDo y EV3): el modelo en grande, un botón para
 * empezar, accesos a las clases y a los modelos y, abajo, «Mis proyectos» (programas guardados).
 */
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Check, GraduationCap, Hammer, Hand, ChevronRight, Loader2 } from 'lucide-react'
import { miniatura } from './miniaturas'
import { MiniPrograma } from './iconos/EditorIconos'
import type { KitIconos } from './iconos/nucleo'
import { borrarProyecto, cambiarProyecto, crearProyecto, haceCuanto, listarProyectos, type Proyecto } from './iconos/proyectos'

interface Props {
  marca: string
  /** Color de la marca y su tono oscuro. */
  color: [string, string]
  /** Modelo de la portada y los de las dos tarjetas (archivos LDraw). */
  portada: string
  fotoClases: string
  fotoModelos: string
  lema: string
  clases: number
  modelos: number
  kit: KitIconos
  claveProyectos: string
  onPrimerProyecto: () => void
  onClases: () => void
  onArmar: () => void
  onConstruir: () => void
  onProyecto: (id: string) => void
}

function Foto({ archivo, grande, className }: { archivo: string; grande?: boolean; className?: string }) {
  const [url, setUrl] = useState('')
  useEffect(() => { let vivo = true; miniatura(archivo, grande).then(u => { if (vivo) setUrl(u) }).catch(() => { /* sin foto */ }); return () => { vivo = false } }, [archivo, grande])
  return url
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={url} alt="" className={className} draggable={false} />
    : <span className={`grid place-items-center ${className}`}><Loader2 className="h-7 w-7 animate-spin text-slate-300" /></span>
}

export default function InicioLego(p: Props) {
  const [proyectos, setProyectos] = useState<Proyecto[]>([])
  const [editando, setEditando] = useState('')
  const [nombre, setNombre] = useState('')
  const [porBorrar, setPorBorrar] = useState('')
  const recargar = () => setProyectos(listarProyectos(p.claveProyectos))
  useEffect(recargar, [p.claveProyectos]) // eslint-disable-line react-hooks/exhaustive-deps

  const nuevo = () => p.onProyecto(crearProyecto(p.claveProyectos).id)
  const guardarNombre = (id: string) => { const n = nombre.trim().slice(0, 30); if (n) cambiarProyecto(p.claveProyectos, id, { nombre: n }); setEditando(''); recargar() }
  const tarjeta = 'group relative flex min-h-[150px] items-stretch overflow-hidden rounded-3xl text-left text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl'

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white">
      {/* Portada */}
      <div className="relative shrink-0 bg-[radial-gradient(circle,transparent_15px,#e9eef4_16px,#e9eef4_17.5px,transparent_18.5px)] [background-size:46px_46px]">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-5 py-8 lg:grid-cols-[1.05fr_1fr] lg:py-10">
          <div className="flex flex-col items-center rounded-[36px] bg-white/85 px-4 pb-6 pt-2">
            <Foto archivo={p.portada} grande className="h-[230px] w-full max-w-[460px] object-contain sm:h-[300px]" />
            <p className="mt-1 text-xl font-bold sm:text-2xl" style={{ color: p.color[1] }}>{p.lema}</p>
            <button
              onClick={p.onPrimerProyecto}
              className="mt-4 w-full max-w-[440px] rounded-2xl bg-green-600 px-6 py-4 text-2xl font-black text-white transition hover:bg-green-700 active:translate-y-1 sm:text-3xl"
              style={{ boxShadow: '0 7px 0 #166534' }}
            >
              Tu primer proyecto
            </button>
            <button onClick={p.onConstruir} className="mt-5 flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-extrabold text-slate-600 hover:bg-slate-100">
              <Hand className="h-4 w-4" /> Construir libre con las piezas <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-5">
            <button onClick={p.onClases} className={tarjeta} style={{ background: p.color[0] }}>
              <span className="flex min-w-0 flex-1 flex-col justify-between p-6">
                <span className="flex items-center gap-2 text-2xl font-black leading-tight sm:text-[28px]"><GraduationCap className="h-7 w-7 shrink-0" /> Proyectos de clase</span>
                <span className="mt-4 text-base font-bold text-white/95">{p.clases} clases guiadas: programa, prueba y gana la misión</span>
              </span>
              <span className="hidden w-[42%] shrink-0 items-center bg-white/95 sm:flex"><Foto archivo={p.fotoClases} className="h-[150px] w-full object-contain transition group-hover:scale-105" /></span>
            </button>
            <button onClick={p.onArmar} className={tarjeta} style={{ background: '#7ab800' }}>
              <span className="flex min-w-0 flex-1 flex-col justify-between p-6">
                <span className="flex items-center gap-2 text-2xl font-black leading-tight sm:text-[28px]"><Hammer className="h-7 w-7 shrink-0" /> Modelos para armar</span>
                <span className="mt-4 text-base font-bold text-white/95">{p.modelos} modelos paso a paso, con las piezas reales del kit</span>
              </span>
              <span className="hidden w-[42%] shrink-0 items-center bg-white/95 sm:flex"><Foto archivo={p.fotoModelos} className="h-[150px] w-full object-contain transition group-hover:scale-105" /></span>
            </button>
          </div>
        </div>
      </div>

      {/* Mis proyectos */}
      <div className="flex-1 px-5 pb-8 pt-6" style={{ background: p.color[0] }}>
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-black text-white">Mis proyectos</h2>
          <p className="mt-0.5 text-sm font-semibold text-white/85">Tus programas se guardan solos en este equipo. Toca uno para seguir.</p>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <button onClick={nuevo} title="Empezar un proyecto nuevo" className="grid h-[170px] place-items-center rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl">
              <span className="flex flex-col items-center gap-2">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-green-600 text-white"><Plus className="h-9 w-9" strokeWidth={3} /></span>
                <span className="text-sm font-extrabold text-slate-700">Proyecto nuevo</span>
              </span>
            </button>
            {proyectos.map(pr => (
              <div key={pr.id} className="relative flex h-[170px] flex-col rounded-2xl bg-white shadow-md transition hover:-translate-y-1 hover:shadow-xl">
                <button onClick={() => p.onProyecto(pr.id)} title={`Abrir «${pr.nombre}»`} className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-t-2xl px-3">
                  {pr.iconos.length ? <MiniPrograma kit={p.kit} programa={pr.iconos} max={5} /> : <span className="text-xs font-bold text-slate-400">Vacío: ábrelo y ponle bloques</span>}
                </button>
                <div className="flex items-end gap-1 px-3 pb-2.5">
                  <div className="min-w-0 flex-1">
                    {editando === pr.id ? (
                      <input autoFocus value={nombre} onChange={e => setNombre(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') guardarNombre(pr.id); if (e.key === 'Escape') setEditando('') }} onBlur={() => guardarNombre(pr.id)} maxLength={30} aria-label="Nombre del proyecto"
                        className="w-full rounded-md border border-sky-400 px-1.5 py-0.5 text-sm font-bold text-slate-900 outline-none" />
                    ) : <p className="truncate text-sm font-extrabold text-slate-800">{pr.nombre}</p>}
                    <p className="text-[11px] font-semibold text-slate-400">{haceCuanto(pr.fecha)}</p>
                  </div>
                  {porBorrar === pr.id ? (
                    <>
                      <button onClick={() => { borrarProyecto(p.claveProyectos, pr.id); setPorBorrar(''); recargar() }} className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-extrabold text-white">Borrar</button>
                      <button onClick={() => setPorBorrar('')} className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-extrabold text-slate-600">No</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => { if (editando === pr.id) guardarNombre(pr.id); else { setNombre(pr.nombre); setEditando(pr.id) } }} title="Cambiar el nombre" className="grid h-8 w-8 place-items-center rounded-lg text-sky-600 hover:bg-sky-50">{editando === pr.id ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}</button>
                      <button onClick={() => setPorBorrar(pr.id)} title="Borrar este proyecto" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
