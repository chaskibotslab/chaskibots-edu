/**
 * Mini-lenguaje para escribir programas de bloques de micro:bit desde el código.
 * Cada función devuelve un bloque en el formato de guardado de Blockly; `programa(...)`
 * coloca los eventos en el área de trabajo. Se usa para las soluciones de las clases.
 */
export type Bloque = { type: string; fields?: Record<string, unknown>; inputs?: Record<string, unknown>; next?: unknown; extraState?: unknown; x?: number; y?: number }
type Valor = Bloque | number | string
export type Programa = { blocks: { languageVersion: number; blocks: unknown[] }; variables?: { name: string; id: string }[] }

const entrada = (v: Valor) =>
  typeof v === 'number' ? { shadow: { type: 'math_number', fields: { NUM: v } } }
    : typeof v === 'string' ? { shadow: { type: 'text', fields: { TEXT: v } } }
      : { block: v }

function cadena(bloques: Bloque[]): Bloque | undefined {
  let primero: Bloque | undefined
  for (let i = bloques.length - 1; i >= 0; i--) primero = { ...bloques[i], ...(primero ? { next: { block: primero } } : {}) }
  return primero
}
const cuerpo = (bloques: Bloque[]) => { const c = cadena(bloques); return c ? { DO: { block: c } } : {} }
const idVar = (nombre: string) => 'var_' + nombre

// ── Eventos ──
export const alIniciar = (...b: Bloque[]): Bloque => ({ type: 'mb_al_iniciar', inputs: cuerpo(b) })
export const porSiempre = (...b: Bloque[]): Bloque => ({ type: 'mb_por_siempre', inputs: cuerpo(b) })
export const alBoton = (boton: 'A' | 'B' | 'AB', ...b: Bloque[]): Bloque => ({ type: 'mb_al_boton', fields: { B: boton }, inputs: cuerpo(b) })
export const alGesto = (gesto: string, ...b: Bloque[]): Bloque => ({ type: 'mb_al_gesto', fields: { G: gesto }, inputs: cuerpo(b) })
export const alLogo = (...b: Bloque[]): Bloque => ({ type: 'mb_al_logo', inputs: cuerpo(b) })
export const alPin = (pin: number, ...b: Bloque[]): Bloque => ({ type: 'mb_al_pin', fields: { P: String(pin) }, inputs: cuerpo(b) })
export const alSonido = (...b: Bloque[]): Bloque => ({ type: 'mb_al_sonido', inputs: cuerpo(b) })

// ── Pantalla ──
export const icono = (id: string): Bloque => ({ type: 'mb_mostrar_icono', fields: { I: id } })
export const texto = (v: Valor): Bloque => ({ type: 'mb_mostrar_texto', inputs: { TXT: entrada(v) } })
export const numero = (v: Valor): Bloque => ({ type: 'mb_mostrar_numero', inputs: { NUM: entrada(v) } })
export const flecha = (dir: string): Bloque => ({ type: 'mb_mostrar_flecha', fields: { D: dir } })
/** `dibujo`: 5 filas separadas por «/», con «#» en los LED encendidos. */
export const leds = (dibujo: string): Bloque => {
  const filas = dibujo.split('/'), fields: Record<string, unknown> = {}
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) fields[`L${y}${x}`] = filas[y]?.[x] === '#'
  return { type: 'mb_mostrar_leds', fields }
}
export const borrar = (): Bloque => ({ type: 'mb_borrar' })
export const pausa = (ms: Valor): Bloque => ({ type: 'mb_pausa', inputs: { MS: entrada(ms) } })
export const punto = (x: Valor, y: Valor): Bloque => ({ type: 'mb_punto', inputs: { X: entrada(x), Y: entrada(y) } })
export const barras = (v: Valor, max: Valor): Bloque => ({ type: 'mb_barras', inputs: { V: entrada(v), MAX: entrada(max) } })

// ── Entradas ──
export const temperatura = (): Bloque => ({ type: 'mb_temperatura' })
export const luz = (): Bloque => ({ type: 'mb_luz' })
export const sonido = (): Bloque => ({ type: 'mb_sonido' })
export const brujula = (): Bloque => ({ type: 'mb_brujula' })
export const aceleracion = (eje: string): Bloque => ({ type: 'mb_aceleracion', fields: { E: eje } })
export const mapear = (v: Valor, a: Valor, b: Valor, c: Valor, d: Valor): Bloque => ({ type: 'mb_mapear', inputs: { V: entrada(v), A: entrada(a), B: entrada(b), C: entrada(c), D: entrada(d) } })

// ── Música y pines ──
export const tono = (frecuencia: number, ms: Valor): Bloque => ({ type: 'mb_tono', fields: { N: String(frecuencia) }, inputs: { MS: entrada(ms) } })
export const melodia = (id: string): Bloque => ({ type: 'mb_melodia', fields: { M: id } })
export const escribirPin = (pin: number, valor: 0 | 1): Bloque => ({ type: 'mb_escribir_pin', fields: { P: String(pin), V: String(valor) } })

// ── Control, lógica, variables y matemática ──
export const repetir = (veces: Valor, ...b: Bloque[]): Bloque => ({ type: 'mb_repetir', inputs: { NUM: entrada(veces), ...cuerpo(b) } })
export const comparar = (a: Valor, op: 'EQ' | 'NEQ' | 'LT' | 'LTE' | 'GT' | 'GTE', b: Valor): Bloque => ({ type: 'logic_compare', fields: { OP: op }, inputs: { A: entrada(a), B: entrada(b) } })
export const o = (a: Bloque, b: Bloque): Bloque => ({ type: 'logic_operation', fields: { OP: 'OR' }, inputs: { A: { block: a }, B: { block: b } } })
export const y = (a: Bloque, b: Bloque): Bloque => ({ type: 'logic_operation', fields: { OP: 'AND' }, inputs: { A: { block: a }, B: { block: b } } })
export const aritmetica = (a: Valor, op: 'ADD' | 'MINUS' | 'MULTIPLY' | 'DIVIDE', b: Valor): Bloque => ({ type: 'math_arithmetic', fields: { OP: op }, inputs: { A: entrada(a), B: entrada(b) } })
/** Resto de dividir `a` entre `b` (sirve para saber si un número es par). */
export const resto = (a: Valor, b: Valor): Bloque => ({ type: 'math_modulo', inputs: { DIVIDEND: entrada(a), DIVISOR: entrada(b) } })
export const tiempo = (): Bloque => ({ type: 'mb_tiempo' })
/** si … / si no, si … / si no …: pares [condición, bloques] y, opcionalmente, los bloques del «si no». */
export const si = (ramas: [Bloque, Bloque[]][], siNo?: Bloque[]): Bloque => {
  const inputs: Record<string, unknown> = {}
  ramas.forEach(([cond, hacer], i) => { inputs['IF' + i] = { block: cond }; const c = cadena(hacer); if (c) inputs['DO' + i] = { block: c } })
  if (siNo) { const c = cadena(siNo); if (c) inputs.ELSE = { block: c } }
  return { type: 'controls_if', extraState: { ...(ramas.length > 1 ? { elseIfCount: ramas.length - 1 } : {}), ...(siNo ? { hasElse: true } : {}) }, inputs }
}
export const fijar = (nombre: string, v: Valor): Bloque => ({ type: 'variables_set', fields: { VAR: { id: idVar(nombre) } }, inputs: { VALUE: entrada(v) } })
export const cambiar = (nombre: string, v: Valor): Bloque => ({ type: 'math_change', fields: { VAR: { id: idVar(nombre) } }, inputs: { DELTA: entrada(v) } })
export const variable = (nombre: string): Bloque => ({ type: 'variables_get', fields: { VAR: { id: idVar(nombre) } } })
export const azar = (de: Valor, a: Valor): Bloque => ({ type: 'math_random_int', inputs: { FROM: entrada(de), TO: entrada(a) } })

/** Arma el programa: cada evento queda en su lugar, en dos columnas. `variables` son los nombres usados. */
export function programa(eventos: Bloque[], variables: string[] = []): Programa {
  return {
    blocks: { languageVersion: 0, blocks: eventos.map((e, i) => ({ ...e, x: 30 + (i % 2) * 380, y: 30 + Math.floor(i / 2) * 260 })) },
    ...(variables.length ? { variables: variables.map(n => ({ name: n, id: idVar(n) })) } : {}),
  }
}
