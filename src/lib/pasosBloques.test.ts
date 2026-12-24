import { afterEach, describe, expect, it, vi } from 'vitest'
import * as Blockly from 'blockly'
import * as jsMod from 'blockly/javascript'
import { MS_LENTO, PasosBloques, conPasos, masInternos } from './pasosBloques'
import { LegoMotor } from '@/components/lego/engine'
import { crearApiEV3 } from '@/components/lego/apiEV3'
import { definirBloquesEV3, crearGeneradorEV3 } from '@/components/lego/bloquesEV3'
import { MISIONES_EV3 } from '@/components/lego/misionesEV3'
import { codigoIconosEV3 } from '@/components/lego/iconosEV3'
import { crearIcono, FIN, REPETIR } from '@/components/lego/iconos/nucleo'
import { WeDoMotor } from '@/components/lego/wedo/engineWeDo'
import { crearApiWeDo } from '@/components/lego/wedo/apiWeDo'
import { definirBloquesWeDo, crearGeneradorWeDo } from '@/components/lego/wedo/bloquesWeDo'
import { MISIONES_W } from '@/components/lego/wedo/misionesWeDo'
import { MicrobitMotor, crearApi } from '@/components/microbit/motor'
import { definirBloquesMicrobit, crearGeneradorJS, cederEnBucles, compilarJS } from '@/components/microbit/bloques'
import { MISIONES } from '@/components/microbit/misiones'

const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor
const ceder = () => new Promise<void>(ok => setImmediate(ok))
definirBloquesEV3(Blockly); definirBloquesWeDo(Blockly); definirBloquesMicrobit(Blockly)

function codigoDe(gen: any, programa: any, pasos: boolean): string {
  const ws = new Blockly.Workspace()
  try {
    Blockly.serialization.workspaces.load(programa, ws)
    const compilar = () => gen.workspaceToCode(ws) as string
    return pasos ? conPasos(gen, compilar) : compilar()
  } finally { ws.dispose() }
}

/** Corre un programa hasta el final (o `maxSeg` segundos simulados), pulsando «Siguiente» si hace falta. */
async function correr(motor: LegoMotor | WeDoMotor, api: any, codigo: string, maxSeg = 12) {
  let fin = false, cuentaMax = 0, error = ''
  new AsyncFunction('api', codigo)(api).catch((e: any) => { if (e?.name !== 'Detenido') error = String(e) }).finally(() => { fin = true })
  await ceder()
  while (!fin && motor.tiempo < maxSeg) {
    if (motor.pasos.enPausa) { const t = motor.tiempo; motor.tick(); expect(motor.tiempo).toBe(t); motor.pasos.siguiente() } else motor.tick()
    cuentaMax = Math.max(cuentaMax, motor.pasos.cuenta)
    await ceder()
  }
  return { error, cuentaMax }
}

afterEach(() => { vi.useRealTimers() })

describe('ritmo del programa', () => {
  it('normal no espera; lento espera un momento; paso a paso espera a «Siguiente»', async () => {
    vi.useFakeTimers()
    const p = new PasosBloques()
    expect(p.entrar('a')).toBeUndefined()
    expect(p.activos()).toEqual(['a'])
    p.salir('a'); vi.advanceTimersByTime(1000)
    expect(p.activos()).toEqual([])

    p.ritmo = 'lento'
    const listo = vi.fn()
    void Promise.resolve(p.entrar('b')).then(listo)
    await vi.advanceTimersByTimeAsync(MS_LENTO - 10); expect(listo).not.toHaveBeenCalled(); expect(p.enPausa).toBe(true)
    await vi.advanceTimersByTimeAsync(20); expect(listo).toHaveBeenCalled(); expect(p.enPausa).toBe(false)

    p.ritmo = 'pasos'
    const paso = vi.fn()
    void Promise.resolve(p.entrar('c')).then(paso)
    await vi.advanceTimersByTimeAsync(60_000); expect(paso).not.toHaveBeenCalled(); expect(p.esperando).toEqual(['c'])
    p.siguiente(); await vi.advanceTimersByTimeAsync(0); expect(paso).toHaveBeenCalled()
  })

  it('el código que ve el alumno no lleva los avisos', () => {
    const gen = crearGeneradorEV3(jsMod)
    const m = MISIONES_EV3.find(x => x.solucion)!
    const antes = codigoDe(gen, m.solucion, false)
    expect(codigoDe(gen, m.solucion, true)).toContain('await api.paso(')
    expect(codigoDe(gen, m.solucion, false)).toBe(antes)
    expect(antes).not.toContain('api.paso')
  })

  it('solo resalta el bloque de más adentro', () => {
    const ws = new Blockly.Workspace()
    Blockly.serialization.workspaces.load({ blocks: { blocks: [{ type: 'ev3_por_siempre', id: 'fuera', inputs: { DO: { block: { type: 'ev3_parar', id: 'dentro' } } } }] } } as any, ws)
    expect(masInternos(ws, ['fuera', 'dentro', 'no-existe']).map(b => b.id)).toEqual(['dentro'])
    expect(masInternos(ws, ['fuera']).map(b => b.id)).toEqual(['fuera'])
    ws.dispose()
  })
})

describe('el paso a paso no cambia el resultado', () => {
  it('EV3: el robot termina en el mismo punto', async () => {
    const gen = crearGeneradorEV3(jsMod)
    for (const m of MISIONES_EV3.filter(x => x.solucion)) {
      const fines = []
      for (const modo of ['original', 'normal', 'pasos'] as const) {
        const motor = new LegoMotor()
        motor.cargar(m.tapete)
        if (modo === 'pasos') motor.pasos.ritmo = 'pasos'
        const r = await correr(motor, crearApiEV3(motor, motor.nuevaEjecucion()), codigoDe(gen, m.solucion, modo !== 'original'), 6)
        expect(r.error, m.id).toBe('')
        if (modo !== 'original') expect(r.cuentaMax, m.id).toBeGreaterThan(0)
        fines.push([motor.x, motor.z, motor.ang].map(n => n.toFixed(3)).join())
        motor.detener()
      }
      expect(fines[1], m.id).toBe(fines[0])
      expect(fines[2], m.id).toBe(fines[0])
    }
  }, 60_000)

  it('WeDo: el modelo termina igual', async () => {
    const gen = crearGeneradorWeDo(jsMod)
    for (const m of MISIONES_W.filter(x => x.solucion)) {
      const fines = []
      for (const modo of ['original', 'pasos'] as const) {
        const motor = new WeDoMotor()
        motor.cargar(m.mundo)
        if (modo === 'pasos') motor.pasos.ritmo = 'pasos'
        const r = await correr(motor, crearApiWeDo(motor, motor.nuevaEjecucion()), codigoDe(gen, m.solucion, modo === 'pasos'), 6)
        expect(r.error, m.id).toBe('')
        fines.push([motor.x, motor.giro, motor.luz, motor.sonidos].join())
        motor.detener()
      }
      expect(fines[1], m.id).toBe(fines[0])
    }
  }, 60_000)

  it('íconos: cada bloque avisa, también dentro de «repetir»', async () => {
    const programa = [crearIcono(REPETIR, 3), crearIcono('avanzar', 0.2), crearIcono('girar_der', 30), crearIcono(FIN, 0), crearIcono('parar', 0)]
    const motor = new LegoMotor()
    motor.cargar(MISIONES_EV3[0].tapete); motor.pasos.ritmo = 'pasos'
    const r = await correr(motor, crearApiEV3(motor, motor.nuevaEjecucion()), codigoIconosEV3(programa, true))
    expect(r).toEqual({ error: '', cuentaMax: 7 })
  })

  it('detener mientras espera termina el programa sin ejecutar el bloque', async () => {
    const motor = new LegoMotor()
    motor.cargar(MISIONES_EV3[0].tapete); motor.pasos.ritmo = 'pasos'
    const api = crearApiEV3(motor, motor.nuevaEjecucion())
    const p = new AsyncFunction('api', codigoIconosEV3([crearIcono('encender', 0)], true))(api)
    await ceder(); motor.detener()
    await expect(p).rejects.toMatchObject({ name: 'Detenido' })
    expect(motor.vL).toBe(0)
  })

  it('micro:bit: todas las soluciones compilan con avisos y los eventos no cuentan como paso', async () => {
    const gen = crearGeneradorJS(jsMod); cederEnBucles(gen, jsMod)
    for (const m of MISIONES.filter(x => x.solucion)) {
      const ws = new Blockly.Workspace()
      Blockly.serialization.workspaces.load(m.solucion as any, ws)
      const codigo = conPasos(gen, () => compilarJS(gen, ws))
      ws.dispose()
      const motor = new MicrobitMotor()
      motor.silenciado = true; motor.pasos.ritmo = 'pasos'
      // registrar los eventos no espera a nadie
      await new AsyncFunction('api', codigo)(crearApi(motor, motor.nuevaEjecucion()))
      expect(motor.pasos.cuenta, m.id).toBe(0)
      motor.detener()
    }
  })
})
