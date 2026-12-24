/**
 * Programación por ÍCONOS (LEGO WeDo y EV3): un programa es una fila de bloques grandes, como
 * en las apps oficiales. Es una lista plana; «repetir» abre un grupo y «fin» lo cierra.
 * Cada simulador define sus bloques (un «kit») y cómo se traduce cada uno a su código.
 */
import type { LucideIcon } from 'lucide-react'

export interface Icono { id: string; tipo: string; valor: number | string }

export interface Opcion { valor: string; texto: string }

export type EditorValor =
  | { tipo: 'numero'; min: number; max: number; paso: number; unidad: string }
  | { tipo: 'opciones'; opciones: Opcion[] }
  | { tipo: 'texto' }
  | null

export interface DefIcono {
  tipo: string
  /** Pestaña de la paleta en la que aparece. */
  grupo: string
  nombre: string
  ayuda: string
  /** Valor con el que aparece al ponerlo. */
  inicial: number | string
  editor: EditorValor
  dibujo: LucideIcon
}

export interface Pestana { id: string; nombre: string; dibujo: LucideIcon; /** Cara del bloque y su borde de abajo. */ color: [string, string] }

export interface KitIconos {
  defs: DefIcono[]
  pestanas: Pestana[]
  pestanaInicial: string
  /** Texto especial del valor (por ejemplo «9 · rojo»); null = el texto normal. */
  texto?: (i: Icono) => string | null
  /** Color de muestra junto al valor (luces, colores); null = sin muestra. */
  muestra?: (i: Icono) => string | null
}

/** «repetir» y «fin» se llaman igual en todos los kits. */
export const REPETIR = 'repetir'
export const FIN = 'fin'

export const defDe = (kit: KitIconos, tipo: string) => kit.defs.find(d => d.tipo === tipo)

let serie = 0
export const crearIcono = (tipo: string, valor: number | string): Icono => ({ id: `i${Date.now().toString(36)}${serie++}`, tipo, valor })
export const nuevoIcono = (kit: KitIconos, tipo: string, valor?: number | string): Icono => crearIcono(tipo, valor ?? defDe(kit, tipo)?.inicial ?? 0)

/** Texto corto del valor, para la burbuja debajo del bloque. */
export function textoValor(kit: KitIconos, i: Icono): string {
  const d = defDe(kit, i.tipo)
  if (!d?.editor) return ''
  if (i.tipo === REPETIR && Number(i.valor) === 0) return '∞'
  const especial = kit.texto?.(i)
  if (especial != null) return especial
  if (d.editor.tipo === 'numero') return `${i.valor}${d.editor.unidad && i.tipo !== REPETIR ? ' ' + d.editor.unidad : ''}`
  if (d.editor.tipo === 'opciones') return d.editor.opciones.find(o => o.valor === i.valor)?.texto ?? String(i.valor)
  return String(i.valor)
}

/** Nivel de «repetir» en que queda cada bloque (para dibujar el grupo). */
export function niveles(programa: Icono[]): number[] {
  let abiertos = 0
  return programa.map(i => {
    if (i.tipo === FIN) { abiertos = Math.max(0, abiertos - 1); return abiertos }
    const nivel = abiertos
    if (i.tipo === REPETIR) abiertos++
    return nivel
  })
}

export const numero = (v: number | string, porDefecto: number) => { const x = Number(v); return Number.isFinite(x) ? x : porDefecto }

/**
 * Escribe el código del programa. `linea` da la instrucción de cada bloque normal; los grupos
 * de «repetir» se arman aquí. Con `pasos`, cada bloque avisa cuándo empieza y termina. Un «repetir» sin «fin» llega hasta el final y un «fin» suelto no hace nada.
 */
export function generar(programa: Icono[], linea: (i: Icono) => string | null, pasos = false): string {
  const lineas: string[] = []
  let abiertos = 0
  const cerrar = () => { abiertos--; lineas.push(`${'  '.repeat(abiertos + 1)}await api.tick();`, `${'  '.repeat(abiertos)}}`) }
  for (const i of programa) {
    const sangria = '  '.repeat(abiertos)
    if (i.tipo === REPETIR) {
      const veces = numero(i.valor, 1)
      lineas.push(veces <= 0 ? `${sangria}while (api.vivo()) {` : `${sangria}for (let _i${abiertos} = 0; _i${abiertos} < ${veces} && api.vivo(); _i${abiertos}++) {`)
      abiertos++
    } else if (i.tipo === FIN) { if (abiertos > 0) cerrar() }
    else { const l = linea(i); if (l) lineas.push(sangria + (pasos ? `await api.paso(${JSON.stringify(i.id)}); ${l} api.fin(${JSON.stringify(i.id)});` : l)) }
  }
  while (abiertos > 0) cerrar()
  return lineas.join('\n')
}

// ── Lectura de programas de bloques con texto (formato de guardado de Blockly) ──

export type BloqueTexto = { type: string; fields?: Record<string, any>; inputs?: Record<string, any>; next?: { block?: BloqueTexto } }

export const numeroDe = (entrada: any): number | null => {
  const b = entrada?.block ?? entrada?.shadow
  if (!b || b.type !== 'math_number') return null
  const v = Number(b.fields?.NUM)
  return Number.isFinite(v) ? v : null
}
export const textoDe = (entrada: any): string | null => {
  const b = entrada?.block ?? entrada?.shadow
  if (!b) return null
  if (b.type === 'text') return String(b.fields?.TEXT ?? '')
  if (b.type === 'math_number') return String(b.fields?.NUM ?? '')
  return null
}

/**
 * Convierte un programa de bloques con texto a íconos. `uno` traduce cada bloque (agrega sus
 * íconos a `salida` y devuelve false si no tiene equivalente); `cadena` sirve para los grupos.
 * Devuelve null si el programa usa algo que los íconos no tienen: ese solo se ve con texto.
 */
export function convertir(programa: unknown, inicio: string, uno: (b: BloqueTexto, salida: Icono[], cadena: (b: BloqueTexto | undefined) => boolean) => boolean): Icono[] | null {
  const raiz: BloqueTexto[] = (programa as any)?.blocks?.blocks ?? []
  const primero = raiz.find(b => b.type === inicio)
  if (!primero) return null
  const salida: Icono[] = []
  const cadena = (b: BloqueTexto | undefined): boolean => {
    for (let actual = b; actual; actual = actual.next?.block) if (!uno(actual, salida, cadena)) return false
    return true
  }
  if (!cadena(primero.next?.block)) return null
  // un «fin» al final de todo sobra: el último grupo se cierra solo
  while (salida.length && salida[salida.length - 1].tipo === FIN) salida.pop()
  return salida
}
