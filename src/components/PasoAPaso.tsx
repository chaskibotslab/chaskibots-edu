'use client'

// «Ver paso a paso»: recorre un programa de Python como lo hace la computadora.
// La marca baja por el código, las variables aparecen y cambian en su cajón, y
// una frase dice qué hizo cada línea. Todo sale de una corrida real (trazarPython);
// aquí solo se dibuja, así que se puede pausar, retroceder y arrastrar la barra.

import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Loader2, Pause, Play, RotateCcw, X } from 'lucide-react'
import { armarPasos, type Paso, type Valor } from '@/lib/pythonPasos'
import { trazarPython } from '@/lib/pythonRunner'

const ALTO = 28 // px de cada línea de código
const VELOCIDADES = [{ v: 0.5, txt: 'Lento' }, { v: 1, txt: 'Normal' }, { v: 2, txt: 'Rápido' }]

const TONOS: Record<Paso['tono'], string> = {
  normal: 'bg-sky-50 text-sky-950', vuelve: 'bg-violet-50 text-violet-950',
  si: 'bg-emerald-50 text-emerald-950', no: 'bg-amber-50 text-amber-950',
  fin: 'bg-slate-100 text-slate-800', error: 'bg-red-50 text-red-900',
}
const MARCA: Record<Paso['tono'], string> = {
  normal: '#38bdf8', vuelve: '#a78bfa', si: '#34d399', no: '#fbbf24', fin: '#94a3b8', error: '#f87171',
}

const NOMBRE_TIPO: Record<string, string> = {
  int: 'número entero', float: 'número decimal', str: 'texto', bool: 'verdadero o falso', list: 'lista', tuple: 'tupla',
  dict: 'diccionario', set: 'conjunto', NoneType: 'vacío',
}

function Dato({ v }: { v: Valor }) {
  if (v.t === 'simple') return <span className="break-all font-mono text-sm font-semibold text-slate-900">{v.texto}</span>
  if (v.total === 0) return <span className="text-sm text-slate-500">sin elementos</span>
  if (v.t === 'lista') return (
    <div className="flex flex-wrap gap-1">
      {v.items.map((x, i) => (
        <span key={i} className="overflow-hidden rounded-md border border-slate-200 bg-white text-center font-mono text-xs">
          <span className="block px-2 py-1 font-semibold text-slate-900">{x}</span>
          {/* La posición solo existe en listas y tuplas: un conjunto no tiene orden. */}
          {(v.tipo === 'list' || v.tipo === 'tuple') && <span className="block bg-slate-100 text-[10px] text-slate-500">{i}</span>}
        </span>
      ))}
      {v.total > v.items.length && <span className="self-center text-xs text-slate-500">y {v.total - v.items.length} más</span>}
    </div>
  )
  return (
    <div className="space-y-1">
      {v.pares.map(([k, x]) => (
        <div key={k} className="flex overflow-hidden rounded-md border border-slate-200 bg-white font-mono text-xs">
          <span className="bg-slate-100 px-2 py-1 text-slate-600">{k}</span>
          <span className="min-w-0 break-all px-2 py-1 font-semibold text-slate-900">{x}</span>
        </div>
      ))}
      {v.total > v.pares.length && <p className="text-xs text-slate-500">y {v.total - v.pares.length} más</p>}
    </div>
  )
}

export default function PasoAPaso({ codigo, titulo, onCerrar }: { codigo: string; titulo?: string; onCerrar: () => void }) {
  const [pasos, setPasos] = useState<Paso[] | null>(null)
  const [fallo, setFallo] = useState<string | null>(null)
  const [i, setI] = useState(0)
  const [andando, setAndando] = useState(true)
  const [vel, setVel] = useState(1)
  const cajaCodigo = useRef<HTMLDivElement>(null)
  const cajaSalida = useRef<HTMLPreElement>(null)
  const dialogo = useRef<HTMLDivElement>(null)
  const lineas = useMemo(() => codigo.replace(/\s+$/, '').split('\n'), [codigo])

  // Una sola corrida por apertura: el modo estricto de React monta dos veces y un
  // programa con input() le preguntaría dos veces al alumno.
  const pedido = useRef(false)
  useEffect(() => {
    if (pedido.current) return
    pedido.current = true
    trazarPython(codigo, true)
      .then(t => {
        const p = armarPasos(t)
        setPasos(p.length ? p : [{ linea: t.lineaError ?? 0, texto: t.error ?? 'El programa no tiene instrucciones para ejecutar.', tono: t.error ? 'error' : 'fin', marcos: [], cambios: [], salida: t.salida, nuevo: '' }])
      })
      .catch(() => setFallo('No se pudo cargar Python. Revisa tu conexión a internet y vuelve a abrir esta ventana.'))
  }, [codigo])

  const total = pasos?.length ?? 0
  const paso = pasos?.[i]
  const ultimo = i >= total - 1

  useEffect(() => {
    if (!andando || !paso) return
    if (ultimo) { setAndando(false); return }
    // Las frases largas se quedan más tiempo en pantalla.
    const t = setTimeout(() => setI(n => n + 1), Math.min(4200, 900 + paso.texto.length * 22) / vel)
    return () => clearTimeout(t)
  }, [andando, paso, ultimo, vel])

  const ir = (n: number) => { setAndando(false); setI(Math.max(0, Math.min(total - 1, n))) }
  const alternar = () => { if (ultimo) { setI(0); setAndando(true) } else setAndando(a => !a) }

  // La línea activa siempre queda a la vista.
  useEffect(() => {
    const c = cajaCodigo.current
    if (!c || !paso?.linea) return
    const y = (paso.linea - 1) * ALTO
    if (y < c.scrollTop + ALTO || y > c.scrollTop + c.clientHeight - ALTO * 3) {
      const quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      c.scrollTo?.({ top: y - c.clientHeight / 2, behavior: quieto ? 'auto' : 'smooth' })
    }
  }, [paso])
  useEffect(() => { cajaSalida.current?.scrollTo?.({ top: cajaSalida.current.scrollHeight }) }, [paso?.salida])

  const teclas = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    teclas.current = e => {
      if (e.key === 'Escape') onCerrar()
      else if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1) }
      // En un botón enfocado, la barra espaciadora ya lo aprieta.
      else if (e.key === ' ' && !(e.target as Element).closest?.('button')) { e.preventDefault(); alternar() }
    }
  })
  useEffect(() => {
    const f = (e: KeyboardEvent) => teclas.current(e)
    const antes = document.activeElement as HTMLElement | null
    const previo = document.body.style.overflow
    window.addEventListener('keydown', f)
    document.body.style.overflow = 'hidden'
    dialogo.current?.focus()
    return () => { window.removeEventListener('keydown', f); document.body.style.overflow = previo; antes?.focus?.() }
  }, [])

  const boton = 'flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-transform duration-150 hover:bg-slate-200 active:scale-95 disabled:opacity-35'
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/60 sm:p-4" role="dialog" aria-modal="true" aria-label="Programa paso a paso">
      <style>{`
        .pp-marca { transition: transform .26s cubic-bezier(.22,1,.36,1), background-color .2s ease, opacity .2s ease; }
        .pp-cambio { animation: pp-cambio .7s cubic-bezier(.22,1,.36,1); }
        .pp-nueva { animation: pp-nueva .28s cubic-bezier(.22,1,.36,1); }
        @keyframes pp-cambio { from { background-color: #fde68a; border-color: #f59e0b; } }
        @keyframes pp-nueva { from { opacity: 0; transform: translateY(6px); } }
        @media (prefers-reduced-motion: reduce) { .pp-marca { transition: none; } .pp-cambio, .pp-nueva { animation: none; } }
      `}</style>
      <div ref={dialogo} tabIndex={-1} className="flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl outline-none sm:h-[min(46rem,94vh)] sm:max-w-6xl sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900">Paso a paso</h2>
            {titulo && <p className="truncate text-sm text-slate-500">{titulo}</p>}
          </div>
          <button onClick={onCerrar} aria-label="Cerrar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </div>

        {!paso ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-slate-600" role="status">
            {fallo ?? <><Loader2 className="h-7 w-7 animate-spin text-chaski-primary" /><p>Preparando Python. La primera vez tarda unos segundos.</p></>}
          </div>
        ) : (
          <>
            <p aria-live={andando ? 'off' : 'polite'} className={`min-h-[3.25rem] px-4 py-3 text-base font-medium leading-snug transition-colors duration-200 ${TONOS[paso.tono]}`}>{paso.texto}</p>
            <div className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[1.25fr_1fr]">
              <div ref={cajaCodigo} className="min-h-0 flex-1 overflow-auto bg-[#1e1e2e] py-3 font-mono text-sm">
                <div className="relative w-max min-w-full">
                  <div className="pp-marca absolute inset-x-0 top-0 border-l-4" style={{ height: ALTO, borderColor: MARCA[paso.tono], backgroundColor: `${MARCA[paso.tono]}33`, opacity: paso.linea ? 1 : 0, transform: `translateY(${Math.max(0, paso.linea - 1) * ALTO}px)` }} />
                  {lineas.map((l, n) => (
                    <div key={n} className="relative flex whitespace-pre" style={{ height: ALTO, lineHeight: `${ALTO}px` }}>
                      <span className="w-12 shrink-0 select-none pr-3 text-right text-slate-500">{n + 1}</span>
                      <span className={`pr-6 ${/^\s*#/.test(l) ? 'text-slate-400' : 'text-[#cdd6f4]'}`}>{l}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex min-h-0 flex-[1.7] flex-col border-slate-200 md:border-l">
                {/* La función en curso va arriba: en una pantalla chica es lo que hay que mirar. */}
                <div className="flex min-h-0 flex-1 flex-col-reverse justify-end gap-4 overflow-y-auto p-4">
                  {paso.marcos.map((m, k) => {
                    const vars = Object.entries(m.vars)
                    const activo = k === paso.marcos.length - 1
                    return (
                      <section key={`${k}-${m.nombre}`} className={k ? 'pp-nueva' : ''}>
                        <h3 className={`mb-2 text-sm font-semibold ${activo ? 'text-slate-900' : 'text-slate-500'}`}>{k ? `Dentro de ${m.nombre}()` : 'Variables del programa'}</h3>
                        {vars.length === 0 && <p className="text-sm text-slate-500">Todavía no hay variables.</p>}
                        <div className="space-y-2">
                          {vars.map(([n, v]) => {
                            const cambio = paso.cambios.includes(`${k}/${n}`)
                            return (
                              // La clave con el paso repite el destello cada vez que el valor cambia.
                              <div key={cambio ? `${n}@${i}` : n} className={`rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 ${cambio ? 'pp-cambio' : ''}`}>
                                <div className="mb-1 flex items-baseline justify-between gap-2">
                                  <span className="font-mono text-sm text-sky-800">{n}</span>
                                  <span className="text-xs text-slate-500">{NOMBRE_TIPO[v.tipo] ?? v.tipo}</span>
                                </div>
                                <Dato v={v} />
                              </div>
                            )
                          })}
                        </div>
                      </section>
                    )
                  })}
                </div>
                <div className="border-t border-slate-200 bg-slate-900">
                  <h3 className="px-4 pt-2 text-xs font-medium text-slate-400">Pantalla</h3>
                  <pre ref={cajaSalida} className="h-16 overflow-auto whitespace-pre-wrap px-4 pb-3 pt-1 font-mono text-sm text-emerald-300 md:h-32">
                    {paso.nuevo ? <>{paso.salida.slice(0, paso.salida.length - paso.nuevo.length)}<span key={i} className="pp-nueva inline-block text-white">{paso.nuevo}</span></> : paso.salida}
                  </pre>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 px-4 py-3">
              <button onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Paso anterior" className={boton}><ChevronLeft className="h-5 w-5" /></button>
              <button onClick={alternar} aria-label={ultimo ? 'Ver otra vez' : andando ? 'Pausar' : 'Reproducir'} className="flex h-11 w-11 items-center justify-center rounded-full bg-chaski-dark text-white transition-transform duration-150 active:scale-95">
                {ultimo ? <RotateCcw className="h-5 w-5" /> : andando ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </button>
              <button onClick={() => ir(i + 1)} disabled={ultimo} aria-label="Paso siguiente" className={boton}><ChevronRight className="h-5 w-5" /></button>
              <input type="range" min={0} max={Math.max(0, total - 1)} value={i} onChange={e => ir(Number(e.target.value))} aria-label="Paso del programa" className="h-11 min-w-0 flex-1 basis-40 accent-chaski-primary" />
              <span className="whitespace-nowrap text-sm tabular-nums text-slate-600">{i + 1} de {total}</span>
              <div className="flex rounded-full bg-slate-100 p-1" role="group" aria-label="Velocidad">
                {VELOCIDADES.map(x => (
                  <button key={x.v} onClick={() => setVel(x.v)} aria-pressed={vel === x.v} className={`h-9 rounded-full px-3 text-sm ${vel === x.v ? 'bg-white font-semibold text-slate-900 shadow-sm' : 'text-slate-600'}`}>{x.txt}</button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
