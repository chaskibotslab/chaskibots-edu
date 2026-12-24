/**
 * Clasificador de imágenes de ChaskiBlocks: guarda la «huella» de cada ejemplo (los números que
 * da la red neuronal) y compara lo que ve la cámara con los ejemplos más parecidos (k vecinos).
 * No sabe de cámaras ni de modelos: solo de huellas, para poder probarlo fuera del navegador.
 */
export type Huella = Float32Array

/** Lo que se guarda dentro del proyecto. `extractor` dice qué red sacó las huellas. */
export interface Entrenamiento { extractor: 'v3' | 'v1'; dim: number; clases: Record<string, string>; previo?: Previo }
/**
 * Modelo ya entrenado con muchas fotos reales: una lista de pesos por clase y unas huellas de
 * referencia (`centros`) para saber si lo que se ve se parece a algo de las fotos.
 */
export interface Previo { pesos: string; maximos: number[]; sesgos: number[]; escala: number; centros: string; minimo: number; fotos: number[] }
/** Formato de los proyectos guardados antes de diciembre de 2026 (MobileNet v1). */
export type EntrenamientoViejo = Record<string, { forma: [number, number]; valores: number[] }>

export function normalizar(v: ArrayLike<number>): Huella {
  let s = 0
  for (let i = 0; i < v.length; i++) s += v[i] * v[i]
  const k = s > 0 ? 1 / Math.sqrt(s) : 0
  const r = new Float32Array(v.length)
  for (let i = 0; i < v.length; i++) r[i] = v[i] * k
  return r
}
const parecido = (a: Huella, b: Huella) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s }

export interface Resultado { indice: number; confianzas: number[]; /** Falso si no se parece a ninguna clase. */ conocido: boolean }

/**
 * Parecido mínimo con los ejemplos para aceptar una clase. Medido con fotos de TrashNet y 20 ejemplos
 * por clase: con 0,22 se acepta cerca del 90 % de los objetos nuevos de la misma clase. La red
 * anterior (huellas de 1024 números) da parecidos más altos a todo.
 */
const MINIMO = 0.22, MINIMO_V1 = 0.5

export class Clasificador {
  private clases: Huella[][] = []
  private previo: (Previo & { filas: Float32Array[]; refs: Huella[] }) | null = null

  cuentas(n: number) { return Array.from({ length: n }, (_, i) => (this.clases[i]?.length || 0) + (this.previo?.fotos[i] || 0)) }
  get total() { return this.cuentas(Math.max(this.clases.length, this.previo?.fotos.length || 0)).reduce((a, b) => a + b, 0) }
  get dim() { return this.clases.find(c => c?.length)?.[0].length ?? this.previo?.filas[0].length ?? 0 }

  agregar(clase: number, huella: ArrayLike<number>) { (this.clases[clase] ||= []).push(normalizar(huella)) }
  /** Al borrar una clase se olvida también el modelo previo: sus clases se entrenaron juntas. */
  borrar(clase: number) { if (this.clases[clase]) this.clases[clase] = []; this.previo = null }
  vaciar() { this.clases = []; this.previo = null }

  /**
   * Compara con los ejemplos más parecidos. Cada clase aporta la misma cantidad de vecinos,
   * así una clase con muchos más ejemplos no gana solo por ser más grande.
   */
  predecir(huella: ArrayLike<number>, n: number): Resultado | null {
    const h = normalizar(huella)
    const propio = this.porVecinos(h, n), previo = this.porPesos(h, n)
    if (!propio || !previo) return propio || previo
    // Con modelo previo, los ejemplos del alumno mandan solo cuando lo que se ve se les parece
    return propio.conocido && propio.parecido > 0.5 ? propio : previo
  }

  private porVecinos(h: Huella, n: number): (Resultado & { parecido: number }) | null {
    const con = this.clases.filter(c => c?.length)
    if (!con.length) return null
    const k = Math.max(1, Math.min(5, ...con.map(c => c.length)))
    const notas = Array.from({ length: n }, (_, i) => {
      const c = this.clases[i]
      if (!c?.length) return null
      return c.map(e => parecido(e, h)).sort((a, b) => b - a).slice(0, k).reduce((s, x) => s + x, 0) / k
    })
    const mejor = Math.max(...notas.map(x => x ?? -1))
    const confianzas = repartir(notas.map(x => (x === null ? null : x * 25)))
    return { indice: notas.indexOf(mejor), confianzas, parecido: mejor, conocido: mejor >= (this.dim === 1024 ? MINIMO_V1 : MINIMO) }
  }

  private porPesos(h: Huella, n: number): Resultado | null {
    const p = this.previo
    if (!p) return null
    const notas = Array.from({ length: n }, (_, i) => (p.filas[i] ? parecido(p.filas[i], h) + p.sesgos[i] : null))
    const mejor = Math.max(...notas.map(x => x ?? -Infinity))
    return { indice: notas.indexOf(mejor), confianzas: repartir(notas.map(x => (x === null ? null : x * p.escala))), conocido: Math.max(...p.refs.map(r => parecido(r, h))) >= p.minimo }
  }

  exportar(): Entrenamiento {
    const clases: Record<string, string> = {}
    this.clases.forEach((c, i) => { if (c?.length) clases[i] = aTexto(c) })
    if (!this.previo) return { extractor: 'v3', dim: this.dim, clases }
    const { filas: _f, refs: _r, ...previo } = this.previo
    return { extractor: 'v3', dim: this.dim, clases, previo }
  }
  importar(e: Entrenamiento) {
    this.vaciar()
    for (const [i, t] of Object.entries(e.clases)) this.clases[Number(i)] = deTexto(t, e.dim).map(normalizar)
    if (e.previo) this.previo = { ...e.previo, filas: deTexto(e.previo.pesos, e.dim).map((f, i) => f.map(x => x / 127 * e.previo!.maximos[i])), refs: deTexto(e.previo.centros, e.dim).map(normalizar) }
  }
  importarViejo(e: EntrenamientoViejo) {
    this.vaciar()
    for (const [i, { forma, valores }] of Object.entries(e)) {
      this.clases[Number(i)] = Array.from({ length: forma[0] }, (_, j) => normalizar(valores.slice(j * forma[1], (j + 1) * forma[1])))
    }
  }
}

/** Convierte notas en porcentajes que suman 1; `null` = clase sin ejemplos. */
function repartir(notas: (number | null)[]): number[] {
  const mejor = Math.max(...notas.map(x => x ?? -Infinity))
  const pesos = notas.map(x => (x === null ? 0 : Math.exp(x - mejor)))
  const suma = pesos.reduce((a, b) => a + b, 0)
  return pesos.map(p => p / suma)
}

/** Una huella ocupa un byte por número: 100 ejemplos caben en unos 170 KB. */
function aTexto(huellas: Huella[]): string {
  let s = ''
  for (const h of huellas) {
    let max = 1e-9
    for (const x of h) max = Math.max(max, Math.abs(x))
    for (const x of h) s += String.fromCharCode(Math.round(x / max * 127) + 128)
  }
  return btoa(s)
}
function deTexto(t: string, dim: number): Huella[] {
  const s = atob(t)
  return Array.from({ length: Math.floor(s.length / dim) }, (_, j) => Float32Array.from({ length: dim }, (_, i) => s.charCodeAt(j * dim + i) - 128))
}

/** Junta los últimos resultados para que la respuesta no parpadee y reconoce cuándo no hay nada conocido. */
export class Estable {
  private lista: number[][] = []
  constructor(private cuadros = 4) {}
  reiniciar() { this.lista = [] }
  sumar(confianzas: number[]) {
    this.lista.push(confianzas)
    if (this.lista.length > this.cuadros) this.lista.shift()
    return confianzas.map((_, i) => this.lista.reduce((s, c) => s + (c[i] || 0), 0) / this.lista.length)
  }
}
