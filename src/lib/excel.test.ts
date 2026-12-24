import { inflateRawSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import escribir from 'write-excel-file/node'
import { hojaDe } from './excel'

/** Lee los textos de un .zip siguiendo su índice (el .xlsx es un .zip de archivos XML). */
function descomprimir(zip: Buffer): string {
  let p = zip.readUInt32LE(zip.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6])) + 16), texto = ''
  while (zip.readUInt32LE(p) === 0x02014b50) {
    const metodo = zip.readUInt16LE(p + 10), largo = zip.readUInt32LE(p + 20), local = zip.readUInt32LE(p + 42)
    const ini = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
    const datos = zip.subarray(ini, ini + largo)
    texto += (metodo ? inflateRawSync(datos) : datos).toString('utf8') + '\n'
    p += 46 + zip.readUInt16LE(p + 28) + zip.readUInt16LE(p + 30) + zip.readUInt16LE(p + 32)
  }
  return texto
}

describe('reportes en Excel', () => {
  it('guarda cada hoja con sus títulos, textos con tildes y números', async () => {
    const hojas = [
      hojaDe('Estudiantes', [{ Nombre: 'Íñigo <b>', Promedio: 9.5 }, { Nombre: '=1+1', Promedio: 0 }], [25, 10]),
      hojaDe('Ranking', [], [10]),
    ]
    const texto = descomprimir(await escribir(hojas).toBuffer())
    for (const t of ['Estudiantes', 'Ranking', 'Nombre', 'Promedio', 'Íñigo &lt;b&gt;', '<v>9.5</v>', '=1+1', 'Sin datos']) expect(texto).toContain(t)
    // un nombre que empieza con «=» queda como texto, no como fórmula
    expect(texto).not.toContain('<f>')
  })
})
