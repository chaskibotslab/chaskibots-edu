import { describe, expect, it } from 'vitest'
import { pieza } from '../catalogo/piezas'
import { leerFlujo, planFlujo, senalesDe, valorPin, type EstadoFlujo } from '../engine/flujo'
import type { PinReport } from '../engine/avrRunner'
import { construirSeguidor, PREARMADOS } from '../robots/prearmados'
import type { RobotDoc } from '../robots/doc'

const pin = (mode: PinReport['mode'], duty = 0): PinReport => ({ mode, duty, level: duty > 0.5 ? 1 : 0, freqHz: 0, pulsoUs: 0 })
const estado = (e: Partial<EstadoFlujo> = {}): EstadoFlujo => ({ encendido: true, pines: {}, lecturas: [], circuito: null, motores: {}, ...e })
const tipo = (d: RobotDoc, inst: string) => pieza(d.piezas.find(p => p.id === inst)!.pieza).comportamiento.tipo
/** De dónde sale lo que circula por el cable i, según el signo. */
const origen = (d: RobotDoc, i: number, v: number) => (v > 0 ? d.cables[i].de : d.cables[i].a)

describe('corriente en los cables', () => {
  it('clasifica todos los proyectos sin romperse y sin energía no circula nada', () => {
    for (const p of PREARMADOS) {
      const plan = planFlujo(p.construir())
      expect(plan.length, p.id).toBeGreaterThanOrEqual(0)
      for (const f of plan) if (f) expect(Math.abs(leerFlujo(f, estado({ encendido: false }))), p.id).toBe(0)
    }
  })

  it('la energía sale de la batería y la tierra vuelve a ella', () => {
    const d = construirSeguidor()
    planFlujo(d).forEach((f, i) => {
      if (!f || !['energia', 'tierra'].includes(f.tipo)) return
      const bat = [d.cables[i].de, d.cables[i].a].find(x => tipo(d, x[0]) === 'bateria')
      if (!bat) return
      const sale = tipo(d, origen(d, i, leerFlujo(f, estado()))[0]) === 'bateria'
      expect(sale).toBe(f.tipo === 'energia')
    })
  })

  it('al invertir el motor se invierte la corriente, y sus dos cables van en sentidos opuestos', () => {
    const d = construirSeguidor()
    const plan = planFlujo(d)
    const i = plan.findIndex(f => f?.tipo === 'motor')
    const m = plan[i]!.motor!
    const par = plan.map((f, k) => ({ f, k })).filter(x => x.f?.motor === m)
    expect(par).toHaveLength(2)
    const adelante = estado({ motores: { [m]: 5 } }), atras = estado({ motores: { [m]: -5 } })
    const llega = (k: number, e: EstadoFlujo) => tipo(d, origen(d, k, leerFlujo(plan[k]!, e))[0]) === 'puente-h'
    expect(llega(par[0].k, adelante)).not.toBe(llega(par[1].k, adelante))
    expect(leerFlujo(plan[i]!, adelante)).toBeCloseTo(-leerFlujo(plan[i]!, atras))
    expect(Math.abs(leerFlujo(plan[i]!, estado()))).toBe(0)
  })

  it('una salida va de la placa a la pieza; un sensor, de la pieza a la placa', () => {
    const d = construirSeguidor()
    planFlujo(d).forEach((f, i) => {
      if (f?.tipo !== 'senal') return
      const sale = leerFlujo(f, estado({ pines: { [f.pin!]: pin('output', 0.8) } }))
      expect(tipo(d, origen(d, i, sale)[0])).toBe('mcu')
      expect(Math.abs(sale)).toBeCloseTo(0.8)
      const entra = leerFlujo(f, estado({
        pines: { [f.pin!]: pin('input') },
        lecturas: [{ tipo: 'linea', instancia: 'x', reflectancia: 0, digital: true, adc: null, pinDigital: f.pin!, pinAnalogico: null }],
      }))
      expect(tipo(d, origen(d, i, entra)[0])).not.toBe('mcu')
    })
  })

  it('el cable a tierra de un LED solo lleva corriente cuando el LED brilla', () => {
    const conLed = PREARMADOS.map(p => p.construir()).filter(d => d.piezas.some(p => pieza(p.pieza).comportamiento.tipo === 'led'))
    expect(conLed.length).toBeGreaterThan(0)
    for (const d of conLed) for (const f of planFlujo(d)) {
      if (!f?.componentes) continue
      const circuito = (b: number) => ({ leds: Object.fromEntries(f.componentes!.map(i => [i, [b]])), quemados: [], sonidos: [], digital: {}, entradas: {}, analog: {}, avisos: [], apagada: false })
      expect(Math.abs(leerFlujo(f, estado({ circuito: circuito(0) })))).toBe(0)
      expect(Math.abs(leerFlujo(f, estado({ circuito: circuito(1) })))).toBe(1)
    }
  })

  it('por un pulsador solo pasa corriente al presionarlo, y va del pin a tierra', () => {
    let vistos = 0
    for (const p of PREARMADOS) {
      const d = p.construir()
      planFlujo(d).forEach((f, i) => {
        if (!f?.boton) return
        vistos++
        const pines = f.pin ? { [f.pin]: pin('input_pullup') } : {}
        expect(Math.abs(leerFlujo(f, estado({ pines }))), p.id).toBe(0)
        const v = leerFlujo(f, estado({ pines, botones: { [f.boton]: true } }))
        expect(v, p.id).not.toBe(0)
        if (f.tipo === 'tierra') expect(tipo(d, origen(d, i, v)[0]), p.id).toBe('pulsador')
      })
    }
    expect(vistos).toBeGreaterThan(0)
  })

  it('el gráfico usa la escala de cada placa y nombra la pieza', () => {
    const circuito = { leds: {}, quemados: [], sonidos: [], digital: {}, entradas: {}, analog: { GPIO34: 3.3 }, avisos: [], apagada: false }
    expect(valorPin('GPIO34', { pines: { GPIO34: pin('input') }, lecturas: [], circuito, vLogica: 3.3 })).toBe(1)
    const s = senalesDe(construirSeguidor())
    expect(s.length).toBeGreaterThan(4)
    for (const x of s) expect(x.nombre).not.toBe('')
  })
})
