/**
 * Prueba automática del simulador de micro:bit: ejecuta la solución de cada clase con un reloj
 * simulado (sin esperar de verdad), hace de alumno con el guion y comprueba que se logra.
 * También revisa que un programa vacío NO logre la clase y que el código MicroPython se genere.
 */
import { describe, it, expect, beforeAll } from 'vitest'
import { MicrobitMotor, crearApi } from './motor'
import { definirBloquesMicrobit, crearGeneradorJS, crearGeneradorPython, compilarJS, compilarPython, cederEnBucles } from './bloques'
import { MISIONES } from './misiones'
import { columnasDeTexto, ledsDeLetra, ICONOS } from './fuente'

const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor
const ceder = () => new Promise<void>(ok => setImmediate(ok))

/** Reloj simulado: los «dormir» quedan en cola y `avanzar` los despierta en orden. */
class RelojFalso {
  t = 0
  cola: { t: number; ok: () => void }[] = []
  alPaso: (() => void) | null = null
  ahora = () => this.t
  dormir = (ms: number) => new Promise<void>(ok => { this.cola.push({ t: this.t + Math.max(0, ms), ok }) })
  async avanzar(ms: number) {
    const hasta = this.t + ms
    for (;;) {
      await ceder()
      this.alPaso?.()
      this.cola.sort((a, b) => a.t - b.t)
      const sig = this.cola[0]
      if (!sig || sig.t > hasta) break
      this.cola.shift(); this.t = sig.t; sig.ok()
    }
    this.t = hasta
  }
}

let Blockly: any, genJS: any, genPY: any

beforeAll(async () => {
  Blockly = await import('blockly')
  const jsMod: any = await import('blockly/javascript')
  const pyMod: any = await import('blockly/python')
  definirBloquesMicrobit(Blockly)
  genJS = crearGeneradorJS(jsMod); cederEnBucles(genJS, jsMod)
  genPY = crearGeneradorPython(pyMod)
}, 180_000)

async function correr(mision: (typeof MISIONES)[number], programa: unknown) {
  const ws = new Blockly.Workspace()
  Blockly.serialization.workspaces.load(programa, ws)
  const codigo = compilarJS(genJS, ws)
  const python = compilarPython(genPY, ws)
  ws.dispose()
  const motor = new MicrobitMotor(), reloj = new RelojFalso()
  motor.reloj = reloj; motor.silenciado = true
  const errores: string[] = []
  motor.alError = e => errores.push(e)
  let logrado = false
  reloj.alPaso = () => { if (motor.corriendo && mision.logro(motor)) logrado = true }
  const ficha = motor.nuevaEjecucion()
  if (codigo) await new AsyncFunction('api', codigo)(crearApi(motor, ficha))
  void motor.arrancar(ficha)
  await mision.guion!(motor, ms => reloj.avanzar(ms))
  motor.detener()
  await ceder()
  return { logrado, errores, codigo, python, motor }
}

describe('simulador de micro:bit', { timeout: 30_000 }, () => {
  const clases = MISIONES.filter(m => m.id !== 'libre')

  it('cada clase tiene solución y guion', () => {
    for (const m of clases) { expect(m.solucion, m.id).toBeTruthy(); expect(m.guion, m.id).toBeTruthy() }
    expect(new Set(MISIONES.map(m => m.id)).size).toBe(MISIONES.length)
  })

  for (const m of clases) {
    it(`la solución de «${m.titulo}» logra la clase`, async () => {
      const r = await correr(m, m.solucion)
      expect(r.errores).toEqual([])
      expect(r.codigo).toContain('api.')
      expect(r.python).toContain('from microbit import *')
      expect(r.logrado).toBe(true)
    })
    it(`un programa vacío no logra «${m.titulo}»`, async () => {
      const r = await correr(m, { blocks: { languageVersion: 0, blocks: [{ type: 'mb_al_iniciar', x: 0, y: 0 }] } })
      expect(r.logrado).toBe(false)
    })
  }

  it('los bloques sueltos (sin evento) no se ejecutan', () => {
    const ws = new Blockly.Workspace()
    Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [{ type: 'mb_borrar', x: 0, y: 0 }] } }, ws)
    expect(compilarJS(genJS, ws)).toBe('')
    expect(compilarPython(genPY, ws)).toBe('')
  })

  it('detener corta un «por siempre»', async () => {
    const motor = new MicrobitMotor(), reloj = new RelojFalso()
    motor.reloj = reloj; motor.silenciado = true
    const ficha = motor.nuevaEjecucion(), api = crearApi(motor, ficha)
    let vueltas = 0
    api.porSiempre(async () => { vueltas++; await api.pausa(100) })
    void motor.arrancar(ficha)
    await reloj.avanzar(1000)
    motor.detener()
    const antes = vueltas
    await reloj.avanzar(1000)
    expect(antes).toBeGreaterThan(5)
    expect(vueltas).toBe(antes)
  })

  it('A+B no dispara A ni B por separado', () => {
    const motor = new MicrobitMotor()
    motor.nuevaEjecucion()
    motor.presionar('A'); motor.presionar('B'); motor.soltar('A'); motor.soltar('B')
    expect(motor.historial).toEqual(['evento:boton:AB'])
  })

  it('la fuente y los íconos caben en 5×5', () => {
    for (const i of ICONOS) expect(i.dibujo, i.id).toMatch(/^([#.]{5}\/){4}[#.]{5}$/)
    expect(ledsDeLetra('A')).toHaveLength(25)
    expect(columnasDeTexto('HOLA ñ 123').every(c => c.length === 5)).toBe(true)
  })

  it('el programa de cada clase se empaqueta para la placa real (V1 y V2)', { timeout: 240_000 }, async () => {
    const { readFileSync, writeFileSync, mkdirSync } = await import('node:fs')
    const { MicropythonFsHex, microbitBoardId } = await import('@microbit/microbit-fs')
    const { usaSoloV2 } = await import('./carga')
    const v1 = readFileSync('public/microbit/micropython-v1.hex', 'utf8'), v2 = readFileSync('public/microbit/micropython-v2.hex', 'utf8')
    for (const m of clases) {
      const ws = new Blockly.Workspace()
      Blockly.serialization.workspaces.load(m.solucion, ws)
      const python = compilarPython(genPY, ws)
      ws.dispose()
      if (process.env.VOLCAR_PY) { mkdirSync(process.env.VOLCAR_PY, { recursive: true }); writeFileSync(process.env.VOLCAR_PY + '/' + m.id + '.py', python) }
      const hex = new MicropythonFsHex([{ hex: v1, boardId: microbitBoardId.V1 }, { hex: v2, boardId: microbitBoardId.V2 }])
      hex.write('main.py', python)
      expect(hex.read('main.py'), m.id).toBe(python)
      expect(hex.getIntelHex(microbitBoardId.V1).length, m.id).toBeGreaterThan(v1.length - 100)
      expect(hex.getIntelHex(microbitBoardId.V2).length, m.id).toBeGreaterThan(v2.length - 100)
      if (m.id === 'mascota') { expect(usaSoloV2(python)).toContain('el logo táctil'); expect(hex.getUniversalHex().length).toBeGreaterThan(v1.length + v2.length) }
      if (m.id === 'corazon') expect(usaSoloV2(python)).toEqual([])
    }
  })
})
