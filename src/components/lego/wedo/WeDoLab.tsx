'use client'

/**
 * Simulador LEGO WeDo 2.0: editor de bloques (Blockly) + modelo en 3D, con clases por cursos
 * (cada una con su solución) y modo libre. Si se conecta un Smart Hub real por Bluetooth,
 * el mismo programa mueve el motor, la luz y el zumbador de verdad y lee sus sensores.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import {
  Play, Square, RotateCcw, Maximize2, Minimize2, Trophy, Loader2, ChevronDown, ChevronUp, Lightbulb, Wand2, Eraser, ChevronRight,
  Bluetooth, BluetoothOff, Hammer, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Vibrate, Hand, BatteryMedium, LayoutGrid, Type, Folder, Cog, TriangleRight, Package, RefreshCw, MapPin, Timer, Drum,
} from 'lucide-react'

import { IconoEmoji } from '@/components/IconoEmoji'
import { useExpand } from '@/hooks/useExpand'
import { useRanuraSimulador } from '@/hooks/useRanuraSimulador'
import ControlPasos from '@/components/simuladores/ControlPasos'
import { conPasos, sinPaso } from '@/lib/pasosBloques'
import EnviarTarea from '@/components/simuladores/EnviarTarea'
import { WeDoMotor, LUCES, type Inclinacion } from './engineWeDo'
import { crearApiWeDo, SONIDOS } from './apiWeDo'
import { definirBloquesWeDo, crearTemaWeDo, crearGeneradorWeDo, TOOLBOX_WEDO } from './bloquesWeDo'
import { CURSOS_W, MISIONES_W, MODELOS } from './misionesWeDo'
import { HubWeDo, bluetoothDisponible, motivoSinBluetooth, type EstadoHub, type PiezaPuerto } from './bluetoothWeDo'
import { tocarSonido, tocarTono, tocarNotas } from './sonidoWeDo'
import EditorIconos from '../iconos/EditorIconos'
import { defDe, textoValor, type Icono } from '../iconos/nucleo'
import { cambiarProyecto, listarProyectos } from '../iconos/proyectos'
import { KIT_WEDO, codigoIconos, desdeBloques } from './iconosWeDo'

const EscenaWeDo = dynamic(() => import('./EscenaWeDo'), { ssr: false })

const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor
const PROGRAMA_INICIAL = { blocks: { languageVersion: 0, blocks: [{ type: 'wedo_inicio', x: 40, y: 40 }] } }
const VELOCIDADES = [1, 2, 4]
const CLAVE_LOGROS = 'wedo-logros'
const clavePrograma = (id: string) => 'wedo-programa-' + id
const claveIconos = (id: string) => 'wedo-iconos-' + id
const CLAVE_MODO = 'wedo-modo'
type Modo = 'iconos' | 'texto'
const leer = (clave: string): any => { try { return JSON.parse(localStorage.getItem(clave) || 'null') } catch { return null } }
const guardar = (clave: string, valor: unknown) => { try { localStorage.setItem(clave, JSON.stringify(valor)) } catch { /* sin almacenamiento */ } }

const NOMBRE_PIEZA: Record<Exclude<PiezaPuerto, null>, string> = { motor: 'motor', movimiento: 'sensor de movimiento', inclinacion: 'sensor de inclinación', otro: 'otra pieza' }
const TEXTO_INCLINACION: Record<Inclinacion, string> = { ninguna: 'sin inclinar', arriba: 'arriba', abajo: 'abajo', izquierda: 'izquierda', derecha: 'derecha', sacudir: 'sacudido' }
/** El motor real no arranca con muy poca energía: la potencia 1–10 se reparte entre 30 % y 100 %. */
const potenciaReal = (v: number) => (v === 0 ? 0 : Math.sign(v) * Math.round(30 + (Math.abs(v) * 10 - 1) * 70 / 9))

export const CLAVE_PROYECTOS_WEDO = 'wedo-proyectos'
const CLAVE_PROYECTOS = CLAVE_PROYECTOS_WEDO
const MISION_PROYECTO = 'libre-milo'

interface Props { modeloInicial?: string; misionInicial?: string; /** Proyecto guardado que se abre (modo libre). */ proyecto?: string; onArmar?: (modeloId: string) => void }

export default function WeDoLab({ modeloInicial, misionInicial, proyecto, onArmar }: Props = {}) {
  const divBloques = useRef<HTMLDivElement>(null)
  const ws = useRef<any>(null)
  const libs = useRef<any>(null)
  const motorRef = useRef<WeDoMotor | undefined>(undefined)
  if (!motorRef.current) motorRef.current = new WeDoMotor()
  const motor = motorRef.current
  const hubRef = useRef<HubWeDo | undefined>(undefined)
  if (!hubRef.current) hubRef.current = new HubWeDo()
  const hub = hubRef.current

  const { expanded, toggle } = useExpand()
  // abierto a pantalla completa desde la lista de simuladores: el nombre y el botón de ampliar ya están en la barra de arriba
  const enBarra = !!useRanuraSimulador()
  const [listo, setListo] = useState(false)
  const [misionIdx, setMisionIdx] = useState(() => Math.max(0, proyecto ? MISIONES_W.findIndex(m => m.id === MISION_PROYECTO) : misionInicial ? MISIONES_W.findIndex(m => m.id === misionInicial) : modeloInicial ? MISIONES_W.findIndex(m => m.mundo.modelo === modeloInicial) : 0))
  const mision = MISIONES_W[misionIdx]
  const modelo = MODELOS.find(m => m.id === mision.mundo.modelo)!
  const [version, setVersion] = useState(0)
  const [velocidad, setVelocidad] = useState(1)
  const [corriendo, setCorriendo] = useState(false)
  const [enMarcha, setEnMarcha] = useState<string[]>([])
  const [logrado, setLogrado] = useState(false)
  const [guiaAbierta, setGuiaAbierta] = useState(true)
  const [aviso, setAviso] = useState('')
  const [confirma, setConfirma] = useState<'' | 'solucion' | 'borrar'>('')
  const [logros, setLogros] = useState<string[]>([])
  const [mano, setMano] = useState<number | null>(null)
  const [hud, setHud] = useState({ distancia: 10, inclinacion: 'ninguna' as Inclinacion, luz: 3, pantalla: '', encendido: false, potencia: 10, sentido: 1, tiempo: 0, altura: 0, brazo: 0, x: 0, golpes: 0 })
  const [estadoHub, setEstadoHub] = useState<EstadoHub>(hub.estado)
  const [conectando, setConectando] = useState(false)
  const misionRef = useRef(mision)
  misionRef.current = mision
  // Dos formas de programar: bloques grandes con íconos (como la app de WeDo) o bloques con texto.
  const [modo, setModo] = useState<Modo>('iconos')
  const [iconos, setIconos] = useState<Icono[]>([])
  const iconosRef = useRef(iconos)
  iconosRef.current = iconos
  const modoRef = useRef(modo)
  modoRef.current = modo
  // proyecto guardado («Mis proyectos») que se está editando; al elegir otra clase se suelta
  const proyectoRef = useRef(proyecto || '')
  const [nombreProyecto, setNombreProyecto] = useState('')
  useEffect(() => {
    const pr = proyectoRef.current ? listarProyectos(CLAVE_PROYECTOS).find(x => x.id === proyectoRef.current) : undefined
    if (pr) { setIconos(pr.iconos); setNombreProyecto(pr.nombre); return }
    proyectoRef.current = ''
    if (leer(CLAVE_MODO) === 'texto') setModo('texto')
    const g = leer(claveIconos(misionRef.current.id))
    if (Array.isArray(g)) setIconos(g)
  }, [])
  const cambiarIconos = (p: Icono[]) => {
    setIconos(p)
    if (proyectoRef.current) cambiarProyecto(CLAVE_PROYECTOS, proyectoRef.current, { iconos: p }); else guardar(claveIconos(misionRef.current.id), p)
  }
  const cambiarModo = (m: Modo) => { setModo(m); guardar(CLAVE_MODO, m); setConfirma(''); setAviso('') }

  useEffect(() => { const l = leer(CLAVE_LOGROS); if (Array.isArray(l)) setLogros(l) }, [])

  // ---- hub real: sus sensores mandan y recibe las salidas del programa ----
  useEffect(() => {
    hub.alCambiar = e => {
      setEstadoHub(e)
      motor.real = { distancia: e.conectado ? e.distancia : null, inclinacion: e.conectado ? e.inclinacion : null }
    }
    motor.alSalida = () => {
      if (!hub.estado.conectado) return
      void hub.motor(potenciaReal(motor.velocidad())).catch(() => {})
      void hub.luz(motor.luz).catch(() => {})
    }
    const relojes: any[] = []
    const enHub = (notas: [number, number][]) => {
      if (!hub.estado.conectado) return
      let t = 0
      for (const [hz, ms] of notas) { if (hz) relojes.push(setTimeout(() => { void hub.tono(hz, ms).catch(() => {}) }, t)); t += ms }
    }
    motor.alSonido = id => { tocarSonido(id); enHub(SONIDOS[id]?.notas || []) }
    // cada tambor del mono suena distinto
    motor.alGolpe = lado => tocarNotas([[lado ? 147 : 98, 70]], 0.12)
    motor.alTono = (hz, ms) => { tocarTono(hz, ms); enHub([[hz, ms]]) }
    return () => { relojes.forEach(clearTimeout); motor.alSalida = () => {}; hub.alCambiar = () => {} }
  }, [hub, motor])
  useEffect(() => () => { void hub.desconectar() }, [hub])
  // con el hub real el tiempo debe ser el de verdad
  useEffect(() => { if (estadoHub.conectado) setVelocidad(1) }, [estadoHub.conectado])

  const conectar = async () => {
    setAviso('')
    if (estadoHub.conectado) { await hub.desconectar(); return }
    if (!bluetoothDisponible()) { setAviso(motivoSinBluetooth()); return }
    setConectando(true)
    try { await hub.conectar(); motor.alSalida() }
    catch (e: any) {
      // cerrar la ventana de elegir dispositivo no es un error
      if (e?.name !== 'NotFoundError') setAviso('No pude conectar con el hub: ' + (e?.message || e) + ' Enciéndelo (botón verde) y acércalo a la computadora.')
    } finally { setConectando(false) }
  }

  // HUD en vivo
  useEffect(() => {
    const id = setInterval(() => setHud({
      distancia: motor.distancia(), inclinacion: motor.inclinacion(), luz: motor.luz, pantalla: motor.pantalla,
      encendido: motor.encendido, potencia: motor.potencia, sentido: motor.sentido, tiempo: motor.tiempo,
      altura: motor.altura, brazo: motor.gradosBrazo(), x: motor.x, golpes: motor.golpes,
    }), 120)
    return () => clearInterval(id)
  }, [motor])

  const cargarPrograma = useCallback((prog: unknown) => {
    if (!ws.current || !libs.current) return
    const { Blockly } = libs.current
    try { ws.current.clear(); Blockly.serialization.workspaces.load(prog, ws.current) }
    catch { try { ws.current.clear(); Blockly.serialization.workspaces.load(PROGRAMA_INICIAL, ws.current) } catch { /* vacío */ } }
    ws.current.scrollCenter?.()
  }, [])

  // Iniciar Blockly
  useEffect(() => {
    let vivo = true
    let reloj: any
    ;(async () => {
      const Blockly: any = await import('blockly')
      const jsMod: any = await import('blockly/javascript')
      const Es: any = await import('blockly/msg/es')
      if (!vivo || !divBloques.current) return
      Blockly.setLocale(Es.default || Es)
      definirBloquesWeDo(Blockly)
      libs.current = { Blockly, gen: crearGeneradorWeDo(jsMod) }
      ws.current = Blockly.inject(divBloques.current, {
        toolbox: TOOLBOX_WEDO, theme: crearTemaWeDo(Blockly), renderer: 'zelos', media: '/blockly-media/',
        trashcan: true, zoom: { controls: true, wheel: true, startScale: 0.8, maxScale: 1.6, minScale: 0.4 },
        grid: { spacing: 26, length: 2, colour: '#e2e8f0', snap: true },
      })
      cargarPrograma(leer(clavePrograma(misionRef.current.id)) || PROGRAMA_INICIAL)
      ws.current.addChangeListener((e: any) => {
        if (e.isUiEvent) return
        clearTimeout(reloj)
        reloj = setTimeout(() => { if (ws.current) guardar(clavePrograma(misionRef.current.id), Blockly.serialization.workspaces.save(ws.current)) }, 400)
      })
      setListo(true)
    })()
    return () => { vivo = false; clearTimeout(reloj); motor.detener(); ws.current?.dispose(); ws.current = null }
  }, [motor, cargarPrograma])

  useEffect(() => {
    const el = divBloques.current
    if (!el) return
    const ro = new ResizeObserver(() => { if (ws.current && libs.current) libs.current.Blockly.svgResize(ws.current) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const compilar = (pasos = false): string => {
    if (modoRef.current === 'iconos') return codigoIconos(iconosRef.current, pasos)
    const { gen } = libs.current, texto = (): string => gen.workspaceToCode(ws.current)
    ws.current.getBlocksByType('wedo_inicio').forEach(sinPaso)
    return pasos ? conPasos(gen, texto) : texto()
  }

  const marcarLogro = useCallback((id: string) => {
    setLogrado(true)
    setLogros(l => { if (l.includes(id)) return l; const n = [...l, id]; guardar(CLAVE_LOGROS, n); return n })
  }, [])

  const ejecutar = useCallback(async () => {
    if (!listo || corriendo) return
    setAviso(''); setLogrado(false); setConfirma('')
    motor.detener(); motor.reiniciar(); motor.mano = mano
    let codigo = ''
    try { codigo = compilar().trim() && compilar(true) } catch (e: any) { setAviso('No pude leer el programa: ' + (e?.message || e)); return }
    if (!codigo.trim()) { setAviso(modoRef.current === 'iconos' ? 'Toca un bloque de la paleta de abajo para ponerlo después de «Al iniciar» y pulsa Ejecutar. Si no sabes por dónde empezar, pulsa «Ver solución».' : 'Arrastra bloques debajo de «▶ al empezar» y pulsa Ejecutar. Si no sabes por dónde empezar, pulsa «Ver solución».'); return }
    setCorriendo(true)
    const token = motor.nuevaEjecucion()
    const api = crearApiWeDo(motor, token)
    motor.alPaso = () => { if (motor.vivo(token) && mision.logro(motor)) { marcarLogro(mision.id); motor.detener() } }
    try {
      const fn = new AsyncFunction('api', codigo)
      await fn(api)
      // el programa terminó: el mundo sigue hasta que pase todo lo que tenía que pasar
      if (motor.vivo(token)) {
        motor.encendido = false; motor.alSalida()
        if (mision.duracion && motor.tiempo < mision.duracion) await motor.pausa(token, (mision.duracion - motor.tiempo) * 1000 + 200)
      }
    } catch (e: any) {
      if (e && e.name !== 'Detenido') setAviso('Error al ejecutar: ' + (e?.message || e))
    } finally {
      if (motor.vivo(token)) { motor.alPaso = null; if (mision.logro(motor)) marcarLogro(mision.id); motor.detener() }
      setCorriendo(false)
    }
  }, [listo, corriendo, motor, mision, marcarLogro, mano])

  const parar = () => { motor.detener(); setCorriendo(false) }
  const reiniciar = () => { motor.detener(); motor.reiniciar(); motor.mano = mano; setCorriendo(false); setLogrado(false); setAviso('') }

  const elegirMision = (i: number) => {
    motor.detener()
    if (ws.current && libs.current) guardar(clavePrograma(mision.id), libs.current.Blockly.serialization.workspaces.save(ws.current))
    const m = MISIONES_W[i]
    misionRef.current = m
    proyectoRef.current = ''; setNombreProyecto('')
    setMano(null)
    setMisionIdx(i); setVersion(v => v + 1); setCorriendo(false); setLogrado(false); setAviso(''); setConfirma(''); setGuiaAbierta(true)
    cargarPrograma(leer(clavePrograma(m.id)) || PROGRAMA_INICIAL)
    const g = leer(claveIconos(m.id))
    setIconos(Array.isArray(g) ? g : [])
  }

  const verSolucion = () => {
    if (confirma !== 'solucion') { setConfirma('solucion'); return }
    setConfirma('')
    if (!mision.solucion) return
    reiniciar()
    const enIconos = modo === 'iconos' ? desdeBloques(mision.solucion) : null
    if (enIconos) { cambiarIconos(enIconos); setAviso('Cargué un programa que funciona. Pulsa ▶ Ejecutar, míralo y luego cámbiale números para ver qué pasa.'); return }
    cargarPrograma(mision.solucion)
    if (modo === 'iconos') { cambiarModo('texto'); setAviso('Esta solución usa decisiones («si…») que solo existen en los bloques con texto: te la muestro ahí. Pulsa ▶ Ejecutar y mírala.') }
    else setAviso('Cargué un programa que funciona. Pulsa ▶ Ejecutar, míralo y luego cámbiale números para ver qué pasa.')
  }
  const borrar = () => {
    if (confirma !== 'borrar') { setConfirma('borrar'); return }
    setConfirma(''); reiniciar()
    if (modo === 'iconos') cambiarIconos([]); else cargarPrograma(PROGRAMA_INICIAL)
  }

  const ponerMano = (v: number | null) => { setMano(v); motor.mano = v }
  const inclinar = (l: Inclinacion) => { motor.inclinacionManual = l }
  const sostener = (l: Inclinacion) => ({
    onPointerDown: () => inclinar(l), onPointerUp: () => inclinar('ninguna'), onPointerLeave: () => inclinar('ninguna'), onPointerCancel: () => inclinar('ninguna'),
  })

  const curso = CURSOS_W.find(c => c.id === mision.curso)
  const haySiguiente = misionIdx < MISIONES_W.length - 1
  const hechasCurso = MISIONES_W.filter(m => m.curso === mision.curso && logros.includes(m.id)).length
  const totalCurso = MISIONES_W.filter(m => m.curso === mision.curso).length
  const luz = LUCES[hud.luz] || LUCES[0]
  const usaInclinacion = modelo.sensores.includes('inclinacion')
  const sensorRealMov = estadoHub.conectado && estadoHub.distancia !== null
  const sensorRealInc = estadoHub.conectado && estadoHub.inclinacion !== null
  const btnTilt = 'grid h-8 w-8 place-items-center rounded-lg bg-white text-slate-700 shadow-sm ring-1 ring-slate-300 active:bg-sky-500 active:text-white disabled:opacity-40'

  return (
    <div className={`flex flex-col overflow-hidden rounded-xl border border-slate-300 bg-slate-100 text-slate-900 ${expanded ? 'fixed inset-0 z-[200] rounded-none' : 'relative h-full min-h-[560px]'}`}>
      {/* Barra superior */}
      <div className="flex flex-wrap items-center gap-2 bg-[#0e86d4] px-3 py-2 text-white">
        {!enBarra && <span className="text-sm font-extrabold tracking-tight">LEGO WeDo 2.0</span>}
        <select value={misionIdx} onChange={e => elegirMision(Number(e.target.value))} title="Elige una clase"
          className="max-w-[55vw] rounded-md border border-white/40 bg-white/15 px-2.5 py-1.5 text-sm font-bold text-white focus:bg-white focus:text-slate-900 focus:outline-none">
          {CURSOS_W.map(c => (
            <optgroup key={c.id} label={c.nombre} className="text-slate-900">
              {MISIONES_W.map((m, i) => m.curso === c.id && (
                <option key={m.id} value={i} className="text-slate-900">{logros.includes(m.id) ? '✓ ' : ''}{m.titulo}</option>
              ))}
            </optgroup>
          ))}
        </select>
        {nombreProyecto
          ? <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-sky-800" title="Estás editando este proyecto: se guarda solo"><Folder className="mr-1 inline h-3 w-3" />{nombreProyecto}</span>
          : <span className="hidden rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold sm:inline">{mision.nivel}</span>}
        {mision.curso !== 'libre' && <span className="hidden rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold md:inline" title="Actividades logradas en este curso"><Trophy className="mr-1 inline h-3 w-3" />{hechasCurso}/{totalCurso}</span>}
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={conectar} disabled={conectando} title={estadoHub.conectado ? 'Desconectar el hub' : 'Conecta un Smart Hub real por Bluetooth'}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold transition ${estadoHub.conectado ? 'bg-emerald-400 text-emerald-950 hover:bg-emerald-300' : 'bg-white/90 text-sky-800 hover:bg-white'} disabled:opacity-70`}>
            {conectando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : estadoHub.conectado ? <Bluetooth className="h-3.5 w-3.5" /> : <BluetoothOff className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{conectando ? 'Buscando…' : estadoHub.conectado ? estadoHub.nombre : 'Conectar hub real'}</span>
          </button>
          <EnviarTarea
            simulador="LEGO WeDo 2.0"
            sigla="WEDO"
            botonClassName="flex items-center gap-1.5 rounded-md bg-white/90 px-2.5 py-1 text-xs font-bold text-green-700 hover:bg-white disabled:opacity-80"
            obtenerEntrega={() => {
              let codigo = ''
              try { codigo = compilar() } catch { /* sin bloques */ }
              const ok = logrado || logros.includes(mision.id)
              return {
                output: `LEGO WeDo 2.0 — ${curso?.nombre || ''} · «${mision.titulo}» (${mision.nivel}) con ${modelo.nombre}. ${ok ? 'Lograda' : 'En progreso'}.${estadoHub.conectado ? ' Probado con un hub real.' : ''}`,
                code: codigo || '(sin bloques)',
                files: { wedo: { mision: mision.id, curso: mision.curso, logrado: ok, modelo: modelo.id, logros } },
              }
            }}
          />
          <button onClick={toggle} title={expanded ? 'Salir de pantalla completa' : 'Pantalla completa'} className={`rounded-md p-1.5 hover:bg-white/20 ${enBarra ? 'hidden' : ''}`}>
            {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Editor de bloques */}
        <div className="relative min-h-[520px] flex-1 border-slate-300 bg-white lg:min-h-[320px] lg:border-r">
          <div ref={divBloques} className={`absolute inset-x-0 bottom-0 top-12 lg:top-0 ${modo === 'texto' ? '' : 'invisible'}`} />
          {modo === 'iconos' && <div className="absolute inset-x-0 bottom-0 top-12 lg:top-0"><EditorIconos kit={KIT_WEDO} programa={iconos} onCambio={cambiarIconos} bloqueado={corriendo} enMarcha={enMarcha} onEjecutar={ejecutar} onParar={parar} /></div>}
          {!listo && <div className="absolute inset-0 grid place-items-center bg-white text-sm text-slate-500"><Loader2 className="h-6 w-6 animate-spin" /></div>}
          <div className="absolute inset-x-2 top-2 z-10 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap [&>*]:shrink-0 lg:left-auto">
            <div className="flex overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-300" title="Cómo quieres programar">
              <button onClick={() => cambiarModo('iconos')} className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold ${modo === 'iconos' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}><LayoutGrid className="h-3.5 w-3.5" /> Íconos</button>
              <button onClick={() => cambiarModo('texto')} className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold ${modo === 'texto' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}><Type className="h-3.5 w-3.5" /> Bloques clásicos</button>
            </div>
            {mision.solucion && (
              <button onClick={verSolucion} title="Carga un programa que resuelve esta actividad"
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm transition ${confirma === 'solucion' ? 'bg-amber-500 text-white' : 'bg-white text-amber-700 ring-1 ring-amber-300 hover:bg-amber-50'}`}>
                <Wand2 className="h-3.5 w-3.5" /> {confirma === 'solucion' ? '¿Reemplazar tu programa? Sí' : 'Ver solución'}
              </button>
            )}
            <button onClick={borrar} title="Borra todos los bloques"
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm transition ${confirma === 'borrar' ? 'bg-red-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50'}`}>
              <Eraser className="h-3.5 w-3.5" /> {confirma === 'borrar' ? '¿Borrar todo? Sí' : 'Borrar'}
            </button>
            {confirma && <button onClick={() => setConfirma('')} className="rounded-lg bg-white px-2 py-1.5 text-xs font-bold text-slate-600 shadow-sm ring-1 ring-slate-300">No</button>}
          </div>
        </div>

        {/* Escena + panel */}
        <div className={`flex w-full shrink-0 flex-col gap-2 overflow-y-auto bg-slate-100 p-2 ${expanded ? 'lg:w-[540px]' : 'lg:w-[440px]'}`}>
          {/* Controles */}
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <button onClick={ejecutar} disabled={!listo || corriendo} title="Ejecutar" className={`${modo === 'iconos' ? 'hidden' : 'flex'} items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-bold text-white transition ${corriendo ? 'bg-green-300' : 'bg-green-600 hover:bg-green-700'}`}><Play className="h-4 w-4" /> Ejecutar</button>
            <button onClick={parar} title="Detener" className={`${modo === 'iconos' ? 'hidden' : 'flex'} items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-bold text-white transition ${corriendo ? 'bg-red-600 hover:bg-red-700' : 'bg-red-300'}`}><Square className="h-4 w-4" /> Detener</button>
            <div className={`flex overflow-hidden rounded-lg ring-1 ring-slate-300 ${estadoHub.conectado ? 'opacity-40' : ''}`} title={estadoHub.conectado ? 'Con el hub real la simulación va a velocidad normal' : 'Velocidad de la simulación'}>
              {VELOCIDADES.map(v => (
                <button key={v} disabled={estadoHub.conectado} onClick={() => setVelocidad(v)} className={`px-2 py-1.5 text-xs font-bold ${velocidad === v ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>×{v}</button>
              ))}
            </div>
            <button onClick={reiniciar} title="Vuelve todo al inicio" className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-200"><RotateCcw className="h-3.5 w-3.5" /> Reiniciar</button>
          </div>
          <ControlPasos
            pasos={motor.pasos} corriendo={corriendo} espacio={() => (modo === 'texto' ? ws.current : null)} onActivos={setEnMarcha}
            nombreDe={id => { const i = modo === 'iconos' ? iconos.find(x => x.id === id) : undefined; return i ? [defDe(KIT_WEDO, i.tipo)?.nombre, textoValor(KIT_WEDO, i)].filter(Boolean).join(' · ') : null }}
            bloqueado={estadoHub.conectado ? 'Con el hub real el programa va a velocidad normal' : undefined}
          />

          {/* Escena 3D */}
          <div className="relative w-full shrink-0 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm" style={{ aspectRatio: '4 / 3' }}>
            <EscenaWeDo motor={motor} mundo={mision.mundo} version={version} velocidad={velocidad} />
            {/* HUD */}
            <div className="pointer-events-none absolute left-1.5 top-1.5 flex flex-col items-start gap-1 text-[11px] font-bold">
              <span className="flex items-center gap-1.5 rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm">
                <span className="h-3 w-3 rounded-full ring-1 ring-black/20" style={{ background: luz.css, boxShadow: hud.luz ? `0 0 8px ${luz.css}` : 'none' }} /> luz {hud.luz} · {luz.nombre}
              </span>
              {modelo.motor && <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm"><Cog className="mr-1 inline h-3 w-3 text-slate-500" />{hud.encendido ? `${hud.sentido === 1 ? '↻' : '↺'} potencia ${hud.potencia}` : 'apagado'}</span>}
              <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm"><Hand className="mr-1 inline h-3 w-3 text-slate-500" />{hud.distancia}{sensorRealMov ? ' (hub)' : ''}</span>
              {usaInclinacion && <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm"><TriangleRight className="mr-1 inline h-3 w-3 text-slate-500" />{TEXTO_INCLINACION[hud.inclinacion]}{sensorRealInc ? ' (hub)' : ''}</span>}
              {modelo.id === 'grua' && <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm"><Package className="mr-1 inline h-3 w-3 text-slate-500" />altura {hud.altura.toFixed(1)} cm</span>}
              {modelo.id === 'condor' && <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm"><RefreshCw className="mr-1 inline h-3 w-3 text-slate-500" />giro {Math.round(Math.abs(hud.brazo))}°</span>}
              {modelo.id === 'mono' && <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm"><Drum className="mr-1 inline h-3 w-3 text-slate-500" />{hud.golpes} {hud.golpes === 1 ? 'golpe' : 'golpes'}</span>}
              {modelo.id === 'bolido' && <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm"><MapPin className="mr-1 inline h-3 w-3 text-slate-500" />{Math.round(hud.x)} cm</span>}
              <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-slate-700 shadow-sm"><Timer className="mr-1 inline h-3 w-3 text-slate-500" />{hud.tiempo.toFixed(1)} s</span>
            </div>
            {hud.pantalla !== '' && (
              <div className="pointer-events-none absolute right-2 top-2 min-w-[3rem] rounded-lg border-2 border-slate-700 bg-slate-900 px-3 py-1 text-center font-mono text-lg font-bold text-emerald-300 shadow">{hud.pantalla}</div>
            )}
            {logrado && (
              <div className="absolute inset-x-0 top-2 mx-auto flex w-max items-center gap-2 rounded-full bg-green-600 py-1 pl-3 pr-1 text-xs font-bold text-white shadow-lg">
                <Trophy className="h-4 w-4" /> ¡Lograda!
                {haySiguiente && <button onClick={() => elegirMision(misionIdx + 1)} className="flex items-center rounded-full bg-white px-2 py-0.5 text-green-700 hover:bg-green-50">Siguiente <ChevronRight className="h-3.5 w-3.5" /></button>}
              </div>
            )}
          </div>

          {/* Sensores a mano */}
          <div className="shrink-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <Hand className="h-4 w-4 shrink-0 text-orange-500" />
              <span className="font-bold text-slate-700">Mano frente al sensor</span>
              {sensorRealMov ? <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">lo lee el hub real: {estadoHub.distancia}</span> : (
                <>
                  <input type="range" min={0} max={10} step={1} value={mano ?? 10} onChange={e => ponerMano(Number(e.target.value))} className="min-w-0 flex-1 accent-orange-500" aria-label="Distancia de la mano al sensor" />
                  <span className="w-5 text-center font-mono font-bold text-slate-800">{mano ?? '–'}</span>
                  <button onClick={() => ponerMano(null)} disabled={mano === null} title="Quita la mano: el sensor vuelve a ver lo que hay en la escena" className="rounded-md bg-slate-100 px-2 py-1 font-bold text-slate-600 hover:bg-slate-200 disabled:opacity-40">Quitar</button>
                </>
              )}
            </div>
            {usaInclinacion && (
              <div className="mt-2 flex items-center gap-2 border-t border-slate-200 pt-2">
                <span className="font-bold text-slate-700">Inclinar el sensor</span>
                {sensorRealInc ? <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">lo lee el hub real: {TEXTO_INCLINACION[estadoHub.inclinacion!]}</span> : (
                  <div className="ml-auto flex items-center gap-1">
                    <button {...sostener('izquierda')} title="Mantén presionado: inclinar a la izquierda" className={btnTilt}><ArrowLeft className="h-4 w-4" /></button>
                    <button {...sostener('arriba')} title="Mantén presionado: inclinar hacia arriba" className={btnTilt}><ArrowUp className="h-4 w-4" /></button>
                    <button {...sostener('abajo')} title="Mantén presionado: inclinar hacia abajo" className={btnTilt}><ArrowDown className="h-4 w-4" /></button>
                    <button {...sostener('derecha')} title="Mantén presionado: inclinar a la derecha" className={btnTilt}><ArrowRight className="h-4 w-4" /></button>
                    <button {...sostener('sacudir')} title="Mantén presionado: sacudir" className={`${btnTilt} flex w-auto items-center gap-1 whitespace-nowrap px-2 font-bold`}><Vibrate className="h-4 w-4" /> Sacudir</button>
                  </div>
                )}
              </div>
            )}
          </div>

          {aviso && <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900">{aviso}</div>}

          {/* Hub real */}
          {estadoHub.conectado && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-bold">
                <Bluetooth className="h-4 w-4" /> {estadoHub.nombre} conectado
                {estadoHub.bateria !== null && <span className="ml-auto flex items-center gap-1 font-semibold"><BatteryMedium className="h-4 w-4" /> {estadoHub.bateria}%</span>}
              </div>
              <p className="mt-1">Puerto 1: <b>{estadoHub.puertos[0] ? NOMBRE_PIEZA[estadoHub.puertos[0]] : 'vacío'}</b> · Puerto 2: <b>{estadoHub.puertos[1] ? NOMBRE_PIEZA[estadoHub.puertos[1]] : 'vacío'}</b></p>
              <p className="mt-1 text-emerald-800">Al pulsar Ejecutar, el programa mueve el motor, la luz y el zumbador del hub de verdad. Los sensores que conectes reemplazan a los de la pantalla.</p>
              {estadoHub.bateriaBaja && <p className="mt-1 font-bold text-red-700">Las pilas del hub están bajas.</p>}
            </div>
          )}

          {/* Guía de la actividad */}
          <div className="shrink-0 rounded-xl border border-slate-300 bg-white">
            <button onClick={() => setGuiaAbierta(a => !a)} className="flex w-full items-center gap-2 px-3 py-2 text-left">
              <IconoEmoji emoji={mision.emoji} className="h-5 w-5 shrink-0 text-slate-600" />
              <span className="flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wide text-slate-400">{curso?.nombre}</span>
                <span className="block text-sm font-bold text-slate-900">{mision.titulo}</span>
              </span>
              {guiaAbierta ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
            </button>
            {guiaAbierta && (
              <div className="border-t border-slate-200 px-3 py-2">
                <p className="mb-2 text-[15px] leading-snug text-slate-800"><b className="text-sky-700">Objetivo:</b> {mision.objetivo}</p>
                {mision.pista.length > 0 && (
                  <ol className="space-y-1.5 text-[13.5px] leading-snug text-slate-700">
                    {mision.pista.map((p, i) => (
                      <li key={i} className="flex gap-1.5"><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" /><span>{p}</span></li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </div>

          {/* Modelo */}
          <div className="shrink-0 rounded-xl border border-slate-300 bg-white px-3 py-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Modelo</p>
            <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900"><IconoEmoji emoji={modelo.emoji} className="h-4 w-4 text-slate-600" />{modelo.nombre}</p>
            <p className="mt-0.5 text-[12px] text-slate-600">{modelo.descripcion}</p>
            <p className="mt-1 text-[11px] text-slate-500">Lleva: {modelo.equipo}.</p>
            {onArmar && (
              <button onClick={() => onArmar(modelo.id)} className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#0e86d4] px-2.5 py-1.5 text-xs font-bold text-white hover:brightness-95"><Hammer className="h-3.5 w-3.5" /> Ver cómo se arma con piezas reales</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
