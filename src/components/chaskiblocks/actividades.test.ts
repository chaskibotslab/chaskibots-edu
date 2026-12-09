import { describe, expect, it } from 'vitest'
import * as Blockly from 'blockly'
import * as jsMod from 'blockly/javascript'
import { ACTIVIDADES } from './actividades'
import { definirBloques, crearGenerador, dinamicos, BLOQUES_SOMBRERO } from './bloques'

definirBloques(Blockly)
const gen = crearGenerador(jsMod)

describe('ChaskiBlocks IA: actividades', () => {
  it('hay actividades de todos los niveles y los ids no se repiten', () => {
    expect(new Set(ACTIVIDADES.map(a => a.id)).size).toBe(ACTIVIDADES.length)
    for (const nivel of ['Inicial', 'Intermedio', 'Avanzado']) expect(ACTIVIDADES.filter(a => a.nivel === nivel).length, nivel).toBeGreaterThan(2)
    expect(ACTIVIDADES.filter(a => a.nivel === 'Avanzado').length).toBeGreaterThanOrEqual(10)
  })

  for (const a of ACTIVIDADES) {
    it(`la solución de «${a.titulo}» se arma con bloques válidos y genera programa`, () => {
      const p = a.solucion()
      dinamicos.sprites = p.sprites.map(s => s.nombre)
      dinamicos.clases = p.clases
      expect(a.pasos.length).toBeGreaterThan(2)
      for (const s of p.sprites) {
        const ws = new Blockly.Workspace()
        try {
          Blockly.serialization.workspaces.load({ blocks: s.bloques, variables: p.variables || [] } as any, ws)
          const todos = ws.getAllBlocks(false)
          expect(todos.length, s.nombre).toBeGreaterThan(0)
          // Ningún hueco obligatorio vacío y ningún menú con un valor que no existe
          for (const b of todos) {
            for (const entrada of b.inputList) {
              if (entrada.connection && entrada.type === 1) expect(entrada.connection.targetBlock(), `${s.nombre}: ${b.type}.${entrada.name}`).toBeTruthy()
              for (const campo of entrada.fieldRow) {
                if (campo instanceof Blockly.FieldDropdown) {
                  const opciones = campo.getOptions(false).map(o => o[1])
                  expect(opciones, `${s.nombre}: ${b.type}.${campo.name}`).toContain(campo.getValue())
                }
              }
            }
          }
          // Las variables usadas están declaradas en el proyecto
          const declaradas = (p.variables || []).map((x: any) => x.id)
          for (const x of ws.getVariableMap().getAllVariables()) expect(declaradas, `${s.nombre}: variable ${x.getName()}`).toContain(x.getId())
          for (const b of ws.getTopBlocks(false)) expect(BLOQUES_SOMBRERO, `${s.nombre}: guion suelto`).toContain(b.type)
          gen.init(ws)
          for (const b of ws.getTopBlocks(false)) expect(String(gen.blockToCode(b)).length).toBeGreaterThan(0)
        } finally { ws.dispose() }
      }
    })
  }
})
