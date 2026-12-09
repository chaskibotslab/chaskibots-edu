// Bloques por íconos de EV3: las soluciones de las clases que se pueden escribir con íconos
// logran su actividad igual que con los bloques de texto.
import { describe, expect, it } from 'vitest'
import { LegoMotor } from './engine'
import { crearApiEV3 } from './apiEV3'
import { crearTapete } from './tapete'
import { GUIAS } from './guiasEV3'
import { MISIONES_EV3 } from './misionesEV3'
import { codigoIconosEV3, desdeBloquesEV3 } from './iconosEV3'
import { crearIcono } from './iconos/nucleo'

const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor
const ceder = () => new Promise<void>(ok => setImmediate(ok))

async function lograda(id: string, codigo: string): Promise<boolean> {
  const m = MISIONES_EV3.find(x => x.id === id)!
  const motor = new LegoMotor()
  motor.lineas = GUIAS.find(g => g.id === m.robot)?.lineas || [0]
  // sin lienzo (pruebas fuera del navegador) el piso es blanco: las clases de color se prueban aparte
  try { const t = crearTapete(m.tapete); motor.leerColorEn = t.color; motor.leerLuzEn = t.luz } catch { motor.leerColorEn = () => 'blanco'; motor.leerLuzEn = () => 100 }
  motor.cargar(m.tapete)
  const token = motor.nuevaEjecucion()
  let logrado = false, terminado = false
  motor.alPaso = () => { if (m.logro(motor)) { logrado = true; motor.detener() } else if (motor.caido) motor.detener() }
  new AsyncFunction('api', codigo)(crearApiEV3(motor, token)).catch(() => { /* detenido */ }).finally(() => { terminado = true })
  while (motor.activo && !terminado && motor.tiempo < 150) { motor.tick(); await ceder() }
  if (motor.activo) { motor.vL = motor.vR = 0; if (m.logro(motor)) logrado = true; motor.detener() }
  return logrado
}

describe('EV3 por íconos', () => {
  it('la potencia se fija una vez y vale para los bloques siguientes', () => {
    const c = codigoIconosEV3([crearIcono('potencia', 30), crearIcono('avanzar', 2), crearIcono('girar_izq', 90)])
    expect(c).toContain('let _pot = 50;')
    expect(c).toContain('_pot = 30;')
    expect(c).toContain('await api.avanzar(_pot, "rot", 2);')
    expect(c).toContain('await api.girar(-90);')
    expect(codigoIconosEV3([])).toBe('')
  })

  it('las soluciones que caben en íconos logran su actividad', async () => {
    const conSolucion = MISIONES_EV3.filter(m => m.id !== 'libre' && m.solucion)
    const convertibles = conSolucion.map(m => ({ m, iconos: desdeBloquesEV3(m.solucion) })).filter(x => x.iconos)
    const fallan: string[] = []
    for (const { m, iconos } of convertibles) {
      if (iconos!.some(i => i.tipo === 'espera_color')) continue // necesita el dibujo del piso
      if (!(await lograda(m.id, codigoIconosEV3(iconos!)))) fallan.push(m.id)
    }
    console.log(`íconos EV3: ${convertibles.length} de ${conSolucion.length} soluciones se pueden ver con íconos`)
    expect(convertibles.length).toBeGreaterThan(5)
    expect(fallan).toEqual([])
  }, 600_000)
})
