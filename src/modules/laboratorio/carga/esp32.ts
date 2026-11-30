// Cargar un programa a un ESP32 REAL por el cable USB.
//
// El ESP32 no usa el bootloader de Arduino: su chip trae de fábrica un
// «cargador» en ROM que habla el protocolo de esptool. Aquí se usa esptool-js
// (de Espressif, Apache-2.0) sobre Web Serial. El compilador devuelve las 4
// partes que van en la memoria (bootloader, particiones, boot_app0 y el
// programa), cada una con su dirección.
//
// esptool-js se importa solo al cargar: no pesa en la página del laboratorio.

import { ErrorCarga, type Avance } from './protocolos'
import type { PuertoUsb } from './puertoSerie'

/** Una parte de la memoria del ESP32, como la devuelve el compilador. */
export interface ParteEsp32 { direccion: number; datos: string /* base64 */ }

const VELOCIDAD = 460800 // rápida y estable con los chips USB CP2102 y CH340

/** MD5 en hexadecimal: el ESP32 calcula el suyo de lo grabado y se comparan (así se verifica la carga). */
export function md5(datos: Uint8Array): string {
  const K = new Uint32Array(64)
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]
  const n = datos.length
  const largo = (((n + 8) >> 6) + 1) << 6
  const m = new Uint8Array(largo)
  m.set(datos)
  m[n] = 0x80
  const v = new DataView(m.buffer)
  v.setUint32(largo - 8, (n << 3) >>> 0, true)
  v.setUint32(largo - 4, Math.floor(n / 0x20000000), true)
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476
  for (let off = 0; off < largo; off += 64) {
    let A = a0, B = b0, C = c0, D = d0
    for (let i = 0; i < 64; i++) {
      let F: number, g: number
      if (i < 16) { F = (B & C) | (~B & D); g = i }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16 }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16 }
      else { F = C ^ (B | ~D); g = (7 * i) % 16 }
      F = (F + A + K[i] + v.getUint32(off + g * 4, true)) >>> 0
      A = D; D = C; C = B
      const s = S[(i >> 4) * 4 + (i & 3)]
      B = (B + ((F << s) | (F >>> (32 - s)))) >>> 0
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0
  }
  const salida = new Uint8Array(16)
  const vs = new DataView(salida.buffer)
  vs.setUint32(0, a0, true); vs.setUint32(4, b0, true); vs.setUint32(8, c0, true); vs.setUint32(12, d0, true)
  return Array.from(salida, b => b.toString(16).padStart(2, '0')).join('')
}

export function bytesDeBase64(b64: string): Uint8Array {
  const txt = atob(b64)
  const r = new Uint8Array(txt.length)
  for (let i = 0; i < txt.length; i++) r[i] = txt.charCodeAt(i)
  return r
}

/** Convierte lo que devuelve el compilador en los trozos a grabar, ordenados y sin encimarse. */
export function prepararPartes(partes: ParteEsp32[]): { data: Uint8Array; address: number }[] {
  if (!Array.isArray(partes) || !partes.length) throw new ErrorCarga('hex')
  const r = partes.map(p => ({ data: bytesDeBase64(p.datos), address: p.direccion })).sort((a, b) => a.address - b.address)
  for (let i = 0; i < r.length; i++) {
    if (!Number.isInteger(r[i].address) || r[i].address < 0 || !r[i].data.length) throw new ErrorCarga('hex')
    if (i && r[i - 1].address + r[i - 1].data.length > r[i].address) throw new ErrorCarga('hex')
  }
  return r
}

/** El chip que contestó, ¿es un ESP32 «clásico» (WROOM, DevKit)? Los S2, S3, C3… se graban distinto. */
export const esEsp32Clasico = (chip: string) => /^ESP32(?![-A-Za-z0-9])/.test(chip.trim())

/**
 * Graba las partes en el ESP32 conectado a `usb` (el puerto debe estar cerrado),
 * comprueba lo escrito con MD5 y reinicia la placa para que arranque el programa.
 */
export async function cargarEnEsp32(usb: PuertoUsb, partes: ParteEsp32[], avance?: Avance): Promise<{ bytes: number; chip: string }> {
  const trozos = prepararPartes(partes)
  const total = trozos.reduce((s, t) => s + t.data.length, 0)
  const { ESPLoader, Transport } = await import('esptool-js')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const transporte = new Transport(usb as any, false)
  const mudo = { clean() {}, writeLine() {}, write() {} }
  const cargador = new ESPLoader({ transport: transporte, baudrate: VELOCIDAD, romBaudrate: 115200, terminal: mudo })
  try {
    let chip: string
    try {
      await cargador.main() // reinicia la placa en modo de carga y detecta el chip
      chip = cargador.chip?.CHIP_NAME ?? ''
    } catch (e) {
      if (e instanceof DOMException) throw e // el puerto no se pudo abrir (otro programa lo usa)
      throw new ErrorCarga('sin-respuesta', e instanceof Error ? e.message : undefined)
    }
    if (!esEsp32Clasico(chip)) throw new ErrorCarga('placa-distinta', chip)
    const antes = trozos.map((_, i) => trozos.slice(0, i).reduce((s, t) => s + t.data.length, 0))
    try {
      await cargador.writeFlash({
        fileArray: trozos,
        flashMode: 'keep', flashFreq: 'keep', flashSize: 'keep',
        eraseAll: false,
        compress: true,
        calculateMD5Hash: md5,
        reportProgress: (i, escrito, de) => avance?.('escribiendo', antes[i] + (de ? (escrito / de) * trozos[i].data.length : 0), total),
      })
    } catch (e) {
      const texto = e instanceof Error ? e.message : ''
      throw new ErrorCarga(/MD5/i.test(texto) ? 'verificacion' : 'protocolo', texto)
    }
    await cargador.after('hard_reset') // arranca el programa nuevo
    return { bytes: total, chip }
  } finally {
    try { await transporte.disconnect() } catch { /* ya estaba cerrado */ }
  }
}
