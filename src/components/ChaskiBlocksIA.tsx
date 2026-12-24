'use client'

/**
 * ChaskiBlocks IA: entorno de programación por bloques con escenario e inteligencia artificial.
 * Varios personajes con sus propios programas, eventos, sensores, variables, lápiz y
 * extensiones de IA (imagen, objetos, cuerpo y voz). Tres vistas del mismo proyecto:
 * los bloques, el código que generan y los datos con los que se entrenó el modelo.
 *
 * Todo corre en el navegador: las imágenes de la cámara no se envían a ningún servidor.
 * El proyecto se guarda en el equipo y, con sesión iniciada, en la cuenta del alumno.
 */
import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import {
  Play, Square, Cpu, ChevronDown, FilePlus2, FolderOpen, Download, CloudUpload, Cloud, Maximize2, Minimize2, Plus, Trash2,
  Eye, EyeOff, ChevronLeft, ChevronRight, X, Mic, Loader2, RotateCcw, Check, Trophy, BrainCircuit, GraduationCap, Blocks, Code2,
  Database, Grid3x3, Camera, CameraOff, Copy, Terminal, Activity, Users, Image as ImageIcon, AlertTriangle, CheckCircle2, HardDrive,
} from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import EnviarTarea from '@/components/simuladores/EnviarTarea'
import { ANCHO, ALTO, FONDOS, CATEGORIAS, TOOLBOX, BLOQUES_SOMBRERO, OBJETOS, GESTOS, EXPRESIONES, dinamicos, definirBloques, crearTema, crearGenerador } from './chaskiblocks/bloques'
import ControlPasos from '@/components/simuladores/ControlPasos'
import { conPasos, sinPaso } from '@/lib/pasosBloques'
import { Motor, miraIzquierda, type Proyecto, type SpriteDef, type ScriptCompilado } from './chaskiblocks/motor'
import { MotorIA, recorte43 } from './chaskiblocks/ia'
import { proyectoNuevo, proyectoInicial, type Actividad } from './chaskiblocks/actividades'
import { PanelActividades, PanelEntrenar, PanelBiblioteca, Etiqueta, Ventana } from './chaskiblocks/paneles'
import { Dibujo, tieneDibujo } from './chaskiblocks/dibujos'
import { listarNube, guardarNube, borrarNube, type ProyectoNube } from './chaskiblocks/nube'

const CLAVE_GUARDADO = 'chaskiblocks-ia:proyecto-v2'
const CLAVE_NUBE = 'chaskiblocks-ia:nube'
const COLORES_CLASE = ['#2f9e44', '#e03131', '#1c7ed6', '#f08c00', '#9c36b5', '#0c8599']
const ESTILOS = `
.cbia .blocklyToolbox, .cbia .blocklyToolboxDiv { background: #fff !important; border-right: 1px solid #e2e8f0 !important; padding: 4px 0 8px; min-width: 158px; overflow-x: hidden; }
.cbia .cbia-grupo { margin: 10px 14px 4px; font: 700 10px/1 ui-sans-serif, system-ui, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: #94a3b8; }
.cbia .blocklyToolboxCategory, .cbia .blocklyTreeRow { border-left: 0 !important; margin: 1px 6px; padding: 5px 8px !important; height: auto; line-height: 18px; border-radius: 6px; background: transparent !important; cursor: pointer; }
.cbia .blocklyToolboxCategory:hover, .cbia .blocklyTreeRow:hover { background: #f1f5f9 !important; }
.cbia .blocklyToolboxCategoryIcon, .cbia .blocklyTreeIcon { display: inline-block !important; visibility: visible !important; width: 10px; height: 10px; margin: 0 9px 0 1px; border-radius: 3px; background: var(--cb, #94a3b8) !important; vertical-align: 0; }
.cbia .blocklyToolboxCategoryLabel, .cbia .blocklyTreeLabel { color: #334155 !important; font: 600 12.5px ui-sans-serif, system-ui, "Segoe UI", sans-serif; }
.cbia .blocklyToolboxSelected, .cbia .blocklyTreeSelected { background: #f1f5f9 !important; box-shadow: inset 3px 0 0 var(--cb, #94a3b8); }
.cbia .blocklyToolboxSelected .blocklyToolboxCategoryLabel, .cbia .blocklyTreeSelected .blocklyTreeLabel { color: #0f172a !important; }
.cbia .blocklyFlyoutBackground { fill: #f8fafc !important; fill-opacity: 0.98 !important; }
.cbia .blocklyFlyoutLabelText { fill: #475569 !important; font-weight: 600; }
.cbia .blocklyMainBackground { stroke: none; }
.cbia .blocklyFlyoutButton .blocklyFlyoutButtonBackground { fill: #0f172a; stroke: none; }
.cbia .blocklyFlyoutButton .blocklyFlyoutButtonShadow { fill: #334155; }
.cbia .blocklyFlyoutButton:hover .blocklyFlyoutButtonBackground { fill: #1e293b; }
.cbia .blocklyFlyoutButton .blocklyText { fill: #fff !important; font-weight: 700; }
.cbia .blocklyScrollbarVertical, .cbia .blocklyScrollbarHorizontal, .cbia .blocklyFlyoutScrollbar { display: block !important; }
.cbia input, .cbia button { font-family: inherit; }
.cbia .cbia-num { font-variant-numeric: tabular-nums; }
.cbia .cbia-oculta, .cbia .cbia-oculta * { visibility: hidden !important; }
`

type Linea = { h: string; tipo: 'info' | 'ok' | 'error' | 'ia' | 'dice'; texto: string }
type EstadoNube = { estado: 'local' | 'pendiente' | 'guardando' | 'guardado' | 'error'; hora?: string; error?: string }
const hora = () => new Date().toLocaleTimeString('es', { hour12: false })
const valor = (v: unknown) => (typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v ?? ''))

const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor

/** Cambia el valor de un campo en bloques guardados (al renombrar un personaje o una clase). */
function renombrarCampo(nodo: any, campo: string, viejo: string, nuevo: string) {
  if (!nodo || typeof nodo !== 'object') return
  if (nodo.fields && nodo.fields[campo] === viejo) nodo.fields[campo] = nuevo
  for (const k of Object.keys(nodo)) renombrarCampo(nodo[k], campo, viejo, nuevo)
}

function CampoNumero({ etiqueta, valor, alCambiar, ancho = 'w-14' }: { etiqueta: string; valor: number; alCambiar: (v: number) => void; ancho?: string }) {
  return (
    <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
      {etiqueta}
      <input type="number" value={Math.round(valor)} onChange={e => alCambiar(Number(e.target.value) || 0)} className={`${ancho} rounded-md border border-slate-300 bg-white px-1.5 py-1 text-xs font-semibold text-slate-900 focus:border-slate-500 focus:outline-none`} />
    </label>
  )
}

function CampoTexto({ valor, alConfirmar, etiqueta, className }: { valor: string; alConfirmar: (v: string) => void; etiqueta: string; className: string }) {
  const [texto, setTexto] = useState(valor)
  useEffect(() => setTexto(valor), [valor])
  const confirmar = () => { const v = texto.trim(); if (v && v !== valor) alConfirmar(v); else setTexto(valor) }
  return <input value={texto} aria-label={etiqueta} onChange={e => setTexto(e.target.value)} onBlur={confirmar} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }} className={className} />
}

function Disfraz({ valor, px }: { valor: string; px: number }) {
  if (valor.startsWith('data:')) return <img src={valor} alt="" draggable={false} style={{ height: px * 1.3, maxWidth: 'none', display: 'block' }} />
  return tieneDibujo(valor)
    ? <Dibujo valor={valor} px={px} />
    : <span style={{ fontSize: px, lineHeight: 1, display: 'block', fontFamily: '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif' }}>{valor}</span>
}

export default function ChaskiBlocksIA() {
  const raiz = useRef<HTMLDivElement>(null)
  const divBloques = useRef<HTMLDivElement>(null)
  const marcoEscenario = useRef<HTMLDivElement>(null)
  const lienzoLapiz = useRef<HTMLCanvasElement>(null)
  const lienzoVideo = useRef<HTMLCanvasElement>(null)
  const lienzoMini = useRef<HTMLCanvasElement>(null)
  const cajaConsola = useRef<HTMLDivElement>(null)
  const videoIA = useRef<HTMLVideoElement>(null)
  const archivo = useRef<HTMLInputElement>(null)
  const ws = useRef<any>(null)
  const libs = useRef<any>(null)

  const iaRef = useRef<MotorIA | undefined>(undefined)
  if (!iaRef.current) iaRef.current = new MotorIA()
  const motorRef = useRef<Motor | undefined>(undefined)
  if (!motorRef.current) motorRef.current = new Motor(iaRef.current)
  const ia = iaRef.current
  const motor = motorRef.current
  const proyecto = useRef<Proyecto>(proyectoNuevo())
  const iaSucia = useRef(false)
  const videoPintado = useRef(false)
  const guardado = useRef<any>(null)
  const guardadoNube = useRef<any>(null)
  const nubeId = useRef<string | null>(null)
  const nubeDueno = useRef<string | null>(null)
  const guardarNubeRef = useRef<(crear: boolean) => void>(() => {})
  const consola = useRef<Linea[]>([])

  const [, repintar] = useReducer((c: number) => c + 1, 0)
  const [listo, setListo] = useState(false)
  const [actual, setActual] = useState('s1')
  const [aviso, setAviso] = useState<{ tipo: 'error' | 'info'; texto: string } | null>(null)
  const [completa, setCompleta] = useState(false)
  const [panel, setPanel] = useState<null | 'actividades' | 'entrenar' | 'personaje' | 'disfraz' | 'nube'>(null)
  const [guia, setGuia] = useState<{ a: Actividad; paso: number } | null>(null)
  const [pestana, setPestana] = useState<'ia' | 'personajes' | 'fondos' | 'consola'>('personajes')
  const [vista, setVista] = useState<'bloques' | 'codigo' | 'datos'>('bloques')
  const [codigoVista, setCodigoVista] = useState<{ nombre: string; guiones: number; codigo: string }[]>([])
  const [copiado, setCopiado] = useState(false)
  const [menu, setMenu] = useState(false)
  const [rejilla, setRejilla] = useState(false)
  const [nube, setNube] = useState<EstadoNube>({ estado: 'local' })
  const [listaNube, setListaNube] = useState<ProyectoNube[] | null>(null)
  const [errorNube, setErrorNube] = useState('')
  const [porBorrar, setPorBorrar] = useState<string | null>(null)
  const [miniaturas, setMiniaturas] = useState<string[][]>([])
  const [escala, setEscala] = useState(0.8)
  const [respuesta, setRespuesta] = useState('')
  const { user } = useAuth()
  const usuario = useRef(user)
  usuario.current = user
  const actualRef = useRef(actual)
  actualRef.current = actual

  const sprites = proyecto.current.sprites
  const sprite = sprites.find(s => s.id === actual) || sprites[0]

  // ------------------------------------------------------------------ consola
  const registrar = useCallback((tipo: Linea['tipo'], texto: string) => {
    const l = consola.current
    const ultima = l[l.length - 1]
    if (ultima && ultima.tipo === tipo && ultima.texto === texto) return
    l.push({ h: hora(), tipo, texto })
    if (l.length > 200) l.splice(0, l.length - 200)
    motor.sucio = true
  }, [motor])

  // ------------------------------------------------------------- guardado local
  const guardarActual = useCallback(() => {
    if (!ws.current || !libs.current) return
    const st = libs.current.Blockly.serialization.workspaces.save(ws.current)
    const s = proyecto.current.sprites.find(x => x.id === actualRef.current)
    if (s) s.bloques = st.blocks || { languageVersion: 0, blocks: [] }
    proyecto.current.variables = st.variables || []
  }, [])

  const programarGuardado = useCallback(() => {
    clearTimeout(guardado.current)
    guardado.current = setTimeout(() => {
      try {
        guardarActual()
        localStorage.setItem(CLAVE_GUARDADO, JSON.stringify({ ...proyecto.current, fondo: motor.fondo, entrenamiento: undefined }))
      } catch { /* almacenamiento no disponible */ }
    }, 700)
    // Un proyecto que ya vive en la cuenta se vuelve a guardar solo, unos segundos después del último cambio
    clearTimeout(guardadoNube.current)
    if (nubeId.current) {
      setNube(n => (n.estado === 'guardado' ? { estado: 'pendiente' } : n))
      guardadoNube.current = setTimeout(() => guardarNubeRef.current(false), 6000)
    }
  }, [guardarActual, motor])

  // ------------------------------------------------------ guardado en la cuenta
  const fijarNube = useCallback((id: string | null) => {
    nubeId.current = id
    try {
      if (id) localStorage.setItem(CLAVE_NUBE, JSON.stringify({ id, u: nubeDueno.current }))
      else localStorage.removeItem(CLAVE_NUBE)
    } catch { /* almacenamiento no disponible */ }
  }, [])

  const guardarEnNube = useCallback(async (crear: boolean) => {
    const u = usuario.current
    if (!u?.id) return
    // El proyecto abierto era de otra cuenta que usó esta computadora: se guarda como uno nuevo
    if (nubeId.current && nubeDueno.current && nubeDueno.current !== u.id) fijarNube(null)
    if (!nubeId.current && !crear) return
    clearTimeout(guardadoNube.current)
    setNube({ estado: 'guardando' })
    try {
      guardarActual()
      let entrenamiento = ia.exportarEntrenamiento() || undefined
      if (entrenamiento && JSON.stringify(entrenamiento).length > 900_000) entrenamiento = undefined
      const datos: Proyecto = { ...proyecto.current, fondo: motor.fondo, entrenamiento }
      const nuevo = !nubeId.current
      const id = await guardarNube({ id: nubeId.current, userId: u.id, userName: u.name, datos })
      nubeDueno.current = u.id
      fijarNube(id || nubeId.current)
      setNube({ estado: 'guardado', hora: hora().slice(0, 5) })
      if (nuevo || crear) registrar('ok', `Proyecto «${datos.nombre}» guardado en tu cuenta`)
    } catch (e: any) {
      const texto = e?.message || 'No pude guardar en tu cuenta.'
      if (/ya no existe/.test(texto)) fijarNube(null)
      setNube({ estado: 'error', error: texto })
      registrar('error', texto)
    }
  }, [fijarNube, guardarActual, ia, motor, registrar])
  guardarNubeRef.current = guardarEnNube

  const cambio = useCallback(() => { motor.sucio = true; programarGuardado() }, [motor, programarGuardado])

  // ---------------------------------------------------------- cargar en Blockly
  const mostrarSprite = useCallback((id: string) => {
    const p = proyecto.current
    const s = p.sprites.find(x => x.id === id) || p.sprites[0]
    dinamicos.sprites = p.sprites.map(x => x.nombre)
    dinamicos.clases = p.clases
    actualRef.current = s.id
    setActual(s.id)
    if (!ws.current || !libs.current) return
    const { Blockly } = libs.current
    Blockly.Events.disable()
    try {
      const estado: any = { variables: p.variables || [] }
      if (s.bloques?.blocks?.length) estado.blocks = s.bloques
      Blockly.serialization.workspaces.load(estado, ws.current)
    } catch (e) {
      console.error('ChaskiBlocks IA: no se pudieron cargar los bloques', e)
      ws.current.clear()
    } finally { Blockly.Events.enable() }
    ws.current.scroll(24, 24)
  }, [])

  const cargarProyecto = useCallback((p: Proyecto, idNube: string | null = null) => {
    motor.detener()
    clearTimeout(guardadoNube.current)
    fijarNube(idNube)
    setNube({ estado: idNube ? 'pendiente' : 'local' })
    setVista('bloques')
    proyecto.current = p
    motor.sprites = p.sprites
    motor.fondo = FONDOS[p.fondo] ? p.fondo : 'cielo'
    motor.V = {}
    motor.ef.clear()
    motor.video = false
    motor.videoOpacidad = 0.7
    motor.borrarLapiz()
    ia.olvidarVisto()
    ia.usar = { objetos: false, cuerpo: false, mano: false, cara: false }
    ia.fijarClases(p.clases)
    ia.importarEntrenamiento(p.entrenamiento)
    if (!p.entrenamiento && p.modelo?.startsWith('/modelos-ia/')) {
      // Trae el modelo ya entrenado, salvo que mientras tanto se haya abierto otro proyecto
      fetch(p.modelo).then(r => { if (!r.ok) throw new Error(); return r.json() })
        .then(datos => { if (proyecto.current === p) ia.importarEntrenamiento(datos) })
        .catch(() => { if (proyecto.current === p) setAviso({ tipo: 'error', texto: 'No pude cargar el entrenamiento de este proyecto. Revisa tu conexión y vuelve a abrirlo.' }) })
    }
    setMiniaturas([])
    setAviso(null)
    mostrarSprite(p.sprites[0].id)
    motor.sucio = true
    programarGuardado()
  }, [fijarNube, ia, motor, mostrarSprite, programarGuardado])

  // ------------------------------------------------------------- iniciar Blockly
  useEffect(() => {
    let vivo = true
    ;(async () => {
      const Blockly: any = await import('blockly')
      const jsMod: any = await import('blockly/javascript')
      const Es: any = await import('blockly/msg/es')
      if (!vivo || !divBloques.current) return
      Blockly.setLocale(Es.default || Es)
      Blockly.Msg.VARIABLES_SET = 'fijar %1 a %2'
      Blockly.Msg.MATH_CHANGE_TITLE = 'cambiar %1 por %2'
      Blockly.Msg.MATH_RANDOM_INT_TITLE = 'número al azar entre %1 y %2'
      Blockly.Msg.NEW_VARIABLE = 'Crear una variable…'
      definirBloques(Blockly)
      libs.current = { Blockly, gen: crearGenerador(jsMod) }
      ws.current = Blockly.inject(divBloques.current, {
        toolbox: TOOLBOX, theme: crearTema(Blockly), renderer: 'zelos', media: '/blockly-media/', trashcan: true,
        zoom: { controls: true, wheel: true, startScale: 0.75, maxScale: 1.6, minScale: 0.35, scaleSpeed: 1.15 },
        move: { scrollbars: true, drag: true, wheel: false },
        grid: { spacing: 28, length: 2, colour: '#dbe2ec', snap: false },
      })
      const primeraIA = CATEGORIAS.findIndex(c => c.nombre.startsWith('IA'))
      ws.current.getToolbox()?.getToolboxItems().forEach((it: any, i: number) => {
        const d: HTMLElement | undefined = it.getDiv?.()
        if (!d) return
        d.style.setProperty('--cb', CATEGORIAS[i]?.color || '#94a3b8')
        if (i === 0 || i === primeraIA) {
          const t = document.createElement('div')
          t.className = 'cbia-grupo'
          t.textContent = i === 0 ? 'Programa' : 'Inteligencia artificial'
          d.parentElement?.insertBefore(t, d)
        }
      })

      let inicial: Proyecto | null = null
      try {
        const g = JSON.parse(localStorage.getItem(CLAVE_GUARDADO) || 'null')
        if (g?.formato === 'chaskiblocks-ia' && Array.isArray(g.sprites) && g.sprites.length) inicial = g
      } catch { /* sin proyecto guardado */ }
      let idNube: string | null = null
      try {
        const n = JSON.parse(localStorage.getItem(CLAVE_NUBE) || 'null')
        if (inicial && n?.id) { idNube = String(n.id); nubeDueno.current = n.u || null }
      } catch { /* sin proyecto en la cuenta */ }
      cargarProyecto(inicial || proyectoNuevo(), idNube)
      ws.current.addChangeListener((e: any) => { if (!e.isUiEvent) programarGuardado() })
      setListo(true)
    })()
    return () => {
      vivo = false
      clearTimeout(guardado.current)
      clearTimeout(guardadoNube.current)
      motor.detener()
      ia.apagar()
      ws.current?.dispose(); ws.current = null
    }
  }, [cargarProyecto, ia, motor, programarGuardado])

  // Blockly debe medir de nuevo su espacio cuando cambia el tamaño del panel
  useEffect(() => {
    const el = divBloques.current
    if (!el) return
    const ro = new ResizeObserver(() => { if (ws.current && libs.current) libs.current.Blockly.svgResize(ws.current) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = marcoEscenario.current
    if (!el) return
    const ro = new ResizeObserver(() => setEscala(el.clientWidth / ANCHO))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!completa) return
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previo }
  }, [completa])

  // ------------------------------------------------------- motores y repintado
  useEffect(() => {
    ia.video = videoIA.current
    ia.alCambiar = () => { iaSucia.current = true }
    motor.ctx = lienzoLapiz.current?.getContext('2d') || null
    motor.alError = texto => { setAviso({ tipo: 'error', texto }); registrar('error', texto) }
    motor.alDecir = (personaje, texto) => registrar('dice', `${personaje}: ${texto}`)
    motor.alClase = clase => registrar('ia', `La IA reconoce «${clase}» (${ia.seguridad}%)`)
    motor.alPedirCamara = () => { ia.encenderCamara() }

    let cuadro = 0, ultimaIA = 0
    const pintar = () => {
      const c = lienzoVideo.current?.getContext('2d')
      const v = videoIA.current
      const conVideo = motor.video && ia.camara === 'lista' && !!v && v.readyState >= 2
      if (c && (conVideo || videoPintado.current)) {
        c.clearRect(0, 0, ANCHO, ALTO)
        videoPintado.current = conVideo
        if (conVideo) {
          c.save(); c.globalAlpha = motor.videoOpacidad; c.translate(ANCHO, 0); c.scale(-1, 1); c.drawImage(v!, ...recorte43(v!.videoWidth, v!.videoHeight), 0, 0, ANCHO, ALTO); c.restore()
          if (ia.usar.objetos) {
            c.lineWidth = 2; c.font = 'bold 12px sans-serif'; c.textBaseline = 'top'
            for (const o of ia.objetos) {
              const x = ANCHO / 2 + o.x - o.ancho / 2, y = ALTO / 2 - o.y - o.alto / 2
              const nombre = `${OBJETOS.find(k => k[1] === o.clase)?.[0] || o.clase} ${o.seguridad}%`
              c.strokeStyle = '#22c55e'; c.strokeRect(x, y, o.ancho, o.alto)
              c.fillStyle = '#16a34a'; c.fillRect(x, Math.max(0, y - 16), c.measureText(nombre).width + 8, 16)
              c.fillStyle = '#fff'; c.fillText(nombre, x + 4, Math.max(0, y - 16) + 2)
            }
          }
          if (ia.usar.cuerpo || ia.usar.mano) {
            for (const p of Object.values(ia.cuerpo)) {
              if (!p.ok) continue
              c.beginPath(); c.arc(ANCHO / 2 + p.x, ALTO / 2 - p.y, 4, 0, Math.PI * 2)
              c.fillStyle = '#facc15'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#1e293b'; c.stroke()
            }
          }
        }
      }
      const mini = lienzoMini.current
      if (mini && v && ia.camara === 'lista' && v.readyState >= 2) {
        const m = mini.getContext('2d')
        if (m) { m.save(); m.translate(mini.width, 0); m.scale(-1, 1); m.drawImage(v, ...recorte43(v.videoWidth, v.videoHeight), 0, 0, mini.width, mini.height); m.restore() }
      }
      // Las predicciones de la IA llegan muchas veces por segundo: los paneles se actualizan como mucho 5 veces por segundo
      const ahora = performance.now()
      const tocaIA = iaSucia.current && ahora - ultimaIA > 200
      if (motor.sucio || tocaIA) { motor.sucio = false; if (tocaIA) { iaSucia.current = false; ultimaIA = ahora } repintar() }
      cuadro = requestAnimationFrame(pintar)
    }
    cuadro = requestAnimationFrame(pintar)
    return () => cancelAnimationFrame(cuadro)
  }, [ia, motor, registrar])

  // La consola baja sola al llegar una línea nueva
  const lineasVistas = useRef(0)
  useEffect(() => {
    if (pestana !== 'consola' || lineasVistas.current === consola.current.length) return
    lineasVistas.current = consola.current.length
    const c = cajaConsola.current
    if (c) c.scrollTop = c.scrollHeight
  })

  // ---------------------------------------------------------------- teclado
  useEffect(() => {
    const nombre = (e: KeyboardEvent) => (e.key === ' ' ? 'espacio' : e.key.length === 1 ? e.key.toLowerCase() : e.key)
    const escribiendo = (e: KeyboardEvent) => { const el = e.target as HTMLElement | null; return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable) }
    const abajo = (e: KeyboardEvent) => {
      if (!motor.activo || escribiendo(e)) return
      if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault()
      motor.teclaAbajo(nombre(e))
    }
    const arriba = (e: KeyboardEvent) => motor.teclaArriba(nombre(e))
    window.addEventListener('keydown', abajo)
    window.addEventListener('keyup', arriba)
    return () => { window.removeEventListener('keydown', abajo); window.removeEventListener('keyup', arriba) }
  }, [motor])

  // ------------------------------------------------------------ ejecutar y parar
  const compilar = (): { scripts: ScriptCompilado[]; codigo: string; porSprite: { nombre: string; guiones: number; codigo: string }[] } => {
    guardarActual()
    const { Blockly, gen } = libs.current
    const p = proyecto.current
    const scripts: ScriptCompilado[] = []
    const porSprite: { nombre: string; guiones: number; codigo: string }[] = []
    const titulo = (tipo: string, arg: string) => tipo === 'ev_bandera' ? 'Al iniciar el programa' : tipo === 'ev_tecla' ? `Al presionar la tecla «${arg}»` : tipo === 'ev_clic' ? 'Al hacer clic en este personaje' : tipo === 'ev_recibir' ? `Al recibir el mensaje «${arg}»` : tipo === 'ia_cuando_ve' ? `Cuando la IA vea «${arg}»` : tipo
    let codigo = ''
    dinamicos.sprites = p.sprites.map(x => x.nombre)
    dinamicos.clases = p.clases
    Blockly.Events.disable()
    try {
      for (const s of p.sprites) {
        if (!s.bloques?.blocks?.length) continue
        const h = new Blockly.Workspace()
        try {
          Blockly.serialization.workspaces.load({ blocks: s.bloques, variables: p.variables || [] }, h)
          gen.init(h)
          const partes = h.getTopBlocks(true).filter((b: any) => BLOQUES_SOMBRERO.includes(b.type) && b.isEnabled()).map((b: any) => {
            const c = gen.blockToCode(sinPaso(b))
            return { tipo: b.type as string, arg: String(b.getFieldValue('K') ?? b.getFieldValue('M') ?? b.getFieldValue('C') ?? ''), cuerpo: Array.isArray(c) ? c[0] : c }
          })
          const previo = gen.finish('')
          for (const x of partes) {
            scripts.push({ spriteId: s.id, tipo: x.tipo, arg: x.arg, fn: new AsyncFunction('api', 'V', `${previo}\n${x.cuerpo}`) })
            codigo += x.cuerpo + '\n'
          }
          if (partes.length) {
            porSprite.push({
              nombre: s.nombre, guiones: partes.length,
              codigo: (previo.trim() ? previo.trim() + '\n\n' : '') + partes.map((x: any) => `// ${titulo(x.tipo, x.arg)}\n${String(x.cuerpo).replace(/\s+$/, '') || '// (sin bloques debajo)'}`).join('\n\n'),
            })
          }
        } finally { h.dispose() }
      }
    } finally { Blockly.Events.enable() }
    return { scripts, codigo, porSprite }
  }

  const cambiarVista = (v: 'bloques' | 'codigo' | 'datos') => {
    if (v === 'codigo') {
      try { setCodigoVista(listo ? compilar().porSprite : []) } catch (e: any) { setCodigoVista([]); setAviso({ tipo: 'error', texto: 'No pude leer el programa: ' + (e?.message || e) }) }
    }
    setCopiado(false)
    setVista(v)
  }

  const copiarCodigo = () => {
    const texto = codigoVista.map(c => `// ===== Personaje: ${c.nombre} =====\n${c.codigo}`).join('\n\n')
    navigator.clipboard?.writeText(texto).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 1800) }).catch(() => {})
  }

  const ejecutar = () => {
    if (!listo) return
    setAviso(null)
    let c: ReturnType<typeof compilar>
    try { c = conPasos(libs.current.gen, compilar) } catch (e: any) { setAviso({ tipo: 'error', texto: 'No pude leer el programa: ' + (e?.message || e) }); return }
    if (!c.scripts.length) { setAviso({ tipo: 'error', texto: 'Falta un bloque de Eventos. Empieza tu programa con «al presionar Iniciar».' }); return }
    for (const v of proyecto.current.variables || []) if (!(v.name in motor.V)) motor.V[v.name] = 0

    const usaClasificador = /api\.ia(Ve|Clase|Seguridad)\(/.test(c.codigo) || c.scripts.some(s => s.tipo === 'ia_cuando_ve')
    const usaObjetos = /api\.obj[A-Z]/.test(c.codigo)
    // Qué parte del cuerpo pide el programa: las muñecas van por el detector de manos (preciso de cerca), el resto por el del cuerpo.
    const partes = [...c.codigo.matchAll(/api\.(?:irAParte|parteX|parteY|parteVisible)\("([^"]+)"/g)].map(m => m[1])
    for (const m of c.codigo.matchAll(/api\.parteDist\("([^"]+)", "([^"]+)"/g)) partes.push(m[1], m[2])
    const usaMano = partes.some(p => p.includes('wrist')) || /api\.(dedos|gesto)\(/.test(c.codigo)
    const usaCuerpo = partes.some(p => !p.includes('wrist'))
    const usaCara = /api\.cara(Visible)?\(/.test(c.codigo)
    ia.usar = { objetos: usaObjetos, cuerpo: usaCuerpo, mano: usaMano, cara: usaCara }
    if (usaClasificador || usaObjetos || usaCuerpo || usaMano || usaCara) {
      ia.encenderCamara()
      const fallo = () => setAviso({ tipo: 'error', texto: 'No pude descargar el modelo de IA. Revisa tu conexión a internet.' })
      if (usaClasificador) ia.prepararClasificador().catch(fallo)
      if (usaObjetos) ia.prepararObjetos().catch(fallo)
      if (usaCuerpo) ia.prepararCuerpo().catch(fallo)
      if (usaMano) ia.prepararMano().catch(fallo)
      if (usaCara) ia.prepararCara().catch(fallo)
      if (usaClasificador && ia.totalEjemplos() === 0) setAviso({ tipo: 'info', texto: 'Tu IA todavía no tiene ejemplos. Abre «Entrenar modelo» y enséñale qué debe reconocer.' })
    }
    registrar('ok', `Programa iniciado · ${c.scripts.length} guion${c.scripts.length === 1 ? '' : 'es'} en ${c.porSprite.length} personaje${c.porSprite.length === 1 ? '' : 's'}`)
    motor.iniciar(c.scripts)
  }

  const parar = () => { if (motor.activo) registrar('info', 'Programa detenido'); motor.detener() }

  // -------------------------------------------------------------- personajes
  const nombreLibre = (base: string, salvo?: string) => {
    const usados = proyecto.current.sprites.filter(s => s.id !== salvo).map(s => s.nombre)
    if (!usados.includes(base)) return base
    let i = 2
    while (usados.includes(`${base} ${i}`)) i++
    return `${base} ${i}`
  }

  const agregarPersonaje = (disfraz: string, nombre: string) => {
    guardarActual()
    const s: SpriteDef = {
      id: 's' + Date.now().toString(36), nombre: nombreLibre(nombre), disfraces: [disfraz], disfraz: 0,
      x: Math.round((Math.random() - 0.5) * 200), y: Math.round((Math.random() - 0.5) * 120), dir: 90, tam: 100, visible: true, rot: 'lr',
      bloques: { languageVersion: 0, blocks: [] },
    }
    proyecto.current.sprites.push(s)
    setPanel(null)
    mostrarSprite(s.id)
    cambio()
  }

  const eliminarPersonaje = (id: string) => {
    const p = proyecto.current
    if (p.sprites.length <= 1) return
    motor.detener()
    if (id !== actualRef.current) guardarActual()
    p.sprites = p.sprites.filter(s => s.id !== id)
    motor.sprites = p.sprites
    mostrarSprite(id === actualRef.current ? p.sprites[0].id : actualRef.current)
    cambio()
  }

  const renombrarPersonaje = (s: SpriteDef, nombre: string) => {
    guardarActual()
    const nuevo = nombreLibre(nombre.slice(0, 16), s.id)
    for (const x of proyecto.current.sprites) renombrarCampo(x.bloques, 'O', s.nombre, nuevo)
    s.nombre = nuevo
    mostrarSprite(actualRef.current)
    cambio()
  }

  const seleccionar = (id: string) => { if (id !== actualRef.current) { guardarActual(); mostrarSprite(id) } }

  const agregarDisfraz = (disfraz: string) => { sprite.disfraces.push(disfraz); sprite.disfraz = sprite.disfraces.length - 1; setPanel(null); cambio() }
  const quitarDisfraz = (i: number) => {
    if (sprite.disfraces.length <= 1) return
    sprite.disfraces.splice(i, 1)
    sprite.disfraz = Math.min(sprite.disfraz, sprite.disfraces.length - 1)
    cambio()
  }

  // ------------------------------------------------------------------ clases IA
  const fijarClases = (clases: string[]) => {
    proyecto.current.clases = clases
    dinamicos.clases = clases
    ia.fijarClases(clases)
    cambio()
  }
  const renombrarClase = (i: number, nombre: string) => {
    const clases = [...proyecto.current.clases]
    if (clases.includes(nombre)) return
    guardarActual()
    for (const x of proyecto.current.sprites) renombrarCampo(x.bloques, 'C', clases[i], nombre)
    clases[i] = nombre
    fijarClases(clases)
    mostrarSprite(actualRef.current)
  }
  const agregarClase = () => {
    const clases = proyecto.current.clases
    let i = clases.length + 1
    while (clases.includes(`Clase ${i}`)) i++
    fijarClases([...clases, `Clase ${i}`])
  }
  const quitarClase = () => {
    const clases = proyecto.current.clases
    if (clases.length <= 2) return
    ia.borrarClase(clases.length - 1)
    setMiniaturas(m => m.slice(0, clases.length - 1))
    fijarClases(clases.slice(0, -1))
  }
  const grabarEjemplo = (i: number) => {
    const mini = ia.agregarEjemplo(i)
    if (mini) setMiniaturas(m => { const c = m.map(x => [...x]); while (c.length <= i) c.push([]); c[i] = [...c[i], mini].slice(-7); return c })
  }
  const borrarClase = (i: number) => { ia.borrarClase(i); setMiniaturas(m => m.map((x, j) => (j === i ? [] : x))) }

  // ------------------------------------------------------------------- archivo
  const descargar = () => {
    guardarActual()
    const datos = { ...proyecto.current, fondo: motor.fondo, entrenamiento: ia.exportarEntrenamiento() || undefined }
    const url = URL.createObjectURL(new Blob([JSON.stringify(datos)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${(proyecto.current.nombre || 'proyecto').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'proyecto'}.chaski.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const abrir = async (f: File | undefined) => {
    if (!f) return
    try {
      const p = JSON.parse(await f.text())
      if (p?.formato !== 'chaskiblocks-ia' || !Array.isArray(p.sprites) || !p.sprites.length) throw new Error('formato')
      if (!Array.isArray(p.clases) || p.clases.length < 2) p.clases = ['Clase 1', 'Clase 2']
      setGuia(null)
      cargarProyecto(p)
    } catch { setAviso({ tipo: 'error', texto: 'Ese archivo no es un proyecto de ChaskiBlocks IA.' }) }
  }

  const elegirActividad = (a: Actividad, modo: 'guiada' | 'solucion') => {
    setPanel(null)
    cargarProyecto(modo === 'guiada' ? proyectoInicial(a) : a.solucion())
    setGuia({ a, paso: modo === 'guiada' ? 0 : a.pasos.length })
  }

  const reiniciarEscenario = () => {
    motor.detener()
    motor.borrarLapiz()
    motor.V = {}
    motor.video = false
    cambio()
  }

  // ------------------------------------------------------- proyectos en la cuenta
  const abrirPanelNube = () => {
    const u = usuario.current
    if (!u?.id) return
    setPanel('nube'); setListaNube(null); setErrorNube(''); setPorBorrar(null)
    listarNube(u.id).then(setListaNube).catch((e: any) => { setListaNube([]); setErrorNube(e?.message || 'No pude leer tus proyectos.') })
  }

  const abrirDeNube = (p: ProyectoNube) => {
    const d = p.datos
    if (d?.formato !== 'chaskiblocks-ia' || !Array.isArray(d.sprites) || !d.sprites.length) { setErrorNube('Ese proyecto está dañado y no se puede abrir.'); return }
    if (!Array.isArray(d.clases) || d.clases.length < 2) d.clases = ['Clase 1', 'Clase 2']
    setPanel(null); setGuia(null)
    nubeDueno.current = usuario.current?.id || null
    cargarProyecto(d, p.id)
    setNube({ estado: 'guardado', hora: hora().slice(0, 5) })
    registrar('info', `Proyecto «${p.nombre}» abierto desde tu cuenta`)
  }

  const borrarDeNube = (id: string) => {
    setPorBorrar(null)
    borrarNube(id).then(() => {
      setListaNube(l => (l || []).filter(x => x.id !== id))
      if (nubeId.current === id) { fijarNube(null); clearTimeout(guardadoNube.current); setNube({ estado: 'local' }) }
    }).catch((e: any) => setErrorNube(e?.message || 'No pude borrar el proyecto.'))
  }

  // ---------------------------------------------------------------- escenario
  const aEscenario = (e: { clientX: number; clientY: number }) => {
    const r = marcoEscenario.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / escala - ANCHO / 2, y: ALTO / 2 - (e.clientY - r.top) / escala }
  }
  const arrastre = useRef<{ id: string; dx: number; dy: number; movido: boolean } | null>(null)

  const alBajar = (e: React.PointerEvent, s: SpriteDef) => {
    e.stopPropagation()
    const p = aEscenario(e)
    arrastre.current = { id: s.id, dx: s.x - p.x, dy: s.y - p.y, movido: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    motor.raton.abajo = true
  }
  const alMover = (e: React.PointerEvent) => {
    const p = aEscenario(e)
    motor.raton.x = Math.max(-ANCHO / 2, Math.min(ANCHO / 2, p.x)); motor.raton.y = Math.max(-ALTO / 2, Math.min(ALTO / 2, p.y))
    motor.sucio = true
    const a = arrastre.current
    if (!a) return
    const s = proyecto.current.sprites.find(x => x.id === a.id)
    if (!s) return
    const nx = Math.max(-ANCHO / 2, Math.min(ANCHO / 2, p.x + a.dx)), ny = Math.max(-ALTO / 2, Math.min(ALTO / 2, p.y + a.dy))
    if (!a.movido && Math.hypot(nx - s.x, ny - s.y) < 4) return
    a.movido = true
    s.x = Math.round(nx); s.y = Math.round(ny)
    motor.sucio = true
  }
  const alSoltar = () => {
    const a = arrastre.current
    arrastre.current = null
    motor.raton.abajo = false
    if (!a) return
    if (a.movido) programarGuardado()
    else { motor.clic(a.id); seleccionar(a.id) }
  }

  const transformar = (s: SpriteDef) => {
    const d = s.disfraces[s.disfraz] || ''
    // Los dibujos propios miran a la derecha; solo algunos emojis miran a la izquierda
    const base = !tieneDibujo(d) && miraIzquierda(d) ? -1 : 1
    if (s.rot === 'todo') return `rotate(${s.dir - 90}deg) scaleX(${base})`
    if (s.rot === 'lr') return `scaleX(${(s.dir < 0 ? -1 : 1) * base})`
    return `scaleX(${base})`
  }

  const iaActiva = ia.camara === 'lista' && ia.totalEjemplos() > 0
  const errores = consola.current.filter(l => l.tipo === 'error').length
  const variables = (proyecto.current.variables || []) as { id: string; name: string }[]
  const variablesVisibles = variables.filter(v => v.name in motor.V)
  const ejecutando = motor.activo
  const clases = proyecto.current.clases
  const ejemplos = clases.map((_, i) => ia.ejemplos[i] || 0)
  const totalEj = ia.totalEjemplos()
  const minEj = Math.min(...ejemplos), maxEj = Math.max(...ejemplos)
  const soloListos = totalEj === 0 && (ia.usar.objetos || ia.usar.cuerpo || ia.usar.mano || ia.usar.cara)
  const modelo = soloListos ? { texto: 'Ya entrenado', color: 'text-green-700' } : totalEj === 0 ? { texto: 'Sin entrenar', color: 'text-slate-500' } : minEj === 0 ? { texto: 'Incompleto', color: 'text-red-600' } : minEj < 10 ? { texto: 'Pocos ejemplos', color: 'text-amber-600' } : { texto: 'Listo', color: 'text-green-700' }
  const consejos: string[] = []
  if (soloListos) consejos.push('Este proyecto usa modelos que ya vienen entrenados con miles de fotos: no hace falta grabar ejemplos.')
  else if (totalEj === 0) consejos.push('Todavía no hay ejemplos. Abre «Entrenar modelo» y graba al menos 15 por clase.')
  else {
    clases.forEach((c, i) => { if (ejemplos[i] < 10) consejos.push(`«${c}» tiene ${ejemplos[i]} ejemplo(s). Graba al menos 10 para que el modelo la reconozca bien.`) })
    if (minEj > 0 && maxEj > minEj * 2) consejos.push('Las clases están desbalanceadas: una tiene más del doble de ejemplos que otra. Iguálalas para que el modelo no se incline por la más grande.')
  }
  const usaIA = ia.camara !== 'apagada' || totalEj > 0
  const estadoMarcha = !ejecutando ? 'Detenido' : motor.hilosVivos > 0 ? `En ejecución · ${motor.hilosVivos} guion${motor.hilosVivos === 1 ? '' : 'es'}` : 'Esperando eventos'
  const textoNube = !user?.id ? 'Guardado en este equipo' : nube.estado === 'guardando' ? 'Guardando en tu cuenta…' : nube.estado === 'guardado' ? `Guardado en tu cuenta · ${nube.hora}` : nube.estado === 'pendiente' ? 'Cambios sin guardar en tu cuenta' : nube.estado === 'error' ? (nube.error || 'No se pudo guardar') : 'Guardado en este equipo'
  const btnBarra = 'flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50'
  const itemMenu = 'flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40'

  return (
    <div ref={raiz} className={`cbia flex flex-col overflow-hidden bg-slate-50 text-slate-900 ${completa ? 'fixed inset-0 z-[200]' : 'relative h-full min-h-[560px] rounded-lg border border-slate-300'}`}>
      <style>{ESTILOS}</style>
      <video ref={videoIA} muted playsInline className="pointer-events-none absolute left-0 top-0 h-px w-px opacity-0" />
      <input ref={archivo} type="file" accept=".json,application/json" className="hidden" onChange={e => { abrir(e.target.files?.[0]); e.target.value = '' }} />

      {/* Barra superior */}
      <div className="relative z-30 flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-1.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-slate-900 text-white"><Cpu className="h-4 w-4" /></span>
        <div className="mr-1 hidden leading-none sm:block">
          <div className="text-[13px] font-bold tracking-tight text-slate-900">ChaskiBlocks IA</div>
          <div className="mt-0.5 text-[10px] font-medium text-slate-500">Programación e inteligencia artificial</div>
        </div>
        <span className="hidden h-6 w-px bg-slate-200 sm:block" />
        <div className="leading-none">
          <CampoTexto valor={proyecto.current.nombre} etiqueta="Nombre del proyecto" alConfirmar={v => { proyecto.current.nombre = v.slice(0, 40); cambio(); repintar() }}
            className="w-36 rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-[13px] font-semibold text-slate-900 hover:border-slate-300 focus:border-slate-500 focus:bg-white focus:outline-none sm:w-44" />
          <div className={`flex items-center gap-1 px-1.5 text-[10px] font-medium ${nube.estado === 'error' ? 'text-red-600' : 'text-slate-500'}`}>
            {nube.estado === 'guardando' ? <Loader2 className="h-3 w-3 animate-spin" /> : nube.estado === 'guardado' ? <Cloud className="h-3 w-3" /> : nube.estado === 'error' ? <AlertTriangle className="h-3 w-3" /> : <HardDrive className="h-3 w-3" />}
            <span className="max-w-[190px] truncate">{textoNube}</span>
          </div>
        </div>

        <div className="relative">
          <button onClick={() => setMenu(m => !m)} aria-haspopup="menu" aria-expanded={menu} className={btnBarra}>Archivo <ChevronDown className="h-3.5 w-3.5" /></button>
          {menu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
              <div role="menu" className="absolute left-0 top-full z-20 mt-1 w-64 rounded-lg border border-slate-200 bg-white p-1 shadow-xl">
                <button role="menuitem" className={itemMenu} onClick={() => { setMenu(false); setGuia(null); cargarProyecto(proyectoNuevo()) }}><FilePlus2 className="h-4 w-4 text-slate-500" /> Proyecto nuevo</button>
                <div className="my-1 border-t border-slate-100" />
                <p className="px-2.5 pb-0.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Mi cuenta</p>
                <button role="menuitem" disabled={!user?.id} className={itemMenu} onClick={() => { setMenu(false); guardarEnNube(true) }}><CloudUpload className="h-4 w-4 text-slate-500" /> Guardar en mi cuenta</button>
                <button role="menuitem" disabled={!user?.id} className={itemMenu} onClick={() => { setMenu(false); abrirPanelNube() }}><Cloud className="h-4 w-4 text-slate-500" /> Mis proyectos guardados…</button>
                {!user?.id && <p className="px-2.5 pb-1 text-[11px] text-slate-500">Inicia sesión para guardar en tu cuenta.</p>}
                <div className="my-1 border-t border-slate-100" />
                <p className="px-2.5 pb-0.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Esta computadora</p>
                <button role="menuitem" className={itemMenu} onClick={() => { setMenu(false); archivo.current?.click() }}><FolderOpen className="h-4 w-4 text-slate-500" /> Abrir un archivo…</button>
                <button role="menuitem" className={itemMenu} onClick={() => { setMenu(false); descargar() }}><Download className="h-4 w-4 text-slate-500" /> Descargar como archivo</button>
              </div>
            </>
          )}
        </div>
        <button onClick={() => setPanel('actividades')} className={btnBarra}><GraduationCap className="h-4 w-4 text-slate-500" /> Actividades</button>

        {/* Vistas */}
        <div className="mx-auto flex rounded-md border border-slate-300 bg-slate-100 p-0.5" role="tablist" aria-label="Vista del proyecto">
          {([['bloques', 'Bloques', Blocks], ['codigo', 'Código', Code2], ['datos', 'Datos de la IA', Database]] as const).map(([k, nombre, Icono]) => (
            <button key={k} role="tab" aria-selected={vista === k} onClick={() => cambiarVista(k)} className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold transition ${vista === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}><Icono className="h-3.5 w-3.5" /> {nombre}</button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={() => setPanel('entrenar')} className={btnBarra}><BrainCircuit className="h-4 w-4 text-[#D6336C]" /> Entrenar modelo</button>
          {user?.name && (
            <EnviarTarea
              simulador="ChaskiBlocks IA"
              sigla="CB"
              botonClassName="flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-slate-700 disabled:opacity-70"
              obtenerEntrega={() => {
                let codigo = ''
                try { codigo = compilar().codigo } catch { /* proyecto sin bloques */ }
                const p = proyecto.current
                const resumen = {
                  proyecto: p.nombre,
                  actividad: guia?.a.titulo || null,
                  personajes: p.sprites.map(s => s.nombre),
                  bloques: p.sprites.reduce((a, s) => a + (s.bloques?.blocks?.length || 0), 0),
                  clasesIA: p.clases,
                  ejemplosIA: ia.totalEjemplos(),
                  proyectoEnCuenta: nubeId.current,
                }
                return {
                  output: `ChaskiBlocks IA — ${guia?.a.titulo ? `actividad «${guia.a.titulo}»` : `proyecto «${p.nombre}»`} · ${resumen.personajes.length} personaje(s), ${resumen.bloques} bloque(s)${resumen.ejemplosIA ? `, ${resumen.ejemplosIA} ejemplos de IA` : ''}`,
                  code: codigo || '(sin bloques de programa)',
                  files: { chaskiblocks: resumen },
                }
              }}
            />
          )}
          <button onClick={() => setCompleta(c => !c)} title={completa ? 'Salir de pantalla completa' : 'Pantalla completa'} aria-label={completa ? 'Salir de pantalla completa' : 'Pantalla completa'} className="rounded-md border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50">{completa ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Área de trabajo */}
        <div className="relative min-h-[400px] flex-1 border-slate-200 lg:border-r">
          <div ref={divBloques} className={`absolute inset-0 ${vista === 'bloques' ? '' : 'cbia-oculta'}`} />
          {!listo && <div className="absolute inset-0 grid place-items-center bg-white text-sm text-slate-500"><Loader2 className="h-6 w-6 animate-spin" /></div>}
          {listo && sprite && vista === 'bloques' && (
            <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 rounded-md border border-slate-200 bg-white/90 px-2 py-1 shadow-sm">
              <span className="grid h-6 w-6 place-items-center overflow-hidden"><Disfraz valor={sprite.disfraces[sprite.disfraz] || '🤖'} px={17} /></span>
              <span className="text-[11px] font-semibold text-slate-600">Programa de <b className="text-slate-900">{sprite.nombre}</b></span>
            </div>
          )}

          {guia && vista === 'bloques' && (
            <div className="absolute bottom-3 left-[176px] right-16 z-10 mx-auto max-w-xl rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Guía</span>
                <span className="truncate text-xs font-bold text-slate-900">{guia.a.titulo}</span>
                <Etiqueta tipo={guia.a.tipo} />
                <button onClick={() => setGuia(null)} aria-label="Cerrar la guía" className="ml-auto rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
              </div>
              {guia.paso < guia.a.pasos.length ? (
                <p className="mt-2 text-[13px] leading-relaxed text-slate-800"><b className="text-blue-700">Paso {guia.paso + 1} de {guia.a.pasos.length}.</b> {guia.a.pasos[guia.paso]}</p>
              ) : (
                <p className="mt-2 flex gap-1.5 text-[13px] leading-relaxed text-slate-800"><Trophy className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /><span><b>Reto:</b> {guia.a.reto}</span></p>
              )}
              <div className="mt-2 flex items-center gap-2">
                <div className="flex gap-1">
                  {[...guia.a.pasos, 'reto'].map((_, i) => <span key={i} className={`h-1 w-4 rounded-full ${i <= guia.paso ? 'bg-blue-600' : 'bg-slate-200'}`} />)}
                </div>
                <button onClick={() => { cargarProyecto(guia.a.solucion()); setGuia({ a: guia.a, paso: guia.a.pasos.length }) }} className="ml-auto rounded-md px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100">Ver solución</button>
                <button disabled={guia.paso === 0} onClick={() => setGuia({ a: guia.a, paso: guia.paso - 1 })} aria-label="Paso anterior" className="rounded-md border border-slate-300 p-1 text-slate-700 disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
                <button disabled={guia.paso >= guia.a.pasos.length} onClick={() => setGuia({ a: guia.a, paso: guia.paso + 1 })} className="flex items-center gap-0.5 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-bold text-white disabled:opacity-30">Siguiente <ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}

          {/* Vista: código */}
          {vista === 'codigo' && (
            <div className="absolute inset-0 z-20 flex flex-col bg-white">
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-2">
                <Code2 className="h-4 w-4 text-slate-500" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900">Código generado (JavaScript)</p>
                  <p className="text-[11px] text-slate-500">Es el programa real que ejecuta el simulador. Se escribe solo a partir de tus bloques; para cambiarlo, vuelve a «Bloques».</p>
                </div>
                <button onClick={copiarCodigo} disabled={!codigoVista.length} className={btnBarra}>{copiado ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />} {copiado ? 'Copiado' : 'Copiar'}</button>
              </div>
              <div className="min-h-0 flex-1 overflow-auto bg-slate-50 p-4">
                {!codigoVista.length && <p className="text-sm text-slate-500">Este proyecto todavía no tiene programas. Empieza en «Bloques» con un bloque de Eventos.</p>}
                {codigoVista.map(c => (
                  <section key={c.nombre} className="mb-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <header className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700">
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">personaje</span>{c.nombre}
                      <span className="ml-auto font-medium text-slate-500">{c.guiones} guion{c.guiones === 1 ? '' : 'es'} · {c.codigo.split('\n').length} líneas</span>
                    </header>
                    <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-[1.55] text-slate-800">
                      {c.codigo.split('\n').map((l, i) => <div key={i} className="flex"><span className="mr-3 w-7 shrink-0 select-none text-right text-slate-400">{i + 1}</span><span className="whitespace-pre">{l || ' '}</span></div>)}
                    </pre>
                  </section>
                ))}
              </div>
            </div>
          )}

          {/* Vista: datos de la IA */}
          {vista === 'datos' && (
            <div className="absolute inset-0 z-20 overflow-auto bg-slate-50 p-4">
              <div className="mx-auto max-w-4xl">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-bold text-slate-900">Datos del modelo de imágenes</h2>
                    <p className="text-[11px] text-slate-500">El modelo aprende de los ejemplos que grabas con la cámara. Aquí ves con qué datos cuenta y qué le falta.</p>
                  </div>
                  <button onClick={() => setPanel('entrenar')} className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700"><BrainCircuit className="h-4 w-4" /> Entrenar modelo</button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                  {[['Clases', String(clases.length), 'text-slate-900'], ['Ejemplos', String(totalEj), 'text-slate-900'], ['Menor / mayor clase', `${minEj} / ${maxEj}`, 'text-slate-900'], ['Estado del modelo', modelo.texto, modelo.color]].map(([t, v, c]) => (
                    <div key={t} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t}</p>
                      <p className={`cbia-num mt-1 text-xl font-bold ${c}`}>{v}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <tr><th className="px-3 py-2">Clase</th><th className="px-3 py-2 text-right">Ejemplos</th><th className="w-[30%] px-3 py-2">Parte del conjunto</th><th className="w-[30%] px-3 py-2">Seguridad ahora</th><th className="px-3 py-2">Muestras</th></tr>
                    </thead>
                    <tbody>
                      {clases.map((c, i) => {
                        const parte = totalEj ? Math.round((ejemplos[i] / totalEj) * 100) : 0
                        const seg = ia.confianzas[i] || 0
                        return (
                          <tr key={c} className={`border-b border-slate-100 last:border-0 ${ia.clase === c && ia.camara === 'lista' ? 'bg-blue-50/60' : ''}`}>
                            <td className="px-3 py-2 font-semibold text-slate-900"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm align-middle" style={{ background: COLORES_CLASE[i % COLORES_CLASE.length] }} />{c}</td>
                            <td className="cbia-num px-3 py-2 text-right font-semibold text-slate-700">{ejemplos[i]}</td>
                            <td className="px-3 py-2"><div className="flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-500" style={{ width: `${parte}%` }} /></div><span className="cbia-num w-9 text-right text-slate-600">{parte}%</span></div></td>
                            <td className="px-3 py-2"><div className="flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full transition-[width] duration-150" style={{ width: `${seg}%`, background: COLORES_CLASE[i % COLORES_CLASE.length] }} /></div><span className="cbia-num w-9 text-right text-slate-600">{ia.camara === 'lista' && totalEj ? `${seg}%` : '—'}</span></div></td>
                            <td className="px-3 py-2"><div className="flex gap-0.5">{(miniaturas[i] || []).slice(-4).map((m, j) => <img key={j} src={m} alt="" className="h-6 w-8 rounded-sm object-cover" />)}{!(miniaturas[i] || []).length && <span className="text-slate-400">{ejemplos[i] ? 'guardadas' : '—'}</span>}</div></td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Diagnóstico</p>
                  {consejos.length === 0
                    ? <p className="mt-1.5 flex items-center gap-1.5 text-xs text-green-700"><CheckCircle2 className="h-4 w-4" /> El conjunto de datos está completo y equilibrado.</p>
                    : <ul className="mt-1.5 space-y-1">{consejos.map(t => <li key={t} className="flex gap-1.5 text-xs leading-relaxed text-slate-700"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />{t}</li>)}</ul>}
                  <p className="mt-2 border-t border-slate-100 pt-2 text-[11px] leading-relaxed text-slate-500">Cómo funciona: una red neuronal (MobileNet) convierte cada imagen en números y el modelo compara lo que ve con los 10 ejemplos más parecidos (k-vecinos). Las imágenes no salen de esta computadora; en el proyecto solo se guardan esos números.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Escenario y paneles */}
        <div className={`flex w-full shrink-0 flex-col gap-2 overflow-y-auto bg-slate-50 p-2 ${completa ? 'lg:w-[520px]' : 'lg:w-[420px]'}`}>
          <div className="flex items-center gap-1.5">
            <button onClick={ejecutar} disabled={!listo} aria-label="Iniciar el programa" className="flex items-center gap-1.5 rounded-md bg-green-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-green-700 disabled:opacity-50"><Play className="h-3.5 w-3.5 fill-current" /> Iniciar</button>
            <button onClick={parar} disabled={!ejecutando} aria-label="Detener el programa" className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"><Square className="h-3 w-3 fill-current" /> Detener</button>
            <span className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-slate-600"><span className={`h-2 w-2 rounded-full ${ejecutando ? (motor.hilosVivos > 0 ? 'animate-pulse bg-green-500' : 'bg-amber-400') : 'bg-slate-300'}`} />{estadoMarcha}</span>
            <button onClick={() => setRejilla(r => !r)} aria-pressed={rejilla} title="Mostrar u ocultar la cuadrícula de coordenadas" aria-label="Cuadrícula de coordenadas" className={`ml-auto rounded-md border p-1.5 ${rejilla ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}><Grid3x3 className="h-3.5 w-3.5" /></button>
            <button onClick={reiniciarEscenario} title="Limpiar el escenario: borra los dibujos y las variables" aria-label="Limpiar el escenario" className="rounded-md border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-50"><RotateCcw className="h-3.5 w-3.5" /></button>
          </div>
          <ControlPasos pasos={motor.pasos} corriendo={ejecutando} espacio={() => ws.current} />

          <div ref={marcoEscenario} className="relative w-full shrink-0 touch-none select-none overflow-hidden rounded-lg border border-slate-300 bg-white" style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}
            onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar} onPointerDown={() => { motor.raton.abajo = true }}>
            <div className="absolute left-0 top-0 origin-top-left" style={{ width: ANCHO, height: ALTO, transform: `scale(${escala})`, background: FONDOS[motor.fondo]?.css || FONDOS.cielo.css }}>
              <canvas ref={lienzoVideo} width={ANCHO} height={ALTO} className="absolute inset-0" />
              {rejilla && (
                <svg className="pointer-events-none absolute inset-0" width={ANCHO} height={ALTO} aria-hidden>
                  {Array.from({ length: 7 }, (_, i) => <line key={`v${i}`} x1={(i + 1) * 60} y1={0} x2={(i + 1) * 60} y2={ALTO} stroke="#0f172a" strokeOpacity={i === 3 ? 0.4 : 0.1} />)}
                  {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1={0} y1={(i + 1) * 60} x2={ANCHO} y2={(i + 1) * 60} stroke="#0f172a" strokeOpacity={i === 2 ? 0.4 : 0.1} />)}
                  <g fontSize="10" fontFamily="ui-monospace, monospace" fill="#0f172a" fillOpacity=".6">
                    <text x={ANCHO - 4} y={ALTO / 2 - 4} textAnchor="end">x 240</text><text x={4} y={ALTO / 2 - 4}>x −240</text>
                    <text x={ANCHO / 2 + 4} y={11}>y 180</text><text x={ANCHO / 2 + 4} y={ALTO - 4}>y −180</text>
                  </g>
                </svg>
              )}
              <canvas ref={lienzoLapiz} width={ANCHO} height={ALTO} className="absolute inset-0" />
              {[...sprites, ...motor.clones].map(s => s.visible && (
                <div key={s.id} onPointerDown={e => { if (s.clonDe) motor.clic(s.id); else alBajar(e, s) }} className="absolute cursor-grab active:cursor-grabbing"
                  style={{ left: ANCHO / 2 + s.x, top: ALTO / 2 - s.y, transform: 'translate(-50%, -50%)', zIndex: s.capa || undefined, opacity: s.efectos?.transp ? 1 - s.efectos.transp / 100 : undefined,
                    filter: s.efectos?.color || s.efectos?.brillo ? `hue-rotate(${(s.efectos.color || 0) * 3.6}deg) brightness(${1 + (s.efectos.brillo || 0) / 100})` : undefined }}>
                  <div style={{ transform: transformar(s), outline: s.id === actual && !ejecutando ? '1.5px dashed #2563eb' : undefined, outlineOffset: 3, borderRadius: 6 }}><Disfraz valor={s.disfraces[s.disfraz] || '❓'} px={48 * s.tam / 100} /></div>
                </div>
              ))}
              {[...sprites, ...motor.clones].map(s => {
                const e = motor.ef.get(s.id)
                if (!s.visible || !e?.dice) return null
                const izq = Math.max(6, Math.min(ANCHO - 176, ANCHO / 2 + s.x - 10))
                return (
                  <div key={s.id} className={`pointer-events-none absolute max-w-[170px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[13px] font-medium leading-snug text-slate-900 shadow-md ${e.piensa ? 'border-dashed italic' : ''}`}
                    style={{ left: izq, bottom: Math.min(ALTO - 30, ALTO / 2 + s.y + 32 * s.tam / 100 + 4), overflowWrap: 'anywhere' }}>{e.dice}</div>
                )
              })}
              {variablesVisibles.length > 0 && (
                <div className="pointer-events-none absolute left-1.5 top-1.5 flex flex-col gap-1">
                  {variablesVisibles.map(v => (
                    <div key={v.id} className="flex items-center gap-1.5 rounded border border-slate-300 bg-white/95 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {v.name}<span className="cbia-num min-w-[22px] rounded-sm bg-slate-900 px-1.5 text-center text-white">{valor(motor.V[v.name])}</span>
                    </div>
                  ))}
                </div>
              )}
              {Object.keys(motor.listas).length > 0 && (
                <div className="pointer-events-none absolute right-1.5 top-1.5 flex max-w-[150px] flex-col gap-1">
                  {Object.entries(motor.listas).map(([nombre, datos]) => (
                    <div key={nombre} className="rounded border border-slate-300 bg-white/95 px-1.5 py-1 font-mono text-[11px] text-slate-700">
                      <div className="flex items-center justify-between gap-2 font-semibold">{nombre}<span className="cbia-num rounded-sm bg-slate-900 px-1.5 text-white">{datos.length}</span></div>
                      {datos.slice(-5).map((d, i) => <div key={i} className="truncate text-slate-500">{Math.max(0, datos.length - 5) + i + 1}. {String(d)}</div>)}
                    </div>
                  ))}
                </div>
              )}
              <div className="pointer-events-none absolute bottom-1.5 right-1.5 flex flex-col items-end gap-1">
                {ia.escuchando && <span className="flex items-center gap-1 rounded bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white"><Mic className="h-3 w-3" /> Escuchando…</span>}
                {iaActiva && !ia.mensaje && <span className="rounded bg-slate-900/80 px-2 py-0.5 font-mono text-[11px] text-white">{ia.clase || 'Nada conocido'} · {ia.seguridad}%</span>}
                {ia.mensaje && ia.camara !== 'apagada' && <span className="flex items-center gap-1 rounded bg-slate-900/80 px-2 py-0.5 text-[11px] text-white"><Loader2 className="h-3 w-3 animate-spin" /> {ia.mensaje}</span>}
                {ia.lenta && ia.camara === 'lista' && !ia.mensaje && <span className="rounded bg-amber-500/90 px-2 py-0.5 text-[11px] text-white" title="Activa la aceleración por hardware en la configuración del navegador">Sin aceleración gráfica: la IA irá lenta</span>}
              </div>
              {motor.pregunta && (
                <form className="absolute inset-x-2 bottom-2 flex gap-1.5 rounded-lg border border-slate-400 bg-white p-1.5 shadow-lg" onPointerDown={e => e.stopPropagation()}
                  onSubmit={e => { e.preventDefault(); const r = respuesta; setRespuesta(''); motor.pregunta?.responder(r) }}>
                  <input autoFocus value={respuesta} onChange={e => setRespuesta(e.target.value)} aria-label={motor.pregunta.texto || 'Tu respuesta'} placeholder="Escribe tu respuesta…" className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:outline-none" />
                  <button type="submit" aria-label="Responder" className="rounded-md bg-slate-900 px-2 text-white"><Check className="h-4 w-4" /></button>
                </form>
              )}
            </div>
          </div>
          <div className="cbia-num -mt-1 flex items-center gap-3 px-1 font-mono text-[10.5px] text-slate-500">
            <span>cursor x {Math.round(motor.raton.x)} · y {Math.round(motor.raton.y)}</span>
            {sprite && <span className="ml-auto truncate">{sprite.nombre}: x {Math.round(sprite.x)} · y {Math.round(sprite.y)} · {Math.round(sprite.dir)}°</span>}
          </div>

          {aviso && !(aviso.tipo === 'info' && totalEj > 0) && (
            <div role={aviso.tipo === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-xs ${aviso.tipo === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
              <span className="flex-1">{aviso.texto}</span>
              {aviso.tipo === 'info' && <button onClick={() => { setAviso(null); setPanel('entrenar') }} className="shrink-0 rounded bg-slate-900 px-2 py-0.5 font-bold text-white">Entrenar</button>}
              <button onClick={() => setAviso(null)} aria-label="Cerrar aviso" className="shrink-0 opacity-60 hover:opacity-100"><X className="h-3.5 w-3.5" /></button>
            </div>
          )}

          {/* Paneles */}
          <div className="flex min-h-[220px] flex-1 flex-col rounded-lg border border-slate-300 bg-white">
            <div className="flex border-b border-slate-200 text-[11.5px] font-semibold" role="tablist">
              {([['ia', 'IA en vivo', Activity], ['personajes', 'Personajes', Users], ['fondos', 'Fondos', ImageIcon], ['consola', 'Consola', Terminal]] as const).map(([k, nombre, Icono]) => (
                <button key={k} role="tab" aria-selected={pestana === k} onClick={() => setPestana(k)} className={`flex flex-1 items-center justify-center gap-1 px-2 py-2 ${pestana === k ? 'border-b-2 border-slate-900 text-slate-900' : 'border-b-2 border-transparent text-slate-500 hover:text-slate-800'}`}>
                  <Icono className="h-3.5 w-3.5" /> {nombre}{k === 'consola' && errores > 0 && <span className="rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">{errores}</span>}
                </button>
              ))}
            </div>

            {pestana === 'ia' && (
              <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-2.5">
                <div className="flex gap-2.5">
                  <div className="relative h-[84px] w-[112px] shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-900">
                    <canvas ref={lienzoMini} width={160} height={120} className="h-full w-full" />
                    {ia.camara !== 'lista' && <div className="absolute inset-0 grid place-items-center bg-slate-900 text-slate-500">{ia.camara === 'cargando' ? <Loader2 className="h-5 w-5 animate-spin" /> : <CameraOff className="h-5 w-5" />}</div>}
                  </div>
                  <div className="min-w-0 flex-1 text-[11px]">
                    <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
                      <dt className="text-slate-500">Cámara</dt><dd className="font-semibold text-slate-800">{ia.camara === 'lista' ? 'Encendida' : ia.camara === 'cargando' ? 'Encendiendo…' : 'Apagada'}</dd>
                      <dt className="text-slate-500">Modelo</dt><dd className={`font-semibold ${modelo.color}`}>{modelo.texto}</dd>
                      <dt className="text-slate-500">Datos</dt><dd className="cbia-num font-semibold text-slate-800">{soloListos ? 'No necesita ejemplos' : `${clases.length} clases · ${totalEj} ejemplos`}</dd>
                    </dl>
                    <div className="mt-1.5 flex gap-1.5">
                      <button onClick={() => { if (ia.camara === 'apagada') { ia.encenderCamara(); if (totalEj) ia.prepararClasificador().catch(() => {}) } else { ia.apagar(); motor.sucio = true } }} className="flex items-center gap-1 rounded border border-slate-300 px-2 py-1 font-semibold text-slate-700 hover:bg-slate-50">{ia.camara === 'apagada' ? <Camera className="h-3.5 w-3.5" /> : <CameraOff className="h-3.5 w-3.5" />}{ia.camara === 'apagada' ? 'Encender' : 'Apagar'}</button>
                      <button onClick={() => setPanel('entrenar')} className="rounded bg-slate-900 px-2 py-1 font-semibold text-white hover:bg-slate-700">Entrenar</button>
                    </div>
                  </div>
                </div>
                {ia.mensaje && <p className="rounded bg-slate-100 px-2 py-1 text-[11px] text-slate-600">{ia.mensaje}</p>}

                {!soloListos && <div>
                  <p className="mb-1 flex items-center text-[10px] font-bold uppercase tracking-wider text-slate-400">Seguridad por clase{iaActiva && <span className="ml-auto normal-case tracking-normal text-slate-600">Reconoce: <b className="text-slate-900">{ia.clase || 'nada conocido'}</b></span>}</p>
                  <div className="space-y-1">
                    {clases.map((c, i) => {
                      const seg = ia.camara === 'lista' && totalEj ? ia.confianzas[i] || 0 : 0
                      return (
                        <div key={c} className="flex items-center gap-2 text-[11px]">
                          <span className={`w-24 truncate ${ia.clase === c && iaActiva ? 'font-bold text-slate-900' : 'font-medium text-slate-600'}`}>{c}</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-sm bg-slate-100"><div className="h-full rounded-sm transition-[width] duration-150" style={{ width: `${seg}%`, background: COLORES_CLASE[i % COLORES_CLASE.length] }} /></div>
                          <span className="cbia-num w-9 text-right font-mono text-slate-600">{seg}%</span>
                          <span className="cbia-num w-10 text-right font-mono text-slate-400" title="Ejemplos grabados">n={ejemplos[i]}</span>
                        </div>
                      )
                    })}
                  </div>
                  {!usaIA && <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">Cuando tu programa use bloques de IA, aquí verás en vivo qué reconoce el modelo y con cuánta seguridad.</p>}
                </div>}

                {(ia.usar.objetos || ia.usar.cuerpo || ia.usar.mano || ia.usar.cara || ia.oido) && (
                  <div>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Otros sensores de IA</p>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[11px]">
                      {ia.usar.objetos && <><dt className="text-slate-500">Objetos</dt><dd className="font-medium text-slate-800">{ia.objetos.length ? ia.objetos.map(o => `${OBJETOS.find(k => k[1] === o.clase)?.[0] || o.clase} ${o.seguridad}%`).join(', ') : 'ninguno a la vista'}</dd></>}
                      {(ia.usar.cuerpo || ia.usar.mano) && <><dt className="text-slate-500">Cuerpo</dt><dd className="cbia-num font-medium text-slate-800">{Object.values(ia.cuerpo).filter(p => p.ok).length} puntos detectados</dd></>}
                      {ia.usar.mano && <><dt className="text-slate-500">Mano</dt><dd className="cbia-num font-medium text-slate-800">{ia.dedos} dedos{ia.gesto ? ` · ${GESTOS.find(g => g[1] === ia.gesto)?.[0]}` : ''}</dd></>}
                      {ia.usar.cara && <><dt className="text-slate-500">Cara</dt><dd className="cbia-num font-medium text-slate-800">{ia.cara.visible ? EXPRESIONES.map(e => `${e[0]} ${ia.cara[e[1] as 'sonrisa']}%`).join(' · ') : 'no se ve'}</dd></>}
                      {ia.oido && <><dt className="text-slate-500">Voz</dt><dd className="font-medium text-slate-800">«{ia.oido}»</dd></>}
                    </dl>
                  </div>
                )}

                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Variables</p>
                  {variables.length === 0
                    ? <p className="text-[11px] text-slate-500">El proyecto no tiene variables. Créalas en la categoría «Variables».</p>
                    : (
                      <table className="w-full font-mono text-[11px]">
                        <tbody>
                          {variables.map(v => (
                            <tr key={v.id} className="border-b border-slate-100 last:border-0"><td className="py-1 text-slate-700">{v.name}</td><td className="cbia-num py-1 text-right font-semibold text-slate-900">{v.name in motor.V ? valor(motor.V[v.name]) : '—'}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                </div>
              </div>
            )}

            {pestana === 'personajes' && sprite && (
              <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {sprites.map(s => (
                    <div key={s.id} className="relative">
                      <button onClick={() => seleccionar(s.id)} aria-pressed={s.id === actual} className={`flex h-[70px] w-[70px] flex-col items-center justify-center overflow-hidden rounded-md border ${s.id === actual ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'border-slate-200 bg-white hover:border-slate-400'}`}>
                        <span className="flex h-9 items-center justify-center overflow-hidden"><Disfraz valor={s.disfraces[s.disfraz] || '❓'} px={26} /></span>
                        <span className={`mt-1 w-full truncate px-1 text-center text-[10px] font-semibold ${s.id === actual ? 'text-slate-900' : 'text-slate-600'}`}>{s.nombre}</span>
                      </button>
                      {s.id === actual && sprites.length > 1 && (
                        <button onClick={() => eliminarPersonaje(s.id)} aria-label={`Eliminar a ${s.nombre}`} title="Eliminar personaje" className="absolute -right-1.5 -top-1.5 rounded-full bg-slate-900 p-1 text-white shadow hover:bg-red-600"><Trash2 className="h-3 w-3" /></button>
                      )}
                    </div>
                  ))}
                  <button onClick={() => setPanel('personaje')} aria-label="Agregar un personaje" className="flex h-[70px] w-[70px] flex-col items-center justify-center rounded-md border border-dashed border-slate-300 text-slate-500 hover:border-slate-900 hover:text-slate-900"><Plus className="h-5 w-5" /><span className="text-[10px] font-semibold">Agregar</span></button>
                </div>
                <div className="rounded-md border border-slate-200 bg-slate-50 p-2">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Propiedades</p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                    <CampoTexto valor={sprite.nombre} etiqueta="Nombre del personaje" alConfirmar={v => renombrarPersonaje(sprite, v)} className="w-28 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-900 focus:border-slate-500 focus:outline-none" />
                    <CampoNumero etiqueta="x" valor={sprite.x} alCambiar={v => { sprite.x = Math.max(-240, Math.min(240, v)); cambio() }} />
                    <CampoNumero etiqueta="y" valor={sprite.y} alCambiar={v => { sprite.y = Math.max(-180, Math.min(180, v)); cambio() }} />
                    <button onClick={() => { sprite.visible = !sprite.visible; cambio() }} title={sprite.visible ? 'Esconder' : 'Mostrar'} aria-label={sprite.visible ? 'Esconder el personaje' : 'Mostrar el personaje'} className="rounded-md border border-slate-300 bg-white p-1 text-slate-600 hover:bg-slate-50">{sprite.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>
                    <CampoNumero etiqueta="tamaño" valor={sprite.tam} alCambiar={v => { sprite.tam = Math.max(10, Math.min(400, v)); cambio() }} />
                    <CampoNumero etiqueta="dirección" valor={sprite.dir} alCambiar={v => { sprite.dir = Math.max(-179, Math.min(180, v)); cambio() }} />
                  </div>
                </div>
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Disfraces de {sprite.nombre}</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sprite.disfraces.map((d, i) => (
                      <div key={i} className="group relative">
                        <button onClick={() => { sprite.disfraz = i; cambio() }} aria-label={`Disfraz ${i + 1}`} aria-pressed={i === sprite.disfraz} className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-md border ${i === sprite.disfraz ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'border-slate-200 bg-white'}`}><Disfraz valor={d} px={22} /></button>
                        <span className="pointer-events-none absolute bottom-0 left-1 font-mono text-[9px] font-bold text-slate-400">{i + 1}</span>
                        {sprite.disfraces.length > 1 && <button onClick={() => quitarDisfraz(i)} aria-label={`Quitar el disfraz ${i + 1}`} className="absolute -right-1 -top-1 hidden rounded-full bg-slate-700 p-0.5 text-white group-focus-within:block group-hover:block"><X className="h-2.5 w-2.5" /></button>}
                      </div>
                    ))}
                    <button onClick={() => setPanel('disfraz')} aria-label="Agregar un disfraz" className="flex h-11 w-11 items-center justify-center rounded-md border border-dashed border-slate-300 text-slate-500 hover:border-slate-900 hover:text-slate-900"><Plus className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            )}

            {pestana === 'fondos' && (
              <div className="grid grid-cols-4 gap-1.5 overflow-y-auto p-2.5">
                {Object.entries(FONDOS).map(([k, f]) => (
                  <button key={k} onClick={() => { motor.fondo = k; cambio() }} aria-pressed={motor.fondo === k} className={`overflow-hidden rounded-md border text-[10px] font-semibold ${motor.fondo === k ? 'border-slate-900 text-slate-900 ring-1 ring-slate-900' : 'border-slate-200 text-slate-600 hover:border-slate-400'}`}>
                    <span className="block w-full" style={{ aspectRatio: '4 / 3', background: f.css, backgroundSize: k === 'cuadricula' ? '480px 360px' : undefined }} />
                    <span className="block py-0.5">{f.nombre}</span>
                  </button>
                ))}
              </div>
            )}

            {pestana === 'consola' && (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex items-center border-b border-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-500">
                  <span className="cbia-num">{consola.current.length} línea{consola.current.length === 1 ? '' : 's'}</span>
                  <button onClick={() => { consola.current = []; repintar() }} className="ml-auto rounded px-1.5 py-0.5 font-semibold hover:bg-slate-100">Limpiar</button>
                </div>
                <div ref={cajaConsola} className="min-h-0 flex-1 overflow-y-auto bg-slate-950 p-2 font-mono text-[11px] leading-[1.6]">
                  {consola.current.length === 0 && <p className="text-slate-500">La consola muestra lo que pasa mientras corre tu programa: inicios, lo que dicen los personajes, lo que reconoce la IA y los errores.</p>}
                  {consola.current.map((l, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="shrink-0 text-slate-600">{l.h}</span>
                      <span className={l.tipo === 'error' ? 'text-red-400' : l.tipo === 'ok' ? 'text-green-400' : l.tipo === 'ia' ? 'text-sky-300' : l.tipo === 'dice' ? 'text-slate-100' : 'text-slate-400'} style={{ overflowWrap: 'anywhere' }}>{l.texto}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {panel === 'actividades' && <PanelActividades alElegir={elegirActividad} alCerrar={() => setPanel(null)} />}
      {panel === 'entrenar' && (
        <PanelEntrenar ia={ia} clases={proyecto.current.clases} miniaturas={miniaturas} alGrabar={grabarEjemplo} alRenombrar={renombrarClase}
          alAgregarClase={agregarClase} alQuitarClase={quitarClase} alBorrarClase={borrarClase} alCerrar={() => { setPanel(null); programarGuardado() }} />
      )}
      {panel === 'personaje' && <PanelBiblioteca titulo="Elige un personaje" alElegir={agregarPersonaje} alSubir={agregarPersonaje} alCerrar={() => setPanel(null)} />}
      {panel === 'disfraz' && <PanelBiblioteca titulo={`Elige un disfraz para ${sprite?.nombre || ''}`} alElegir={agregarDisfraz} alSubir={agregarDisfraz} alCerrar={() => setPanel(null)} />}
      {panel === 'nube' && (
        <Ventana titulo="Mis proyectos guardados" alCerrar={() => setPanel(null)} ancho="max-w-2xl">
          <div className="p-4">
            <p className="mb-3 text-xs text-slate-600">Proyectos de ChaskiBlocks IA guardados en tu cuenta. Puedes abrirlos desde cualquier computadora al iniciar sesión.</p>
            {errorNube && <p role="alert" className="mb-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{errorNube}</p>}
            {listaNube === null && !errorNube && <p className="flex items-center gap-2 py-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Leyendo tus proyectos…</p>}
            {listaNube?.length === 0 && <p className="rounded-md border border-dashed border-slate-300 px-3 py-6 text-center text-sm text-slate-500">Todavía no tienes proyectos guardados. Usa «Archivo → Guardar en mi cuenta».</p>}
            <ul className="divide-y divide-slate-100 rounded-md border border-slate-200 empty:hidden">
              {listaNube?.map(p => (
                <li key={p.id} className="flex items-center gap-3 px-3 py-2">
                  <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded bg-slate-100"><Disfraz valor={p.datos.sprites?.[0]?.disfraces?.[0] || '🤖'} px={18} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{p.nombre}{p.id === nubeId.current && <span className="ml-2 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">abierto</span>}</p>
                    <p className="text-[11px] text-slate-500">{p.datos.sprites?.length || 0} personaje(s){p.actualizado ? ` · ${new Date(p.actualizado).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' })}` : ''}</p>
                  </div>
                  <button onClick={() => abrirDeNube(p)} className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">Abrir</button>
                  {porBorrar === p.id
                    ? <button onClick={() => borrarDeNube(p.id)} className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-700">Confirmar</button>
                    : <button onClick={() => setPorBorrar(p.id)} aria-label={`Borrar ${p.nombre}`} title="Borrar de mi cuenta" className="rounded-md border border-slate-300 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>}
                </li>
              ))}
            </ul>
          </div>
        </Ventana>
      )}
    </div>
  )
}
