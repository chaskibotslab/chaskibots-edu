// Qué circula por cada cable mientras el robot funciona (vista «Corriente» de
// Probar y gráfico de señales). Es una lectura del estado que ya calcula la
// simulación —pines, sensores, voltaje de los motores, brillo de los LED—, no
// un segundo cálculo eléctrico: dice si por el cable pasa algo, hacia dónde y
// con cuánta fuerza en proporción al máximo.

import { pieza } from '../catalogo/piezas'
import type { PinDef, PiezaDef } from '../catalogo/tipos'
import type { RobotDoc } from '../robots/doc'
import type { PinReport } from './avrRunner'
import type { EstadoCircuito } from './circuito'
import type { LecturaSensor } from './paso'
import { nets } from './plan'
import { datosPlaca } from './placa'

export type TipoFlujo = 'energia' | 'tierra' | 'motor' | 'senal' | 'componente'

/** Colores de la vista «Corriente»: los usan la escena y su leyenda. */
export const COLORES_FLUJO: Record<TipoFlujo, string> = {
  energia: '#ff3b30', tierra: '#5b6b85', motor: '#ff9500', senal: '#0a84ff', componente: '#ff9500',
}

export interface CableFlujo {
  tipo: TipoFlujo
  /** 1 = la corriente o la señal va de `cable.de` a `cable.a` cuando el valor es positivo. */
  sentido: 1 | -1
  /** Pin de la placa que manda o lee (señal y componentes). */
  pin?: string
  /** Motor al que llega (potencia del driver). */
  motor?: string
  /** LED o buzzer por el que pasa la corriente (componentes de la protoboard). */
  componentes?: string[]
  /** Pulsador que cierra el paso: sin presionarlo no circula nada. */
  boton?: string
}

export interface EstadoFlujo {
  encendido: boolean
  pines: Record<string, PinReport>
  lecturas: LecturaSensor[]
  circuito: EstadoCircuito | null
  /** Voltaje de cada motor. */
  motores: Record<string, number>
  /** Pulsadores presionados. */
  botones?: Record<string, boolean>
  /** Voltaje de los pines de la placa (5 V o 3,3 V). */
  vLogica?: number
}

const clave = (inst: string, pin: string) => `${inst}.${pin}`
interface Punta { inst: string; def: PiezaDef; pin: PinDef }

/** Qué tan cerca está de la fuente: la energía va del número mayor al menor y vuelve al revés. */
function cercania(p: Punta): number {
  const c = p.def.comportamiento
  if (c.tipo === 'bateria') return 5
  if (c.tipo === 'puente-h') return 4
  if (c.tipo === 'mcu') return 3
  if (c.tipo === 'protoboard') return 2
  return 1
}

const esTierra = (p: Punta) => p.pin.tipo === 'gnd'
  || (p.def.comportamiento.tipo === 'protoboard' && p.pin.nombre.startsWith('-'))
  || (p.def.comportamiento.tipo === 'bateria' && p.pin.nombre === '-')

export function planFlujo(doc: RobotDoc): (CableFlujo | null)[] {
  const red = nets(doc)
  const puntas = new Map<string, Punta>()
  const porNet = new Map<string, Punta[]>()
  for (const i of doc.piezas) {
    const def = pieza(i.pieza)
    for (const pin of def.pines) {
      const p = { inst: i.id, def, pin }
      puntas.set(clave(i.id, pin.nombre), p)
      const n = red.get(clave(i.id, pin.nombre))
      if (n) porNet.set(n, [...(porNet.get(n) ?? []), p])
    }
  }
  const esFuente = (p: Punta) => {
    const c = p.def.comportamiento
    if (c.tipo === 'mcu') return datosPlaca(c.placa).fuentes[p.pin.nombre] !== undefined
    if (c.tipo === 'bateria') return p.pin.nombre === '+'
    if (c.tipo === 'protoboard') return p.pin.nombre.startsWith('+')
    return c.tipo === 'puente-h' && p.pin.nombre === c.alim.salida5v
  }

  /** Por un LED, su resistencia o un pulsador solo pasa corriente cuando el componente trabaja, no siempre. */
  const depende = (p: Punta): Pick<CableFlujo, 'componentes' | 'boton'> | null => {
    const t = p.def.comportamiento.tipo
    if (t === 'led' || t === 'led-rgb' || t === 'buzzer') return { componentes: [p.inst] }
    if (t === 'pulsador') return { boton: p.inst }
    if (t !== 'resistencia') return null
    const otra = red.get(clave(p.inst, p.pin.nombre === '1' ? '2' : '1'))
    const leds = (otra ? porNet.get(otra) ?? [] : []).filter(x => ['led', 'led-rgb', 'buzzer'].includes(x.def.comportamiento.tipo)).map(x => x.inst)
    return leds.length ? { componentes: leds } : null
  }

  return doc.cables.map(cable => {
    const de = puntas.get(clave(...cable.de)), a = puntas.get(clave(...cable.a))
    if (!de || !a) return null
    const todos = porNet.get(red.get(clave(...cable.de)) ?? '') ?? [de, a]
    const haciaFuente: 1 | -1 = cercania(a) >= cercania(de) ? 1 : -1

    if (todos.some(esTierra)) return { tipo: 'tierra', sentido: haciaFuente, ...(depende(de) ?? depende(a)) }

    // Salida del driver: el sentido depende de para qué lado gira el motor.
    const motor = [de, a].find(p => p.def.comportamiento.tipo === 'motor-dc')
    if (motor) {
      const vaAlMotor = motor === a ? 1 : -1
      return { tipo: 'motor', motor: motor.inst, sentido: (motor.pin.nombre === 'M+' ? vaAlMotor : -vaAlMotor) as 1 | -1 }
    }
    if (todos.some(esFuente)) return { tipo: 'energia', sentido: -haciaFuente as 1 | -1, ...(depende(de) ?? depende(a)) }

    // Señal: sale de la placa. Si el pin es una entrada, `leerFlujo` la da vuelta.
    const enPlaca = todos.find(p => p.def.comportamiento.tipo === 'mcu')
    if (enPlaca) {
      const sale: 1 | -1 = de === enPlaca || (a !== enPlaca && haciaFuente === -1) ? 1 : -1
      const boton = [de, a].find(p => p.def.comportamiento.tipo === 'pulsador')
      if (!boton) return { tipo: 'senal', pin: enPlaca.pin.nombre, sentido: sale }
      // Suelto no circula nada, aunque el pin se lea en ALTO por su pull-up. Presionado,
      // la corriente va del pin a tierra; si el otro lado va a 5 V, entra al pin.
      const otro = red.get(clave(boton.inst, boton.pin.nombre === '1' ? '2' : '1'))
      const aFuente = (otro ? porNet.get(otro) ?? [] : []).some(esFuente)
      return { tipo: 'senal', pin: enPlaca.pin.nombre, boton: boton.inst, sentido: (aFuente ? -sale : sale) as 1 | -1 }
    }

    // Entre dos componentes (LED con su resistencia): manda lo que pase por el LED.
    const componentes = todos.filter(p => ['led', 'led-rgb', 'buzzer'].includes(p.def.comportamiento.tipo)).map(p => p.inst)
    if (!componentes.length) return null
    const salePorDe = componentes.includes(de.inst) && (de.pin.nombre === 'K' || de.pin.nombre === '-')
    const entraPorA = componentes.includes(a.inst) && (a.pin.nombre === 'A' || a.pin.nombre === '+' || /^[RGB]$/.test(a.pin.nombre))
    return { tipo: 'componente', componentes, sentido: salePorDe || entraPorA ? 1 : -1 }
  })
}

const acotar = (v: number) => Math.max(0, Math.min(1, v))

/** Valor 0–1 que un sensor o componente le entrega a un pin de entrada (null = nada lo mueve). */
export function valorEntrada(pin: string, e: Pick<EstadoFlujo, 'lecturas' | 'circuito' | 'vLogica'>): number | null {
  for (const l of e.lecturas) {
    if (l.tipo === 'linea') {
      if (l.pinAnalogico === pin && l.adc !== null) return acotar(l.adc / 1023)
      if (l.pinDigital === pin && l.digital !== null) return l.digital ? 1 : 0
    } else if (l.tipo === 'obstaculo' && l.pin === pin) return l.detecta ? 0 : 1 // el módulo avisa con LOW
    else if (l.tipo === 'luz' && l.pin === pin && l.adc !== null) return acotar(l.adc / 1023)
  }
  const c = e.circuito
  if (c && c.analog[pin] !== undefined) return acotar(c.analog[pin] / (e.vLogica ?? 5))
  if (c && c.digital[pin] !== undefined) return c.digital[pin] ? 1 : 0
  return null
}

/** Valor 0–1 de un pin ahora: en una salida, la fracción de tiempo en ALTO; en una entrada, lo que le llega. */
export function valorPin(pin: string, e: Pick<EstadoFlujo, 'pines' | 'lecturas' | 'circuito' | 'vLogica'>): number | null {
  const p = e.pines[pin]
  if (!p) return null
  return p.mode === 'output' ? acotar(p.duty) : valorEntrada(pin, e)
}

/** Fuerza y sentido en un cable: −1 a 1 respecto de `cable.de` → `cable.a` (0 = no pasa nada). */
export function leerFlujo(f: CableFlujo, e: EstadoFlujo): number {
  if (!e.encendido) return 0
  if (f.boton) return e.botones?.[f.boton] ? 0.35 * f.sentido : 0
  if (f.componentes) {
    const brillo = Math.max(0, ...f.componentes.map(i => Math.max(0, ...(e.circuito?.leds[i] ?? [0]), e.circuito?.sonidos.some(s => s.inst === i) ? 1 : 0)))
    return acotar(brillo) * f.sentido
  }
  switch (f.tipo) {
    case 'energia': case 'tierra': return 0.35 * f.sentido
    case 'motor': return Math.max(-1, Math.min(1, (e.motores[f.motor!] ?? 0) / 6)) * f.sentido
    case 'componente': return 0
    case 'senal': {
      const v = valorPin(f.pin!, e) ?? 0
      return v * f.sentido * (e.pines[f.pin!]?.mode === 'output' ? 1 : -1)
    }
  }
}

export interface SenalVisible { pin: string; nombre: string }

/** Pines de la placa con algo conectado, con el nombre de la pieza: los que vale la pena graficar. */
export function senalesDe(doc: RobotDoc): SenalVisible[] {
  const red = nets(doc)
  const vistos = new Map<string, SenalVisible>()
  planFlujo(doc).forEach((f, i) => {
    if (f?.tipo !== 'senal' || vistos.has(f.pin!)) return
    const n = red.get(clave(...doc.cables[i].de))
    const otras = doc.piezas.flatMap(p => {
      const def = pieza(p.pieza)
      if (def.comportamiento.tipo === 'mcu') return []
      return def.pines.filter(x => red.get(clave(p.id, x.nombre)) === n).map(x => `${p.etiqueta} ${x.nombre}`)
    })
    vistos.set(f.pin!, { pin: f.pin!, nombre: otras[0] ?? '' })
  })
  return Array.from(vistos.values()).sort((a, b) => a.pin.localeCompare(b.pin, undefined, { numeric: true }))
}
