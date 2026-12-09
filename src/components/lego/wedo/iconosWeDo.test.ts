// Bloques por íconos de WeDo: las soluciones de las clases que se pueden escribir con íconos
// logran su actividad igual que con los bloques de texto.
import { describe, expect, it } from 'vitest'
import { WeDoMotor } from './engineWeDo'
import { crearApiWeDo } from './apiWeDo'
import { MISIONES_W } from './misionesWeDo'
import { codigoIconos, desdeBloques } from './iconosWeDo'
import { crearIcono as nuevoIcono, niveles } from '../iconos/nucleo'

const AsyncFunction = Object.getPrototypeOf(async function () { /* molde */ }).constructor
const ceder = () => new Promise<void>(ok => setImmediate(ok))

async function lograda(id: string, codigo: string): Promise<boolean> {
  const m = MISIONES_W.find(x => x.id === id)!
  const motor = new WeDoMotor()
  motor.cargar(m.mundo)
  motor.auto = true
  const token = motor.nuevaEjecucion()
  let logrado = false, terminado = false
  motor.alPaso = () => { if (m.logro(motor)) { logrado = true; motor.detener() } }
  ;(async () => {
    await new AsyncFunction('api', codigo)(crearApiWeDo(motor, token))
    if (motor.vivo(token)) { motor.encendido = false; if (m.duracion && motor.tiempo < m.duracion) await motor.pausa(token, (m.duracion - motor.tiempo) * 1000 + 200) }
  })().catch(() => { /* detenido */ }).finally(() => { terminado = true })
  while (motor.activo && !terminado && motor.tiempo < 60) { motor.tick(); await ceder() }
  if (motor.activo) { motor.encendido = false; if (m.logro(motor)) logrado = true; motor.detener() }
  return logrado
}

describe('WeDo por íconos', () => {
  it('escribe el código de un programa con repetir', () => {
    const p = [nuevoIcono('potencia', 5), nuevoIcono('repetir', 2), nuevoIcono('motor_por', 1), nuevoIcono('luz', 9), nuevoIcono('fin', 0), nuevoIcono('motor_off', 0)]
    expect(niveles(p)).toEqual([0, 0, 1, 1, 0, 0])
    const c = codigoIconos(p)
    expect(c).toContain('api.potencia(5);')
    expect(c).toContain('for (let _i0 = 0; _i0 < 2 && api.vivo(); _i0++) {')
    expect(c).toContain('  await api.motorPor(1);')
    expect(c.trim().endsWith('api.motorApagar();')).toBe(true)
    // un repetir sin fin se cierra solo y un fin suelto no rompe nada
    expect(() => new AsyncFunction('api', codigoIconos([nuevoIcono('fin', 0), nuevoIcono('repetir', 0), nuevoIcono('esperar', 1)]))).not.toThrow()
  })

  it('las soluciones que caben en íconos logran su actividad', async () => {
    const convertibles = MISIONES_W.filter(m => m.solucion).map(m => ({ m, iconos: desdeBloques(m.solucion) })).filter(x => x.iconos)
    const fallan: string[] = []
    for (const { m, iconos } of convertibles) if (!(await lograda(m.id, codigoIconos(iconos!)))) fallan.push(m.id)
    console.log(`íconos: ${convertibles.length} de ${MISIONES_W.filter(m => m.solucion).length} soluciones se pueden ver con íconos`)
    expect(convertibles.length).toBeGreaterThan(10)
    expect(fallan).toEqual([])
  }, 300_000)
})
