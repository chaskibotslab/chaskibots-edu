/**
 * Conexión por Bluetooth (Web Bluetooth) con un Smart Hub real de LEGO WeDo 2.0.
 *
 * Funciona en Chrome y Edge (computadora y Android) sobre https. No funciona en iPhone/iPad ni Firefox.
 * Protocolo del hub (el mismo que usa la extensión WeDo 2.0 de Scratch):
 *   - Servicio del dispositivo 00001523…: 1527 avisa qué hay conectado en cada puerto.
 *   - Servicio de entradas/salidas 00004f0e…: 1560 valores de sensores, 1563 configurar sensores,
 *     1565 órdenes de salida (motor, luz, zumbador).
 */
import { LUCES, type Inclinacion } from './engineWeDo'

const UUID = (corto: string, base: string) => `0000${corto}-1212-efde-${base}-785feabcd123`
const SERVICIO_HUB = UUID('1523', '1523')
const SERVICIO_IO = '00004f0e-1212-efde-1523-785feabcd123'
const C_PUERTOS = UUID('1527', '1523')
const C_BATERIA_BAJA = UUID('1528', '1523')
const C_VALORES = UUID('1560', '1523')
const C_ENTRADA = UUID('1563', '1523')
const C_SALIDA = UUID('1565', '1523')
const SERVICIO_BATERIA = 'battery_service'

const TIPO = { MOTOR: 1, ZUMBADOR: 22, LUZ: 23, INCLINACION: 34, MOVIMIENTO: 35 }
const ID_ZUMBADOR = 5
const ID_LUZ = 6
const ORDEN = { POTENCIA: 1, TONO: 2, SILENCIO: 3, RGB: 4 }

export type PiezaPuerto = 'motor' | 'movimiento' | 'inclinacion' | 'otro' | null
export interface EstadoHub {
  conectado: boolean
  nombre: string
  puertos: [PiezaPuerto, PiezaPuerto]
  /** Sensor de movimiento: 0–10 (null si no hay uno conectado). */
  distancia: number | null
  inclinacion: Inclinacion | null
  bateria: number | null
  bateriaBaja: boolean
}

const VACIO: EstadoHub = { conectado: false, nombre: '', puertos: [null, null], distancia: null, inclinacion: null, bateria: null, bateriaBaja: false }

export const bluetoothDisponible = () => typeof navigator !== 'undefined' && !!(navigator as any).bluetooth

/** Mensaje claro cuando el navegador no puede conectarse. */
export function motivoSinBluetooth(): string {
  if (typeof window !== 'undefined' && !window.isSecureContext) return 'El Bluetooth solo funciona en páginas seguras (https).'
  return 'Este navegador no puede usar Bluetooth. Abre la plataforma en Chrome o Edge, en una computadora o en un teléfono Android.'
}

const comoByte = (v: number) => (Math.round(v) + 256) % 256

export class HubWeDo {
  estado: EstadoHub = { ...VACIO }
  alCambiar: (e: EstadoHub) => void = () => {}
  private dispositivo: any = null
  private salida: any = null
  private entrada: any = null
  private cola: Promise<unknown> = Promise.resolve()
  private ultimaPotencia: number | null = null
  private ultimaLuz: number | null = null
  private inclinaciones: { t: number; x: number; y: number }[] = []

  private avisar(cambios: Partial<EstadoHub>) {
    this.estado = { ...this.estado, ...cambios }
    this.alCambiar(this.estado)
  }

  /** Abre la ventana del navegador para elegir el hub. Debe llamarse desde un clic del usuario. */
  async conectar(): Promise<void> {
    if (!bluetoothDisponible()) throw new Error(motivoSinBluetooth())
    const bt = (navigator as any).bluetooth
    const dispositivo = await bt.requestDevice({ filters: [{ services: [SERVICIO_HUB] }], optionalServices: [SERVICIO_IO, SERVICIO_BATERIA] })
    this.dispositivo = dispositivo
    dispositivo.addEventListener('gattserverdisconnected', this.alDesconectar)
    const gatt = await dispositivo.gatt.connect()
    const hub = await gatt.getPrimaryService(SERVICIO_HUB)
    const io = await gatt.getPrimaryService(SERVICIO_IO)
    this.salida = await io.getCharacteristic(C_SALIDA)
    this.entrada = await io.getCharacteristic(C_ENTRADA)

    const valores = await io.getCharacteristic(C_VALORES)
    valores.addEventListener('characteristicvaluechanged', (e: any) => this.alValor(new Uint8Array(e.target.value.buffer)))
    await valores.startNotifications()

    const puertos = await hub.getCharacteristic(C_PUERTOS)
    puertos.addEventListener('characteristicvaluechanged', (e: any) => this.alPuerto(new Uint8Array(e.target.value.buffer)))
    await puertos.startNotifications()

    try {
      const baja = await hub.getCharacteristic(C_BATERIA_BAJA)
      baja.addEventListener('characteristicvaluechanged', (e: any) => this.avisar({ bateriaBaja: e.target.value.getUint8(0) !== 0 }))
      await baja.startNotifications()
    } catch { /* algunos hubs no la publican */ }
    try {
      const bat = await (await gatt.getPrimaryService(SERVICIO_BATERIA)).getCharacteristic('battery_level')
      this.avisar({ bateria: (await bat.readValue()).getUint8(0) })
    } catch { /* sin nivel de batería */ }

    this.ultimaPotencia = null; this.ultimaLuz = null
    this.avisar({ conectado: true, nombre: dispositivo.name || 'Smart Hub' })
    // La luz en modo RGB, para poder poner cualquier color
    await this.escribir(this.entrada, [1, 2, ID_LUZ, TIPO.LUZ, 1, 0, 0, 0, 0, 0, 0])
  }

  private alDesconectar = () => {
    this.salida = null; this.entrada = null
    this.avisar({ ...VACIO })
  }

  async desconectar() {
    try { await this.motor(0) } catch { /* ya no responde */ }
    try { this.dispositivo?.gatt?.disconnect() } catch { /* ya estaba desconectado */ }
    this.alDesconectar()
  }

  /** Las escrituras van una detrás de otra: el hub no acepta dos a la vez. */
  private escribir(c: any, bytes: number[]): Promise<unknown> {
    const tarea = this.cola.then(async () => {
      if (!c) return
      const datos = Uint8Array.from(bytes)
      if (c.writeValueWithoutResponse && c.properties?.writeWithoutResponse) await c.writeValueWithoutResponse(datos)
      else await c.writeValue(datos)
    })
    this.cola = tarea.catch(() => {})
    return tarea
  }

  // ------------------------------------------------------------- puertos
  private alPuerto(d: Uint8Array) {
    const id = d[0]
    if (id !== 1 && id !== 2) return
    const conectado = d[1] === 1
    const tipo = conectado ? d[3] : 0
    const pieza: PiezaPuerto = !conectado ? null
      : tipo === TIPO.MOTOR ? 'motor' : tipo === TIPO.MOVIMIENTO ? 'movimiento' : tipo === TIPO.INCLINACION ? 'inclinacion' : 'otro'
    const puertos = [...this.estado.puertos] as [PiezaPuerto, PiezaPuerto]
    puertos[id - 1] = pieza
    const cambios: Partial<EstadoHub> = { puertos }
    if (!puertos.includes('movimiento')) cambios.distancia = null
    if (!puertos.includes('inclinacion')) cambios.inclinacion = null
    this.avisar(cambios)
    // pedir al sensor que avise cada vez que cambie su valor
    if (pieza === 'movimiento') { this.avisar({ distancia: 10 }); void this.escribir(this.entrada, [1, 2, id, TIPO.MOVIMIENTO, 0, 1, 0, 0, 0, 0, 1]) }
    if (pieza === 'inclinacion') { this.avisar({ inclinacion: 'ninguna' }); void this.escribir(this.entrada, [1, 2, id, TIPO.INCLINACION, 0, 1, 0, 0, 0, 0, 1]) }
    if (pieza === 'motor') this.ultimaPotencia = null
  }

  private alValor(d: Uint8Array) {
    const id = d[1]
    const pieza = id === 1 || id === 2 ? this.estado.puertos[id - 1] : null
    if (pieza === 'movimiento') {
      // crudo: 0–10; algunos firmwares lo dan en porcentaje (0–100)
      const v = d[2] > 10 ? d[2] / 10 : d[2]
      this.avisar({ distancia: Math.max(0, Math.min(10, Math.round(v))) })
    } else if (pieza === 'inclinacion') {
      const s = (b: number) => (b > 127 ? b - 256 : b)
      const x = s(d[2]), y = s(d[3] ?? 0)
      const ahora = Date.now()
      this.inclinaciones.push({ t: ahora, x, y })
      this.inclinaciones = this.inclinaciones.filter(m => ahora - m.t < 500)
      // sacudido: el ángulo cambia mucho y varias veces en medio segundo
      let saltos = 0
      for (let i = 1; i < this.inclinaciones.length; i++) {
        const a = this.inclinaciones[i - 1], b = this.inclinaciones[i]
        if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 20) saltos++
      }
      const UMBRAL = 15
      const inclinacion: Inclinacion = saltos >= 3 ? 'sacudir'
        : Math.abs(x) < UMBRAL && Math.abs(y) < UMBRAL ? 'ninguna'
          : Math.abs(y) >= Math.abs(x) ? (y > 0 ? 'arriba' : 'abajo') : (x > 0 ? 'derecha' : 'izquierda')
      if (inclinacion !== this.estado.inclinacion) this.avisar({ inclinacion })
    }
  }

  // -------------------------------------------------------------- salidas
  /** Potencia del motor de -100 a 100 (0 = apagado). Va a todos los motores conectados. */
  async motor(potencia: number) {
    const p = Math.max(-100, Math.min(100, Math.round(potencia)))
    if (p === this.ultimaPotencia) return
    this.ultimaPotencia = p
    const con = this.estado.puertos.map((x, i) => (x === 'motor' ? i + 1 : 0)).filter(Boolean)
    await Promise.all(con.map(id => this.escribir(this.salida, [id, ORDEN.POTENCIA, 1, comoByte(p)])))
  }

  /** Luz del hub con el número de color de WeDo (0–10). */
  async luz(n: number) {
    if (n === this.ultimaLuz) return
    this.ultimaLuz = n
    const [r, g, b] = (LUCES[n] || LUCES[0]).rgb
    await this.escribir(this.salida, [ID_LUZ, ORDEN.RGB, 3, r, g, b])
  }

  /** Tono por el zumbador del hub. */
  async tono(hz: number, ms: number) {
    const f = Math.max(0, Math.min(20000, Math.round(hz))), t = Math.max(0, Math.min(60000, Math.round(ms)))
    if (!f) return
    await this.escribir(this.salida, [ID_ZUMBADOR, ORDEN.TONO, 4, f & 255, f >> 8, t & 255, t >> 8])
  }

  async silencio() { await this.escribir(this.salida, [ID_ZUMBADOR, ORDEN.SILENCIO, 0]) }
}
