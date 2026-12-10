/**
 * COPOL — une las lecciones de cada kit de madera en UNA sola, con todos los pasos del armado en orden.
 *
 *   node scripts/copol-madera-unir.js            muestra lo que haría
 *   node scripts/copol-madera-unir.js --subir    guarda copia en backups/ y aplica
 *
 * Se conserva la última lección del kit (la del robot terminado) y recibe los pasos de las anteriores.
 * De «conoce las piezas» solo pasan los pasos con foto: los de «busca tal pieza» sin imagen se quitan.
 * Las lecciones anteriores se borran (quedan en la copia de seguridad).
 */
const fs = require('fs')
const path = require('path')

// kit → [lecciones en orden de armado, la última es la que queda] y el nombre del modelo
const KITS = {
  'kit-copol-inicial-1': ['Generador eólico', ['copol-eolico-conoce-las-piezas', 'copol-eolico-arma-la-torre', 'copol-el-generador-eolico']],
  'kit-copol-inicial-2': ['Auto solar', ['copol-solar-conoce-las-piezas', 'copol-solar-arma-el-carro', 'copol-el-carro-solar']],
  'kit-copol-primero-egb': ['Robot garabateador', ['copol-pintador-piezas-y-plano', 'copol-pintador-arma-el-robot', 'copol-el-robot-pintador']],
  'kit-copol-segundo-egb': ['Perro robot', ['copol-perro-piezas-y-plano', 'copol-perro-arma-el-cuerpo', 'copol-el-robot-perro']],
  'kit-copol-tercero-egb': ['Robot carretilla', ['copol-carretilla-piezas-y-plano', 'copol-carretilla-arma-el-robot', 'copol-carretilla-piernas-y-carreta', 'copol-el-robot-carretilla']],
  'kit-copol-cuarto-egb': ['Robot tragamonedas', ['copol-tragamonedas-piezas-y-plano', 'copol-tragamonedas-arma-la-caja', 'copol-tragamonedas-el-mecanismo', 'copol-el-tragamonedas']],
  'kit-copol-quinto-egb': ['Cangrejo biónico', ['copol-cangrejo-piezas-y-plano', 'copol-cangrejo-motor-y-cuerpo', 'copol-cangrejo-ejes-y-manivelas', 'copol-el-cangrejo-bionico']],
}

async function main() {
  const SUBIR = process.argv.includes('--subir')
  const raiz = path.join(__dirname, '..')
  const envFile = [path.join(raiz, '.env.local'), path.join(raiz, '..', 'chaskibots-edu', '.env.local')].find(f => fs.existsSync(f))
  const env = Object.fromEntries(fs.readFileSync(envFile, 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^["']|["']$/g, '')]))
  const BASE = env.NEXT_PUBLIC_SUPABASE_URL, auth = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` }
  const rest = async (method, p, body) => {
    if (method !== 'GET' && !SUBIR) return null
    const r = await fetch(`${BASE}/rest/v1/${p}`, { method, headers: { ...auth, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: body ? JSON.stringify(body) : undefined })
    const x = await r.text()
    if (!r.ok) throw new Error(`${method} ${p}: ${r.status} ${x.slice(0, 300)}`)
    return x ? JSON.parse(x) : null
  }
  const todos = await rest('GET', `kit_proyectos?kit_id=in.(${Object.keys(KITS).join(',')})&select=*`)
  const copia = []
  const plan = []
  for (const [kitId, [modelo, slugs]] of Object.entries(KITS)) {
    const partes = slugs.map(s => todos.find(p => p.kit_id === kitId && p.slug === s))
    if (partes.some(p => !p)) { console.log(`${kitId}: ya está unido o falta una lección (${slugs.filter((s, i) => !partes[i]).join(', ')}): se deja igual`); continue }
    const final = partes[partes.length - 1], antes = partes.slice(0, -1)
    copia.push(...partes)
    const pasos = [], piezas = [], fallas = [], preguntas = [...final.guia.demuestra.preguntas]
    for (const p of partes) {
      for (const paso of p.guia.pasos) if (paso.fotoUrl || p === final) pasos.push(paso)
      for (const pz of p.guia.piezas) if (!piezas.find(x => x.nombre === pz.nombre)) piezas.push(pz)
      for (const f of p.guia.prueba.siNoFunciona) if (!fallas.find(x => x.problema === f.problema)) fallas.push(f)
      if (p !== final) for (const q of p.guia.demuestra.preguntas) if (preguntas.length < 5 && !preguntas.find(x => x.pregunta === q.pregunta)) preguntas.push(q)
    }
    const clases = Math.max(2, Math.round(pasos.length / 7))
    const guia = { ...final.guia, reto: { ...final.guia.reto, duracion: `${clases} clases de 40 minutos` }, piezas, pasos, prueba: { ...final.guia.prueba, siNoFunciona: fallas }, demuestra: { ...final.guia.demuestra, preguntas } }
    const cambio = { titulo: `Kit de madera · ${modelo}: armado completo paso a paso`, descripcion: `Todo el armado del ${modelo.toLowerCase()} en una sola lección: ${pasos.length} pasos con foto, desde la primera pieza hasta que funciona.`, guia }
    plan.push([final, antes, cambio])
    console.log(`${kitId}: «${cambio.titulo}» · ${pasos.length} pasos (${pasos.filter(x => x.fotoUrl).length} con foto) · ${piezas.length} piezas · ${preguntas.length} preguntas · se quitan ${antes.length} lecciones: ${antes.map(a => a.titulo).join(' | ')}`)
  }
  if (!SUBIR) return console.log('Simulación: nada se escribió. Usa --subir para aplicar.')
  fs.writeFileSync(path.join(raiz, 'backups', `copol-madera-unir-${new Date().toISOString().replace(/[:.]/g, '-')}.json`), JSON.stringify(copia))
  for (const [final, antes, cambio] of plan) {
    await rest('PATCH', `kit_proyectos?id=eq.${final.id}`, cambio)
    for (const a of antes) await rest('DELETE', `kit_proyectos?id=eq.${a.id}`)
  }
  console.log('Hecho.')
}
main().catch(e => { console.error(e.message); process.exit(1) })
