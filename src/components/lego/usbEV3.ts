/**
 * Conexión por cable USB (WebHID) con un ladrillo LEGO MINDSTORMS EV3 real.
 *
 * Funciona en Chrome y Edge en computadora, sobre https. El ladrillo se presenta como
 * un dispositivo HID (0694:0005) y acepta «comandos directos»: no hay que instalar nada
 * en el EV3 ni cambiarle el firmware.
 *
 * Formato de un comando directo:
 *   [largo LE 2] [contador LE 2] [tipo: 0x00 con respuesta, 0x80 sin respuesta]
 *   [memoria global/local 2] [instrucciones…]
 * Respuesta: [largo 2] [contador 2] [0x02 bien | 0x04 error] [memoria global…]
 *
 * Robot esperado (el «robot educador»): motor izquierdo en B, motor derecho en C.
 * Los sensores se detectan solos, en cualquier puerto del 1 al 4.
 */

const VENDEDOR = 0x0694
const PRODUCTO = 0x0005
const TAM_REPORTE = 1024

const OP = { SONIDO: 0x94, LISTA: 0x98, ENTRADA: 0x99, PARAR: 0xa3, VELOCIDAD: 0xa5, ARRANCAR: 0xa6 }
const LEER_SI = 0x1d
const PUERTO_B = 0x02
const PUERTO_C = 0x04

const TIPO = { TACTIL: 16, COLOR: 29, ULTRASONIDO: 30, GIRO: 32, INFRARROJO: 33, MOTOR_GRANDE: 7, MOTOR_MEDIANO: 8 }
/** Lo que entrega el sensor de color en modo «color». */
const COLORES = [null, 'negro', 'azul', 'verde', 'amarillo', 'rojo', 'blanco', 'negro'] as const

export type SensorEV3 = 'tactil' | 'color' | 'ultrasonido' | 'giro' | 'infrarrojo' | 'otro' | null
export interface LecturaEV3 {
  /** Un color por cada sensor de color conectado, en orden de puerto (null = no ve nada). */
  colores: (string | null)[]
  /** Luz reflejada 0–100 de cada sensor de color (solo en modo luz). */
  luces: number[]
  distancia: number | null
  tactil: boolean | null
  angulo: number | null
}
export interface EstadoEV3 {
  conectado: boolean
  nombre: string
  /** Qué hay en los puertos 1–4. */
  sensores: [SensorEV3, SensorEV3, SensorEV3, SensorEV3]
  /** Hay motor en B y en C. */
  motores: [boolean, boolean]
  lectura: LecturaEV3
}

const SIN_LECTURA: LecturaEV3 = { colores: [], luces: [], distancia: null, tactil: null, angulo: null }
const VACIO: EstadoEV3 = { conectado: false, nombre: '', sensores: [null, null, null, null], motores: [false, false], lectura: SIN_LECTURA }

export const usbEV3Disponible = () => typeof navigator !== 'undefined' && !!(navigator as any).hid

export function motivoSinUsbEV3(): string {
  if (typeof window !== 'undefined' && !window.isSecureContext) return 'La conexión por USB solo funciona en páginas seguras (https).'
  return 'Este navegador no puede conectarse al EV3 por USB. Abre la plataforma en Chrome o Edge, en una computadora.'
}

// ---- Codificación de parámetros de las instrucciones ----
/** Constante entera: corta (−31…31), de un byte o de dos. */
function numero(v: number): number[] {
  const n = Math.round(v)
  if (n >= -31 && n <= 31) return [n & 0x3f]
  if (n >= -127 && n <= 127) return [0x81, n & 0xff]
  return [0x82, n & 0xff, (n >> 8) & 0xff]
}
/** Posición en la memoria global donde el ladrillo deja una respuesta. */
const global = (i: number) => (i < 32 ? [0x60 | i] : [0xe1, i])

const sensorDe = (tipo: number): SensorEV3 =>
  tipo === TIPO.TACTIL ? 'tactil' : tipo === TIPO.COLOR ? 'color' : tipo === TIPO.ULTRASONIDO ? 'ultrasonido'
    : tipo === TIPO.GIRO ? 'giro' : tipo === TIPO.INFRARROJO ? 'infrarrojo' : tipo > 0 && tipo < 100 ? 'otro' : null

export class LadrilloEV3 {
  estado: EstadoEV3 = { ...VACIO }
  alCambiar: (e: EstadoEV3) => void = () => {}
  /** En modo luz los sensores de color miden luz reflejada (0–100) en vez de nombres de color. */
  modoLuz = false
  private hid: any = null
  private contador = 0
  private cola: Promise<unknown> = Promise.resolve()
  private esperando = new Map<number, (d: Uint8Array | null) => void>()
  private ultimaVel: [number, number] | null = null
  private ceroGiro = 0
  private giroCrudo = 0

  private avisar(cambios: Partial<EstadoEV3>) {
    this.estado = { ...this.estado, ...cambios }
    this.alCambiar(this.estado)
  }

  /** Abre la ventana del navegador para elegir el ladrillo. Debe llamarse desde un clic del usuario. */
  async conectar(): Promise<void> {
    if (!usbEV3Disponible()) throw new Error(motivoSinUsbEV3())
    const [hid] = await (navigator as any).hid.requestDevice({ filters: [{ vendorId: VENDEDOR, productId: PRODUCTO }] })
    if (!hid) { const e = new Error('No se eligió ningún ladrillo'); e.name = 'NotFoundError'; throw e }
    if (!hid.opened) await hid.open()
    this.hid = hid
    hid.addEventListener('inputreport', this.alReporte)
    ;(navigator as any).hid.addEventListener('disconnect', this.alDesenchufar)
    this.ultimaVel = null
    await this.detectar()
    this.avisar({ conectado: true, nombre: hid.productName || 'EV3' })
    await this.tono(880, 120)
  }

  private alDesenchufar = (e: any) => { if (e.device === this.hid) this.soltar() }

  private soltar() {
    this.hid?.removeEventListener?.('inputreport', this.alReporte)
    try { (navigator as any).hid?.removeEventListener('disconnect', this.alDesenchufar) } catch { /* sin WebHID */ }
    this.hid = null
    for (const listo of this.esperando.values()) listo(null)
    this.esperando.clear()
    this.avisar({ ...VACIO })
  }

  async desconectar() {
    try { await this.motores(0, 0) } catch { /* ya no responde */ }
    const hid = this.hid
    this.soltar()
    try { await hid?.close() } catch { /* ya estaba cerrado */ }
  }

  private alReporte = (e: any) => {
    const d = new Uint8Array(e.data.buffer, e.data.byteOffset, e.data.byteLength)
    const listo = this.esperando.get(d[2] | (d[3] << 8))
    if (listo) listo(d)
  }

  /** Envía un comando directo. Con `globales` > 0 espera la respuesta y devuelve esa memoria (null si falló). */
  private enviar(instrucciones: number[], globales = 0): Promise<Uint8Array | null> {
    const tarea = this.cola.then(async () => {
      const hid = this.hid
      if (!hid) return null
      const n = (this.contador = (this.contador + 1) & 0xffff)
      const cuerpo = [n & 0xff, n >> 8, globales ? 0x00 : 0x80, globales & 0xff, (globales >> 8) & 0x03, ...instrucciones]
      const reporte = new Uint8Array(TAM_REPORTE)
      reporte.set([cuerpo.length & 0xff, cuerpo.length >> 8, ...cuerpo])
      if (!globales) { await hid.sendReport(0, reporte); return null }
      const respuesta = new Promise<Uint8Array | null>(listo => {
        const reloj = setTimeout(() => { this.esperando.delete(n); listo(null) }, 600)
        this.esperando.set(n, d => { clearTimeout(reloj); this.esperando.delete(n); listo(d) })
      })
      await hid.sendReport(0, reporte)
      const d = await respuesta
      return d && d[4] === 0x02 ? d.subarray(5, 5 + globales) : null
    })
    this.cola = tarea.catch(() => {})
    return tarea
  }

  /** Pregunta al ladrillo qué tiene conectado en cada puerto. */
  async detectar() {
    const d = await this.enviar([OP.LISTA, ...numero(20), ...global(0), ...global(20)], 21)
    if (!d) return
    const esMotor = (t: number) => t === TIPO.MOTOR_GRANDE || t === TIPO.MOTOR_MEDIANO
    const sensores = [0, 1, 2, 3].map(i => sensorDe(d[i])) as EstadoEV3['sensores']
    const cambio = sensores.some((s, i) => s !== this.estado.sensores[i])
    this.avisar({ sensores, motores: [esMotor(d[17]), esMotor(d[18])] })
    if (cambio) this.ceroGiro = this.giroCrudo
  }

  /** Lee de una vez todos los sensores conectados. */
  async leer(): Promise<LecturaEV3> {
    const pedidos: { puerto: number; sensor: SensorEV3; tipo: number; modo: number }[] = []
    this.estado.sensores.forEach((sensor, puerto) => {
      if (sensor === 'tactil') pedidos.push({ puerto, sensor, tipo: TIPO.TACTIL, modo: 0 })
      else if (sensor === 'color') pedidos.push({ puerto, sensor, tipo: TIPO.COLOR, modo: this.modoLuz ? 0 : 2 })
      else if (sensor === 'ultrasonido') pedidos.push({ puerto, sensor, tipo: TIPO.ULTRASONIDO, modo: 0 })
      else if (sensor === 'infrarrojo') pedidos.push({ puerto, sensor, tipo: TIPO.INFRARROJO, modo: 0 })
      else if (sensor === 'giro') pedidos.push({ puerto, sensor, tipo: TIPO.GIRO, modo: 0 })
    })
    if (!pedidos.length) return this.estado.lectura
    const instrucciones = pedidos.flatMap((p, i) => [OP.ENTRADA, LEER_SI, 0, p.puerto, ...numero(p.tipo), ...numero(p.modo), 1, ...global(i * 4)])
    const d = await this.enviar(instrucciones, pedidos.length * 4)
    if (!d) return this.estado.lectura
    const vista = new DataView(d.buffer, d.byteOffset, d.byteLength)
    const lectura: LecturaEV3 = { colores: [], luces: [], distancia: null, tactil: null, angulo: null }
    pedidos.forEach((p, i) => {
      const v = vista.getFloat32(i * 4, true)
      if (!Number.isFinite(v)) return
      if (p.sensor === 'tactil') lectura.tactil = lectura.tactil || v >= 0.5
      else if (p.sensor === 'color') {
        if (this.modoLuz) { const luz = Math.max(0, Math.min(100, Math.round(v))); lectura.luces.push(luz); lectura.colores.push(luz < 25 ? 'negro' : 'blanco') }
        else { const c = COLORES[Math.round(v)] ?? null; lectura.colores.push(c); lectura.luces.push(c === 'negro' ? 5 : 100) }
      } else if (p.sensor === 'ultrasonido' || p.sensor === 'infrarrojo') {
        const cm = Math.round(v)
        lectura.distancia = Math.min(lectura.distancia ?? Infinity, p.sensor === 'ultrasonido' && cm >= 255 ? 250 : cm)
      } else if (p.sensor === 'giro') {
        this.giroCrudo = v
        lectura.angulo = Math.round((((v - this.ceroGiro) % 360) + 360) % 360) % 360
      }
    })
    this.avisar({ lectura })
    return lectura
  }

  /** El ángulo del giroscopio vuelve a contar desde cero (al empezar cada programa). */
  reiniciarGiro() { this.ceroGiro = this.giroCrudo }

  /** Velocidad de cada rueda de −100 a 100 (0 = frenar). Izquierda = motor B, derecha = motor C. */
  async motores(izquierda: number, derecha: number) {
    const corte = (v: number) => Math.max(-100, Math.min(100, Math.round(v)))
    const i = corte(izquierda), d = corte(derecha)
    if (this.ultimaVel && this.ultimaVel[0] === i && this.ultimaVel[1] === d) return
    this.ultimaVel = [i, d]
    const ins: number[] = []
    const parados = (i === 0 ? PUERTO_B : 0) | (d === 0 ? PUERTO_C : 0)
    if (parados) ins.push(OP.PARAR, 0, parados, 1)
    if (i !== 0) ins.push(OP.VELOCIDAD, 0, PUERTO_B, ...numero(i))
    if (d !== 0) ins.push(OP.VELOCIDAD, 0, PUERTO_C, ...numero(d))
    const andando = (i !== 0 ? PUERTO_B : 0) | (d !== 0 ? PUERTO_C : 0)
    if (andando) ins.push(OP.ARRANCAR, 0, andando)
    await this.enviar(ins)
  }

  /** Pitido por el parlante del ladrillo. */
  async tono(hz: number, ms: number) {
    await this.enviar([OP.SONIDO, 0x01, ...numero(30), ...numero(Math.max(250, Math.min(10000, hz))), ...numero(Math.max(10, Math.min(5000, ms)))])
  }
}
