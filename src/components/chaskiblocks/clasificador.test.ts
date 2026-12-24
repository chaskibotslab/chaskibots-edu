import { describe, expect, it } from 'vitest'
import { readFileSync } from 'fs'
import { Clasificador, Estable } from './clasificador'
import { juntarObjetos, recorte43 } from './ia'
import { leerCara, leerMano, SIN_CARA } from './vision'

/** Huella de prueba: apunta hacia el eje `eje`, con un poco de variación. */
const huella = (eje: number, ruido = 0) => Array.from({ length: 16 }, (_, i) => (i === eje ? 1 : 0) + Math.sin(i * 3 + ruido) * 0.05)
const entrenado = () => { const c = new Clasificador(); for (let k = 0; k < 12; k++) { c.agregar(0, huella(0, k)); c.agregar(1, huella(5, k)) } return c }

describe('ChaskiBlocks IA: clasificador', () => {
  it('reconoce lo que se le enseñó', () => {
    const c = entrenado()
    expect(c.predecir(huella(0, 40), 2)).toMatchObject({ indice: 0, conocido: true })
    expect(c.predecir(huella(5, 40), 2)).toMatchObject({ indice: 1, conocido: true })
  })
  it('dice que no conoce lo que no se parece a ningún ejemplo', () => {
    expect(entrenado().predecir(huella(11, 3), 2)!.conocido).toBe(false)
  })
  it('acepta un objeto parecido aunque los ejemplos se grabaran casi idénticos', () => {
    const c = new Clasificador()
    for (let k = 0; k < 20; k++) { c.agregar(0, huella(0, k / 100)); c.agregar(1, huella(5, k / 100)) }
    const otro = huella(0, 2); otro[8] = 1.5
    expect(c.predecir(otro, 2)).toMatchObject({ indice: 0, conocido: true })
  })
  it('una clase con muchos más ejemplos no gana por cantidad', () => {
    const c = new Clasificador()
    for (let k = 0; k < 80; k++) c.agregar(0, huella(0, k))
    for (let k = 0; k < 4; k++) c.agregar(1, huella(5, k))
    expect(c.predecir(huella(5, 9), 2)!.indice).toBe(1)
  })
  it('se guarda en texto y vuelve igual', () => {
    const c = entrenado(), d = new Clasificador()
    d.importar(JSON.parse(JSON.stringify(c.exportar())))
    expect(d.cuentas(2)).toEqual([12, 12])
    expect(d.predecir(huella(5, 40), 2)!.confianzas[1]).toBeCloseTo(c.predecir(huella(5, 40), 2)!.confianzas[1], 1)
  })
  it('abre los entrenamientos guardados con la versión anterior', () => {
    const c = new Clasificador()
    c.importarViejo({ 0: { forma: [2, 16], valores: [...huella(0, 1), ...huella(0, 2)] }, 1: { forma: [1, 16], valores: huella(5, 1) } })
    expect(c.cuentas(2)).toEqual([2, 1])
    expect(c.predecir(huella(5, 3), 2)!.indice).toBe(1)
  })
  it('el modelo de reciclaje carga, tiene sus cuatro clases y sobrevive al guardado', () => {
    const datos = JSON.parse(readFileSync('public/modelos-ia/reciclaje.json', 'utf8'))
    const c = new Clasificador()
    c.importar(datos)
    expect(c.cuentas(4).every(n => n > 300)).toBe(true)
    expect(JSON.stringify(c.exportar()).length).toBeLessThan(400_000)
    const d = new Clasificador()
    d.importar(JSON.parse(JSON.stringify(c.exportar())))
    const h = Array.from({ length: 1280 }, (_, i) => Math.sin(i))
    expect(d.predecir(h, 4)!.confianzas).toEqual(c.predecir(h, 4)!.confianzas)
    expect(c.predecir(h, 4)!.conocido).toBe(false)
  })
})

describe('ChaskiBlocks IA: cámara estable', () => {
  it('promedia los últimos cuadros', () => {
    const e = new Estable(2)
    e.sumar([1, 0])
    expect(e.sumar([0, 1])).toEqual([0.5, 0.5])
    expect(e.sumar([0, 1])).toEqual([0, 1])
  })
  it('recorta la cámara sin aplastarla', () => {
    expect(recorte43(640, 480)).toEqual([0, 0, 640, 480])
    expect(recorte43(1280, 720)).toEqual([160, 0, 960, 720])
  })
  it('un objeto no desaparece por un cuadro perdido, y no se cuenta doble al moverse', () => {
    const o = (x: number, t: number) => ({ clase: 'person', x, y: 0, ancho: 100, alto: 200, seguridad: 80, t })
    const a = juntarObjetos([], [o(0, 0)], 0)
    expect(juntarObjetos(a, [], 300)).toHaveLength(1)
    expect(juntarObjetos(a, [], 900)).toHaveLength(0)
    expect(juntarObjetos(a, [o(20, 100)], 100)).toHaveLength(1)
    expect(juntarObjetos(a, [o(20, 100), o(200, 100)], 100)).toHaveLength(2)
  })
})

describe('ChaskiBlocks IA: manos y cara', () => {
  /** Mano con la palma en el origen; cada dedo se estira o se dobla. */
  const mano = (d: boolean[]) => {
    const p = Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 }))
    ;[1, 5, 9, 13, 17].forEach((base, k) => {
      const x = (k - 2) * 0.02
      for (let j = 0; j < 4; j++) p[base + j] = { x: k === 0 ? -0.04 - (d[0] ? j : Math.min(j, 1)) * 0.02 + (d[0] ? 0 : Math.max(0, j - 1) * 0.02) : x, y: k === 0 ? 0.03 : 0.08 + (d[k] ? j : j < 2 ? j : 2 - j) * 0.025, z: 0 }
    })
    return p
  }
  it('cuenta los dedos y reconoce los gestos', () => {
    expect(leerMano(mano([false, false, false, false, false]))).toEqual({ dedos: 0, gesto: 'puno' })
    expect(leerMano(mano([true, true, true, true, true]))).toEqual({ dedos: 5, gesto: 'abierta' })
    expect(leerMano(mano([false, true, true, false, false]))).toEqual({ dedos: 2, gesto: 'paz' })
    expect(leerMano(undefined)).toEqual({ dedos: 0, gesto: '' })
  })
  it('un guiño no cuenta como ojos cerrados', () => {
    const e = (l: number, r: number) => [{ categoryName: 'eyeBlinkLeft', score: l }, { categoryName: 'eyeBlinkRight', score: r }]
    expect(leerCara(e(0.9, 0.1), SIN_CARA).ojos_cerrados).toBe(10)
    expect(leerCara(e(0.9, 0.8), SIN_CARA).ojos_cerrados).toBe(80)
    expect(leerCara([], SIN_CARA).visible).toBe(false)
  })
})
