import { describe, it, expect } from 'vitest'
import { pinoutForConnections } from '../boardPinouts'

describe('pinoutForConnections', () => {
  it('usa la placa del kit cuando los pines le pertenecen', () => {
    expect(pinoutForConnections('Arduino Nano V3 (CH340)', ['D2', 'A4', '5V', 'GND']).id).toBe('nano')
    expect(pinoutForConnections('Arduino UNO R3 (CH340)', ['D9', 'GND']).id).toBe('uno')
  })
  it('dibuja un ESP32 si el proyecto usa pines GPIO en un kit con Nano', () => {
    const p = pinoutForConnections('Arduino Nano V3 (CH340)', ['3V3', 'GND', 'GPIO22', 'GPIO23', 'GPIO18', 'VIN'])
    expect(p.label.toLowerCase()).toContain('esp32')
  })
  it('dibuja un Arduino si el proyecto usa pines D/A en un kit con ESP32', () => {
    const p = pinoutForConnections('ESP32 DevKit V1 30 pines', ['D9', 'A0', 'GND'])
    expect(['uno', 'nano']).toContain(p.id)
  })
  it('sin pines de señal conserva la placa del kit', () => {
    expect(pinoutForConnections('ESP32 DevKit V1 30 pines', ['GND', '5V']).label.toLowerCase()).toContain('esp32')
  })
})

import { conexionesDeLeccion } from '../kitGuia'

describe('conexionesDeLeccion', () => {
  const guia = (pasos: any[]) => ({ pasos } as any)
  it('usa las conexiones propias si existen', () => {
    expect(conexionesDeLeccion(guia([{}]), ['a'], ['p'])).toEqual(['a'])
  })
  it('una práctica que señala conexiones hereda las del proyecto principal', () => {
    expect(conexionesDeLeccion(guia([{ conexiones: [0] }]), [], ['p'])).toEqual(['p'])
    expect(conexionesDeLeccion(guia([{ rieles: ['GND'] }]), [], ['p'])).toEqual(['p'])
  })
  it('una lección sin circuito no hereda nada', () => {
    expect(conexionesDeLeccion(guia([{ titulo: 'Portada' }]), [], ['p'])).toEqual([])
    expect(conexionesDeLeccion(null, [], ['p'])).toEqual([])
  })
})

import { parseGuia } from '../kitGuia'

describe('parseGuia · simulador', () => {
  const base = { reto: { texto: 'x' }, pasos: [] }
  it('conserva un enlace interno', () => {
    expect(parseGuia({ ...base, simulador: { nombre: 'micro:bit', url: '/simuladores?sim=microbit' } })?.simulador?.url).toBe('/simuladores?sim=microbit')
  })
  it('descarta enlaces externos', () => {
    expect(parseGuia({ ...base, simulador: { nombre: 'x', url: 'https://otro.sitio' } })?.simulador).toBeUndefined()
    expect(parseGuia({ ...base, simulador: { nombre: 'x', url: '//otro.sitio' } })?.simulador).toBeUndefined()
  })
})
