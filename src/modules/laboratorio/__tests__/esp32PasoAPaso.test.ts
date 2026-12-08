// «ESP32 paso a paso»: cada proyecto de la ruta corre su programa REAL en el
// ESP32 simulado (capa ESP32 sobre ATmega2560). Los .hex se compilaron con
// arduino-cli a partir de fixtures/fuentes/esp32*.ino con la capa delante.
import { describe, expect, it, beforeAll } from 'vitest'
import fs from 'fs'
import path from 'path'
import { iniciarRapier } from '../engine/fisica/mundo'
import { SimSincrona } from '../engine/simSincrona'
import { mesaElectronica } from '../arenas'
import { verificar } from '../engine/verificacion'
import { encimadas } from '../engine/ensamblaje'
import { infoPlaca } from '../engine/placa'
import { grupoDe, ordenEnGrupo } from '../robots/clasificacion'
import { PREARMADOS } from '../robots/prearmados'
import {
  PROYECTOS_ESP32, construirEsp32Estacionamiento, construirEsp32LedPlaca, construirEsp32LuzNocturna, construirEsp32Multitarea,
  construirEsp32Perilla, construirEsp32PrimerLed, construirEsp32Pulsador, construirEsp32Respira, construirEsp32Rgb,
  construirEsp32Semaforo, construirEsp32Servo, construirEsp32Timbre, construirEsp32Wifi,
} from '../robots/circuitosEsp32'
import type { RobotDoc } from '../robots/doc'

const hex = (n: string) => fs.readFileSync(path.join(__dirname, 'fixtures', `${n}.hex`), 'utf8')
const fuente = (n: string) => fs.readFileSync(path.join(__dirname, 'fixtures', 'fuentes', `${n}.ino`), 'utf8').replace(/\r/g, '')
const idDe = (doc: RobotDoc, piezaId: string) => doc.piezas.filter(p => p.pieza === piezaId).map(p => p.id)
const brillo = (s: SimSincrona, id: string, canal = 0) => s.ultimas?.circuito?.leds[id]?.[canal] ?? 0
const sim = (doc: RobotDoc, n: string) => new SimSincrona(doc, mesaElectronica(), { hex: hex(n) })
const suena = (s: SimSincrona) => s.ultimas?.circuito?.sonidos[0]?.freq ?? 0

describe('ESP32 paso a paso: la ruta en la galería', () => {
  it('son 13 proyectos de electrónica, en orden, de inicial a avanzado', () => {
    expect(PROYECTOS_ESP32).toHaveLength(13)
    const niveles = PROYECTOS_ESP32.map(p => p.dificultad)
    expect(niveles.slice(0, 4).every(n => n === 'inicial')).toBe(true)
    expect(niveles.slice(-4).every(n => n === 'avanzado')).toBe(true)
    PROYECTOS_ESP32.forEach((p, i) => {
      expect(p.categoria).toBe('electronica')
      expect(grupoDe(p.id), p.id).toBe('ESP32 paso a paso')
      expect(ordenEnGrupo(p.id), p.id).toBe(i)
      expect(p.nombre).toContain(`· ${i + 1} ·`)
      expect(PREARMADOS.some(x => x.id === p.id), p.id).toBe(true)
    })
  })

  it('todos usan el ESP32, quedan bien cableados y sin piezas encimadas', () => {
    for (const p of PROYECTOS_ESP32) {
      const doc = p.construir()
      expect(infoPlaca(doc).placa, p.id).toBe('esp32')
      expect(verificar(doc).map(x => x.texto), p.id).toEqual([])
      expect(encimadas(doc), p.id).toEqual([])
    }
  })

  it('el programa de cada proyecto es el que se compiló para las pruebas', () => {
    for (const p of PROYECTOS_ESP32) expect(p.construir().programa.cpp.replace(/\r/g, ''), p.id).toBe(fuente(p.id.replace(/-/g, '')))
  })

  it('ninguna pieza con señal hacia el ESP32 se alimenta con 5 V (solo el servo va a VIN)', () => {
    for (const p of PROYECTOS_ESP32) {
      const doc = p.construir()
      const aVin = doc.cables.filter(c => [c.de, c.a].some(([inst, pin]) => inst === 'placa' && pin === 'VIN'))
      for (const c of aVin) {
        const otra = c.de[0] === 'placa' ? c.a[0] : c.de[0]
        expect(doc.piezas.find(x => x.id === otra)?.pieza, p.id).toBe('sg90')
      }
    }
  })
})

describe('ESP32 paso a paso: cada programa en el ESP32 simulado', () => {
  beforeAll(async () => { await iniciarRapier() })

  it('1 · el LED de la placa (GPIO 2) parpadea cada medio segundo', () => {
    const s = sim(construirEsp32LedPlaca(), 'esp32ledplaca')
    s.correr(0.25)
    expect(s.ultimoPaso?.pins.GPIO2?.level).toBe(1)
    s.correr(0.5)
    expect(s.ultimoPaso?.pins.GPIO2?.level).toBe(0)
    s.correr(0.5)
    expect(s.ultimoPaso?.pins.GPIO2?.level).toBe(1)
    s.liberar()
  }, 120_000)

  it('2 · el LED del GPIO 25 se enciende y se apaga', () => {
    const doc = construirEsp32PrimerLed()
    const s = sim(doc, 'esp32primerled')
    const led = idDe(doc, 'led-rojo')[0]
    s.correr(0.25)
    expect(brillo(s, led)).toBeGreaterThan(0.3)
    expect(s.ultimas?.circuito?.quemados).toEqual([])
    s.correr(0.5)
    expect(brillo(s, led)).toBe(0)
    s.liberar()
  }, 120_000)

  it('3 · semáforo: verde 3 s, amarillo 1 s, rojo 3 s', () => {
    const doc = construirEsp32Semaforo()
    const s = sim(doc, 'esp32semaforo')
    const [rojo, amarillo, verde] = ['led-rojo', 'led-amarillo', 'led-verde'].map(c => idDe(doc, c)[0])
    const luces = () => [rojo, amarillo, verde].map(id => brillo(s, id) > 0.3)
    s.correr(1.5)
    expect(luces()).toEqual([false, false, true])
    s.correr(2)       // t = 3,5 s
    expect(luces()).toEqual([false, true, false])
    s.correr(1.5)     // t = 5 s
    expect(luces()).toEqual([true, false, false])
    s.correr(3)       // t = 8 s: otra vez verde
    expect(luces()).toEqual([false, false, true])
    s.liberar()
  }, 240_000)

  it('4 · el LED sigue al pulsador; con el reto «interruptor», cada clic lo cambia', () => {
    const doc = construirEsp32Pulsador()
    const led = idDe(doc, 'led-rojo')[0], boton = idDe(doc, 'pulsador')[0]
    const s = sim(doc, 'esp32pulsador')
    s.correr(0.2)
    expect(brillo(s, led)).toBe(0)
    s.controles.botones[boton] = true
    s.correr(0.2)
    expect(brillo(s, led)).toBeGreaterThan(0.3)
    s.controles.botones[boton] = false
    s.correr(0.2)
    expect(brillo(s, led)).toBe(0)
    s.liberar()

    const r = sim(doc, 'esp32interruptor')
    const clic = () => { r.controles.botones[boton] = true; r.correr(0.15); r.controles.botones[boton] = false; r.correr(0.15) }
    r.correr(0.2)
    clic()
    expect(brillo(r, led)).toBeGreaterThan(0.3)
    expect(r.serial).toContain('Encendido')
    clic()
    expect(brillo(r, led)).toBe(0)
    expect(r.serial).toContain('Apagado')
    r.liberar()
  }, 240_000)

  it('5 · el brillo sube y baja con ledcWrite', () => {
    const doc = construirEsp32Respira()
    const s = sim(doc, 'esp32respira')
    const duty = () => s.ultimoPaso?.pins.GPIO25?.duty ?? 0
    const muestras: number[] = []
    for (let i = 0; i < 22; i++) { s.correr(0.1); muestras.push(duty()) }   // un ciclo dura ≈ 2,1 s
    expect(Math.max(...muestras)).toBeGreaterThan(0.9)
    expect(Math.min(...muestras)).toBeLessThan(0.1)
    const pico = muestras.indexOf(Math.max(...muestras))
    expect(muestras[pico - 3]).toBeLessThan(muestras[pico])     // venía subiendo
    expect(muestras[pico + 3]).toBeLessThan(muestras[pico])     // y después baja
    s.liberar()
  }, 240_000)

  it('6 · la perilla (12 bits, a 3V3) regula el brillo', () => {
    const doc = construirEsp32Perilla()
    const s = sim(doc, 'esp32perilla')
    const led = idDe(doc, 'led-verde')[0], pt = idDe(doc, 'potenciometro-10k')[0]
    const lectura = () => Number(s.serial.match(/Perilla: (\d+)/g)!.at(-1)!.slice(9))
    s.controles.perillas[pt] = 1
    s.correr(0.5)
    const lleno = brillo(s, led)
    expect(lectura()).toBeGreaterThan(4000)
    s.controles.perillas[pt] = 0.25
    s.correr(0.5)
    expect(lectura()).toBeGreaterThan(800)
    expect(lectura()).toBeLessThan(1300)
    expect(brillo(s, led)).toBeLessThan(lleno * 0.6)
    s.controles.perillas[pt] = 0
    s.correr(0.5)
    expect(brillo(s, led)).toBeLessThan(0.02)
    s.liberar()
  }, 240_000)

  it('7 · luz nocturna: a oscuras se enciende, con luz se apaga', () => {
    const doc = construirEsp32LuzNocturna()
    const s = sim(doc, 'esp32luznocturna')
    const led = idDe(doc, 'led-blanco')[0], ldr = idDe(doc, 'ldr')[0]
    s.controles.perillas[ldr] = 1
    s.correr(0.6)
    expect(brillo(s, led)).toBe(0)
    s.controles.perillas[ldr] = 0
    s.correr(0.6)
    expect(brillo(s, led)).toBeGreaterThan(0.3)
    s.liberar()
  }, 240_000)

  it('8 · LED RGB: rojo, verde, azul y amarillo', () => {
    const doc = construirEsp32Rgb()
    const s = sim(doc, 'esp32rgb')
    const l = idDe(doc, 'led-rgb')[0]
    const color = () => [0, 1, 2].map(c => brillo(s, l, c) > 0.3)
    s.correr(0.4)
    expect(color()).toEqual([true, false, false])
    s.correr(0.8)
    expect(color()).toEqual([false, true, false])
    s.correr(0.8)
    expect(color()).toEqual([false, false, true])
    s.correr(0.8)
    expect(color()).toEqual([true, true, false])
    s.liberar()
  }, 240_000)

  it('9 · timbre: en silencio hasta presionar; después suenan las cuatro notas', () => {
    const doc = construirEsp32Timbre()
    const s = sim(doc, 'esp32timbre')
    const boton = idDe(doc, 'pulsador')[0]
    s.correr(0.3)
    expect(suena(s)).toBe(0)
    s.controles.botones[boton] = true
    s.correr(0.1)
    s.controles.botones[boton] = false
    const notas: number[] = [suena(s)]
    for (let i = 0; i < 3; i++) { s.correr(0.22); notas.push(suena(s)) }
    const esperadas = [523, 659, 784, 1047]
    notas.forEach((f, i) => { expect(f, `nota ${i}`).toBeGreaterThan(esperadas[i] * 0.95); expect(f, `nota ${i}`).toBeLessThan(esperadas[i] * 1.05) })
    s.correr(0.5)
    expect(suena(s)).toBe(0)
    s.liberar()
  }, 240_000)

  it('10 · multitarea: dos ritmos distintos y el botón responde al instante', () => {
    const doc = construirEsp32Multitarea()
    const s = sim(doc, 'esp32multitarea')
    const deBoton = idDe(doc, 'led-verde')[0]
    const boton = idDe(doc, 'pulsador')[0]
    // Se cuenta con el nivel del pin (el brillo es un promedio y a mitad de un cambio da valores intermedios).
    const nivel = (gpio: string) => s.ultimoPaso?.pins[gpio]?.level ?? 0
    let cambiosRapido = 0, cambiosLento = 0
    let antesR = 0, antesL = 0
    for (let i = 0; i < 80; i++) {           // 4 s en pasos de 50 ms
      s.correr(0.05)
      const r = nivel('GPIO25'), l = nivel('GPIO26')
      if (r !== antesR) cambiosRapido++
      if (l !== antesL) cambiosLento++
      antesR = r; antesL = l
    }
    expect(cambiosRapido).toBeGreaterThanOrEqual(18)   // cada 200 ms
    expect(cambiosRapido).toBeLessThanOrEqual(21)
    expect(cambiosLento).toBeGreaterThanOrEqual(3)     // cada 1000 ms
    expect(cambiosLento).toBeLessThanOrEqual(4)
    expect(brillo(s, deBoton)).toBe(0)
    s.controles.botones[boton] = true
    s.correr(0.05)
    expect(brillo(s, deBoton)).toBeGreaterThan(0.3)    // sin esperar a ningún delay
    s.controles.botones[boton] = false
    s.correr(0.05)
    s.controles.botones[boton] = true
    s.correr(0.05)
    expect(brillo(s, deBoton)).toBe(0)
    s.liberar()
  }, 240_000)

  it('11 · la perilla lleva el servo de 0° a 180°', () => {
    const doc = construirEsp32Servo()
    const s = sim(doc, 'esp32servo')
    const pt = idDe(doc, 'potenciometro-10k')[0], servo = idDe(doc, 'sg90')[0]
    const angulo = () => s.robot.servos.get(servo)!.angulo
    s.controles.perillas[pt] = 0
    s.correr(1.2)
    expect(angulo()).toBeLessThan(8)
    s.controles.perillas[pt] = 0.5
    s.correr(1.2)
    expect(angulo()).toBeGreaterThan(80)
    expect(angulo()).toBeLessThan(100)
    s.controles.perillas[pt] = 1
    s.correr(1.2)
    expect(angulo()).toBeGreaterThan(170)
    s.liberar()
  }, 240_000)

  it('12 · estacionamiento: lejos verde, cerca amarillo con pitidos, muy cerca rojo', () => {
    const doc = construirEsp32Estacionamiento()
    const s = sim(doc, 'esp32estacionamiento')
    const [rojo, amarillo, verde] = ['led-rojo', 'led-amarillo', 'led-verde'].map(c => idDe(doc, c)[0])
    const luces = () => [rojo, amarillo, verde].map(id => brillo(s, id) > 0.3)
    const ultima = () => Number(s.serial.match(/Distancia: (\d+)/g)!.at(-1)!.slice(11))
    s.controles.mano = null
    s.correr(0.8)
    expect(luces()).toEqual([false, false, true])
    expect(suena(s)).toBe(0)
    s.controles.mano = 18
    s.correr(0.8)
    expect(Math.abs(ultima() - 18)).toBeLessThanOrEqual(2)
    expect(luces()).toEqual([false, true, false])
    s.controles.mano = 5
    s.correr(0.8)
    expect(Math.abs(ultima() - 5)).toBeLessThanOrEqual(2)
    expect(luces()).toEqual([true, false, false])
    expect(suena(s)).toBeGreaterThan(900)
    s.liberar()
  }, 240_000)

  it('13 · luces por WiFi: cada visita cambia su luz y /0 apaga todo', () => {
    const doc = construirEsp32Wifi()
    const s = sim(doc, 'esp32wifiluces')
    const [sala, cocina, cuarto] = ['led-rojo', 'led-amarillo', 'led-verde'].map(c => idDe(doc, c)[0])
    const luces = () => [sala, cocina, cuarto].map(id => brillo(s, id) > 0.3)
    s.correr(0.5)
    expect(s.serial).toContain('192.168.4.1')
    expect(luces()).toEqual([false, false, false])
    s.avr!.serialWrite('1')
    s.correr(0.3)
    expect(luces()).toEqual([true, false, false])
    s.avr!.serialWrite('3')
    s.correr(0.3)
    expect(luces()).toEqual([true, false, true])
    s.avr!.serialWrite('1')
    s.correr(0.3)
    expect(luces()).toEqual([false, false, true])
    expect(s.serial).toContain('Cuarto: ON')
    s.avr!.serialWrite('2')
    s.avr!.serialWrite('0')
    s.correr(0.3)
    expect(luces()).toEqual([false, false, false])
    s.liberar()
  }, 240_000)
})
