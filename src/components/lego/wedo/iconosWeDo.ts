/**
 * Bloques por íconos de LEGO WeDo 2.0. Se convierten al mismo código `api.*` que generan los
 * bloques con texto (ver apiWeDo.ts), así que el simulador y el hub real los ejecutan igual.
 */
import { Hourglass, Repeat, CornerDownLeft, Cog, Power, Square, Gauge, RefreshCw, Lightbulb, Volume2, Monitor, Radar, Move3d, Play } from 'lucide-react'
import { LUCES } from './engineWeDo'
import { SONIDOS } from './apiWeDo'
import { OPC_INCLINACION } from './bloquesWeDo'
import { FIN, REPETIR, convertir, crearIcono, generar, numero, numeroDe, textoDe, type Icono, type KitIconos } from '../iconos/nucleo'

const VIOLETA: [string, string] = ['#7c5ce0', '#6243c4']

export const KIT_WEDO: KitIconos = {
  pestanaInicial: 'motor',
  pestanas: [
    { id: 'flujo', nombre: 'Flujo', dibujo: Play, color: ['#2f9be6', '#1f7cc0'] },
    { id: 'motor', nombre: 'Motor', dibujo: Cog, color: ['#10a56b', '#0b8254'] },
    { id: 'luz', nombre: 'Luz y sonido', dibujo: Lightbulb, color: ['#e0457b', '#b83261'] },
    { id: 'sensores', nombre: 'Sensores', dibujo: Radar, color: ['#f2762e', '#cc5b1b'] },
  ],
  defs: [
    { tipo: 'esperar', grupo: 'flujo', nombre: 'Esperar', ayuda: 'Espera unos segundos antes de seguir', inicial: 1, dibujo: Hourglass, editor: { tipo: 'numero', min: 0.1, max: 60, paso: 0.5, unidad: 's' } },
    { tipo: REPETIR, grupo: 'flujo', nombre: 'Repetir', ayuda: 'Repite los bloques que siguen, hasta «Fin». Con ∞ repite por siempre', inicial: 3, dibujo: Repeat, editor: { tipo: 'numero', min: 0, max: 50, paso: 1, unidad: 'veces' } },
    { tipo: FIN, grupo: 'flujo', nombre: 'Fin de repetir', ayuda: 'Hasta aquí llega lo que se repite', inicial: 0, dibujo: CornerDownLeft, editor: null },
    { tipo: 'motor_por', grupo: 'motor', nombre: 'Motor por', ayuda: 'Enciende el motor unos segundos y lo apaga', inicial: 2, dibujo: Cog, editor: { tipo: 'numero', min: 0.1, max: 60, paso: 0.5, unidad: 's' } },
    { tipo: 'motor_on', grupo: 'motor', nombre: 'Encender', ayuda: 'Enciende el motor y sigue con el próximo bloque', inicial: 0, dibujo: Power, editor: null },
    { tipo: 'motor_off', grupo: 'motor', nombre: 'Detener', ayuda: 'Apaga el motor', inicial: 0, dibujo: Square, editor: null },
    { tipo: 'potencia', grupo: 'motor', nombre: 'Potencia', ayuda: 'Qué tan rápido gira el motor: de 0 a 10', inicial: 5, dibujo: Gauge, editor: { tipo: 'numero', min: 0, max: 10, paso: 1, unidad: '' } },
    { tipo: 'sentido', grupo: 'motor', nombre: 'Sentido', ayuda: 'Hacia qué lado gira el motor', inicial: 'otro', dibujo: RefreshCw, editor: { tipo: 'opciones', opciones: [{ valor: 'uno', texto: 'hacia un lado ↻' }, { valor: 'otro', texto: 'hacia el otro ↺' }, { valor: 'invertir', texto: 'al contrario ⇄' }] } },
    { tipo: 'luz', grupo: 'luz', nombre: 'Luz', ayuda: 'Color de la luz del hub: de 0 (apagada) a 10', inicial: 9, dibujo: Lightbulb, editor: { tipo: 'numero', min: 0, max: 10, paso: 1, unidad: '' } },
    { tipo: 'sonido', grupo: 'luz', nombre: 'Sonido', ayuda: 'Toca un sonido', inicial: Object.keys(SONIDOS)[0] ?? '', dibujo: Volume2, editor: { tipo: 'opciones', opciones: Object.entries(SONIDOS).map(([valor, s]) => ({ valor, texto: s.nombre })) } },
    { tipo: 'mostrar', grupo: 'luz', nombre: 'Mostrar', ayuda: 'Escribe un texto o un número en la pantalla', inicial: '¡Hola!', dibujo: Monitor, editor: { tipo: 'texto' } },
    { tipo: 'espera_cerca', grupo: 'sensores', nombre: 'Esperar movimiento', ayuda: 'Espera hasta que algo esté a esta distancia (o menos) del sensor de movimiento', inicial: 5, dibujo: Radar, editor: { tipo: 'numero', min: 0, max: 10, paso: 1, unidad: '' } },
    { tipo: 'espera_inclina', grupo: 'sensores', nombre: 'Esperar inclinación', ayuda: 'Espera hasta que el sensor de inclinación esté así', inicial: 'arriba', dibujo: Move3d, editor: { tipo: 'opciones', opciones: OPC_INCLINACION.map(([texto, valor]) => ({ valor, texto })) } },
  ],
  texto: i => (i.tipo === 'luz' ? `${i.valor} · ${LUCES[Number(i.valor)]?.nombre ?? ''}` : null),
  muestra: i => (i.tipo === 'luz' ? LUCES[Number(i.valor)]?.css ?? null : null),
}
// «repetir» y «fin» van en violeta para que el grupo se distinga
export const COLOR_GRUPO = VIOLETA

/** Código que ejecuta el simulador. */
export function codigoIconos(programa: Icono[], pasos = false): string {
  return generar(programa, i => {
    switch (i.tipo) {
      case 'motor_por': return `await api.motorPor(${numero(i.valor, 1)});`
      case 'motor_on': return 'api.motorEncender();'
      case 'motor_off': return 'api.motorApagar();'
      case 'potencia': return `api.potencia(${numero(i.valor, 10)});`
      case 'sentido': return `api.sentido(${JSON.stringify(String(i.valor))});`
      case 'luz': return `api.luz(${numero(i.valor, 0)});`
      case 'sonido': return `await api.sonido(${JSON.stringify(String(i.valor))});`
      case 'mostrar': return `api.mostrar(${JSON.stringify(String(i.valor))});`
      case 'esperar': return `await api.esperar(${numero(i.valor, 1)});`
      case 'espera_cerca': return `await api.hasta(() => api.cerca(${numero(i.valor, 5)}));`
      case 'espera_inclina': return `await api.hasta(() => api.inclinado(${JSON.stringify(String(i.valor))}));`
      default: return null
    }
  }, pasos)
}

/** De bloques con texto (soluciones de las clases) a íconos; null si usa «si», variables u operaciones. */
export function desdeBloques(programa: unknown): Icono[] | null {
  return convertir(programa, 'wedo_inicio', (b, salida, cadena) => {
    const e = b.inputs || {}, f = b.fields || {}
    const num = (clave: string, tipo: string) => { const v = numeroDe(e[clave]); if (v === null) return false; salida.push(crearIcono(tipo, v)); return true }
    const pon = (tipo: string, valor: number | string = 0) => { salida.push(crearIcono(tipo, valor)); return true }
    switch (b.type) {
      case 'wedo_motor_por': return num('NUM', 'motor_por')
      case 'wedo_motor_on': return pon('motor_on')
      case 'wedo_motor_off': return pon('motor_off')
      case 'wedo_potencia': return num('NUM', 'potencia')
      case 'wedo_sentido': return pon('sentido', String(f.S ?? 'uno'))
      case 'wedo_luz': return pon('luz', Number(f.C ?? 0))
      case 'wedo_luz_num': return num('NUM', 'luz')
      case 'wedo_sonido': return pon('sonido', String(f.S ?? ''))
      case 'wedo_mostrar': { const t = textoDe(e.TXT); return t === null ? false : pon('mostrar', t) }
      case 'wedo_esperar': return num('NUM', 'esperar')
      case 'wedo_por_siempre': { pon(REPETIR, 0); const ok = cadena(e.DO?.block); pon(FIN); return ok }
      case 'wedo_repetir': {
        const veces = numeroDe(e.NUM)
        if (veces === null) return false
        pon(REPETIR, veces); const ok = cadena(e.DO?.block); pon(FIN); return ok
      }
      case 'wedo_esperar_hasta': {
        const c = e.COND?.block
        if (c?.type === 'wedo_cerca') { const v = numeroDe(c.inputs?.NUM); return v === null ? false : pon('espera_cerca', v) }
        if (c?.type === 'wedo_inclinado') return pon('espera_inclina', String(c.fields?.L ?? 'arriba'))
        return false
      }
      default: return false
    }
  })
}
