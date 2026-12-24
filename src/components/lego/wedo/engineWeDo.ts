/**
 * Motor de simulación de LEGO WeDo 2.0.
 *
 * El kit real tiene: un Smart Hub (luz de colores + zumbador), UN motor mediano,
 * un sensor de movimiento (distancia 0–10) y un sensor de inclinación. Aquí se simula
 * eso mismo sobre siete modelos: Milo (explorador), ventilador, compuerta, alarma, bólido de carreras,
 * cóndor (brazo que gira con tornillo sin fin) y grúa con torno.
 *
 * El tiempo es simulado, igual que en el EV3: las esperas del programa se cumplen cuando
 * avanza `tiempo` (en `tick`), así el resultado no depende de la velocidad de la máquina.
 */

import { PasosBloques } from '@/lib/pasosBloques'

export type Inclinacion = 'ninguna' | 'arriba' | 'abajo' | 'izquierda' | 'derecha' | 'sacudir'
export type ModeloId = 'milo' | 'ventilador' | 'compuerta' | 'alarma' | 'bolido' | 'condor' | 'grua' | 'mono'

/** Objeto sobre la pista de Milo. `x` en cm desde el punto de partida. */
export interface ObjetoPista { x: number; tipo: 'planta' | 'roca' | 'muro' }
/** Alguien (o algo) que se acerca al sensor de movimiento entre `llega` y `sale` (segundos). */
export interface Visita { llega: number; sale: number }
/** Lo que haría el usuario con las manos; solo se aplica en las pruebas automáticas. */
export interface PasoGuion { t: number; inclinacion?: Inclinacion; mano?: number | null }

export interface MundoWeDo {
  modelo: ModeloId
  /** Milo: largo de la pista (cm), objetos y zona de meta. */
  largo?: number
  objetos?: ObjetoPista[]
  meta?: { x: number; r: number }
  /** Ventilador, compuerta y alarma: quién se acerca al sensor y cuándo. */
  visitas?: Visita[]
  guion?: PasoGuion[]
}

export class Detenido extends Error { name = 'Detenido' }

export const PASO = 1 / 60
/** El sensor de movimiento real da de 0 (pegado) a 10 (nada cerca, más de ~15 cm). */
export const CM_POR_UNIDAD = 1.5
export const VEL_MILO = 15        // cm/s a potencia 10
export const GRADOS_POR_SEG = 900 // giro del motor a potencia 10 (≈150 rpm)
export const LARGO_MILO = 6       // del centro de Milo a la cara de su sensor (cm)
/** El bólido lleva un engranaje de 40 dientes moviendo uno de 8: sus ruedas giran 5 veces más rápido. */
export const MULTIPLICA_BOLIDO = 5
/** Cóndor: vueltas del motor por cada vuelta del brazo (tornillo sin fin + engranaje de 24). */
export const REDUCCION_CONDOR = 24
/** Grúa: cm que sube la carga por segundo a potencia 10 y hasta dónde puede subir. */
export const VEL_GRUA = 5.7
export const ALTURA_GRUA = 5.5
/** Mono: cuánto pueden inclinarse los brazos (grados) antes de que una punta toque su tambor. */
export const LIMITE_MONO = 22

/** Milo y el bólido avanzan por una pista. */
export const esVehiculo = (modelo: ModeloId) => modelo === 'milo' || modelo === 'bolido'

/** Colores de la luz del hub, con el mismo número que en el programa de WeDo 2.0. */
export const LUCES: { nombre: string; css: string; rgb: [number, number, number] }[] = [
  { nombre: 'apagada', css: '#475569', rgb: [0, 0, 0] },
  { nombre: 'rosa', css: '#f472b6', rgb: [255, 60, 150] },
  { nombre: 'morado', css: '#a855f7', rgb: [150, 0, 255] },
  { nombre: 'azul', css: '#2563eb', rgb: [0, 0, 255] },
  { nombre: 'celeste', css: '#38bdf8', rgb: [0, 160, 255] },
  { nombre: 'turquesa', css: '#2dd4bf', rgb: [0, 255, 140] },
  { nombre: 'verde', css: '#22c55e', rgb: [0, 255, 0] },
  { nombre: 'amarillo', css: '#facc15', rgb: [255, 220, 0] },
  { nombre: 'naranja', css: '#fb923c', rgb: [255, 90, 0] },
  { nombre: 'rojo', css: '#ef4444', rgb: [255, 0, 0] },
  { nombre: 'blanco', css: '#f8fafc', rgb: [255, 255, 255] },
]

interface Espera { t: number; token: number; ok: () => void; bad: (e: Error) => void; cond?: () => boolean; alCumplir?: () => void }

const limitar = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export class WeDoMotor {
  mundo: MundoWeDo = { modelo: 'milo' }

  // ---- salidas del hub ----
  encendido = false
  /** 0 a 10, como en el programa de WeDo. */
  potencia = 10
  /** 1 = hacia un lado, -1 = hacia el otro. */
  sentido: 1 | -1 = 1
  /** Número de color de la luz (0 = apagada). */
  luz = 3
  pantalla = ''

  // ---- estado del modelo ----
  /** Grados que lleva girados el motor (con signo). */
  giro = 0
  /** Milo: posición en la pista (cm). */
  x = 0
  /** Compuerta: 0 = cerrada, 100 = abierta del todo. */
  apertura = 0
  /** Grúa: altura de la carga (cm), de 0 a ALTURA_GRUA. */
  altura = 0
  /** Mono: inclinación de los brazos (grados), entre -LIMITE_MONO y LIMITE_MONO. */
  balanceo = 0
  /** Mono: golpes en cada tambor [uno, otro] y en qué segundo fue cada golpe. */
  golpesLado: [number, number] = [0, 0]
  tiemposGolpe: number[] = []
  chocado = false

  // ---- entradas (sensores) ----
  inclinacionManual: Inclinacion = 'ninguna'
  /** El usuario acerca la mano al sensor: 0–10, o null = lo que diga el mundo. */
  mano: number | null = null
  /** Con un hub real conectado, sus sensores mandan sobre los simulados. */
  real: { distancia: number | null; inclinacion: Inclinacion | null } = { distancia: null, inclinacion: null }

  // ---- lo que se mide para saber si una actividad se logró ----
  tiempo = 0
  recorrido = 0
  golpes = 0
  vueltas = 0
  tiempoMotor = 0
  cambiosSentido = 0
  potenciasUsadas = new Set<number>()
  lucesUsadas = new Set<number>()
  sonidos = 0
  maxX = 0
  maxApertura = 0
  maxAltura = 0
  /** Memoria libre para las condiciones de logro de cada actividad. */
  memo: Record<string, any> = {}

  activo = false
  /** Pruebas automáticas: se aplica el guion del mundo en lugar de las manos del usuario. */
  auto = false
  private ficha = 0
  /** Bloque en marcha y ritmo del programa. Mientras un bloque espera su turno, el mundo se congela. */
  pasos = new PasosBloques()
  private esperas: Espera[] = []
  private pasoGuion = 0
  private sentidoPrevio = 0
  alSonido: (id: string) => void = () => {}
  alTono: (hz: number, ms: number) => void = () => {}
  /** Se llama cada vez que cambia una salida (motor o luz): la usa el hub real por Bluetooth. */
  alSalida: () => void = () => {}
  alPaso: (() => void) | null = null
  /** Mono: un brazo acaba de golpear su tambor (0 o 1). */
  alGolpe: (lado: number) => void = () => {}

  cargar(m: MundoWeDo) { this.mundo = m; this.reiniciar() }

  reiniciar() {
    this.cancelarEsperas()
    this.encendido = false; this.potencia = 10; this.sentido = 1; this.luz = 3; this.pantalla = ''
    this.giro = 0; this.x = 0; this.apertura = 0; this.altura = 0; this.chocado = false
    this.balanceo = 0; this.golpesLado = [0, 0]; this.tiemposGolpe = []
    this.inclinacionManual = 'ninguna'; this.mano = null
    this.tiempo = 0; this.recorrido = 0; this.golpes = 0; this.vueltas = 0; this.tiempoMotor = 0; this.cambiosSentido = 0
    this.potenciasUsadas = new Set(); this.lucesUsadas = new Set(); this.sonidos = 0; this.maxX = 0; this.maxApertura = 0; this.maxAltura = 0
    this.memo = {}; this.pasoGuion = 0; this.sentidoPrevio = 0
    this.alSalida()
  }

  private cancelarEsperas() {
    const pendientes = this.esperas
    this.esperas = []
    for (const e of pendientes) e.bad(new Detenido())
  }

  detener() {
    this.activo = false
    this.ficha++
    this.pasos.reiniciar()
    this.encendido = false
    this.cancelarEsperas()
    this.alSalida()
  }

  nuevaEjecucion(): number {
    this.ficha++
    this.cancelarEsperas()
    this.activo = true
    return this.ficha
  }

  vivo(token: number): boolean { return this.ficha === token && this.activo }

  pausa(token: number, ms: number, alCumplir?: () => void): Promise<void> {
    return new Promise((ok, bad) => {
      if (!this.vivo(token)) { bad(new Detenido()); return }
      this.esperas.push({ t: this.tiempo + Math.max(0, ms) / 1000 - 1e-9, token, ok, bad, alCumplir })
    })
  }

  hasta(token: number, cond: () => boolean, maxSeg = Infinity, alCumplir?: () => void): Promise<void> {
    return new Promise((ok, bad) => {
      if (!this.vivo(token)) { bad(new Detenido()); return }
      if (cond()) { alCumplir?.(); ok(); return }
      this.esperas.push({ t: this.tiempo + maxSeg, token, ok, bad, cond, alCumplir })
    })
  }

  /** Velocidad del motor de -1 a 1 (0 si está apagado). */
  velocidad(): number { return this.encendido ? this.sentido * this.potencia / 10 : 0 }

  // ---------------------------------------------------------------- física
  tick(dt: number = PASO) {
    if (!this.activo || this.pasos.enPausa) return
    this.tiempo += dt
    const m = this.mundo
    if (this.auto && m.guion) {
      while (this.pasoGuion < m.guion.length && m.guion[this.pasoGuion].t <= this.tiempo) {
        const p = m.guion[this.pasoGuion++]
        if (p.inclinacion !== undefined) this.inclinacionManual = p.inclinacion
        if (p.mano !== undefined) this.mano = p.mano
      }
    }
    const v = this.velocidad()
    if (v !== 0) {
      this.tiempoMotor += dt
      this.potenciasUsadas.add(this.potencia)
      const s = Math.sign(v)
      if (this.sentidoPrevio && s !== this.sentidoPrevio) this.cambiosSentido++
      this.sentidoPrevio = s
    }
    const dg = v * GRADOS_POR_SEG * dt
    this.giro += dg
    this.vueltas += Math.abs(dg) / 360

    if (esVehiculo(m.modelo)) {
      const x0 = this.x
      let nx = this.x + v * VEL_MILO * (m.modelo === 'bolido' ? MULTIPLICA_BOLIDO : 1) * dt
      let choca = false
      const largo = m.largo ?? 120
      if (nx > largo - LARGO_MILO) { nx = largo - LARGO_MILO; choca = true }
      if (nx < -8) { nx = -8; choca = true }
      for (const o of m.objetos || []) {
        const tope = o.x - LARGO_MILO - 1
        if (x0 <= tope + 0.01 && nx > tope) { nx = tope; choca = true }
      }
      if (choca && !this.chocado) this.golpes++
      this.chocado = choca
      this.x = nx
      this.recorrido += Math.abs(nx - x0)
      this.maxX = Math.max(this.maxX, nx)
    } else if (m.modelo === 'compuerta') {
      this.apertura = limitar(this.apertura + v * 45 * dt, 0, 100)
      this.maxApertura = Math.max(this.maxApertura, this.apertura)
    } else if (m.modelo === 'grua') {
      this.altura = limitar(this.altura + v * VEL_GRUA * dt, 0, ALTURA_GRUA)
      this.maxAltura = Math.max(this.maxAltura, this.altura)
    } else if (m.modelo === 'mono') {
      // Los brazos van directo en el eje del motor: giran hasta que una punta choca con su tambor
      const antes = this.balanceo
      this.balanceo = limitar(antes + dg, -LIMITE_MONO, LIMITE_MONO)
      if (Math.abs(this.balanceo) === LIMITE_MONO && Math.abs(antes) < LIMITE_MONO) {
        const lado = this.balanceo > 0 ? 0 : 1
        this.golpes++
        this.golpesLado[lado]++
        this.tiemposGolpe.push(this.tiempo)
        this.alGolpe(lado)
      }
    }

    this.alPaso?.()
    if (!this.activo) return
    if (this.esperas.length) {
      const lista = (e: Espera) => e.t <= this.tiempo || (e.cond ? e.cond() : false)
      const listas = this.esperas.filter(lista)
      if (listas.length) {
        this.esperas = this.esperas.filter(e => !listas.includes(e))
        for (const e of listas) { e.alCumplir?.(); e.ok() }
      }
    }
  }

  // -------------------------------------------------------------- sensores
  /** Visita que está en curso (o null). */
  visitaActual(): Visita | null {
    for (const v of this.mundo.visitas || []) if (this.tiempo >= v.llega && this.tiempo < v.sale) return v
    return null
  }

  /** Cuántas visitas ya terminaron. */
  visitasPasadas(): number { return (this.mundo.visitas || []).filter(v => this.tiempo >= v.sale).length }

  /** Distancia en cm de quien visita al sensor (30 = lejos). Llega y se va en 1 segundo. */
  cmVisita(): number {
    let cm = 30
    for (const v of this.mundo.visitas || []) {
      const t = this.tiempo
      if (t < v.llega - 1 || t > v.sale + 1) continue
      const k = t < v.llega ? (t - (v.llega - 1)) : t > v.sale ? 1 - (t - v.sale) : 1
      cm = Math.min(cm, 30 - 27 * limitar(k, 0, 1))
    }
    return cm
  }

  /** Centímetros entre el sensor y lo que tiene delante (Infinity = nada). */
  cmDelante(): number {
    const m = this.mundo
    if (!esVehiculo(m.modelo)) return this.cmVisita()
    const frente = this.x + LARGO_MILO
    let cm = Infinity
    for (const o of m.objetos || []) if (o.x >= frente - 0.01) cm = Math.min(cm, o.x - frente)
    return cm
  }

  /** Sensor de movimiento: 0 (pegado) a 10 (nada cerca). */
  distancia(): number {
    if (this.real.distancia !== null) return this.real.distancia
    if (this.mano !== null) return limitar(Math.round(this.mano), 0, 10)
    return limitar(Math.round(this.cmDelante() / CM_POR_UNIDAD), 0, 10)
  }

  inclinacion(): Inclinacion { return this.real.inclinacion ?? this.inclinacionManual }

  quieto(): boolean { return !this.encendido }

  /** Cóndor: grados que lleva girados el brazo (con signo). */
  gradosBrazo(): number { return this.giro / REDUCCION_CONDOR }

  enMeta(): boolean {
    const g = this.mundo.meta
    return !!g && Math.abs(this.x - g.x) <= g.r
  }
}
