'use client'

/**
 * Simulador de micro:bit: editor de bloques (Blockly) + placa interactiva (LED, botones, gestos,
 * sensores, pines y sonido), con clases por cursos (cada una con su solución) y modo libre.
 * El mismo programa se puede ver en MicroPython, como iría en una placa real.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { IconoEmoji } from '@/components/IconoEmoji'
import { Play, Square, Maximize2, Minimize2, Trophy, Loader2, ChevronDown, ChevronUp, Lightbulb, Wand2, Eraser, ChevronRight, Volume2, VolumeX, Copy, Check, Hand, Usb, Download, X } from 'lucide-react'
import { useExpand } from '@/hooks/useExpand'
import ControlPasos from '@/components/simuladores/ControlPasos'
import { conPasos } from '@/lib/pasosBloques'
import EnviarTarea from '@/components/simuladores/EnviarTarea'
import { MicrobitMotor, crearApi, type Gesto } from './motor'
import { definirBloquesMicrobit, crearTemaMicrobit, crearGeneradorJS, crearGeneradorPython, compilarJS, compilarPython, cederEnBucles, TOOLBOX_MICROBIT } from './bloques'
import { CURSOS, MISIONES } from './misiones'
import Placa, { type EstadoPlaca } from './Placa'
import { cargarPorUSB, descargarHex, hayUSB, usaSoloV2, type Etapa } from './carga'

const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor
const PROGRAMA_INICIAL = { blocks: { languageVersion: 0, blocks: [{ type: 'mb_al_iniciar', x: 30, y: 30 }, { type: 'mb_por_siempre', x: 300, y: 30 }] } }

const CLAVE_LOGROS = 'microbit-logros'
const clavePrograma = (id: string) => 'microbit-programa-' + id
const leer = (clave: string): any => { try { return JSON.parse(localStorage.getItem(clave) || 'null') } catch { return null } }
const guardar = (clave: string, valor: unknown) => { try { localStorage.setItem(clave, JSON.stringify(valor)) } catch { /* sin almacenamiento */ } }

const GESTOS: { id: Gesto; nombre: string }[] = [
  { id: 'izquierda', nombre: '↙ Izquierda' }, { id: 'derecha', nombre: '↘ Derecha' },
  { id: 'logo_arriba', nombre: '⬆ Logo arriba' }, { id: 'logo_abajo', nombre: '⬇ Logo abajo' },
  { id: 'pantalla_arriba', nombre: '▣ Acostada' }, { id: 'pantalla_abajo', nombre: '◪ Boca abajo' },
]
const foto = (m: MicrobitMotor): EstadoPlaca & { sensores: MicrobitMotor['sensores']; consola: string[]; corriendo: boolean } => ({
  leds: m.leds, botones: { ...m.botones }, logo: m.logo, pinesTocados: [...m.pinesTocados], pinesSalida: m.pinesSalida,
  tono: m.tono, ax: m.sensores.ax, ay: m.sensores.ay, sensores: { ...m.sensores }, consola: m.consola.slice(-6), corriendo: m.corriendo,
})

export default function MicrobitLab() {
  const divBloques = useRef<HTMLDivElement>(null)
  const ws = useRef<any>(null)
  const libs = useRef<any>(null)
  const motorRef = useRef<MicrobitMotor | undefined>(undefined)
  if (!motorRef.current) motorRef.current = new MicrobitMotor()
  const motor = motorRef.current

  const { expanded, toggle } = useExpand()
  const [listo, setListo] = useState(false)
  const [misionIdx, setMisionIdx] = useState(0)
  const mision = MISIONES[misionIdx]
  const misionRef = useRef(mision)
  misionRef.current = mision
  const [vista, setVista] = useState<'bloques' | 'python'>('bloques')
  const [python, setPython] = useState('')
  const [copiado, setCopiado] = useState(false)
  const [logrado, setLogrado] = useState(false)
  const [guiaAbierta, setGuiaAbierta] = useState(true)
  const [aviso, setAviso] = useState('')
  const [confirma, setConfirma] = useState<'' | 'solucion' | 'borrar'>('')
  const [logros, setLogros] = useState<string[]>([])
  const [sonido, setSonido] = useState(true)
  const [agitando, setAgitando] = useState(false)
  const [e, setE] = useState(() => foto(motor))
  const [carga, setCarga] = useState<{ abierto: boolean; etapa: Etapa | ''; pct?: number; error: string; version: string; python: string }>({ abierto: false, etapa: '', error: '', version: '', python: '' })

  useEffect(() => { const l = leer(CLAVE_LOGROS); if (Array.isArray(l)) setLogros(l) }, [])
  useEffect(() => { motor.alError = setAviso; return () => { motor.alError = null } }, [motor])
  useEffect(() => { motor.silenciado = !sonido; if (!sonido) motor.callar() }, [motor, sonido])

  const marcarLogro = useCallback((id: string) => {
    setLogrado(true)
    setLogros(l => { if (l.includes(id)) return l; const n = [...l, id]; guardar(CLAVE_LOGROS, n); return n })
  }, [])

  // Estado de la placa en vivo + revisión del logro mientras el programa corre
  useEffect(() => {
    const id = setInterval(() => {
      setE(foto(motor))
      const m = misionRef.current
      if (motor.corriendo && m.id !== 'libre') { try { if (m.logro(motor)) marcarLogro(m.id) } catch { /* nada */ } }
    }, 50)
    return () => clearInterval(id)
  }, [motor, marcarLogro])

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
      const pyMod: any = await import('blockly/python')
      const Es: any = await import('blockly/msg/es')
      if (!vivo || !divBloques.current) return
      Blockly.setLocale(Es.default || Es)
      definirBloquesMicrobit(Blockly)
      const js = crearGeneradorJS(jsMod); cederEnBucles(js, jsMod)
      libs.current = { Blockly, js, py: crearGeneradorPython(pyMod) }
      ws.current = Blockly.inject(divBloques.current, {
        toolbox: TOOLBOX_MICROBIT, theme: crearTemaMicrobit(Blockly), renderer: 'zelos', media: '/blockly-media/',
        trashcan: true, zoom: { controls: true, wheel: true, startScale: 0.75, maxScale: 1.6, minScale: 0.4 },
        grid: { spacing: 26, length: 2, colour: '#e2e8f0', snap: true },
      })
      cargarPrograma(leer(clavePrograma(misionRef.current.id)) || PROGRAMA_INICIAL)
      ws.current.addChangeListener((ev: any) => {
        if (ev.isUiEvent) return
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

  const codigoPython = (): string => { try { return compilarPython(libs.current.py, ws.current) } catch { return '' } }
  const verVista = (v: 'bloques' | 'python') => { if (v === 'python') setPython(codigoPython()); setVista(v) }

  const ejecutar = useCallback(async () => {
    if (!listo) return
    setAviso(''); setLogrado(false); setConfirma('')
    let codigo = ''
    try { codigo = conPasos(libs.current.js, () => compilarJS(libs.current.js, ws.current)) } catch (err: any) { setAviso('No pude leer el programa: ' + (err?.message || err)); return }
    if (!codigo.trim()) { motor.detener(); setAviso('Tu programa está vacío. Arrastra bloques dentro de «▶ al iniciar» o de otro evento y pulsa Ejecutar. Los bloques sueltos no se ejecutan.'); return }
    const ficha = motor.nuevaEjecucion()
    try {
      await new AsyncFunction('api', codigo)(crearApi(motor, ficha))
      void motor.arrancar(ficha)
    } catch (err: any) { motor.detener(); setAviso('Error al ejecutar: ' + (err?.message || err)) }
  }, [listo, motor])

  const parar = () => { motor.detener(); motor.leds = Array(25).fill(0); motor.pinesSalida = [0, 0, 0] }

  const elegirMision = (i: number) => {
    parar()
    if (ws.current && libs.current) guardar(clavePrograma(mision.id), libs.current.Blockly.serialization.workspaces.save(ws.current))
    const m = MISIONES[i]
    misionRef.current = m
    setMisionIdx(i); setLogrado(false); setAviso(''); setConfirma(''); setGuiaAbierta(true); setVista('bloques')
    cargarPrograma(leer(clavePrograma(m.id)) || PROGRAMA_INICIAL)
  }
  const verSolucion = () => {
    if (confirma !== 'solucion') { setConfirma('solucion'); return }
    setConfirma('')
    if (mision.solucion) { parar(); setLogrado(false); cargarPrograma(mision.solucion); setAviso('Cargué un programa que funciona. Pulsa ▶ Ejecutar, pruébalo en la placa y luego cámbiale cosas para ver qué pasa.') }
  }
  const borrar = () => {
    if (confirma !== 'borrar') { setConfirma('borrar'); return }
    setConfirma(''); parar(); setLogrado(false); setAviso(''); cargarPrograma(PROGRAMA_INICIAL)
  }
  const abrirCarga = () => setCarga({ abierto: true, etapa: '', error: '', version: '', python: codigoPython() })
  const cargarUSB = async () => {
    setCarga(c => ({ ...c, etapa: 'preparando', pct: undefined, error: '', version: '' }))
    try {
      const version = await cargarPorUSB(carga.python, (etapa, pct) => setCarga(c => ({ ...c, etapa, pct })))
      setCarga(c => ({ ...c, etapa: 'listo', version }))
    } catch (err: any) { setCarga(c => ({ ...c, etapa: '', error: err?.message || String(err) })) }
  }
  const bajarHex = async () => {
    try { await descargarHex(carga.python, 'microbit-' + mision.id); setCarga(c => ({ ...c, error: '' })) }
    catch (err: any) { setCarga(c => ({ ...c, error: err?.message || String(err) })) }
  }
  const agitar = () => { motor.hacerGesto('agitar'); setAgitando(true); setTimeout(() => setAgitando(false), 460) }
  const copiar = async () => { try { await navigator.clipboard.writeText(python); setCopiado(true); setTimeout(() => setCopiado(false), 1500) } catch { /* sin permiso */ } }

  const curso = CURSOS.find(c => c.id === mision.curso)
  const haySiguiente = misionIdx < MISIONES.length - 1
  const hechasCurso = MISIONES.filter(m => m.curso === mision.curso && logros.includes(m.id)).length
  const totalCurso = MISIONES.filter(m => m.curso === mision.curso && m.id !== 'libre').length
  const s = e.sensores

  const deslizador = (etiqueta: string, valor: number, min: number, max: number, unidad: string, alCambiar: (v: number) => void) => (
    <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
      <span className="w-[86px] shrink-0">{etiqueta}</span>
      <input type="range" min={min} max={max} value={valor} onChange={ev => alCambiar(Number(ev.target.value))} className="h-1.5 min-w-0 flex-1 accent-teal-600" />
      <span className="w-12 shrink-0 text-right font-mono text-slate-800">{valor}{unidad}</span>
    </label>
  )

  return (
    <div className={`flex flex-col overflow-hidden rounded-xl border border-slate-300 bg-slate-100 text-slate-900 ${expanded ? 'fixed inset-0 z-[200] rounded-none' : 'relative isolate h-full min-h-[560px]'}`}>
      {/* Barra superior */}
      <div className="flex flex-wrap items-center gap-2 bg-teal-600 px-3 py-1.5 text-white">
        <span className="text-sm font-extrabold tracking-tight">micro:bit</span>
        <select value={misionIdx} onChange={ev => elegirMision(Number(ev.target.value))} title="Elige una clase"
          className="max-w-[60vw] rounded-md border border-white/40 bg-white/15 px-2 py-1 text-xs font-semibold text-white focus:bg-white focus:text-slate-900 focus:outline-none">
          {CURSOS.map(c => (
            <optgroup key={c.id} label={c.nombre} className="text-slate-900">
              {MISIONES.map((m, i) => m.curso === c.id && (
                <option key={m.id} value={i} className="text-slate-900">{logros.includes(m.id) ? '✓ ' : ''}{m.titulo}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="hidden rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold sm:inline">{mision.nivel}</span>
        {totalCurso > 0 && <span className="hidden rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold md:inline" title="Actividades logradas en este curso"><Trophy className="mr-1 inline h-3 w-3" />{hechasCurso}/{totalCurso}</span>}
        <div className="ml-auto flex items-center gap-1.5">
          <EnviarTarea
            simulador="micro:bit"
            sigla="MB"
            botonClassName="flex items-center gap-1.5 rounded-md bg-white/90 px-2.5 py-1 text-xs font-bold text-green-700 hover:bg-white disabled:opacity-80"
            obtenerEntrega={() => {
              const hecho = logrado || logros.includes(mision.id)
              return {
                output: `micro:bit — ${curso?.nombre || ''} · «${mision.titulo}» (${mision.nivel}). ${mision.id === 'libre' ? 'Proyecto libre' : hecho ? 'Lograda' : 'En progreso'}.`,
                code: codigoPython() || '(sin bloques)',
                files: { microbit: { mision: mision.id, curso: mision.curso, logrado: hecho, logros, bloques: ws.current && libs.current ? libs.current.Blockly.serialization.workspaces.save(ws.current) : null } },
              }
            }}
          />
          <button onClick={toggle} title={expanded ? 'Salir de pantalla completa' : 'Pantalla completa'} className="rounded-md p-1.5 hover:bg-white/20">
            {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Editor */}
        <div className="relative min-h-[340px] flex-1 border-slate-300 lg:border-r">
          <div ref={divBloques} className="absolute inset-x-0 bottom-0 top-12 lg:top-0" />
          {!listo && <div className="absolute inset-0 grid place-items-center bg-white text-sm text-slate-500"><Loader2 className="h-6 w-6 animate-spin" /></div>}
          {vista === 'python' && (
            <div className="absolute inset-0 z-[80] flex flex-col bg-white">
              <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 pr-52">
                <p className="text-xs text-slate-600">Así se escribe tu programa en <b>MicroPython</b>, el lenguaje de una micro:bit real. Puedes copiarlo y pegarlo en <b>python.microbit.org</b>.</p>
              </div>
              <pre className="min-h-0 flex-1 overflow-auto bg-slate-50 p-3 font-mono text-[13px] leading-5 text-slate-800">{python || '# Tu programa está vacío: agrega bloques dentro de un evento.'}</pre>
              <button onClick={copiar} className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">
                {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copiado ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          )}
          <div className="absolute inset-x-2 top-2 z-[90] flex items-center gap-1.5 overflow-x-auto whitespace-nowrap [&>*]:shrink-0 lg:left-auto lg:flex-wrap lg:justify-end">
            <div className="flex overflow-hidden rounded-lg shadow-sm ring-1 ring-slate-300">
              {(['bloques', 'python'] as const).map(v => (
                <button key={v} onClick={() => verVista(v)} className={`px-2.5 py-1.5 text-xs font-bold ${vista === v ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{v === 'bloques' ? 'Bloques' : 'Python'}</button>
              ))}
            </div>
            {vista === 'bloques' && mision.solucion && (
              <button onClick={verSolucion} title="Carga un programa que resuelve esta actividad"
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm transition ${confirma === 'solucion' ? 'bg-amber-500 text-white' : 'bg-white text-amber-700 ring-1 ring-amber-300 hover:bg-amber-50'}`}>
                <Wand2 className="h-3.5 w-3.5" /> {confirma === 'solucion' ? '¿Reemplazar tu programa? Sí' : 'Ver solución'}
              </button>
            )}
            {vista === 'bloques' && (
              <button onClick={borrar} title="Borra todos los bloques"
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm transition ${confirma === 'borrar' ? 'bg-red-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50'}`}>
                <Eraser className="h-3.5 w-3.5" /> {confirma === 'borrar' ? '¿Borrar todo? Sí' : 'Borrar'}
              </button>
            )}
            {confirma && <button onClick={() => setConfirma('')} className="rounded-lg bg-white px-2 py-1.5 text-xs font-bold text-slate-600 shadow-sm ring-1 ring-slate-300">No</button>}
          </div>
        </div>

        {/* Placa + panel */}
        <div className={`flex w-full shrink-0 flex-col gap-2 overflow-y-auto bg-slate-100 p-2 ${expanded ? 'lg:w-[460px]' : 'lg:w-[390px]'}`}>
          <div className="flex flex-wrap items-center gap-1.5">
            <button onClick={ejecutar} disabled={!listo} title="Ejecutar (vuelve a empezar el programa)" className="flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1.5 text-sm font-bold text-white transition hover:bg-green-700 disabled:bg-green-300"><Play className="h-4 w-4" /> {e.corriendo ? 'Reiniciar' : 'Ejecutar'}</button>
            <button onClick={parar} title="Detener" className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-bold text-white transition ${e.corriendo ? 'bg-red-600 hover:bg-red-700' : 'bg-red-300'}`}><Square className="h-4 w-4" /> Parar</button>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${e.corriendo ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-600'}`}>{e.corriendo ? '● Encendida' : '○ Apagada'}</span>
            <button onClick={abrirCarga} disabled={!listo} title="Pasa tu programa a una micro:bit real" className="flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-60"><Usb className="h-4 w-4" /> Cargar a la placa</button>
            <button onClick={() => setSonido(v => !v)} title={sonido ? 'Silenciar' : 'Activar el sonido'} className="ml-auto rounded-md p-1.5 text-slate-600 hover:bg-slate-200">
              {sonido ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
          <ControlPasos pasos={motor.pasos} corriendo={e.corriendo} espacio={() => ws.current} />

          {/* Placa */}
          <div className="relative rounded-xl border border-slate-300 bg-gradient-to-b from-white to-slate-50 px-3 pb-2 pt-3 shadow-sm">
            <Placa estado={e} agitando={agitando}
              onBoton={(b, p) => (p ? motor.presionar(b) : motor.soltar(b))}
              onLogo={t => motor.tocarLogo(t)} onPin={(n, t) => motor.tocarPin(n, t)} />
            <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
              <button onPointerDown={() => motor.presionar('AB')} onPointerUp={() => motor.soltar('AB')} onPointerLeave={() => motor.soltar('AB')}
                className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-700" title="Presiona los dos botones a la vez">A + B</button>
              <button onClick={agitar} className="flex items-center gap-1 rounded-lg bg-fuchsia-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-fuchsia-700" title="Sacude la placa"><Hand className="h-3.5 w-3.5" /> Agitar</button>
            </div>
            {!e.corriendo && <p className="mt-1 text-center text-[11px] text-slate-500">La placa está apagada: pulsa <b>Ejecutar</b> para encenderla.</p>}
            {logrado && (
              <div className="mx-auto mt-2 flex w-max items-center gap-2 rounded-full bg-green-600 py-1 pl-3 pr-1 text-xs font-bold text-white shadow-lg">
                <Trophy className="h-4 w-4" /> ¡Lograda!
                {haySiguiente && <button onClick={() => elegirMision(misionIdx + 1)} className="flex items-center rounded-full bg-white px-2 py-0.5 text-green-700 hover:bg-green-50">Siguiente <ChevronRight className="h-3.5 w-3.5" /></button>}
              </div>
            )}
          </div>

          {aviso && <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900">{aviso}</div>}

          {/* Guía */}
          <div className="rounded-xl border border-slate-300 bg-white">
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
                <p className="mb-1.5 text-[13px] text-slate-800"><b className="text-teal-700">Objetivo:</b> {mision.objetivo}</p>
                <p className="mb-2 text-[12px] text-slate-700"><b className="text-teal-700">Para comprobarlo:</b> {mision.prueba}</p>
                <ol className="space-y-1 text-[12px] text-slate-700">
                  {mision.pista.map((p, i) => (
                    <li key={i} className="flex gap-1.5"><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" /><span>{p}</span></li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* Sensores */}
          <div className="space-y-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Sensores: mueve los deslizadores</p>
            {deslizador('Temperatura', s.temperatura, -5, 50, '°', v => { motor.sensores.temperatura = v })}
            {deslizador('Luz', s.luz, 0, 255, '', v => { motor.sensores.luz = v })}
            {deslizador('Sonido', s.sonido, 0, 255, '', v => motor.fijarSonido(v))}
            {deslizador('Brújula', s.brujula, 0, 359, '°', v => { motor.sensores.brujula = v })}
            {deslizador('↔ Inclinar X', s.ax, -1023, 1023, '', v => motor.inclinar(v, motor.sensores.ay))}
            {deslizador('↕ Inclinar Y', s.ay, -1023, 1023, '', v => motor.inclinar(motor.sensores.ax, v))}
            <div className="flex flex-wrap gap-1 pt-0.5">
              {GESTOS.map(g => (
                <button key={g.id} onClick={() => motor.hacerGesto(g.id)} className="rounded-md bg-slate-100 px-1.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200">{g.nombre}</button>
              ))}
            </div>
          </div>

          {/* Consola */}
          {e.consola.length > 0 && (
            <div className="rounded-xl border border-slate-300 bg-white px-3 py-2">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">Consola</p>
              <pre className="max-h-24 overflow-auto font-mono text-[12px] text-slate-800">{e.consola.join('\n')}</pre>
            </div>
          )}
        </div>
      </div>

      {/* Cargar a una micro:bit real */}
      {carga.abierto && (() => {
        const ocupado = carga.etapa === 'preparando' || carga.etapa === 'conectando' || carga.etapa === 'cargando'
        const soloV2 = usaSoloV2(carga.python)
        return (
          <div className="absolute inset-0 z-[120] grid place-items-center bg-slate-900/40 p-3" role="dialog" aria-modal="true" aria-label="Cargar a la placa">
            <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl">
              <div className="mb-2 flex items-center gap-2">
                <Usb className="h-5 w-5 text-teal-600" />
                <h3 className="flex-1 text-base font-extrabold text-slate-900">Cargar a tu micro:bit</h3>
                <button onClick={() => !ocupado && setCarga(c => ({ ...c, abierto: false }))} disabled={ocupado} title="Cerrar" className="rounded-md p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-40"><X className="h-4 w-4" /></button>
              </div>
              {!carga.python.trim() ? (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Tu programa está vacío: agrega bloques dentro de un evento y vuelve a intentar.</p>
              ) : carga.etapa === 'listo' ? (
                <div className="rounded-lg bg-green-50 px-3 py-3 text-sm text-green-900">
                  <p className="font-bold">¡Programa cargado en tu micro:bit {carga.version}!</p>
                  <p className="mt-1">Ya está funcionando en la placa. Si quieres usarla sin la computadora, conéctale el portapilas.</p>
                  <button onClick={() => setCarga(c => ({ ...c, etapa: '' }))} className="mt-2 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-green-800 ring-1 ring-green-300 hover:bg-green-100">Cargar otra vez</button>
                </div>
              ) : (
                <>
                  <ol className="mb-3 space-y-1.5 text-sm text-slate-700">
                    <li><b>1.</b> Conecta la micro:bit a la computadora con el cable USB.</li>
                    <li><b>2.</b> Pulsa <b>Cargar por USB</b>. El navegador abre una ventanita: elige <b>«BBC micro:bit»</b> y pulsa <b>Conectar</b>.</li>
                    <li><b>3.</b> Espera a que termine: la luz amarilla de atrás parpadea mientras se carga.</li>
                  </ol>
                  {soloV2.length > 0 && <p className="mb-2 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900">Este programa usa {soloV2.join(' y ')}: necesita una micro:bit <b>V2</b>.</p>}
                  {ocupado && (
                    <div className="mb-3">
                      <p className="mb-1 text-xs font-semibold text-slate-600">{carga.etapa === 'preparando' ? 'Preparando el programa…' : carga.etapa === 'conectando' ? 'Elige tu placa en la ventana del navegador…' : `Cargando… ${carga.pct ?? 0}%`}</p>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full bg-teal-600 transition-all ${carga.etapa !== 'cargando' || carga.pct === undefined ? 'w-1/3 animate-pulse' : ''}`} style={carga.etapa === 'cargando' && carga.pct !== undefined ? { width: carga.pct + '%' } : undefined} /></div>
                      <p className="mt-1 text-[11px] text-slate-500">No desconectes la placa.</p>
                    </div>
                  )}
                  {carga.error && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900">{carga.error}</p>}
                  <div className="flex flex-wrap gap-2">
                    {hayUSB() && <button onClick={cargarUSB} disabled={ocupado} className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-60">{ocupado ? <Loader2 className="h-4 w-4 animate-spin" /> : <Usb className="h-4 w-4" />} Cargar por USB</button>}
                    <button onClick={bajarHex} disabled={ocupado} className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-60"><Download className="h-4 w-4" /> Descargar .hex</button>
                  </div>
                  <p className="mt-3 text-[11px] leading-4 text-slate-500">
                    {hayUSB() ? 'La carga directa funciona en Chrome o Edge. ' : 'Este navegador no permite la carga directa por USB (usa Chrome o Edge en una computadora). '}
                    Con <b>Descargar .hex</b>: al conectar la placa aparece una unidad llamada <b>MICROBIT</b>, como una memoria USB; arrastra ahí el archivo y listo.
                  </p>
                </>
              )}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
