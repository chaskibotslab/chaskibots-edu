// Robot con control de PlayStation (Bluepad32): el programa REAL del proyecto
// (fixtures/fuentes/rcpsesp32.ino, compilado con la capa del ESP32) recibe las
// tramas que envía el control del laboratorio y maneja el robot.
import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { iniciarRapier } from '../engine/fisica/mundo'
import { SimSincrona } from '../engine/simSincrona'
import { arena } from '../arenas'
import { PREARMADOS } from '../robots/prearmados'
import { autocablear } from '../engine/autocableado'
import { tramaDeDireccion, tramaDeGamepad, tramaMando } from '../ui/taller/ControlRemoto'

const fx = (n: string) => fs.readFileSync(path.join(__dirname, 'fixtures', n), 'utf8')
const pre = PREARMADOS.find(p => p.id === 'rc-ps-esp32')!

/** Corre `seg` segundos enviando la trama 20 veces por segundo, como el control. */
function manejar(sim: SimSincrona, trama: string, seg: number) {
  for (let t = 0; t < seg; t += 0.05) { sim.avr!.serialWrite(trama); sim.correr(0.05) }
}

describe('control de PlayStation en el simulador (Bluepad32)', () => {
  beforeAll(async () => { await iniciarRapier() })

  it('las tramas tienen el formato que lee la capa del ESP32', () => {
    expect(tramaMando({ x: 0, y: 0, rx: 0, ry: 0, freno: 0, acelerador: 0, botones: 0, extra: 0 })).toBe('~8080808000000000;')
    expect(tramaDeDireccion('F', 9, false)).toBe('~8001808000000000;')   // palanca izquierda arriba, a fondo
    expect(tramaDeDireccion('S', 9, true)).toBe('~8080808000000100;')    // quieto, con ✕ presionado
    const g = { axes: [0, -1, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 1 || i === 12, value: i === 7 ? 0.5 : 0 })) }
    expect(tramaDeGamepad(g)).toBe('~8001808000800201;')                 // arriba, R2 a medias, ○ y cruceta arriba
  })

  it('el código de la galería es el del fixture', () => {
    const doc = pre.construir()
    expect(pre.plantillas(doc, autocablear(doc).tabla)[0].codigo).toBe(fx('fuentes/rcpsesp32.ino'))
  })

  it('avanza con la palanca, frena con ○, gira y se detiene solo si el control se desconecta', () => {
    const sim = new SimSincrona(pre.construir(), arena(pre.arena), { hex: fx('rcpsesp32.hex') })
    sim.correr(0.5)
    expect(sim.serial).toContain('modo de enlace')
    expect(sim.robot.pose().velocidad).toBeLessThan(0.02)             // sin control no se mueve

    const x0 = sim.robot.pose().pos.x
    manejar(sim, tramaDeDireccion('F', 9, false), 1.5)
    expect(sim.serial).toContain('Control conectado')
    expect(sim.robot.pose().pos.x - x0).toBeGreaterThan(0.25)         // fue hacia adelante (+x)

    // ○ (botón B) frena aunque la palanca siga adelante
    manejar(sim, tramaMando({ x: 0, y: -1, rx: 0, ry: 0, freno: 0, acelerador: 0, botones: 2, extra: 0 }), 1)
    expect(sim.robot.pose().velocidad).toBeLessThan(0.02)

    // palanca a la derecha: gira sobre su sitio
    const rumbo0 = sim.robot.pose().yaw
    manejar(sim, tramaMando({ x: 1, y: 0, rx: 0, ry: 0, freno: 0, acelerador: 0, botones: 0, extra: 0 }), 1)
    expect(Math.abs(sim.robot.pose().yaw - rumbo0)).toBeGreaterThan(0.3)

    // adelante y, de pronto, el control deja de enviar: a los 1,5 s el robot se detiene
    manejar(sim, tramaDeDireccion('F', 9, false), 0.5)
    expect(sim.robot.pose().velocidad).toBeGreaterThan(0.05)
    sim.correr(3)
    expect(sim.serial).toContain('Control desconectado')
    expect(sim.robot.pose().velocidad).toBeLessThan(0.02)
    sim.liberar()
  }, 300_000)
})
