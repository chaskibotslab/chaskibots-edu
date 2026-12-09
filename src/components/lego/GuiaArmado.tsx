'use client'

/**
 * Guía de armado paso a paso, a pantalla completa, con PIEZAS REALES (biblioteca LDraw).
 * La usan LEGO EV3 y LEGO WeDo 2.0: portada, modelo grande que se gira con el ratón, las piezas
 * de cada paso con su foto y cantidad, barra de avance y tres botones grandes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { ArrowLeft, ArrowRight, Hand, LayoutGrid, Loader2, Play, RotateCcw, Trophy } from 'lucide-react'
import EnviarTarea from '@/components/simuladores/EnviarTarea'
import { cargarLDraw, piezasPorPaso } from './ldraw'
import { miniatura, miniaturaPieza } from './miniaturas'

export interface PasoArmado { titulo: string; info: string; piezas: number }
export interface ModeloArmado { id: string; nombre: string; descripcion: string; equipo: string; archivo: string; pasos: PasoArmado[] }

interface Props {
  /** «LEGO WeDo 2.0», «LEGO EV3». */
  marca: string
  /** Prefijo del código de la entrega («WEDOA», «EV3A»). */
  sigla: string
  guia: ModeloArmado
  /** Color de la marca para los botones principales. */
  color: string
  /** Desde dónde mira la cámara al empezar. */
  camara: [number, number, number]
  onSalir: () => void
  onProgramar?: () => void
  onConstruir?: () => void
}

interface Ficha { clave: string; foto: string; cantidad: number }

/** Tamaño del modelo en la escena: su lado más largo mide esto. */
const LADO = 150
/** Desde qué altura (en unidades LDraw) baja una pieza nueva hasta su sitio. */
const CAIDA = 70

function Modelo({ archivo, paso, onListo, onFichas }: { archivo: string; paso: number; onListo: () => void; onFichas: (f: Ficha[]) => void }) {
  const [raiz, setRaiz] = useState<THREE.Group | null>(null)
  const invalidar = useThree(s => s.invalidate)
  const anterior = useRef(-1)

  useEffect(() => {
    let vivo = true
    setRaiz(null)
    anterior.current = -1
    cargarLDraw(archivo).then(g => {
      if (!vivo) return
      g.rotation.x = Math.PI // LDraw usa Y hacia abajo
      g.updateMatrixWorld(true)
      const caja = new THREE.Box3().setFromObject(g)
      const tam = caja.getSize(new THREE.Vector3())
      const centro = caja.getCenter(new THREE.Vector3())
      const s = LADO / Math.max(tam.x, tam.y, tam.z || 1)
      g.scale.setScalar(s)
      g.position.set(-centro.x * s, -centro.y * s, -centro.z * s)
      for (const { obj } of piezasPorPaso(g)) obj.userData.sitio = obj.position.y
      setRaiz(g)
      onListo()
    }).catch(() => onListo())
    return () => { vivo = false }
  }, [archivo, onListo])

  // Se ven las piezas hasta el paso actual. Al avanzar, las nuevas bajan hasta su sitio.
  useEffect(() => {
    if (!raiz) return
    const nuevas: THREE.Object3D[] = []
    const grupos = new Map<string, { obj: THREE.Object3D; n: number }>()
    for (const { obj, paso: n } of piezasPorPaso(raiz)) {
      obj.visible = n <= paso
      obj.position.y = obj.userData.sitio
      if (n !== paso) continue
      nuevas.push(obj)
      const clave = `${obj.name}|${obj.userData.colorCode ?? ''}`
      const g = grupos.get(clave)
      if (g) g.n++; else grupos.set(clave, { obj, n: 1 })
    }
    onFichas([...grupos.entries()].map(([clave, { obj, n }]) => ({ clave, foto: miniaturaPieza(clave, obj), cantidad: n })))

    const avanza = paso === anterior.current + 1
    anterior.current = paso
    if (!avanza || !nuevas.length) { invalidar(); return }
    // En LDraw «arriba» es −y: la pieza empieza más arriba y baja frenando.
    const t0 = performance.now()
    let cuadro = 0
    const animar = () => {
      const k = Math.min(1, (performance.now() - t0) / 420)
      const falta = (1 - k) ** 3
      for (const o of nuevas) o.position.y = o.userData.sitio - CAIDA * falta
      invalidar()
      if (k < 1) cuadro = requestAnimationFrame(animar)
    }
    animar()
    return () => { cancelAnimationFrame(cuadro); for (const o of nuevas) o.position.y = o.userData.sitio }
  }, [paso, raiz, invalidar, onFichas])

  if (!raiz) return null
  return <primitive object={raiz} />
}

export default function GuiaArmado({ marca, sigla, guia, color, camara, onSalir, onProgramar, onConstruir }: Props) {
  const total = guia.pasos.length
  const piezas = useMemo(() => guia.pasos.reduce((n, p) => n + p.piezas, 0), [guia])
  const [empezado, setEmpezado] = useState(false)
  const [terminado, setTerminado] = useState(false)
  const [paso, setPaso] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [fichas, setFichas] = useState<Ficha[]>([])
  const [portada, setPortada] = useState('')
  const [montado, setMontado] = useState(false)
  const controles = useRef<any>(null)
  const actual = guia.pasos[paso]

  useEffect(() => { setMontado(true) }, [])
  useEffect(() => { setPaso(0); setEmpezado(false); setTerminado(false); setCargando(true); setFichas([]) }, [guia.id])
  useEffect(() => {
    let vivo = true
    setPortada('')
    miniatura(guia.archivo, true).then(u => { if (vivo) setPortada(u) }).catch(() => { /* la portada queda sin imagen */ })
    return () => { vivo = false }
  }, [guia.archivo])

  const alCargar = useCallback(() => setCargando(false), [])
  const ir = useCallback((n: number) => { setTerminado(false); setPaso(Math.max(0, Math.min(total - 1, n))) }, [total])
  const siguiente = useCallback(() => { if (paso >= total - 1) setTerminado(true); else ir(paso + 1) }, [paso, total, ir])
  const anterior = useCallback(() => { if (terminado) setTerminado(false); else ir(paso - 1) }, [terminado, paso, ir])
  const vistaInicial = () => controles.current?.reset()

  // Flechas del teclado para avanzar y retroceder; la página de atrás no se desplaza.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (!empezado) return
      if (e.key === 'ArrowRight') { e.preventDefault(); siguiente() }
      if (e.key === 'ArrowLeft') { e.preventDefault(); anterior() }
    }
    window.addEventListener('keydown', tecla)
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', tecla); document.body.style.overflow = antes }
  }, [empezado, siguiente, anterior])

  if (!montado) return null

  const hechos = terminado ? total : paso + 1
  const boton = 'flex h-12 items-center justify-center gap-2 rounded-xl text-base font-extrabold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-40 sm:h-14'

  return createPortal(
    <div className="fixed inset-0 z-[200] flex flex-col bg-white text-slate-900">
      {/* Barra superior */}
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 px-3 sm:px-5">
        <button onClick={onSalir} title="Volver a todos los modelos" className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">
          <LayoutGrid className="h-4 w-4" /> <span className="hidden sm:inline">Todos los modelos</span>
        </button>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold leading-tight tracking-tight">{guia.nombre}</p>
          <p className="hidden text-[11px] font-bold uppercase tracking-widest text-slate-400 sm:block">{marca} · guía de armado</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {empezado && <button onClick={vistaInicial} title="Volver a mirar el modelo desde el principio" className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:flex"><RotateCcw className="h-4 w-4" /> Vista inicial</button>}
          {empezado && (
            <EnviarTarea
              simulador={`${marca} (armado: ${guia.nombre})`}
              sigla={sigla}
              botonClassName="flex items-center gap-1.5 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm font-bold text-green-700 hover:bg-green-100 disabled:opacity-80"
              obtenerEntrega={() => ({
                output: `${marca} — armado de «${guia.nombre}»: ${hechos}/${total} pasos. ${terminado ? '✅ ¡Modelo terminado!' : '⏳ En progreso'}`,
                files: { armado: { modelo: guia.id, pasos: hechos, total, terminado } },
              })}
            />
          )}
          {onProgramar && <button onClick={onProgramar} title="Ir a programar este modelo" className="hidden items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-sm font-bold text-white hover:bg-green-700 md:flex"><Play className="h-4 w-4" /> Programarlo</button>}
        </div>
      </header>

      {/* Piezas del paso + modelo */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 lg:flex-row">
        <aside className="flex shrink-0 gap-3 overflow-auto rounded-2xl border border-sky-200 bg-sky-50 p-3 lg:w-64 lg:flex-col">
          <div className="grid shrink-0 place-items-center rounded-xl border border-sky-200 bg-sky-100 px-4 py-2 lg:py-3">
            <span className="whitespace-nowrap text-lg font-black tracking-wide text-slate-800">PASO {paso + 1}</span>
          </div>
          <div className="flex shrink-0 gap-2 lg:grid lg:grid-cols-2">
            {fichas.map(f => (
              <div key={f.clave} className={`flex w-24 shrink-0 flex-col items-center rounded-xl border border-slate-200 bg-white p-1.5 lg:w-auto ${fichas.length === 1 ? 'lg:col-span-2' : ''}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {f.foto ? <img src={f.foto} alt="" className="aspect-[4/3] w-full object-contain" /> : <div className="aspect-[4/3] w-full" />}
                <span className="text-lg font-black text-slate-800">×{f.cantidad}</span>
              </div>
            ))}
          </div>
          {actual && (
            <div className="min-w-[180px] flex-1 lg:min-w-0 lg:flex-none">
              <h3 className="text-base font-extrabold leading-snug text-slate-900">{actual.titulo}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{actual.info}</p>
            </div>
          )}
        </aside>

        <div className="relative min-h-[240px] min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <Canvas frameloop="demand" camera={{ position: [camara[0] * 0.8, camara[1] * 0.8, camara[2] * 0.8], fov: 34 }} dpr={[1, 2]} gl={{ antialias: true }}>
            <color attach="background" args={['#ffffff']} />
            <hemisphereLight args={['#ffffff', '#cbd5e1', 1.1]} />
            <directionalLight position={[120, 220, 140]} intensity={1.5} />
            <directionalLight position={[-140, 80, -120]} intensity={0.55} />
            <Modelo archivo={guia.archivo} paso={paso} onListo={alCargar} onFichas={setFichas} />
            <OrbitControls ref={controles} makeDefault enablePan minDistance={60} maxDistance={700} />
          </Canvas>
          {cargando && <div className="absolute inset-0 grid place-items-center bg-white/80 text-sm font-semibold text-slate-600"><span className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Cargando piezas reales…</span></div>}
          <p className="pointer-events-none absolute left-3 top-3 hidden rounded-lg border border-slate-200 bg-white/90 px-2.5 py-1 text-xs text-slate-500 sm:block">Arrastra para girar · botón derecho para mover · rueda para acercar</p>
          <p className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-200 bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-600">Piezas {piezas}</p>
          <p className="pointer-events-none absolute bottom-3 right-3 rounded-xl border border-slate-200 bg-white/95 px-3 py-1.5 text-sm font-extrabold text-slate-800 shadow-sm">Paso {paso + 1} de {total}</p>

          {terminado && (
            <div className="absolute inset-0 grid place-items-center bg-white/75 p-4 backdrop-blur-[2px]">
              <div className="flex max-w-md flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-xl">
                <Trophy className="h-12 w-12 text-amber-500" />
                <h3 className="text-2xl font-black tracking-tight">¡Lo armaste!</h3>
                <p className="text-sm text-slate-600">Terminaste «{guia.nombre}» con sus {piezas} piezas. Ahora dale vida.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {onProgramar && <button onClick={onProgramar} className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-green-700"><Play className="h-4 w-4" /> Programarlo</button>}
                  {onConstruir && <button onClick={onConstruir} className="flex items-center gap-2 rounded-xl bg-[#2f6fd6] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#275fb8]"><Hand className="h-4 w-4" /> Ahora ármalo tú</button>}
                  <button onClick={() => setTerminado(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">Ver el modelo</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Avance y botones */}
      <footer className="shrink-0 border-t border-slate-200 px-3 pb-3 pt-2">
        <input type="range" min={0} max={total - 1} value={paso} onChange={e => ir(Number(e.target.value))} aria-label="Ir a un paso"
          className="mb-2 h-2 w-full cursor-pointer" style={{ accentColor: '#2f7fd6' }} />
        <div className="grid grid-cols-3 gap-3">
          <button onClick={anterior} disabled={paso === 0 && !terminado} className={`${boton} bg-[#3f86c6] hover:bg-[#3777b1]`}><ArrowLeft className="h-5 w-5" /> Anterior</button>
          <button onClick={() => ir(total - 1)} disabled={paso === total - 1} className={`${boton} bg-amber-400 !text-slate-900 hover:bg-amber-500`}>Completo</button>
          <button onClick={siguiente} disabled={terminado} className={`${boton} hover:brightness-95`} style={{ background: color }}>{paso === total - 1 ? 'Terminar' : 'Siguiente'} <ArrowRight className="h-5 w-5" /></button>
        </div>
      </footer>

      {/* Portada */}
      {!empezado && (
        <div className="absolute inset-0 top-14 grid place-items-center overflow-auto bg-white/85 p-4 backdrop-blur-sm">
          <div className="grid w-full max-w-5xl items-center gap-6 rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl sm:p-10 md:grid-cols-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal-700">{marca} · guía interactiva 3D</p>
              <h2 className="mt-2 text-4xl font-black leading-none tracking-tight text-emerald-950 sm:text-6xl">{guia.nombre}</h2>
              <p className="mt-4 text-base text-slate-600">{guia.descripcion}</p>
              <p className="mt-2 text-sm font-semibold text-slate-500">{total} pasos · {piezas} piezas · {guia.equipo}</p>
              <button onClick={() => setEmpezado(true)} className="mt-6 rounded-xl px-8 py-4 text-lg font-extrabold text-white shadow hover:brightness-95" style={{ background: color }}>Comenzar construcción</button>
            </div>
            <div className="grid aspect-[4/3] place-items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {portada ? <img src={portada} alt={guia.nombre} className="h-full w-full object-contain" /> : <Loader2 className="h-8 w-8 animate-spin text-slate-300" />}
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}
