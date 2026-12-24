/** Reportes en Excel (.xlsx). La biblioteca solo se descarga cuando alguien exporta. */
export type Celda = string | number
export interface Hoja { sheet: string; data: (Celda | { value: string; fontWeight: 'bold' })[][]; columns: { width: number }[] }

/** Una hoja con la fila de títulos y una fila por cada registro. */
export function hojaDe(nombre: string, filas: Record<string, Celda>[], anchos: number[]): Hoja {
  const titulos = Object.keys(filas[0] ?? {})
  return {
    sheet: nombre,
    data: filas.length ? [titulos.map(t => ({ value: t, fontWeight: 'bold' as const })), ...filas.map(f => titulos.map(t => f[t]))] : [['Sin datos']],
    columns: anchos.map(width => ({ width })),
  }
}

export async function descargarExcel(hojas: Hoja[], archivo: string) {
  const { default: escribir } = await import('write-excel-file/browser')
  await escribir(hojas).toFile(archivo)
}
