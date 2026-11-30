// Caja envolvente de cada pieza de un modelo .ldr ya colocada (en LDU), paso por paso.
// Sirve para comprobar con números que las piezas se tocan sin atravesarse.
// Uso: node cajas.js <carpeta ldraw> <modelo.ldr>
const fs = require('fs'), path = require('path')
const [, , libRoot, modelo] = process.argv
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
const mat = t => { const [x, y, z, a, b, c, d, e, f, g, h, i] = t.slice(2, 14).map(Number); return [a, b, c, x, d, e, f, y, g, h, i, z] }
const por = (M, N) => [
  M[0] * N[0] + M[1] * N[4] + M[2] * N[8], M[0] * N[1] + M[1] * N[5] + M[2] * N[9], M[0] * N[2] + M[1] * N[6] + M[2] * N[10], M[0] * N[3] + M[1] * N[7] + M[2] * N[11] + M[3],
  M[4] * N[0] + M[5] * N[4] + M[6] * N[8], M[4] * N[1] + M[5] * N[5] + M[6] * N[9], M[4] * N[2] + M[5] * N[6] + M[6] * N[10], M[4] * N[3] + M[5] * N[7] + M[6] * N[11] + M[7],
  M[8] * N[0] + M[9] * N[4] + M[10] * N[8], M[8] * N[1] + M[9] * N[5] + M[10] * N[9], M[8] * N[2] + M[9] * N[6] + M[10] * N[10], M[8] * N[3] + M[9] * N[7] + M[10] * N[11] + M[11]]
function rec(ref, M, bb) {
  const L = leer(ref)
  if (!L) return
  for (const t of L) {
    if (t[0] === '1' && t.length >= 15) rec(t.slice(14).join(' '), por(M, mat(t)), bb)
    else if (t[0] === '2' || t[0] === '3' || t[0] === '4') {
      for (let j = 0; j < +t[0]; j++) {
        const x = +t[2 + j * 3], y = +t[3 + j * 3], z = +t[4 + j * 3]
        const q = [M[0] * x + M[1] * y + M[2] * z + M[3], M[4] * x + M[5] * y + M[6] * z + M[7], M[8] * x + M[9] * y + M[10] * z + M[11]]
        for (let k = 0; k < 3; k++) { bb.min[k] = Math.min(bb.min[k], q[k]); bb.max[k] = Math.max(bb.max[k], q[k]) }
      }
    }
  }
}
let n = 1
console.log('paso pieza            x                y (arriba = -)    z')
for (const linea of fs.readFileSync(modelo, 'latin1').split(/\r?\n/)) {
  const t = linea.trim().split(/\s+/)
  if (t[0] === '0' && t[1] === 'STEP') { n++; continue }
  if (t[0] !== '1') continue
  const bb = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }
  const pieza = t.slice(14).join(' ')
  rec(pieza, mat(t), bb)
  const r = v => String(Math.round(v)).padStart(5)
  console.log(String(n).padStart(3), pieza.padEnd(13), `${r(bb.min[0])}..${r(bb.max[0])}   ${r(bb.min[1])}..${r(bb.max[1])}   ${r(bb.min[2])}..${r(bb.max[2])}`)
}
