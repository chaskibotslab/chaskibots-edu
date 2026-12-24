/**
 * API que usan los bloques compilados de WeDo 2.0. Cada método cambia las salidas del
 * hub simulado (y, si hay un hub real conectado por Bluetooth, `motor.alSalida` las reenvía).
 */
import { Detenido, WeDoMotor, type Inclinacion } from './engineWeDo'

/** Sonidos: cada uno es una serie de notas [frecuencia en Hz (0 = silencio), milisegundos]. */
export const SONIDOS: Record<string, { nombre: string; notas: [number, number][] }> = {
  pitido: { nombre: 'pitido', notas: [[880, 180]] },
  doble: { nombre: 'doble pitido', notas: [[988, 120], [0, 60], [988, 120]] },
  sirena: { nombre: 'sirena', notas: [[660, 220], [880, 220], [660, 220], [880, 220]] },
  acierto: { nombre: 'acierto', notas: [[523, 110], [659, 110], [784, 110], [1047, 240]] },
  error: { nombre: 'error', notas: [[330, 200], [220, 320]] },
  campana: { nombre: 'campana', notas: [[1319, 140], [1047, 300]] },
  laser: { nombre: 'láser', notas: [[1500, 60], [1200, 60], [900, 60], [600, 60], [300, 90]] },
  robot: { nombre: 'voz de robot', notas: [[440, 90], [554, 90], [392, 90], [622, 90], [466, 140]] },
}
const DURACION = (id: string) => (SONIDOS[id]?.notas || []).reduce((s, [, ms]) => s + ms, 0)

const NOTAS: Record<string, number> = { do: 262, re: 294, mi: 330, fa: 349, sol: 392, la: 440, si: 494, do2: 523 }

export function crearApiWeDo(motor: WeDoMotor, token: number) {
  const vivo = () => motor.vivo(token)
  const pausa = (ms: number) => motor.pausa(token, ms)
  const num = (v: unknown, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d }
  const salida = () => motor.alSalida()
  const apagar = () => { motor.encendido = false; salida() }

  return {
    // ---- motor ----
    motorEncender: () => { motor.encendido = true; salida() },
    motorApagar: apagar,
    motorPor: async (seg: unknown) => {
      motor.encendido = true; salida()
      await motor.pausa(token, Math.max(0, num(seg)) * 1000, apagar)
    },
    potencia: (p: unknown) => { motor.potencia = Math.max(0, Math.min(10, Math.round(num(p, 10)))); salida() },
    sentido: (s: string) => {
      motor.sentido = s === 'invertir' ? (motor.sentido === 1 ? -1 : 1) : s === 'otro' ? -1 : 1
      salida()
    },

    // ---- luz, sonido y pantalla ----
    luz: (n: unknown) => { motor.luz = Math.max(0, Math.min(10, Math.round(num(n)))); motor.lucesUsadas.add(motor.luz); salida() },
    sonido: async (id: string) => {
      motor.sonidos++
      motor.alSonido(id)
      await pausa(DURACION(id))
    },
    nota: async (nota: string, seg: unknown) => {
      const ms = Math.max(0, num(seg, 0.5)) * 1000
      motor.sonidos++
      motor.alTono(NOTAS[nota] || 440, ms)
      await pausa(ms)
    },
    mostrar: (v: unknown) => { motor.pantalla = String(v ?? '') },

    // ---- control ----
    esperar: (seg: unknown) => pausa(num(seg) * 1000),
    tick: () => pausa(0),
    hasta: (cond: () => unknown) => motor.hasta(token, () => !!cond()),
    vivo,
    paso: async (id: string) => { await motor.pasos.entrar(id); if (!vivo()) throw new Detenido() },
    fin: (id: string) => motor.pasos.salir(id),

    // ---- sensores ----
    distancia: () => motor.distancia(),
    cerca: (n: unknown) => motor.distancia() <= num(n, 5),
    inclinado: (lado: Inclinacion) => motor.inclinacion() === lado,
    inclinacion: () => motor.inclinacion(),
    tiempo: () => Math.round(motor.tiempo * 10) / 10,
  }
}

export type ApiWeDo = ReturnType<typeof crearApiWeDo>
