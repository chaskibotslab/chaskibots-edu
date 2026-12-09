import { describe, expect, it } from 'vitest'
import { ACTIVIDADES, proyectoInicial, proyectoNuevo } from './actividades'
import { BIBLIOTECA, tieneDibujo } from './dibujos'

describe('ChaskiBlocks IA: dibujos de los personajes', () => {
  it('toda la biblioteca tiene dibujo propio y no repite personajes', () => {
    const todos = BIBLIOTECA.flatMap(g => g.items)
    expect(todos.filter(([e]) => !tieneDibujo(e)).map(([, n]) => n)).toEqual([])
    expect(new Set(todos.map(([e]) => e)).size).toBe(todos.length)
  })

  it('ningún personaje de las actividades se queda como emoji', () => {
    const proyectos = [proyectoNuevo(), ...ACTIVIDADES.flatMap(a => [a.solucion(), proyectoInicial(a)])]
    const sinDibujo = proyectos.flatMap(p => p.sprites.flatMap(s => s.disfraces.filter(d => !tieneDibujo(d)).map(d => `${p.nombre}: ${s.nombre} ${d}`)))
    expect(sinDibujo).toEqual([])
  })
})
