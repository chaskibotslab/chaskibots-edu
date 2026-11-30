// Lista los puntos de unión de una pieza LDraw (tetones, tubos de abajo, agujeros de eje y de pin):
// nombre de la primitiva, posición y hacia dónde apunta su eje, en LDU.
// Uso: node conexiones.js <carpeta ldraw> <pieza.dat> [filtro regex]
const fs = require('fs'), path = require('path')
const [, , libRoot, pieza, filtro] = process.argv
const RE = new RegExp(filtro || 'stud|axle|axl|peg|hole|conn|confric', 'i')
const dirs = ['parts', 'p', 'models']
const cache = new Map()
function leer(ref) {
  const n = ref.split('\\').join('/').toLowerCase()
  if (cache.has(n)) return cache.get(n)
  let c = null
  for (const d of dirs) {
    const fp = path.join(libRoot, d, n)
    if (fs.existsSync(fp)) { c = fs.readFileSync(fp, 'latin1').split(/\r?\n/).map(l => l.trim().split(/\s+/)); break }
  }
  cache.set(n, c)
  return c
}
const hallados = new Map()
function rec(ref, M) {
  const L = leer(ref)
  if (!L) return
  for (const t of L) {
    if (t[0] !== '1' || t.length < 15) continue
    const [x, y, z, a, b, c, d, e, f, g, h, i] = t.slice(2, 14).map(Number)
    const N = [
      M[0] * a + M[1] * d + M[2] * g, M[0] * b + M[1] * e + M[2] * h, M[0] * c + M[1] * f + M[2] * i, M[0] * x + M[1] * y + M[2] * z + M[3],
      M[4] * a + M[5] * d + M[6] * g, M[4] * b + M[5] * e + M[6] * h, M[4] * c + M[5] * f + M[6] * i, M[4] * x + M[5] * y + M[6] * z + M[7],
      M[8] * a + M[9] * d + M[10] * g, M[8] * b + M[9] * e + M[10] * h, M[8] * c + M[9] * f + M[10] * i, M[8] * x + M[9] * y + M[10] * z + M[11]]
    const nombre = t.slice(14).join(' ').split('\\').join('/').toLowerCase()
    if (RE.test(nombre) && !/^s\//.test(nombre) && !leer(nombre)?.some(q => q[0] === '1' && RE.test(q.slice(14).join(' ')) && false)) {
      const lon = Math.hypot(N[1], N[5], N[9]) || 1
      const r = v => Math.round(v * 10) / 10 + 0
      const eje = [N[1] / lon, N[5] / lon, N[9] / lon].map(v => Math.round(v))
      const k = nombre + ' eje(' + eje.join(',') + ')'
      if (!hallados.has(k)) hallados.set(k, [])
      hallados.get(k).push([r(N[3]), r(N[7]), r(N[11])].join(','))
    } else rec(nombre, N)
  }
}
rec(pieza, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0])
console.log(pieza, (leer(pieza) || [[]])[0].slice(1).join(' '))
for (const [k, v] of hallados) console.log(' ', k, '×' + v.length, '\n     ', [...new Set(v)].slice(0, 40).join('  '))
