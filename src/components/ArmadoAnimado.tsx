'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, X, Lightbulb, Check } from 'lucide-react'
import WiringDiagram, { WiringConnection } from './WiringDiagram'
import { KitGuia } from '@/lib/kitGuia'

// Reproductor de armado: recorre los pasos solo, como un video corto. En cada paso muestra la foto del manual
// (kits de madera) o el circuito con los cables de ese paso dibujándose sobre lo que ya está armado.
// Se puede pausar, retroceder y cambiar la velocidad; no descarga ningún archivo de video.

interface Props {
  titulo: string
  pasos: KitGuia['pasos']
  conexiones: WiringConnection[]
  boardName?: string | null
  /** Circuito dibujado o foto del armado terminado; es la imagen de los pasos sin foto propia y del cierre. */
  fotoFinalUrl?: string | null
  onCerrar: () => void
}

const duracion = (texto: string, consejo?: string) => Math.min(12000, Math.max(5000, 3000 + (texto.length + (consejo?.length || 0)) * 55))

export default function ArmadoAnimado({ titulo, pasos, conexiones, boardName, fotoFinalUrl, onCerrar }: Props) {
  const total = pasos.length + 1                       // el último cuadro es el armado terminado
  const [i, setI] = useState(0)
  const [reproduciendo, setReproduciendo] = useState(true)
  const [velocidad, setVelocidad] = useState(1)
  const [avance, setAvance] = useState(0)              // 0 a 1 dentro del cuadro actual
  const marca = useRef<number | null>(null)
  const hayDiagrama = conexiones.length > 0
  const fin = i === pasos.length
  const paso = fin ? null : pasos[i]

  // Para cada conexión, el primer paso que la usa: antes de ese paso su cable todavía no existe.
  const primerPaso = useMemo(() => conexiones.map((_, c) => {
    const n = pasos.findIndex(p => (p.conexiones || []).includes(c))
    return n < 0 ? 0 : n
  }), [conexiones, pasos])
  const ocultar = fin ? [] : primerPaso.map((n, c) => (n > i ? c : -1)).filter(c => c >= 0)

  const ms = fin ? 6000 : duracion(paso!.texto, paso!.consejo)

  useEffect(() => { setAvance(0); marca.current = null }, [i])

  useEffect(() => {
    if (!reproduciendo) { marca.current = null; return }
    let cuadro = 0
    const tick = (t: number) => {
      if (marca.current === null) marca.current = t
      const dt = t - marca.current
      marca.current = t
      setAvance(a => {
        const n = a + (dt * velocidad) / ms
        if (n >= 1) {
          if (i < total - 1) setI(i + 1)
          else setReproduciendo(false)
          return 1
        }
        return n
      })
      cuadro = requestAnimationFrame(tick)
    }
    cuadro = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(cuadro)
  }, [reproduciendo, velocidad, ms, i, total])

  const ir = (n: number) => setI(Math.max(0, Math.min(total - 1, n)))
  const reiniciar = () => { setI(0); setAvance(0); setReproduciendo(true) }

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar()
      if (e.key === 'ArrowRight') ir(i + 1)
      if (e.key === 'ArrowLeft') ir(i - 1)
      if (e.key === ' ') { e.preventDefault(); setReproduciendo(r => !r) }
    }
    window.addEventListener('keydown', tecla)
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', tecla); document.body.style.overflow = previo }
  }, [i, onCerrar])   // eslint-disable-line react-hooks/exhaustive-deps

  const foto = paso?.fotoUrl || (!hayDiagrama || fin ? fotoFinalUrl : null)

  return (
    <div className="fixed inset-0 z-[80] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label={`Armado animado: ${titulo}`}>
      <style>{`
        @keyframes aa-entra { from { opacity: 0; transform: scale(1.03); } to { opacity: 1; transform: scale(1); } }
        @keyframes aa-zoom { from { transform: scale(1); } to { transform: scale(1.06); } }
        @keyframes aa-texto { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .aa-entra { animation: aa-entra .45s ease-out both; }
        .aa-zoom { animation: aa-zoom 9s ease-out both; }
        .aa-texto { animation: aa-texto .4s ease-out .15s both; }
        @media (prefers-reduced-motion: reduce) { .aa-entra, .aa-zoom, .aa-texto { animation: none; } }
      `}</style>
      <div className="bg-white w-full h-full sm:h-auto sm:max-h-[94vh] sm:max-w-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Barra de avance por pasos */}
        <div className="flex gap-1 px-4 pt-3">
          {Array.from({ length: total }).map((_, n) => (
            <button key={n} onClick={() => ir(n)} aria-label={n === pasos.length ? 'Armado terminado' : `Paso ${n + 1}`} className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <span className="block h-full bg-chaski-primary rounded-full" style={{ width: `${n < i ? 100 : n === i ? avance * 100 : 0}%` }} />
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between px-4 pt-2">
          <p className="text-xs font-semibold text-slate-500 truncate pr-3">{titulo}</p>
          <button onClick={onCerrar} aria-label="Cerrar" className="p-2 -mr-2 rounded-full text-slate-500 hover:bg-slate-100 active:scale-95 transition-all"><X className="w-5 h-5" /></button>
        </div>

        {/* Título, imagen y texto del paso */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-3">
          <div key={`h${i}`} className="aa-texto pt-1 pb-2">
            <p className={`text-xs font-semibold uppercase tracking-wide ${fin ? 'text-emerald-600' : 'text-chaski-primary'}`}>
              {fin ? 'Armado terminado' : `Paso ${i + 1} de ${pasos.length}`}
            </p>
            <p className="text-xl font-bold text-chaski-dark mt-0.5">{fin ? 'Así debe quedar' : paso!.titulo}</p>
          </div>
          <div key={i} className="aa-entra rounded-2xl border border-border-soft bg-slate-50 overflow-hidden flex items-center justify-center">
            {foto ? (
              <img src={foto} alt={paso?.titulo || 'Armado terminado'} className={`w-full max-h-[46vh] object-contain ${paso?.fotoUrl ? 'aa-zoom' : ''}`} />
            ) : hayDiagrama ? (
              <div className="w-full bg-white [&>svg]:max-h-[46vh] [&>svg]:mx-auto">
                <WiringDiagram
                  boardName={boardName}
                  conexiones={conexiones}
                  resaltar={fin ? [] : paso!.conexiones || []}
                  rieles={fin ? [] : paso!.rieles || []}
                  ocultar={ocultar}
                  animar={!fin}
                />
              </div>
            ) : (
              <div className="py-10 text-center">
                <span className="inline-flex w-20 h-20 rounded-full bg-chaski-primary text-white text-4xl font-bold items-center justify-center">{fin ? <Check className="w-10 h-10" /> : i + 1}</span>
              </div>
            )}
          </div>
          <div key={`t${i}`} className="aa-texto pt-3">
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {fin ? 'Compara con lo que armaste. Si algo no coincide, vuelve al paso donde cambia.' : paso!.texto}
            </p>
            {paso?.consejo && (
              <p className="mt-2.5 flex items-start gap-2 text-sm text-slate-600 bg-chaski-light rounded-xl px-3 py-2">
                <Lightbulb className="w-4 h-4 text-chaski-gold flex-shrink-0 mt-0.5" /> {paso.consejo}
              </p>
            )}
          </div>
        </div>

        {/* Controles */}
        <div className="flex items-center gap-2 px-4 py-3 border-t border-border-soft bg-white">
          <button onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Paso anterior" className="p-2.5 rounded-full bg-slate-100 text-slate-600 disabled:opacity-30 active:scale-95 transition-all"><ChevronLeft className="w-5 h-5" /></button>
          {fin && !reproduciendo ? (
            <button onClick={reiniciar} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold bg-chaski-primary text-white active:scale-[0.98] transition-all"><RotateCcw className="w-4 h-4" /> Ver otra vez</button>
          ) : (
            <button onClick={() => setReproduciendo(r => !r)} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold bg-chaski-primary text-white active:scale-[0.98] transition-all">
              {reproduciendo ? <><Pause className="w-4 h-4" /> Pausar</> : <><Play className="w-4 h-4" /> Reproducir</>}
            </button>
          )}
          <button onClick={() => ir(i + 1)} disabled={i === total - 1} aria-label="Paso siguiente" className="p-2.5 rounded-full bg-slate-100 text-slate-600 disabled:opacity-30 active:scale-95 transition-all"><ChevronRight className="w-5 h-5" /></button>
          <button onClick={() => setVelocidad(v => (v === 1 ? 1.5 : v === 1.5 ? 0.7 : 1))} aria-label="Cambiar velocidad" className="w-14 py-2.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold active:scale-95 transition-all">
            {velocidad === 1 ? 'Normal' : velocidad === 1.5 ? 'Rápido' : 'Lento'}
          </button>
        </div>
      </div>
    </div>
  )
}
