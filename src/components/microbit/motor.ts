/**
 * Motor del simulador de micro:bit: el estado de la placa (25 LED, botones, sensores, pines,
 * sonido) y la ejecución del programa por eventos («al iniciar», «por siempre», «al presionar»…).
 *
 * El programa compilado solo habla con `crearApi(motor, ficha)`. Detener es cooperativo:
 * cada llamada revisa la ficha y lanza `Detenido` si ya no es la ejecución vigente.
 * El reloj es reemplazable para poder probar las clases sin esperar (ver probarMicrobit.test.ts).
 */
import { aLeds, columnasDeTexto, dibujoDeIcono, FLECHAS, ledsDeLetra } from './fuente'
import { PasosBloques } from '@/lib/pasosBloques'

export type Boton = 'A' | 'B' | 'AB'
export type Gesto = 'agitar' | 'izquierda' | 'derecha' | 'logo_arriba' | 'logo_abajo' | 'pantalla_arriba' | 'pantalla_abajo'
export type Eje = 'x' | 'y' | 'z' | 'fuerza'

export class Detenido extends Error { constructor() { super('Detenido'); this.name = 'Detenido' } }

export interface Reloj { ahora: () => number; dormir: (ms: number) => Promise<void> }
const RELOJ_REAL: Reloj = {
  ahora: () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
  dormir: ms => new Promise(ok => setTimeout(ok, ms)),
}

export const MELODIAS: Record<string, [number, number][]> = {
  escala: [[262, 200], [294, 200], [330, 200], [349, 200], [392, 200], [440, 200], [494, 200], [523, 400]],
  alegre: [[523, 150], [659, 150], [784, 150], [1047, 300], [784, 150], [1047, 400]],
  triste: [[392, 300], [370, 300], [349, 300], [330, 600]],
  alarma: [[880, 200], [660, 200], [880, 200], [660, 200], [880, 200], [660, 200]],
  victoria: [[523, 120], [523, 120], [523, 120], [523, 360], [415, 360], [466, 360], [523, 240], [466, 120], [523, 600]],
}

type Manejador = { clave: string; fn: () => Promise<void>; ocupado: boolean }
const limitar = (v: number, min: number, max: number) => Math.max(min, Math.min(max, Number.isFinite(v) ? v : min))
const INCLINACION: Partial<Record<Gesto, [number, number, number]>> = {
  izquierda: [-900, 0, -450], derecha: [900, 0, -450], logo_arriba: [0, -900, -450], logo_abajo: [0, 900, -450],
  pantalla_arriba: [0, 0, -1023], pantalla_abajo: [0, 0, 1023],
}

export class MicrobitMotor {
  leds: number[] = Array(25).fill(0)          // brillo de cada LED, de 0 a 9
  brillo = 9
  botones = { A: false, B: false }
  logo = false
  pinesTocados = [false, false, false]
  pinesSalida = [0, 0, 0]                      // lo que el programa escribe en P0, P1 y P2
  sensores = { temperatura: 22, luz: 120, brujula: 0, sonido: 0, ax: 0, ay: 0, az: -1023 }
  gesto: Gesto = 'pantalla_arriba'
  consola: string[] = []
  /** Lo que ha pasado en esta ejecución («texto:HOLA», «icono:feliz», «evento:boton:A»…): con esto se revisan los logros. */
  historial: string[] = []
  /** Apuntes libres de la actividad en curso (se borran en cada ejecución). */
  memoria: Record<string, unknown> = {}
  tono = 0
  silenciado = false
  corriendo = false
  reloj: Reloj = RELOJ_REAL
  /** Bloque en marcha y ritmo del programa. */
  pasos = new PasosBloques()
  alError: ((mensaje: string) => void) | null = null

  private ficha = 0
  private manejadores: Manejador[] = []
  private inicio = 0
  private combo = false
  private audio: { ctx: AudioContext; osc: OscillatorNode; gan: GainNode } | null = null

  vivo(ficha: number) { return this.corriendo && ficha === this.ficha }
  tiempo() { return Math.round(this.reloj.ahora() - this.inicio) }
  anotar(que: string) { this.historial.push(que); if (this.historial.length > 600) this.historial.splice(0, 200) }
  /** Cuántas veces pasó algo que empieza así. */
  cuenta(prefijo: string) { return this.historial.reduce((n, h) => n + (h.startsWith(prefijo) ? 1 : 0), 0) }
  /** ¿Pasaron estas cosas, en este orden (no hace falta que seguidas)? Cada una puede ser un texto o una expresión regular. */
  enOrden(...pasos: (string | RegExp)[]) {
    let i = 0
    for (const h of this.historial) { const p = pasos[i]; if (typeof p === 'string' ? h === p : p.test(h)) { i++; if (i === pasos.length) return true } }
    return pasos.length === 0
  }
  encendidos() { return this.leds.reduce((n, v) => n + (v > 0 ? 1 : 0), 0) }

  /** Deja la placa como recién encendida y devuelve la ficha de la nueva ejecución. */
  nuevaEjecucion(): number {
    this.detener()
    this.leds = Array(25).fill(0); this.brillo = 9; this.pinesSalida = [0, 0, 0]
    this.consola = []; this.historial = []; this.memoria = {}; this.manejadores = []
    this.inicio = this.reloj.ahora(); this.corriendo = true
    return ++this.ficha
  }
  detener() { this.ficha++; this.corriendo = false; this.manejadores = []; this.pasos.reiniciar(); this.callar() }

  registrar(clave: string, fn: () => Promise<void>) { this.manejadores.push({ clave, fn, ocupado: false }) }
  private fallo = (e: unknown) => { if (!(e instanceof Detenido) && (e as Error)?.name !== 'Detenido') this.alError?.('Error en el programa: ' + ((e as Error)?.message || e)) }

  /** Ejecuta los «al iniciar» en orden y después deja corriendo los «por siempre». */
  async arrancar(ficha: number) {
    try { for (const m of this.manejadores.filter(m => m.clave === 'inicio')) { if (!this.vivo(ficha)) return; await m.fn() } } catch (e) { this.fallo(e); return }
    for (const m of this.manejadores.filter(m => m.clave === 'siempre')) {
      (async () => { while (this.vivo(ficha)) { await m.fn(); await this.reloj.dormir(20) } })().catch(this.fallo)
    }
  }
  /** Avisa de un evento a los bloques que lo esperan. Si un bloque sigue ocupado con el evento anterior, no se repite. */
  disparar(clave: string) {
    if (!this.corriendo) return
    this.anotar('evento:' + clave)
    for (const m of this.manejadores) {
      if (m.clave !== clave || m.ocupado) continue
      m.ocupado = true
      m.fn().catch(this.fallo).finally(() => { m.ocupado = false })
    }
  }

  // ── Lo que hace la persona sobre la placa ──
  presionar(b: Boton) {
    if (b === 'AB') { this.botones.A = this.botones.B = true; this.combo = true } else { this.botones[b] = true; if (this.botones.A && this.botones.B) this.combo = true }
  }
  soltar(b: Boton) {
    if (b === 'AB') { if (!this.botones.A && !this.botones.B) return; this.botones.A = this.botones.B = false; this.combo = false; this.disparar('boton:AB'); return }
    if (!this.botones[b]) return
    this.botones[b] = false
    if (this.combo) { if (!this.botones.A && !this.botones.B) { this.combo = false; this.disparar('boton:AB') } } else this.disparar('boton:' + b)
  }
  hacerGesto(g: Gesto) {
    const pose = INCLINACION[g]
    if (pose) { this.gesto = g; [this.sensores.ax, this.sensores.ay, this.sensores.az] = pose }
    this.disparar('gesto:' + g)
  }
  /** Mover la placa con los deslizadores de inclinación. */
  inclinar(ax: number, ay: number) {
    const s = this.sensores
    s.ax = limitar(Math.round(ax), -1023, 1023); s.ay = limitar(Math.round(ay), -1023, 1023)
    s.az = -Math.round(Math.sqrt(Math.max(0, 1023 * 1023 - s.ax * s.ax - s.ay * s.ay)))
    const g: Gesto = s.ax < -600 ? 'izquierda' : s.ax > 600 ? 'derecha' : s.ay < -600 ? 'logo_arriba' : s.ay > 600 ? 'logo_abajo' : 'pantalla_arriba'
    if (g !== this.gesto) { this.gesto = g; this.disparar('gesto:' + g) }
  }
  tocarPin(n: number, tocado: boolean) { const antes = this.pinesTocados[n]; this.pinesTocados[n] = tocado; if (antes && !tocado) this.disparar('pin:' + n) }
  tocarLogo(tocado: boolean) { const antes = this.logo; this.logo = tocado; if (antes && !tocado) this.disparar('logo') }
  fijarSonido(nivel: number) { const antes = this.sensores.sonido; this.sensores.sonido = limitar(Math.round(nivel), 0, 255); if (antes < 150 && this.sensores.sonido >= 150) this.disparar('sonido') }

  // ── Sonido ──
  sonar(frecuencia: number) {
    this.tono = frecuencia
    if (this.silenciado || typeof window === 'undefined') return
    try {
      if (!this.audio) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        const ctx = new Ctx(), osc = ctx.createOscillator(), gan = ctx.createGain()
        osc.type = 'square'; gan.gain.value = 0; osc.connect(gan); gan.connect(ctx.destination); osc.start()
        this.audio = { ctx, osc, gan }
      }
      const { ctx, osc, gan } = this.audio
      if (ctx.state === 'suspended') void ctx.resume()
      osc.frequency.setValueAtTime(frecuencia, ctx.currentTime); gan.gain.setTargetAtTime(0.06, ctx.currentTime, 0.005)
    } catch { /* sin sonido en este navegador */ }
  }
  callar() { this.tono = 0; try { if (this.audio) this.audio.gan.gain.setTargetAtTime(0, this.audio.ctx.currentTime, 0.01) } catch { /* nada */ } }
}

/** Lo que pueden llamar los bloques compilados. */
export function crearApi(m: MicrobitMotor, ficha: number) {
  const revisar = () => { if (!m.vivo(ficha)) throw new Detenido() }
  const pausa = async (ms: number) => {
    revisar()
    let falta = limitar(Number(ms), 0, 3_600_000)
    do { const t = Math.min(falta, 50); await m.reloj.dormir(t); falta -= t; revisar() } while (falta > 0)
  }
  const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) ? n : 0 }
  const xy = (x: unknown, y: unknown) => { const cx = Math.round(num(x)), cy = Math.round(num(y)); return cx < 0 || cx > 4 || cy < 0 || cy > 4 ? -1 : cy * 5 + cx }
  const pin = (n: unknown) => limitar(Math.round(num(n)), 0, 2)

  async function pasarTexto(texto: string) {
    if (texto.length === 0) return
    if (texto.length === 1) { m.leds = ledsDeLetra(texto, m.brillo); await pausa(400); return }
    const cols = columnasDeTexto(texto)
    for (let inicio = -4; inicio <= cols.length; inicio++) {
      const leds = Array(25).fill(0)
      for (let x = 0; x < 5; x++) { const c = cols[inicio + x]; if (c) for (let y = 0; y < 5; y++) if (c[y]) leds[y * 5 + x] = m.brillo }
      m.leds = leds
      await pausa(110)
    }
  }

  return {
    vivo: () => m.vivo(ficha),
    paso: async (id: string) => { await m.pasos.entrar(id); revisar() },
    fin: (id: string) => m.pasos.salir(id),
    tick: () => pausa(1),
    pausa,
    // eventos
    alIniciar: (fn: () => Promise<void>) => m.registrar('inicio', fn),
    porSiempre: (fn: () => Promise<void>) => m.registrar('siempre', fn),
    alBoton: (b: Boton, fn: () => Promise<void>) => m.registrar('boton:' + b, fn),
    alGesto: (g: Gesto, fn: () => Promise<void>) => m.registrar('gesto:' + g, fn),
    alPin: (n: number, fn: () => Promise<void>) => m.registrar('pin:' + pin(n), fn),
    alLogo: (fn: () => Promise<void>) => m.registrar('logo', fn),
    alSonido: (fn: () => Promise<void>) => m.registrar('sonido', fn),
    // pantalla
    async mostrarTexto(v: unknown) { revisar(); const t = String(v ?? ''); m.anotar('texto:' + t); await pasarTexto(t) },
    async mostrarNumero(v: unknown) { revisar(); const t = String(Math.round(num(v) * 100) / 100); m.anotar('texto:' + t); await pasarTexto(t) },
    async mostrarIcono(id: string) { revisar(); m.anotar('icono:' + id); m.leds = aLeds(dibujoDeIcono(id), m.brillo); await pausa(400) },
    async mostrarLeds(patron: string) { revisar(); m.anotar('leds:' + patron); m.leds = aLeds(patron, m.brillo); await pausa(400) },
    async mostrarFlecha(dir: string) { revisar(); m.anotar('flecha:' + dir); m.leds = aLeds(FLECHAS[dir] || FLECHAS.norte, m.brillo); await pausa(400) },
    borrar() { revisar(); m.anotar('borrar'); m.leds = Array(25).fill(0) },
    punto(x: unknown, y: unknown) { revisar(); const i = xy(x, y); if (i >= 0) { m.leds[i] = m.brillo; m.leds = [...m.leds]; m.anotar(`punto:${i % 5},${Math.floor(i / 5)}`) } },
    apagar(x: unknown, y: unknown) { revisar(); const i = xy(x, y); if (i >= 0) { m.leds[i] = 0; m.leds = [...m.leds] } },
    alternar(x: unknown, y: unknown) { revisar(); const i = xy(x, y); if (i >= 0) { m.leds[i] = m.leds[i] ? 0 : m.brillo; m.leds = [...m.leds] } },
    encendido(x: unknown, y: unknown) { revisar(); const i = xy(x, y); return i >= 0 && m.leds[i] > 0 },
    fijarBrillo(v: unknown) { revisar(); m.brillo = limitar(Math.round(num(v) / 255 * 9), 1, 9); m.leds = m.leds.map(l => (l ? m.brillo : 0)) },
    /** Gráfico de barras: llena la pantalla de abajo hacia arriba según el valor. */
    barras(valor: unknown, maximo: unknown) {
      revisar()
      const max = num(maximo) > 0 ? num(maximo) : 1, n = limitar(Math.round(num(valor) / max * 25), 0, 25)
      m.leds = Array.from({ length: 25 }, (_, i) => { const y = Math.floor(i / 5), x = i % 5; return (4 - y) * 5 + x < n ? m.brillo : 0 })
      m.anotar('barras:' + n)
    },
    // entradas
    boton(b: Boton) { revisar(); return b === 'AB' ? m.botones.A && m.botones.B : m.botones[b] },
    logoTocado() { revisar(); return m.logo },
    pinTocado(n: unknown) { revisar(); return m.pinesTocados[pin(n)] },
    gestoEs(g: Gesto) { revisar(); return m.gesto === g },
    temperatura() { revisar(); return m.sensores.temperatura },
    luz() { revisar(); return m.sensores.luz },
    brujula() { revisar(); return m.sensores.brujula },
    sonido() { revisar(); return m.sensores.sonido },
    aceleracion(eje: Eje) {
      revisar()
      const s = m.sensores
      return eje === 'x' ? s.ax : eje === 'y' ? s.ay : eje === 'z' ? s.az : Math.round(Math.sqrt(s.ax * s.ax + s.ay * s.ay + s.az * s.az))
    },
    tiempo() { revisar(); return m.tiempo() },
    mapear(v: unknown, deMin: unknown, deMax: unknown, aMin: unknown, aMax: unknown) {
      const ancho = num(deMax) - num(deMin)
      const dentro = limitar(num(v), Math.min(num(deMin), num(deMax)), Math.max(num(deMin), num(deMax)))
      return ancho === 0 ? num(aMin) : Math.round(num(aMin) + (dentro - num(deMin)) * (num(aMax) - num(aMin)) / ancho)
    },
    // música
    async tono(frecuencia: unknown, ms: unknown) { revisar(); const f = limitar(num(frecuencia), 30, 5000); m.anotar('tono:' + Math.round(f)); m.sonar(f); try { await pausa(num(ms)) } finally { m.callar() } await pausa(15) },
    async silencio(ms: unknown) { revisar(); m.callar(); await pausa(num(ms)) },
    async melodia(id: string) {
      revisar(); m.anotar('melodia:' + id)
      for (const [f, ms] of MELODIAS[id] || MELODIAS.escala) { m.anotar('tono:' + f); m.sonar(f); try { await pausa(ms) } finally { m.callar() } await pausa(15) }
    },
    // pines y consola
    escribirPin(n: unknown, valor: unknown) { revisar(); const p = pin(n), v = num(valor) ? 1 : 0; m.pinesSalida[p] = v; m.pinesSalida = [...m.pinesSalida]; m.anotar(`pin:${p}:${v}`) },
    leerPin(n: unknown) { revisar(); return m.pinesTocados[pin(n)] ? 1 : 0 },
    escribir(v: unknown) { revisar(); m.consola.push(String(v)); if (m.consola.length > 200) m.consola.splice(0, 50); m.anotar('consola:' + String(v)) },
  }
}
export type ApiMicrobit = ReturnType<typeof crearApi>
