/**
 * «Paso a paso» de los simuladores de bloques (ChaskiBlocks, micro:bit, EV3 y WeDo).
 * Al compilar para ejecutar, cada bloque avisa antes de empezar (`api.paso(id)`) y al terminar
 * (`api.fin(id)`). Con eso se resalta el bloque en marcha y, si el alumno lo pide, el programa
 * va lento o espera a que pulse «Siguiente».
 */
export type Ritmo = 'normal' | 'lento' | 'pasos'

/** Pausa entre bloques en modo lento. */
export const MS_LENTO = 600
/** Un bloque que dura menos que esto se deja resaltado un momento: si no, no se alcanza a ver. */
const MS_VISIBLE = 220

export class PasosBloques {
  private _ritmo: Ritmo = 'normal'
  private marcas = new Map<string, { desde: number; fin: number | null }>()
  private espera: { id: string; soltar: () => void; reloj?: ReturnType<typeof setTimeout> }[] = []
  /** Bloques ejecutados desde que empezó el programa. */
  cuenta = 0

  get ritmo() { return this._ritmo }
  /** Cambiar de ritmo a mitad del programa suelta lo que estaba esperando. */
  set ritmo(r: Ritmo) { this._ritmo = r; this.soltarTodo() }

  /** Hay un bloque esperando su turno: el mundo simulado se congela mientras tanto. */
  get enPausa() { return this.espera.length > 0 }
  /** Bloques que esperan a que se pulse «Siguiente». */
  get esperando(): string[] { return this._ritmo === 'pasos' ? this.espera.map(e => e.id) : [] }

  entrar(id: string): Promise<void> | void {
    this.cuenta++
    this.marcas.set(id, { desde: Date.now(), fin: null })
    if (this._ritmo === 'normal') return
    return new Promise<void>(ok => {
      const e: { id: string; soltar: () => void; reloj?: ReturnType<typeof setTimeout> } = { id, soltar: ok }
      if (this._ritmo === 'lento') e.reloj = setTimeout(() => { this.espera = this.espera.filter(x => x !== e); ok() }, MS_LENTO)
      this.espera.push(e)
    })
  }

  salir(id: string) { const m = this.marcas.get(id); if (m) m.fin = Date.now() }

  /** «Siguiente»: cada guion que esperaba ejecuta un bloque. */
  siguiente() { this.soltarTodo() }

  /** Empieza o termina una ejecución: nada resaltado y nadie esperando. */
  reiniciar() { this.soltarTodo(); this.marcas.clear(); this.cuenta = 0 }

  private soltarTodo() {
    const lista = this.espera
    this.espera = []
    for (const e of lista) { clearTimeout(e.reloj); e.soltar() }
  }

  /** Bloques que se ven en marcha en este momento. */
  activos(ahora = Date.now()): string[] {
    const salida: string[] = []
    for (const [id, m] of this.marcas) {
      if (m.fin === null || ahora - m.desde < MS_VISIBLE) salida.push(id)
      else this.marcas.delete(id)
    }
    return salida
  }
}

/** Compila con los avisos de cada bloque; el generador queda como estaba, para mostrar el código limpio. */
export function conPasos<T>(gen: any, compilar: () => T): T {
  const antes = [gen.STATEMENT_PREFIX, gen.STATEMENT_SUFFIX]
  gen.STATEMENT_PREFIX = 'await api.paso(%1);\n'
  gen.STATEMENT_SUFFIX = 'api.fin(%1);\n'
  try { return compilar() } finally { [gen.STATEMENT_PREFIX, gen.STATEMENT_SUFFIX] = antes }
}

/** Los bloques de evento («al iniciar»…) no son un paso: no se resaltan ni esperan. */
export function sinPaso(bloque: any) { bloque.suppressPrefixSuffix = true; return bloque }

/** De los bloques en marcha, solo los de más adentro: un «repetir» no se resalta si ya lo hace uno de los suyos. */
export function masInternos(ws: any, ids: string[]): any[] {
  const bloques = ids.map(id => ws?.getBlockById(id)).filter(Boolean)
  const padres = new Set<any>()
  for (const b of bloques) for (let p = b.getSurroundParent(); p; p = p.getSurroundParent()) padres.add(p)
  return bloques.filter(b => !padres.has(b))
}
