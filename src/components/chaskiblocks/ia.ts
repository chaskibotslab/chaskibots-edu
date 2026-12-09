/**
 * ChaskiBlocks IA: motores de inteligencia artificial.
 * Todo corre en el navegador con TensorFlow.js: las imágenes de la cámara no se envían a ningún servidor.
 *  - Clasificador de imágenes entrenable (MobileNet + KNN), como Teachable Machine.
 *  - Detector de objetos (COCO-SSD).
 *  - Seguimiento del cuerpo (MoveNet).
 *  - Reconocimiento de voz (el del navegador).
 */
import { ANCHO, ALTO } from './bloques'

export interface ObjetoVisto { clase: string; x: number; y: number; ancho: number; alto: number; seguridad: number }
export interface PuntoCuerpo { x: number; y: number; ok: boolean }
export type EstadoCamara = 'apagada' | 'cargando' | 'lista'

const dormir = (ms: number) => new Promise(ok => setTimeout(ok, ms))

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

  // Qué modelos necesita el programa que está corriendo
  usar = { objetos: false, cuerpo: false, mano: false }
  nombres: string[] = ['Clase 1', 'Clase 2']
  ejemplos: number[] = [0, 0]

  private tf: any = null
  private mobilenet: any = null
  private knn: any = null
  private coco: any = null
  private detector: any = null
  private manos: any = null
  private cargandoModelo: Record<string, Promise<void> | undefined> = {}
  private pendiente: any = null
  private vivo = false
  /** Cada encendido de cámara tiene su número: un ciclo viejo se detiene al ver que ya no es el suyo. */
  private turno = 0
  /** Cuadro reducido que se entrega a los modelos: procesar 320 × 240 cuesta la cuarta parte que 640 × 480. */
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
  }

  // ----------------------------------------------------------------- modelos
  private una(nombre: string, cargar: () => Promise<void>) {
    if (!this.cargandoModelo[nombre]) {
      this.cargandoModelo[nombre] = cargar().catch(e => { this.cargandoModelo[nombre] = undefined; throw e })
    }
    return this.cargandoModelo[nombre]!
  }

  private async cargarTF() {
    if (this.tf) return
    const tf = await import('@tensorflow/tfjs')
    await tf.ready()
    // Libera la memoria de la tarjeta gráfica en cuanto deja de usarse: sin esto crece hasta colgar la pestaña
    try { tf.env().set('WEBGL_DELETE_TEXTURE_THRESHOLD', 0) } catch { /* otro motor */ }
    this.tf = tf
    if (tf.getBackend() === 'cpu') { this.lenta = true }
  }

  prepararClasificador() {
    return this.una('clasificador', async () => {
      this.mensaje = 'Preparando la IA de imágenes…'; this.alCambiar()
      await this.cargarTF()
      const m = await import('@tensorflow-models/mobilenet')
      const k = await import('@tensorflow-models/knn-classifier')
      this.mobilenet = await m.load()
      this.knn = k.create()
      if (this.pendiente) { this.aplicarEntrenamiento(this.pendiente); this.pendiente = null }
      this.mensaje = ''; this.alCambiar()
    })
  }

  prepararObjetos() {
    return this.una('objetos', async () => {
      this.mensaje = 'Preparando el detector de objetos…'; this.alCambiar()
      await this.cargarTF()
      const c = await import('@tensorflow-models/coco-ssd')
      this.coco = await c.load()
      this.mensaje = ''; this.alCambiar()
    })
  }

  prepararCuerpo() {
    return this.una('cuerpo', async () => {
      this.mensaje = 'Preparando el seguimiento del cuerpo…'; this.alCambiar()
      await this.cargarTF()
      const p = await import('@tensorflow-models/pose-detection')
      this.detector = await p.createDetector(p.SupportedModels.MoveNet, { modelType: p.movenet.modelType.SINGLEPOSE_LIGHTNING })
      this.mensaje = ''; this.alCambiar()
    })
  }

  prepararMano() {
    return this.una('mano', async () => {
      this.mensaje = 'Preparando el seguimiento de manos…'; this.alCambiar()
      await this.cargarTF()
      const h = await import('@tensorflow-models/hand-pose-detection')
      this.manos = await h.createDetector(h.SupportedModels.MediaPipeHands, { runtime: 'tfjs', modelType: 'lite', maxHands: 2 })
      this.mensaje = ''; this.alCambiar()
    })
  }

  // ------------------------------------------------------------ entrenamiento
  private listo() { const v = this.video; return !!v && v.readyState >= 2 && v.videoWidth > 0 }

  /** Agrega un ejemplo de lo que ve la cámara a una clase. Devuelve una miniatura. */
  agregarEjemplo(i: number): string | null {
    if (!this.listo() || !this.mobilenet || !this.knn) return null
    const act = this.mobilenet.infer(this.video, true)
    this.knn.addExample(act, i)
    act.dispose?.()
    this.ejemplos[i] = (this.ejemplos[i] || 0) + 1
    this.alCambiar()
    try {
      const c = document.createElement('canvas'); c.width = 64; c.height = 48
      const x = c.getContext('2d')!
      x.translate(64, 0); x.scale(-1, 1); x.drawImage(this.video!, 0, 0, 64, 48)
      return c.toDataURL('image/jpeg', 0.6)
    } catch { return null }
  }

  borrarClase(i: number) {
    try { if (this.knn && this.knn.getClassExampleCount()[i]) this.knn.clearClass(i) } catch { /* clase sin ejemplos */ }
    this.ejemplos[i] = 0
    this.clase = ''; this.seguridad = 0; this.confianzas = []
    this.alCambiar()
  }

  borrarTodo() {
    try { this.knn?.clearAllClasses() } catch { /* sin clases */ }
    this.ejemplos = this.nombres.map(() => 0)
    this.clase = ''; this.seguridad = 0; this.confianzas = []
    this.pendiente = null
    this.alCambiar()
  }

  fijarClases(nombres: string[]) {
    this.nombres = nombres
    this.ejemplos = nombres.map((_, i) => this.ejemplos[i] || 0)
  }

  totalEjemplos() { return this.ejemplos.reduce((a, b) => a + b, 0) }

  /** Entrenamiento listo para guardarse dentro del archivo del proyecto. */
  exportarEntrenamiento(): any {
    if (!this.knn || !this.totalEjemplos()) return this.pendiente
    const datos: any = {}
    const ds = this.knn.getClassifierDataset()
    for (const k of Object.keys(ds)) {
      datos[k] = { forma: ds[k].shape, valores: Array.from(ds[k].dataSync() as Float32Array).map(v => Math.round(v * 1000) / 1000) }
    }
    return datos
  }

  importarEntrenamiento(datos: any) {
    this.borrarTodo()
    if (!datos || !Object.keys(datos).length) return
    // Los ejemplos se ven en los contadores aunque el modelo aún no se haya descargado
    for (const k of Object.keys(datos)) this.ejemplos[Number(k)] = datos[k].forma?.[0] || 0
    if (this.knn) this.aplicarEntrenamiento(datos)
    else { this.pendiente = datos; this.prepararClasificador().catch(() => {}) }
    this.alCambiar()
  }

  private aplicarEntrenamiento(datos: any) {
    const ds: any = {}
    for (const k of Object.keys(datos)) ds[k] = this.tf.tensor2d(datos[k].valores, datos[k].forma)
    this.knn.setClassifierDataset(ds)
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
    if (this.usar.cuerpo && this.detector) t.push(['cuerpo', 0])
    if (this.usar.mano && this.manos) t.push(['mano', 0])
    if (this.knn && this.mobilenet && this.knn.getNumClasses() > 0) t.push(['clase', 250])
    if (this.usar.objetos && this.coco) t.push(['objetos', 300])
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
            if (!this.cuadro) { this.cuadro = document.createElement('canvas'); this.cuadro.width = 320; this.cuadro.height = 240 }
            const c = this.cuadro
            c.getContext('2d', { willReadFrequently: false })!.drawImage(v, 0, 0, c.width, c.height)
            if (tarea === 'clase') await this.verClase(c)
            else if (tarea === 'objetos') await this.verObjetos(c)
            else if (tarea === 'cuerpo') await this.verCuerpo(c)
            else if (tarea === 'mano') await this.verMano(c)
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

  private async verClase(c: HTMLCanvasElement) {
    const act = this.mobilenet.infer(c, true)
    let r: any
    try { r = await this.knn.predictClass(act, 10) } finally { act.dispose?.() }
    const idx = Number(r.label)
    this.confianzas = this.nombres.map((_, i) => Math.round((r.confidences?.[i] || 0) * 100))
    this.clase = this.nombres[idx] || ''
    this.seguridad = this.confianzas[idx] || 0
  }

  private async verObjetos(c: HTMLCanvasElement) {
    const ps = await this.coco.detect(c, 12, 0.5)
    this.objetos = ps.map((p: any) => {
      const [bx, by, bw, bh] = p.bbox
      const e = this.aEscenario(bx + bw / 2, by + bh / 2)
      return { clase: p.class, x: e.x, y: e.y, ancho: (bw / c.width) * ANCHO, alto: (bh / c.height) * ALTO, seguridad: Math.round(p.score * 100) }
    })
  }

  private async verCuerpo(c: HTMLCanvasElement) {
    const poses = await this.detector.estimatePoses(c)
    const cuerpo: Record<string, PuntoCuerpo> = {}
    for (const k of poses[0]?.keypoints || []) {
      const ok = (k.score || 0) > 0.25
      const prev = this.cuerpo[k.name]
      // Si el detector de manos está activo, las muñecas son suyas (es más preciso)
      if (this.usar.mano && this.manos && (k.name === 'left_wrist' || k.name === 'right_wrist') && prev) { cuerpo[k.name] = prev; continue }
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

  /** Cuenta los dedos estirados comparando la punta de cada dedo con su nudillo, medidos desde la muñeca. */
  private leerDedos(lm?: { x: number; y: number }[]) {
    if (!lm || lm.length < 21) { this.dedos = 0; this.gesto = ''; return }
    const d = (a: number, b: number) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y)
    const pulgar = d(4, 17) > d(2, 17) * 1.15
    const [indice, medio, anular, menique] = [8, 12, 16, 20].map(punta => d(punta, 0) > d(punta - 2, 0) * 1.12)
    const n = [pulgar, indice, medio, anular, menique].filter(Boolean).length
    this.dedos = n
    this.gesto = n === 0 ? 'puno' : n === 5 ? 'abierta'
      : indice && medio && !anular && !menique ? 'paz'
        : indice && !medio && !anular && !menique ? 'senalar'
          : pulgar && !indice && !medio && !anular && !menique ? 'pulgar' : ''
  }

  private async verMano(c: HTMLCanvasElement) {
    const hands = await this.manos.estimateHands(c, { flipHorizontal: false })
    const nuevo: Record<string, PuntoCuerpo> = {}
    this.leerDedos(hands[0]?.keypoints)
    for (const h of hands) {
      const lm = h.keypoints || []
      const palma = lm[9] || lm[0] // centro de la palma (más estable que la muñeca)
      if (!palma) continue
      const e = this.aEscenario(palma.x, palma.y)
      nuevo[h.handedness === 'Left' ? 'left_wrist' : 'right_wrist'] = { x: e.x, y: e.y, ok: true }
    }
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
