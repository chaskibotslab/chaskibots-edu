/**
 * ChaskiBlocks IA: motores de inteligencia artificial.
 * Todo corre en el navegador: las imágenes de la cámara no se envían a ningún servidor.
 *  - Clasificador de imágenes entrenable (huellas de MobileNet v3 + k vecinos), como Teachable Machine.
 *  - Objetos, cuerpo, manos, gestos y expresiones de la cara (Google MediaPipe, ver vision.ts).
 *  - Reconocimiento de voz (el del navegador).
 */
import { ANCHO, ALTO } from './bloques'
import { Clasificador, Estable, type Entrenamiento } from './clasificador'
import { PUNTOS_CUERPO, SIN_CARA, crearCara, crearCuerpo, crearHuellas, crearManos, crearObjetos, leerCara, leerMano, type Cara } from './vision'

export interface ObjetoVisto { clase: string; x: number; y: number; ancho: number; alto: number; seguridad: number }
export interface PuntoCuerpo { x: number; y: number; ok: boolean }
export type EstadoCamara = 'apagada' | 'cargando' | 'lista'

/** Parte central de la cámara en proporción 4:3: sin esto, una cámara panorámica se ve aplastada. */
export function recorte43(w: number, h: number): [number, number, number, number] {
  const ancho = Math.min(w, h * 4 / 3), alto = Math.min(h, w * 3 / 4)
  return [(w - ancho) / 2, (h - alto) / 2, ancho, alto]
}

/** Un objeto que deja de verse un instante no desaparece de golpe. */
const MS_MEMORIA_OBJETO = 600

const dormir = (ms: number) => new Promise(ok => setTimeout(ok, ms))

/** Une lo recién detectado con lo que se vio hace un instante, y suaviza el movimiento. */
export function juntarObjetos<T extends ObjetoVisto & { t: number }>(antes: T[], ahora: T[], t: number): T[] {
  const libres = [...antes]
  const salida = ahora.map(o => {
    let i = -1, mejor = Math.max(60, o.ancho * 0.6)
    libres.forEach((p, j) => { const d = Math.hypot(p.x - o.x, p.y - o.y); if (p.clase === o.clase && d < mejor) { mejor = d; i = j } })
    if (i < 0) return o
    const [p] = libres.splice(i, 1)
    return { ...o, x: Math.round(p.x * 0.4 + o.x * 0.6), y: Math.round(p.y * 0.4 + o.y * 0.6) }
  })
  return [...salida, ...libres.filter(p => t - p.t < MS_MEMORIA_OBJETO)].sort((a, b) => b.seguridad - a.seguridad)
}

export class MotorIA {
  video: HTMLVideoElement | null = null
  flujo: MediaStream | null = null
  camara: EstadoCamara = 'apagada'
  mensaje = ''
  /** El navegador no tiene aceleración gráfica: la IA funciona, pero despacio. */
  lenta = false
  /** Avisa a la interfaz que algo cambió (estado de cámara, ejemplos, predicción). */
  alCambiar: () => void = () => {}

  // Resultados que leen los bloques
  clase = ''
  seguridad = 0
  confianzas: number[] = []
  objetos: ObjetoVisto[] = []
  cuerpo: Record<string, PuntoCuerpo> = {}
  oido = ''
  escuchando = false
  /** Mano frente a la cámara: dedos levantados (0–5) y gesto reconocido. */
  dedos = 0
  gesto = ''
  /** Expresiones de la cara, de 0 a 100. */
  cara: Cara = SIN_CARA

  // Qué modelos necesita el programa que está corriendo
  usar = { objetos: false, cuerpo: false, mano: false, cara: false }
  nombres: string[] = ['Clase 1', 'Clase 2']
  ejemplos: number[] = [0, 0]

  /** Red de los proyectos guardados con la versión anterior: sus ejemplos solo se entienden con ella. */
  private mobilenetV1: any = null
  private huellas: Awaited<ReturnType<typeof crearHuellas>>['modelo'] | null = null
  private detObjetos: Awaited<ReturnType<typeof crearObjetos>>['modelo'] | null = null
  private detCuerpo: Awaited<ReturnType<typeof crearCuerpo>>['modelo'] | null = null
  private detManos: Awaited<ReturnType<typeof crearManos>>['modelo'] | null = null
  private detCara: Awaited<ReturnType<typeof crearCara>>['modelo'] | null = null
  private clasificador = new Clasificador()
  private extractor: 'v3' | 'v1' = 'v3'
  private estable = new Estable()
  private vistos: (ObjetoVisto & { t: number })[] = []
  private cargandoModelo: Record<string, Promise<void> | undefined> = {}
  private gestoAntes = ''
  private vivo = false
  /** Cada encendido de cámara tiene su número: un ciclo viejo se detiene al ver que ya no es el suyo. */
  private turno = 0
  /** Cuadro 4:3 que se entrega a los modelos (ellos lo reducen a su tamaño). */
  private cuadro: HTMLCanvasElement | null = null
  private ultima: Record<string, number> = {}
  private reintentos = 0

  // ------------------------------------------------------------------ cámara
  async encenderCamara(): Promise<boolean> {
    if (this.camara === 'lista') return true
    if (this.camara === 'cargando') { while (this.camara === 'cargando') await dormir(100); return this.camara === 'lista' }
    this.camara = 'cargando'; this.mensaje = 'Encendiendo la cámara…'; this.alCambiar()
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 30 }, facingMode: 'user' }, audio: false })
      this.flujo = flujo
      // Si la cámara se desconecta o la toma otro programa, se avisa en vez de quedar la imagen congelada
      flujo.getVideoTracks().forEach(t => { t.onended = () => { if (this.flujo === flujo) { this.apagar(); this.mensaje = 'La cámara se desconectó. Vuelve a encenderla.'; this.alCambiar() } } })
      if (this.video) { this.video.srcObject = flujo; await this.video.play().catch(() => {}) }
      this.camara = 'lista'; this.mensaje = ''
      this.vivo = true
      this.ciclo(++this.turno)
      this.alCambiar()
      return true
    } catch {
      this.camara = 'apagada'; this.mensaje = 'No pude usar la cámara. Revisa el permiso del navegador.'; this.alCambiar()
      return false
    }
  }

  apagar() {
    this.vivo = false
    this.turno++
    this.flujo?.getTracks().forEach(t => t.stop())
    this.flujo = null
    if (this.video) this.video.srcObject = null
    this.camara = 'apagada'
    this.olvidarVisto()
  }

  /** Borra lo último que vio la IA (al apagar la cámara o cambiar de proyecto). */
  olvidarVisto() {
    this.objetos = this.vistos = []; this.cuerpo = {}; this.cara = SIN_CARA; this.dedos = 0; this.gesto = ''
    this.clase = ''; this.seguridad = 0; this.confianzas = []; this.estable.reiniciar()
  }

  // ----------------------------------------------------------------- modelos
  private una(nombre: string, cargar: () => Promise<void>) {
    if (!this.cargandoModelo[nombre]) {
      this.cargandoModelo[nombre] = cargar().catch(e => { this.cargandoModelo[nombre] = undefined; throw e })
    }
    return this.cargandoModelo[nombre]!
  }

  /** Descarga un modelo una sola vez y avisa mientras tanto. */
  private modelo(nombre: string, mensaje: string, crear: () => Promise<{ modelo: any; lento: boolean }>, calentar: (m: any, c: HTMLCanvasElement) => void, guardar: (m: any) => void) {
    return this.una(nombre, async () => {
      this.mensaje = mensaje; this.alCambiar()
      try {
        const r = await crear()
        if (r.lento) this.lenta = true
        // La primera lectura prepara la tarjeta gráfica y puede tardar varios segundos: se hace aquí,
        // con el aviso a la vista, y no cuando el alumno ya espera una respuesta.
        this.mensaje = mensaje + ' La primera vez tarda unos segundos.'; this.alCambiar()
        await dormir(60)
        const vacio = document.createElement('canvas'); vacio.width = 640; vacio.height = 480; vacio.getContext('2d')!.fillRect(0, 0, 640, 480)
        try { calentar(r.modelo, vacio) } catch { /* se intentará con la cámara */ }
        guardar(r.modelo)
      } finally { this.mensaje = ''; this.alCambiar() }
    })
  }

  prepararClasificador() {
    if (this.extractor === 'v1') return this.una('v1', async () => {
      this.mensaje = 'Preparando la IA de imágenes…'; this.alCambiar()
      try {
        const tf = await import('@tensorflow/tfjs')
        await tf.ready()
        this.mobilenetV1 = await (await import('@tensorflow-models/mobilenet')).load()
      } finally { this.mensaje = ''; this.alCambiar() }
    })
    return this.modelo('clasificador', 'Preparando la IA de imágenes…', crearHuellas, (m, c) => m.embed(c), m => { this.huellas = m })
  }
  prepararObjetos() { return this.modelo('objetos', 'Preparando el detector de objetos…', crearObjetos, (m, c) => m.detectForVideo(c, performance.now()), m => { this.detObjetos = m }) }
  prepararCuerpo() { return this.modelo('cuerpo', 'Preparando el seguimiento del cuerpo…', crearCuerpo, (m, c) => m.detectForVideo(c, performance.now()), m => { this.detCuerpo = m }) }
  prepararMano() { return this.modelo('mano', 'Preparando el seguimiento de manos…', crearManos, (m, c) => m.recognizeForVideo(c, performance.now()), m => { this.detManos = m }) }
  prepararCara() { return this.modelo('cara', 'Preparando el lector de expresiones…', crearCara, (m, c) => m.detectForVideo(c, performance.now()), m => { this.detCara = m }) }

  // ------------------------------------------------------------ entrenamiento
  private listo() { const v = this.video; return !!v && v.readyState >= 2 && v.videoWidth > 0 }

  /** Copia lo que ve la cámara al cuadro que leen los modelos. */
  private copiarCuadro(): HTMLCanvasElement {
    if (!this.cuadro) { this.cuadro = document.createElement('canvas'); this.cuadro.width = 640; this.cuadro.height = 480 }
    const v = this.video!
    this.cuadro.getContext('2d')!.drawImage(v, ...recorte43(v.videoWidth, v.videoHeight), 0, 0, 640, 480)
    return this.cuadro
  }

  private huellaDe(c: HTMLCanvasElement): ArrayLike<number> | null {
    if (this.extractor === 'v3') return this.huellas?.embed(c).embeddings[0]?.floatEmbedding ?? null
    if (!this.mobilenetV1) return null
    const act = this.mobilenetV1.infer(c, true)
    try { return act.dataSync() } finally { act.dispose() }
  }

  /** Agrega un ejemplo de lo que ve la cámara a una clase. Devuelve una miniatura. */
  agregarEjemplo(i: number): string | null {
    if (!this.listo()) return null
    const cuadro = this.copiarCuadro()
    const h = this.huellaDe(cuadro)
    if (!h) return null
    this.clasificador.agregar(i, h)
    this.ejemplos[i] = (this.ejemplos[i] || 0) + 1
    this.estable.reiniciar()
    this.alCambiar()
    try {
      const c = document.createElement('canvas'); c.width = 64; c.height = 48
      const x = c.getContext('2d')!
      x.translate(64, 0); x.scale(-1, 1); x.drawImage(cuadro, 0, 0, 64, 48)
      return c.toDataURL('image/jpeg', 0.6)
    } catch { return null }
  }

  borrarClase(i: number) {
    this.clasificador.borrar(i)
    this.estable.reiniciar()
    this.ejemplos[i] = 0
    this.clase = ''; this.seguridad = 0; this.confianzas = []
    this.alCambiar()
  }

  borrarTodo() {
    this.clasificador.vaciar()
    this.estable.reiniciar()
    this.extractor = 'v3'
    this.ejemplos = this.nombres.map(() => 0)
    this.clase = ''; this.seguridad = 0; this.confianzas = []
    this.alCambiar()
  }

  fijarClases(nombres: string[]) {
    this.nombres = nombres
    this.ejemplos = nombres.map((_, i) => this.ejemplos[i] || 0)
  }

  totalEjemplos() { return this.ejemplos.reduce((a, b) => a + b, 0) }

  /** Entrenamiento listo para guardarse dentro del archivo del proyecto. */
  exportarEntrenamiento(): Entrenamiento | null {
    return this.clasificador.total ? { ...this.clasificador.exportar(), extractor: this.extractor } : null
  }

  importarEntrenamiento(datos: any) {
    this.borrarTodo()
    if (!datos || !Object.keys(datos).length) return
    try {
      if (datos.clases) { this.clasificador.importar(datos); this.extractor = datos.extractor === 'v1' ? 'v1' : 'v3' }
      else { this.clasificador.importarViejo(datos); this.extractor = 'v1' }
    } catch { this.borrarTodo(); return }
    this.ejemplos = this.clasificador.cuentas(Math.max(this.nombres.length, ...Object.keys(datos.clases ?? datos).map(k => Number(k) + 1)))
    this.prepararClasificador().catch(() => {})
    this.alCambiar()
  }

  // ------------------------------------------------------- ciclo de predicción
  private aEscenario(px: number, py: number) {
    const c = this.cuadro!
    // La cámara se muestra como espejo: lo que está a tu derecha aparece a la derecha
    return { x: Math.round((0.5 - px / c.width) * ANCHO), y: Math.round((0.5 - py / c.height) * ALTO) }
  }

  /** Qué modelos hacen falta ahora y cada cuánto (ms) vale la pena volver a ejecutarlos. */
  private tareas(): [string, number][] {
    const t: [string, number][] = []
    if (this.usar.cuerpo && this.detCuerpo) t.push(['cuerpo', 0])
    if (this.usar.mano && this.detManos) t.push(['mano', 0])
    if (this.usar.cara && this.detCara) t.push(['cara', 0])
    if (this.clasificador.total && (this.extractor === 'v3' ? this.huellas : this.mobilenetV1)) t.push(['clase', 150])
    if (this.usar.objetos && this.detObjetos) t.push(['objetos', 120])
    return t
  }

  private async ciclo(turno: number) {
    let parado = 0, tiempoVideo = -1
    const sigue = () => this.vivo && this.turno === turno
    while (sigue()) {
      const t0 = performance.now()
      let trabajo = false
      const v = this.video
      // Con la pestaña oculta no se gasta la computadora
      if (typeof document !== 'undefined' && document.hidden) { await dormir(500); continue }
      if (v && this.listo()) {
        // Vigilancia: si la imagen deja de avanzar unos segundos, se reinicia la cámara una vez
        if (v.currentTime === tiempoVideo) parado += 1; else { parado = 0; tiempoVideo = v.currentTime; this.reintentos = 0 }
        if (parado > 40) {
          parado = 0
          if (this.reintentos++ < 2) { this.apagar(); this.mensaje = 'Reiniciando la cámara…'; this.alCambiar(); this.encenderCamara(); return }
        }
        const ahora = performance.now()
        // Un solo modelo por vuelta (el que lleva más tiempo esperando): así la página nunca se queda sin aire
        const lista = this.tareas().filter(([n, cada]) => ahora - (this.ultima[n] || 0) >= cada)
        lista.sort((a, b) => (this.ultima[a[0]] || 0) - (this.ultima[b[0]] || 0))
        const tarea = lista[0]?.[0]
        if (tarea) {
          trabajo = true
          this.ultima[tarea] = ahora
          try {
            const c = this.copiarCuadro()
            if (tarea === 'clase') this.verClase(c)
            else if (tarea === 'objetos') this.verObjetos(c)
            else if (tarea === 'cuerpo') this.verCuerpo(c)
            else if (tarea === 'mano') this.verMano(c)
            else if (tarea === 'cara') this.cara = leerCara(this.detCara!.detectForVideo(c, performance.now()).faceBlendshapes[0]?.categories, this.cara)
          } catch { /* cuadro sin predicción */ }
          if (!sigue()) return
          this.alCambiar()
        }
      }
      // Deja libre a la página al menos el mismo tiempo que tardó el modelo:
      // en computadoras lentas, sin esta pausa la pantalla se congelaba.
      await dormir(trabajo ? Math.max(30, performance.now() - t0) : 120)
    }
  }

  private verClase(c: HTMLCanvasElement) {
    const h = this.huellaDe(c)
    const r = h && this.clasificador.predecir(h, this.nombres.length)
    if (!r) return
    const conf = this.estable.sumar(r.conocido ? r.confianzas : r.confianzas.map(() => 0))
    this.confianzas = conf.map(x => Math.round(x * 100))
    const idx = conf.indexOf(Math.max(...conf))
    // Si no se parece a ningún ejemplo, la IA dice que no sabe en vez de inventar una clase
    const segura = conf[idx] >= 0.55
    this.clase = segura ? this.nombres[idx] || '' : ''
    this.seguridad = segura ? this.confianzas[idx] : 0
  }

  private verObjetos(c: HTMLCanvasElement) {
    const ahora = performance.now()
    const vistos = this.detObjetos!.detectForVideo(c, ahora).detections.map(d => {
      const b = d.boundingBox!, k = d.categories[0]
      const e = this.aEscenario(b.originX + b.width / 2, b.originY + b.height / 2)
      return { clase: k.categoryName, x: e.x, y: e.y, ancho: (b.width / c.width) * ANCHO, alto: (b.height / c.height) * ALTO, seguridad: Math.round(k.score * 100), t: ahora }
    })
    this.objetos = this.vistos = juntarObjetos(this.vistos, vistos, ahora)
  }

  private verCuerpo(c: HTMLCanvasElement) {
    const puntos = this.detCuerpo!.detectForVideo(c, performance.now()).landmarks[0]
    const cuerpo: Record<string, PuntoCuerpo> = {}
    for (const [name, i] of Object.entries(PUNTOS_CUERPO)) {
      const p = puntos?.[i]
      // fuera de la imagen el modelo adivina: no cuenta como visto
      const ok = !!p && (p.visibility ?? 1) > 0.5 && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1
      const k = { name, x: (p?.x ?? 0) * c.width, y: (p?.y ?? 0) * c.height }
      const prev = this.cuerpo[k.name]
      // Si el detector de manos está activo, las muñecas son suyas (es más preciso)
      if (this.usar.mano && this.detManos && (k.name === 'left_wrist' || k.name === 'right_wrist') && prev) { cuerpo[k.name] = prev; continue }
      if (ok) {
        const e = this.aEscenario(k.x, k.y)
        // Suavizado: el personaje sigue tu cuerpo sin saltos bruscos.
        cuerpo[k.name] = prev && prev.ok
          ? { x: Math.round(prev.x * 0.45 + e.x * 0.55), y: Math.round(prev.y * 0.45 + e.y * 0.55), ok: true }
          : { x: e.x, y: e.y, ok: true }
      } else {
        // Mantener la última posición conocida en vez de congelar el personaje en el centro.
        cuerpo[k.name] = prev ? { x: prev.x, y: prev.y, ok: false } : { x: 0, y: 0, ok: false }
      }
    }
    this.cuerpo = cuerpo
  }

  private verMano(c: HTMLCanvasElement) {
    const r = this.detManos!.recognizeForVideo(c, performance.now())
    const nuevo: Record<string, PuntoCuerpo> = {}
    const { dedos, gesto } = leerMano(r.worldLandmarks[0], r.gestures[0]?.[0]?.categoryName)
    this.dedos = dedos
    // El gesto cambia cuando se repite en dos cuadros seguidos: así no parpadea
    if (gesto === this.gestoAntes || !r.landmarks.length) this.gesto = gesto
    this.gestoAntes = gesto
    const palmas = r.landmarks.map(lm => this.aEscenario(lm[9].x * c.width, lm[9].y * c.height)).sort((a, b) => a.x - b.x)
    // En el espejo, tu mano derecha está a la derecha
    if (palmas[0]) nuevo.left_wrist = { ...palmas[0], ok: true }
    if (palmas[1]) nuevo.right_wrist = { ...palmas[1], ok: true }
    // Con una sola mano, se usa para ambos lados: así cualquier actividad la sigue.
    const claves = Object.keys(nuevo)
    if (claves.length === 1) { const u = nuevo[claves[0]]; nuevo.left_wrist = u; nuevo.right_wrist = u }
    const cuerpo = { ...this.cuerpo }
    for (const k of ['left_wrist', 'right_wrist']) {
      const cur = nuevo[k], prev = cuerpo[k]
      if (cur) cuerpo[k] = prev && prev.ok ? { x: Math.round(prev.x * 0.4 + cur.x * 0.6), y: Math.round(prev.y * 0.4 + cur.y * 0.6), ok: true } : cur
      else if (prev) cuerpo[k] = { x: prev.x, y: prev.y, ok: false }
    }
    this.cuerpo = cuerpo
  }

  // ---------------------------------------------------------------------- voz
  vozDisponible() {
    return typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
  }

  private reconocedor: any = null

  async escuchar(maxMs = 7000): Promise<string> {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) { this.oido = ''; return '' }
    this.escuchando = true; this.alCambiar()
    const texto = await new Promise<string>(ok => {
      const r = new SR(); this.reconocedor = r
      r.lang = 'es-ES'; r.maxAlternatives = 1; r.interimResults = false
      let fin = false
      const cerrar = (t: string) => { if (!fin) { fin = true; ok(t) } }
      r.onresult = (e: any) => cerrar(e.results?.[0]?.[0]?.transcript || '')
      r.onerror = () => cerrar('')
      r.onend = () => cerrar('')
      try { r.start() } catch { cerrar('') }
      setTimeout(() => { try { r.stop() } catch { /* ya terminó */ } }, maxMs)
    })
    this.reconocedor = null
    this.oido = texto.trim()
    this.escuchando = false; this.alCambiar()
    return this.oido
  }

  dejarDeEscuchar() {
    try { this.reconocedor?.abort() } catch { /* sin reconocedor */ }
    this.escuchando = false
  }
}
