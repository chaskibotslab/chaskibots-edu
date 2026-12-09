import { describe, expect, it } from 'vitest'
import { tieneIcono } from './IconoEmoji'
import { CURSOS as CURSOS_MB, MISIONES as MISIONES_MB } from './microbit/misiones'
import * as ev3 from './lego/misionesEV3'
import * as wedo from './lego/wedo/misionesWeDo'
import * as kit from './lego/wedo/kitWeDo'
import * as guiasEv3 from './lego/guiasEV3'

/** Reúne todos los valores «emoji» que haya en los datos de un módulo. */
function emojis(dato: unknown, fuera = new Set<string>(), visto = new Set<unknown>()): Set<string> {
  if (!dato || typeof dato !== 'object' || visto.has(dato)) return fuera
  visto.add(dato)
  for (const [k, v] of Object.entries(dato as Record<string, unknown>)) {
    if (k === 'emoji' && typeof v === 'string') fuera.add(v)
    else if (typeof v === 'object') emojis(v, fuera, visto)
  }
  return fuera
}

describe('iconos de los simuladores', () => {
  it('cada emoji guardado en misiones, cursos y piezas tiene su icono dibujado', () => {
    const todos = emojis({ CURSOS_MB, MISIONES_MB, ev3, wedo, kit, guiasEv3 })
    expect(todos.size).toBeGreaterThan(40)
    expect([...todos].filter(e => !tieneIcono(e))).toEqual([])
  })
})
