'use client'

/**
 * Editor de programas por ÍCONOS (LEGO WeDo y EV3): mesa de trabajo con la fila de bloques y,
 * abajo, la paleta por pestañas. Un toque en la paleta agrega el bloque al final; también se
 * arrastran para ponerlos en medio o cambiarlos de lugar. Al tocar un bloque de la mesa se abre su ajuste.
 */
import { useState, type DragEvent, type ReactNode } from 'react'
import { Play, Square, ChevronLeft, ChevronRight, Trash2, Minus, Plus, X, type LucideIcon } from 'lucide-react'
import { FIN, REPETIR, defDe, nuevoIcono, textoValor, type Icono, type KitIconos } from './nucleo'

const AMARILLO: [string, string] = ['#f8c81c', '#d9a900']
const VIOLETA: [string, string] = ['#7c5ce0', '#6243c4']

function Bloque({ dibujo: Dibujo, color, nombre, chico }: { dibujo: LucideIcon; color: [string, string]; nombre: string; chico?: boolean }) {
  const oscuro = color === AMARILLO
  return (
    <span
      className={`flex select-none flex-col items-center justify-center gap-1.5 rounded-[22px] px-1.5 text-center ${chico ? 'h-[96px] w-[100px]' : 'h-[118px] w-[118px]'}`}
      style={{
        backgroundColor: color[0],
        backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,.24), rgba(255,255,255,0) 58%)',
        boxShadow: `0 6px 0 ${color[1]}, inset 0 0 0 2px rgba(255,255,255,.28)`,
      }}
    >
      <Dibujo className={`shrink-0 ${chico ? 'h-9 w-9' : 'h-12 w-12'}`} strokeWidth={2.3} style={{ color: oscuro ? '#1e293b' : '#fff' }} />
      <span className={`font-extrabold leading-tight ${chico ? 'text-[12px]' : 'text-[13px]'} ${oscuro ? 'text-slate-900' : 'text-white'}`}>{nombre}</span>
    </span>
  )
}

interface Props {
  kit: KitIconos
  programa: Icono[]
  onCambio: (p: Icono[]) => void
  /** Mientras el programa corre no se edita. */
  bloqueado?: boolean
  /** Bloques que el programa está ejecutando: se resaltan. */
  enMarcha?: string[]
  /** Botón grande de la mesa: ejecutar y detener. */
  onEjecutar?: () => void
  onParar?: () => void
}

/** Dibujo pequeño de un programa (tarjetas de «Mis proyectos»). */
export function MiniPrograma({ kit, programa, max = 7 }: { kit: KitIconos; programa: Icono[]; max?: number }) {
  const color = (tipo: string) => (tipo === REPETIR || tipo === FIN ? VIOLETA[0] : kit.pestanas.find(p => p.id === defDe(kit, tipo)?.grupo)?.color[0] ?? VIOLETA[0])
  return (
    <span className="flex items-center gap-1">
      <span className="grid h-7 w-7 place-items-center rounded-lg" style={{ background: AMARILLO[0] }}><Play className="h-3.5 w-3.5 text-slate-900" /></span>
      {programa.slice(0, max).map(i => { const D = defDe(kit, i.tipo)?.dibujo; return <span key={i.id} className="grid h-7 w-7 place-items-center rounded-lg" style={{ background: color(i.tipo) }}>{D && <D className="h-3.5 w-3.5 text-white" />}</span> })}
      {programa.length > max && <span className="text-xs font-extrabold text-slate-400">+{programa.length - max}</span>}
    </span>
  )
}

export default function EditorIconos({ kit, programa, onCambio, bloqueado, enMarcha, onEjecutar, onParar }: Props) {
  const [pestana, setPestana] = useState(kit.pestanaInicial)
  const [elegido, setElegido] = useState<string | null>(null)
  const [sobre, setSobre] = useState<string | null>(null) // id del bloque (o 'final') sobre el que se arrastra
  const sel = programa.find(i => i.id === elegido) || null
  const def = sel ? defDe(kit, sel.tipo) : undefined
  const colorDe = (tipo: string): [string, string] =>
    tipo === REPETIR || tipo === FIN ? VIOLETA : kit.pestanas.find(p => p.id === defDe(kit, tipo)?.grupo)?.color ?? VIOLETA

  const poner = (tipo: string, antesDe?: string) => {
    if (bloqueado) return
    const nuevo = nuevoIcono(kit, tipo)
    const k = antesDe ? programa.findIndex(i => i.id === antesDe) : -1
    onCambio(k < 0 ? [...programa, nuevo] : [...programa.slice(0, k), nuevo, ...programa.slice(k)])
    setElegido(defDe(kit, tipo)?.editor ? nuevo.id : null)
  }
  const mover = (id: string, antesDe?: string) => {
    if (bloqueado || id === antesDe) return
    const pieza = programa.find(i => i.id === id)
    if (!pieza) return
    const resto = programa.filter(i => i.id !== id)
    const k = antesDe ? resto.findIndex(i => i.id === antesDe) : -1
    onCambio(k < 0 ? [...resto, pieza] : [...resto.slice(0, k), pieza, ...resto.slice(k)])
  }
  const correr = (id: string, d: -1 | 1) => {
    const k = programa.findIndex(i => i.id === id), j = k + d
    if (bloqueado || k < 0 || j < 0 || j >= programa.length) return
    const copia = [...programa]
    ;[copia[k], copia[j]] = [copia[j], copia[k]]
    onCambio(copia)
  }
  const quitar = (id: string) => { if (bloqueado) return; onCambio(programa.filter(i => i.id !== id)); setElegido(null) }
  const fijar = (id: string, valor: number | string) => { if (!bloqueado) onCambio(programa.map(i => (i.id === id ? { ...i, valor } : i))) }

  const soltar = (e: DragEvent, antesDe?: string) => {
    e.preventDefault(); e.stopPropagation(); setSobre(null)
    const dato = e.dataTransfer.getData('text/plain')
    if (dato.startsWith('nuevo:')) poner(dato.slice(6), antesDe)
    else if (dato.startsWith('mover:')) mover(dato.slice(6), antesDe)
  }
  const encima = (e: DragEvent, id: string) => { e.preventDefault(); e.stopPropagation(); if (sobre !== id) setSobre(id) }

  // un bloque de la mesa, con su valor debajo
  const pieza = (i: Icono) => {
    const d = defDe(kit, i.tipo)
    if (!d) return null
    const activo = i.id === elegido
    const muestra = kit.muestra?.(i)
    return (
      <div
        key={i.id}
        draggable={!bloqueado}
        onDragStart={e => { e.stopPropagation(); e.dataTransfer.setData('text/plain', 'mover:' + i.id); e.dataTransfer.effectAllowed = 'move' }}
        onDragOver={e => encima(e, i.id)}
        onDrop={e => soltar(e, i.id)}
        className={`relative flex flex-col items-center gap-1.5 rounded-2xl transition-[padding] ${sobre === i.id ? 'pl-6' : ''}`}
      >
        {sobre === i.id && <span className="absolute bottom-2 left-1.5 top-2 w-1.5 rounded-full bg-sky-500" />}
        <button
          onClick={e => { e.stopPropagation(); setElegido(activo ? null : i.id) }}
          title={d.ayuda}
          className={`rounded-[22px] outline-none transition ${enMarcha?.includes(i.id) ? 'ring-4 ring-amber-400 ring-offset-2' : activo ? 'ring-4 ring-sky-400 ring-offset-2' : 'hover:-translate-y-0.5'}`}
        >
          <Bloque dibujo={d.dibujo} color={colorDe(i.tipo)} nombre={d.nombre} />
        </button>
        {d.editor && (
          <button onClick={e => { e.stopPropagation(); setElegido(i.id) }} className="flex max-w-[118px] items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 text-[13px] font-extrabold text-slate-800 shadow-sm">
            {muestra && <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/20" style={{ background: muestra }} />}
            <span className="truncate">{textoValor(kit, i)}</span>
          </button>
        )}
      </div>
    )
  }
  // dónde termina el grupo que abre el «repetir» de la posición k
  const cierre = (k: number) => {
    let dentro = 0
    for (let j = k + 1; j < programa.length; j++) {
      if (programa[j].tipo === REPETIR) dentro++
      else if (programa[j].tipo === FIN) { if (dentro === 0) return j; dentro-- }
    }
    return programa.length
  }
  // los bloques de a…b; cada «repetir» abraza a los suyos con un marco, como en la app de WeDo
  const fila = (a: number, b: number): ReactNode[] => {
    const salida: ReactNode[] = []
    for (let k = a; k < b; k++) {
      const i = programa[k]
      if (i.tipo !== REPETIR) { salida.push(pieza(i)); continue }
      const c = Math.min(cierre(k), b)
      salida.push(
        <div key={'g' + i.id} className="flex flex-wrap items-start gap-x-1.5 gap-y-4 rounded-[28px] border-[5px] border-violet-400 bg-violet-50/90 p-2 shadow-sm">
          {pieza(i)}
          {fila(k + 1, c)}
          {c < programa.length && programa[c].tipo === FIN ? pieza(programa[c]) : <span className="grid h-[118px] place-items-center px-1 text-[12px] font-bold text-violet-500">…hasta el final</span>}
        </div>,
      )
      k = c
    }
    return salida
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Mesa de trabajo */}
      <div className="relative min-h-0 flex-1">
      {(onEjecutar || onParar) && (
        <button
          onClick={bloqueado ? onParar : onEjecutar}
          title={bloqueado ? 'Detener el programa' : 'Ejecutar el programa'}
          aria-label={bloqueado ? 'Detener' : 'Ejecutar'}
          className={`absolute bottom-4 right-4 z-10 grid h-[76px] w-[76px] place-items-center rounded-full text-white shadow-lg transition active:translate-y-0.5 ${bloqueado ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
          style={{ boxShadow: `0 6px 0 ${bloqueado ? '#991b1b' : '#166534'}, 0 12px 24px rgba(15,23,42,.25)` }}
        >
          {bloqueado ? <Square className="h-8 w-8 fill-current" /> : <Play className="h-9 w-9 translate-x-0.5 fill-current" />}
        </button>
      )}
      <div
        className="h-full overflow-auto bg-[radial-gradient(#dbe3ec_1.2px,transparent_1.2px)] [background-size:26px_26px]"
        onClick={() => setElegido(null)}
        onDragOver={e => encima(e, 'final')}
        onDragLeave={() => setSobre(null)}
        onDrop={e => soltar(e)}
      >
        <p className="px-5 pt-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-400">Mesa de trabajo · {programa.length + 1} {programa.length === 0 ? 'bloque' : 'bloques'}</p>
        <div className="flex flex-wrap items-start gap-x-2 gap-y-6 px-6 pb-28 pt-4">
          <Bloque dibujo={Play} color={AMARILLO} nombre="Al iniciar" />
          {fila(0, programa.length)}
          <div className={`grid h-[118px] w-[118px] place-items-center rounded-[22px] border-2 border-dashed px-2 text-center text-[12px] font-bold ${sobre === 'final' ? 'border-sky-500 bg-sky-50 text-sky-700' : 'border-slate-300 text-slate-400'}`}>
            Suelta aquí el siguiente bloque
          </div>
        </div>
      </div>
      </div>

      {/* Ajuste del bloque elegido */}
      {sel && def && (
        <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-slate-200 bg-sky-50 px-4 py-2.5">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-slate-900">{def.nombre}</p>
            <p className="max-w-md text-xs text-slate-600">{def.ayuda}</p>
          </div>
          {def.editor?.tipo === 'numero' && (() => {
            const ed = def.editor
            const v = Number(sel.valor)
            const limitar = (x: number) => Math.max(ed.min, Math.min(ed.max, Math.round(x * 100) / 100))
            const infinito = sel.tipo === REPETIR && v === 0
            const muestra = kit.muestra?.(sel)
            const boton = 'grid h-11 w-11 place-items-center rounded-xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-300 active:bg-slate-100 disabled:opacity-40'
            return (
              <div className="flex items-center gap-2">
                <button onClick={() => fijar(sel.id, limitar(v - ed.paso))} disabled={v <= ed.min} className={boton} aria-label="Menos"><Minus className="h-5 w-5" /></button>
                <label className="flex h-11 items-center gap-1.5 rounded-xl bg-white px-3 ring-1 ring-slate-300 focus-within:ring-2 focus-within:ring-sky-500">
                  {muestra && <span className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/20" style={{ background: muestra }} />}
                  {infinito ? <span className="w-14 text-center text-xl font-black">∞</span> : (
                    <input
                      type="number" inputMode="decimal" min={ed.min} max={ed.max} step={ed.paso} value={Number.isFinite(v) ? v : ''}
                      onChange={e => { const x = Number(e.target.value); if (e.target.value !== '' && Number.isFinite(x)) fijar(sel.id, limitar(x)) }}
                      aria-label={def.nombre}
                      className="w-16 bg-transparent text-center text-lg font-black text-slate-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  )}
                  {ed.unidad && !infinito && <span className="text-xs font-bold text-slate-500">{ed.unidad}</span>}
                </label>
                <button onClick={() => fijar(sel.id, limitar(v + ed.paso))} disabled={v >= ed.max} className={boton} aria-label="Más"><Plus className="h-5 w-5" /></button>
                {sel.tipo === REPETIR && <button onClick={() => fijar(sel.id, v === 0 ? 3 : 0)} className={`h-11 rounded-xl px-3 text-sm font-extrabold ring-1 ${v === 0 ? 'bg-violet-600 text-white ring-violet-600' : 'bg-white text-slate-700 ring-slate-300'}`}>∞ por siempre</button>}
              </div>
            )
          })()}
          {def.editor?.tipo === 'opciones' && (
            <div className="flex flex-wrap gap-1.5">
              {def.editor.opciones.map(o => (
                <button key={o.valor} onClick={() => fijar(sel.id, o.valor)} className={`h-11 rounded-xl px-3 text-sm font-bold ring-1 ${sel.valor === o.valor ? 'bg-sky-600 text-white ring-sky-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'}`}>{o.texto}</button>
              ))}
            </div>
          )}
          {def.editor?.tipo === 'texto' && (
            <input value={String(sel.valor)} onChange={e => fijar(sel.id, e.target.value.slice(0, 20))} aria-label="Texto para mostrar" className="h-11 w-48 rounded-xl border border-slate-300 bg-white px-3 text-base font-bold text-slate-900 outline-none focus:border-sky-500" />
          )}
          <div className="ml-auto flex items-center gap-1.5">
            <button onClick={() => correr(sel.id, -1)} title="Mover antes" className="grid h-11 w-11 place-items-center rounded-xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-300 hover:bg-slate-50"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => correr(sel.id, 1)} title="Mover después" className="grid h-11 w-11 place-items-center rounded-xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-300 hover:bg-slate-50"><ChevronRight className="h-5 w-5" /></button>
            <button onClick={() => quitar(sel.id)} title="Quitar este bloque" className="flex h-11 items-center gap-1.5 rounded-xl bg-red-50 px-3 text-sm font-extrabold text-red-700 ring-1 ring-red-200 hover:bg-red-100"><Trash2 className="h-4 w-4" /> Quitar</button>
            <button onClick={() => setElegido(null)} title="Cerrar" className="grid h-11 w-9 place-items-center rounded-xl text-slate-500 hover:bg-white"><X className="h-5 w-5" /></button>
          </div>
        </div>
      )}

      {/* Paleta */}
      <div className="shrink-0 border-t border-slate-200 bg-slate-100">
        <div className="flex gap-1 overflow-x-auto px-3 pt-1.5">
          {kit.pestanas.map(p => {
            const D = p.dibujo
            const activa = p.id === pestana
            return (
              <button key={p.id} onClick={() => setPestana(p.id)} className={`flex shrink-0 items-center gap-1.5 rounded-t-xl px-4 py-2 text-sm font-extrabold transition ${activa ? 'bg-white' : 'text-slate-500 hover:bg-white/60'}`} style={activa ? { color: p.color[1], boxShadow: `inset 0 3px 0 ${p.color[0]}` } : undefined}>
                <D className="h-4 w-4" /> {p.nombre}
              </button>
            )
          })}
        </div>
        <div className="flex gap-2.5 overflow-x-auto bg-white px-3 pb-3 pt-2.5">
          {kit.defs.filter(d => d.grupo === pestana).map(d => (
            <button
              key={d.tipo}
              draggable={!bloqueado}
              onDragStart={e => { e.dataTransfer.setData('text/plain', 'nuevo:' + d.tipo); e.dataTransfer.effectAllowed = 'copy' }}
              onClick={() => poner(d.tipo)}
              disabled={bloqueado}
              title={d.ayuda + ' — toca para agregarlo al final o arrástralo a su lugar'}
              className="shrink-0 rounded-2xl pb-1.5 transition hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-50"
            >
              <Bloque dibujo={d.dibujo} color={colorDe(d.tipo)} nombre={d.nombre} chico />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
