/**
 * Mini-lenguaje para escribir programas de bloques WeDo desde el código (soluciones de las clases).
 * Reutiliza los operadores, variables y el «si» del EV3.
 */
import { programa, type Programa } from '../programasEV3'

export { si, no, y, o, comparar, operar, variable, fijar } from '../programasEV3'
export type { Programa } from '../programasEV3'

type Bloque = { type: string; fields?: Record<string, unknown>; inputs?: Record<string, unknown>; next?: unknown; extraState?: unknown }
type Valor = Bloque | number | string

const entrada = (v: Valor) =>
  typeof v === 'number' ? { shadow: { type: 'math_number', fields: { NUM: v } } }
    : typeof v === 'string' ? { shadow: { type: 'text', fields: { TEXT: v } } }
      : { block: v }
function cuerpo(bloques: Bloque[]) {
  let primero: Bloque | undefined
  for (let i = bloques.length - 1; i >= 0; i--) primero = { ...bloques[i], ...(primero ? { next: { block: primero } } : {}) }
  return primero ? { block: primero } : undefined
}
const sinVacios = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))

// ── Motor ──
export const motorPor = (seg: Valor): Bloque => ({ type: 'wedo_motor_por', inputs: { NUM: entrada(seg) } })
export const motorOn = (): Bloque => ({ type: 'wedo_motor_on' })
export const motorOff = (): Bloque => ({ type: 'wedo_motor_off' })
export const potencia = (p: Valor): Bloque => ({ type: 'wedo_potencia', inputs: { NUM: entrada(p) } })
export const sentido = (s: 'uno' | 'otro' | 'invertir'): Bloque => ({ type: 'wedo_sentido', fields: { S: s } })
// ── Luz, sonido, pantalla ──
export const luz = (n: number): Bloque => ({ type: 'wedo_luz', fields: { C: String(n) } })
export const luzNum = (n: Valor): Bloque => ({ type: 'wedo_luz_num', inputs: { NUM: entrada(n) } })
export const sonido = (id: string): Bloque => ({ type: 'wedo_sonido', fields: { S: id } })
export const nota = (n: string, seg: Valor): Bloque => ({ type: 'wedo_nota', fields: { N: n }, inputs: { NUM: entrada(seg) } })
export const mostrar = (v: Valor): Bloque => ({ type: 'wedo_mostrar', inputs: { TXT: entrada(v) } })
// ── Control ──
export const esperar = (seg: Valor): Bloque => ({ type: 'wedo_esperar', inputs: { NUM: entrada(seg) } })
export const porSiempre = (...hacer: Bloque[]): Bloque => ({ type: 'wedo_por_siempre', inputs: sinVacios({ DO: cuerpo(hacer) }) })
export const repetir = (veces: Valor, ...hacer: Bloque[]): Bloque => ({ type: 'wedo_repetir', inputs: sinVacios({ NUM: entrada(veces), DO: cuerpo(hacer) }) })
export const esperarHasta = (cond: Bloque): Bloque => ({ type: 'wedo_esperar_hasta', inputs: { COND: { block: cond } } })
// ── Sensores ──
export const cerca = (n: Valor): Bloque => ({ type: 'wedo_cerca', inputs: { NUM: entrada(n) } })
export const distancia = (): Bloque => ({ type: 'wedo_distancia' })
export const inclinado = (lado: string): Bloque => ({ type: 'wedo_inclinado', fields: { L: lado } })
export const tiempo = (): Bloque => ({ type: 'wedo_tiempo' })

/** Programa completo debajo de «▶ al empezar». */
export function programaW(bloques: Bloque[], variables: string[] = []): Programa {
  const p = programa(bloques as any, variables)
  ;(p.blocks.blocks[0] as any).type = 'wedo_inicio'
  return p
}
