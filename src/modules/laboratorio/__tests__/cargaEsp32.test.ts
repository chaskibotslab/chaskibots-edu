// Cargar a un ESP32 real: lo que se puede comprobar sin la placa — el MD5 con
// el que se verifica lo grabado, y la preparación de las partes del compilador.
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { bytesDeBase64, esEsp32Clasico, md5, prepararPartes } from '../carga/esp32'
import { ErrorCarga } from '../carga/protocolos'

const b64 = (bytes: number[]) => Buffer.from(bytes).toString('base64')

describe('MD5 de la carga al ESP32', () => {
  it('da los valores conocidos', () => {
    expect(md5(new Uint8Array(0))).toBe('d41d8cd98f00b204e9800998ecf8427e')
    expect(md5(new TextEncoder().encode('abc'))).toBe('900150983cd24fb0d6963f7d28e17f72')
    expect(md5(new TextEncoder().encode('The quick brown fox jumps over the lazy dog'))).toBe('9e107d9d372bb6826bd81d3542a419d6')
  })

  it('coincide con el de Node en todos los tamaños cerca de los bordes de bloque y en un programa grande', () => {
    let semilla = 12345
    const azar = () => (semilla = (semilla * 1103515245 + 12345) & 0x7fffffff) & 0xff
    for (const n of [1, 55, 56, 57, 63, 64, 65, 119, 120, 121, 127, 128, 129, 1000, 4096, 300_001]) {
      const datos = Uint8Array.from({ length: n }, azar)
      expect(md5(datos), `tamaño ${n}`).toBe(createHash('md5').update(datos).digest('hex'))
    }
  })
})

describe('partes del programa del ESP32', () => {
  it('las ordena por dirección y decodifica el base64', () => {
    const r = prepararPartes([
      { direccion: 0x10000, datos: b64([1, 2, 3]) },
      { direccion: 0x1000, datos: b64([0xe9, 0, 255]) },
      { direccion: 0x8000, datos: b64([0xaa, 0x50]) },
    ])
    expect(r.map(p => p.address)).toEqual([0x1000, 0x8000, 0x10000])
    expect(Array.from(r[0].data)).toEqual([0xe9, 0, 255])
    expect(Array.from(bytesDeBase64(b64([0, 128, 255])))).toEqual([0, 128, 255])
  })

  it('rechaza respuestas vacías, partes vacías o que se enciman', () => {
    expect(() => prepararPartes([])).toThrow(ErrorCarga)
    expect(() => prepararPartes(undefined as never)).toThrow(ErrorCarga)
    expect(() => prepararPartes([{ direccion: 0x1000, datos: '' }])).toThrow(ErrorCarga)
    expect(() => prepararPartes([{ direccion: 0x1000, datos: b64(new Array(0x8000).fill(1)) }, { direccion: 0x8000, datos: b64([1]) }])).toThrow(ErrorCarga)
  })

  it('solo acepta el ESP32 clásico', () => {
    expect(esEsp32Clasico('ESP32')).toBe(true)
    expect(esEsp32Clasico('ESP32 ')).toBe(true)
    for (const otro of ['ESP32-S3', 'ESP32-C3', 'ESP32-S2', 'ESP32C3', 'ESP8266', '']) expect(esEsp32Clasico(otro), otro).toBe(false)
  })
})
