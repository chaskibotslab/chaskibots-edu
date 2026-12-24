'use client'

// Pestaña «Señales» de Probar: el valor de cada pin conectado en los últimos
// segundos, como un osciloscopio sencillo. Lee la simulación en cada cuadro, así
// que un parpadeo o un cambio de sensor se ve cuando ocurre. Al pausar el
// programa, el gráfico se queda quieto para poder mirarlo.

import { useEffect, useMemo, useRef } from 'react'
import { senalesDe, valorPin } from '../../engine/flujo'
import type { Simulacion } from '../../engine/simulation'
import type { RobotDoc } from '../../robots/doc'

const VENTANA = 8     // segundos a la vista
const ALTO = 38       // px de cada pin
const SALIDA = '#007aff'
const ENTRADA = '#1f9a4c'

interface Muestra { t: number; v: (number | null)[] }

function texto(sim: Simulacion, pin: string, v: number | null) {
  const p = sim.pinesActuales[pin]
  if (!p || v === null) return '—'
  if (p.mode === 'output' && p.pulsoUs > 400 && p.pulsoUs < 2600 && p.freqHz > 30 && p.freqHz < 70) return `${p.pulsoUs.toFixed(0)} µs`
  return v > 0.99 ? 'ALTO' : v < 0.01 ? 'BAJO' : `${Math.round(v * 100)} %`
}

export default function Senales({ doc, sim, corriendo }: { doc: RobotDoc; sim: Simulacion | null; corriendo: boolean }) {
  const senales = useMemo(() => senalesDe(doc), [doc])
  const lienzo = useRef<HTMLCanvasElement>(null)
  const valores = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const cv = lienzo.current
    const g = cv?.getContext('2d')
    if (!cv || !g || !sim || !corriendo) return
    let raf = 0
    let ultimo = -1
    let textoEn = 0
    let muestras: Muestra[] = []
    const cuadro = (ahora: number) => {
      raf = requestAnimationFrame(cuadro)
      const t = sim.tiempo
      const ancho = cv.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1)
      const alto = senales.length * ALTO
      const cambioTam = cv.width !== Math.round(ancho * dpr) || cv.height !== Math.round(alto * dpr)
      if (t === ultimo && !cambioTam) return
      if (t < ultimo) muestras = [] // el programa empezó de nuevo
      if (t !== ultimo) {
        const e = sim.estadoFlujo
        muestras.push({ t, v: senales.map(s => valorPin(s.pin, e)) })
        while (muestras.length > 2 && muestras[1].t < t - VENTANA) muestras.shift()
      }
      ultimo = t
      if (cambioTam) { cv.width = Math.round(ancho * dpr); cv.height = Math.round(alto * dpr) }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, ancho, alto)
      const desde = Math.max(0, t - VENTANA)
      const x = (s: number) => ((s - desde) / VENTANA) * ancho
      // Una línea por segundo: sirve para medir cuánto dura un delay().
      g.strokeStyle = 'rgba(60,66,82,.12)'
      g.lineWidth = 1
      g.beginPath()
      for (let s = Math.ceil(desde); s <= t; s++) { const q = Math.round(x(s)) + 0.5; g.moveTo(q, 0); g.lineTo(q, alto) }
      g.stroke()
      senales.forEach((s, k) => {
        const base = (k + 1) * ALTO - 7, altura = ALTO - 14
        g.beginPath()
        let previo: number | null = null
        for (const m of muestras) {
          const v = m.v[k]
          if (v === null) { previo = null; continue }
          const y = base - v * altura
          // Escalón: el pin mantiene su valor hasta el cambio siguiente.
          if (previo === null) g.moveTo(x(m.t), y)
          else { g.lineTo(x(m.t), previo); g.lineTo(x(m.t), y) }
          previo = y
        }
        g.strokeStyle = sim.pinesActuales[s.pin]?.mode === 'output' ? SALIDA : ENTRADA
        g.lineWidth = 2
        g.stroke()
      })
      if (ahora - textoEn > 120) {
        textoEn = ahora
        const v = muestras[muestras.length - 1]?.v ?? []
        senales.forEach((s, k) => { const el = valores.current[k]; if (el) el.textContent = texto(sim, s.pin, v[k] ?? null) })
      }
    }
    raf = requestAnimationFrame(cuadro)
    return () => cancelAnimationFrame(raf)
  }, [sim, senales, corriendo])

  if (!senales.length) return <p className="p-3 text-sm text-lab-suave">Conecta un sensor, un motor o un LED a la placa para ver sus señales.</p>
  if (!corriendo) return <p className="p-3 text-sm text-lab-suave">Ejecuta el programa para ver cómo cambia cada pin en el tiempo.</p>
  return (
    <div className="p-3">
      <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-lab-suave">
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-4" style={{ background: SALIDA }} /> Salida: lo manda el programa</span>
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-4" style={{ background: ENTRADA }} /> Entrada: lo manda el sensor</span>
        <span>Cada línea vertical es 1 segundo.</span>
      </div>
      <div className="grid grid-cols-[minmax(7rem,14rem)_minmax(0,1fr)_4.5rem] gap-x-3">
        <div>
          {senales.map(s => (
            <div key={s.pin} style={{ height: ALTO }} className="flex flex-col justify-center border-b border-lab-borde/10 leading-tight">
              <span className="font-mono text-xs font-semibold text-lab-tinta">{s.pin}</span>
              <span className="truncate text-xs text-lab-suave" title={s.nombre}>{s.nombre}</span>
            </div>
          ))}
        </div>
        <canvas ref={lienzo} role="img" aria-label="Gráfico de las señales de cada pin en el tiempo" className="block w-full" style={{ height: senales.length * ALTO }} />
        <div>
          {senales.map((s, k) => (
            <div key={s.pin} style={{ height: ALTO }} className="flex items-center justify-end border-b border-lab-borde/10 font-mono text-xs tabular-nums text-lab-tinta">
              <span ref={el => { valores.current[k] = el }}>—</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
