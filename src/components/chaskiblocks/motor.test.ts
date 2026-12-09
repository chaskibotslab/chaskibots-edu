import { describe, expect, it } from 'vitest'
import * as Blockly from 'blockly'
import * as jsMod from 'blockly/javascript'
import { ACTIVIDADES } from './actividades'
import { definirBloques, crearGenerador, dinamicos, BLOQUES_SOMBRERO } from './bloques'
import { Motor, type Proyecto, type ScriptCompilado } from './motor'

definirBloques(Blockly)
const gen = crearGenerador(jsMod)
const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor
const dormir = (ms: number) => new Promise(ok => setTimeout(ok, ms))

/** Lo mismo que hace el editor al pulsar Iniciar. */
function compilar(p: Proyecto): ScriptCompilado[] {
  const scripts: ScriptCompilado[] = []
  dinamicos.sprites = p.sprites.map(s => s.nombre)
  dinamicos.clases = p.clases
  for (const s of p.sprites) {
    const ws = new Blockly.Workspace()
    try {
      Blockly.serialization.workspaces.load({ blocks: s.bloques, variables: p.variables || [] } as any, ws)
      gen.init(ws)
      const partes = ws.getTopBlocks(true).filter(b => BLOQUES_SOMBRERO.includes(b.type)).map(b => {
        const c = gen.blockToCode(b)
        return { tipo: b.type, arg: String(b.getFieldValue('K') ?? b.getFieldValue('M') ?? b.getFieldValue('C') ?? ''), cuerpo: Array.isArray(c) ? c[0] : c }
      })
      const previo = gen.finish('')
      for (const x of partes) scripts.push({ spriteId: s.id, tipo: x.tipo, arg: x.arg, fn: new AsyncFunction('api', 'V', `${previo}\n${x.cuerpo}`) })
    } finally { ws.dispose() }
  }
  return scripts
}

function preparar(id: string) {
  const p = ACTIVIDADES.find(a => a.id === id)!.solucion()
  const ia: any = { clase: '', seguridad: 0, objetos: [], cuerpo: {}, oido: '', dedos: 0, gesto: '', camara: 'apagada', dejarDeEscuchar() { /* sin micrófono */ } }
  const motor = new Motor(ia)
  const errores: string[] = []
  motor.alError = e => errores.push(e)
  motor.sprites = p.sprites
  for (const v of p.variables || []) motor.V[v.name] = 0
  return { p, motor, ia, errores, iniciar: () => motor.iniciar(compilar(p)) }
}

describe('ChaskiBlocks IA: motor', () => {
  it('clones: los meteoritos nacen, caen, suman puntos y se eliminan solos', async () => {
    const { motor, errores, iniciar } = preparar('meteoritos')
    iniciar()
    await dormir(2500)
    expect(errores).toEqual([])
    expect(motor.clones.length).toBeGreaterThanOrEqual(2)
    expect(motor.clones.every(c => c.visible && c.nombre === 'Meteorito' && c.y <= 170)).toBe(true)
    expect(new Set(motor.clones.map(c => c.id)).size).toBe(motor.clones.length)
    expect(motor.sprites.length).toBe(2) // los clones no se mezclan con los personajes del proyecto
    await dormir(2500)
    expect(Number(motor.V.puntos) + (3 - Number(motor.V.vidas))).toBeGreaterThanOrEqual(1) // alguno ya llegó al suelo o chocó
    expect(motor.clones.length).toBeLessThan(12) // los que terminan se eliminan
    motor.detener()
    expect(motor.clones.length).toBe(0)
    expect(errores).toEqual([])
  }, 15000)

  it('listas: anota lo que se le dicta y lo recorre', async () => {
    const { motor, errores, iniciar } = preparar('compras')
    iniciar()
    for (const r of ['pan', 'leche', 'huevos', 'fin']) {
      for (let i = 0; i < 100 && !motor.pregunta; i++) await dormir(20)
      expect(motor.pregunta, `pregunta antes de «${r}»`).toBeTruthy()
      motor.pregunta!.responder(r)
      await dormir(250)
    }
    expect(motor.listas.compras).toEqual(['pan', 'leche', 'huevos'])
    await dormir(600)
    expect(motor.efimero('s1').dice).toBe('1. pan')
    motor.detener()
    expect(errores).toEqual([])
  }, 15000)

  it('operadores nuevos, efectos y datos de otro personaje', async () => {
    const { motor, p, errores } = preparar('pong')
    const vistos: any[] = []
    const fn = new AsyncFunction('api', 'V', `
      V.r = [api.resto(7, 2), api.resto(-1, 5), api.funcion("abs", -4), api.funcion("sqrt", 81), api.letra(2, "robot"), api.de("x", "Rival"), api.de("tam", "Jugador")];
      api.efecto("transp", 250); api.capa("frente");`)
    motor.iniciar([{ spriteId: p.sprites[0].id, tipo: 'ev_bandera', arg: '', fn }])
    await dormir(100)
    vistos.push(motor.V.r)
    expect(vistos[0]).toEqual([1, 4, 4, 9, 'o', 200, 90])
    expect(p.sprites[0].efectos).toEqual({ transp: 100 })
    expect(p.sprites[0].capa).toBe(1)
    motor.detener()
    expect(errores).toEqual([])
  })
})
