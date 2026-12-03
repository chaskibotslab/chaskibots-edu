/**
 * COPOL · 6.º EGB vuelve a Arduino UNO (antes ESP32).
 *
 * Copia el contenido del kit de 8.º de la Academia (kit-lv-octavo-egb, Arduino UNO R3)
 * sobre las lecciones de kit-copol-sexto-egb: guía, conexiones, código, esquema,
 * materiales y ficha técnica del kit. Las lecciones se emparejan por slug
 * («semaforo-inteligente» → «copol-semaforo-inteligente»).
 *
 *   node scripts/copol-sexto-arduino.js            simulación
 *   node scripts/copol-sexto-arduino.js --subir    aplica (deja copia en backups/)
 */
const fs = require('fs')
const path = require('path')
const ROOT = path.join(__dirname, '..')
const SUBIR = process.argv.includes('--subir')
const ORIGEN = 'kit-lv-octavo-egb', DESTINO = 'kit-copol-sexto-egb'

const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]))
const BASE = env.NEXT_PUBLIC_SUPABASE_URL, KEY = env.SUPABASE_SERVICE_ROLE_KEY
async function rest(method, pathname, body) {
  if (method !== 'GET' && !SUBIR) return null
  const res = await fetch(`${BASE}/rest/v1/${pathname}`, { method, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${pathname}: ${res.status} ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : null
}

// Lo único que cambia del texto: el grado y el colegio.
const adaptar = s => s
  .replace(/Kit 8vo EGB/g, 'Kit 6to EGB').replace(/\b8vo\b/g, '6to').replace(/\boctavo\b/gi, 'sexto')
  .replace(/^\s*Academia Militar Lizardo Alfonzo Villamar[ií]n\r?\n/m, '  Institucion Educativa COPOL\n')
const profundo = v => typeof v === 'string' ? adaptar(v) : Array.isArray(v) ? v.map(profundo) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, profundo(x)])) : v

async function main() {
  const [origen] = await rest('GET', `kits?id=eq.${ORIGEN}&select=*`), [destino] = await rest('GET', `kits?id=eq.${DESTINO}&select=*`)
  const leer = async kit => {
    const proyectos = await rest('GET', `kit_proyectos?kit_id=eq.${kit}&select=*`)
    const ids = proyectos.map(p => p.id).join(',')
    const de = t => rest('GET', `${t}?proyecto_id=in.(${ids})&select=*`)
    return { proyectos, conexiones: await de('kit_conexiones'), codigos: await de('kit_codigos'), esquemas: await de('kit_esquemas'), materiales: await rest('GET', `kit_materiales?kit_id=eq.${kit}&select=*`) }
  }
  const A = await leer(ORIGEN), C = await leer(DESTINO)
  if (SUBIR) {
    fs.mkdirSync(path.join(ROOT, 'backups'), { recursive: true })
    const copia = path.join(ROOT, 'backups', `copol-sexto-esp32-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
    fs.writeFileSync(copia, JSON.stringify({ kit: destino, ...C }))
    console.log('Copia de seguridad:', copia)
  }

  const sinId = ({ id, created_at, ...resto }) => resto
  for (const p of A.proyectos) {
    const q = C.proyectos.find(x => x.slug === `copol-${p.slug}`)
    if (!q) { console.log('¡Sin pareja en COPOL:', p.slug); continue }
    const fila = profundo({ titulo: p.titulo, tipo: p.tipo, orden: p.orden, descripcion: p.descripcion, objetivos: p.objetivos, guia: p.guia })
    const resto = JSON.stringify(fila).match(/Academia|Lizardo|ESP32|GPIO/g)
    await rest('PATCH', `kit_proyectos?id=eq.${q.id}`, fila)
    for (const t of ['kit_conexiones', 'kit_codigos', 'kit_esquemas']) await rest('DELETE', `${t}?proyecto_id=eq.${q.id}`)
    const copiar = async (t, filas) => { const f = filas.filter(x => x.proyecto_id === p.id).map(x => profundo({ ...sinId(x), proyecto_id: q.id })); if (f.length) await rest('POST', t, f); return f.length }
    const n = [await copiar('kit_conexiones', A.conexiones), await copiar('kit_codigos', A.codigos), await copiar('kit_esquemas', A.esquemas)]
    console.log(`${q.slug}: ${n[0]} conexiones, ${n[1]} código, ${n[2]} esquema${resto ? ' · OJO, texto por revisar: ' + [...new Set(resto)].join(', ') : ''}`)
  }

  // Materiales: los mismos del kit de Arduino UNO.
  await rest('DELETE', `kit_materiales?kit_id=eq.${DESTINO}`)
  await rest('POST', 'kit_materiales', A.materiales.map(m => ({ ...sinId(m), kit_id: DESTINO })))
  console.log('Materiales:', A.materiales.map(m => `${m.material_id}×${m.cantidad ?? '-'}`).join(', '))

  await rest('PATCH', `kits?id=eq.${DESTINO}`, {
    name: 'Electrónica y programación con Arduino',
    description: 'Kit 6to EGB — COPOL. Electrónica y programación con Arduino UNO: semáforo inteligente y cuatro proyectos más.',
    placa_id: origen.placa_id, proyecto_principal: origen.proyecto_principal, alimentacion: origen.alimentacion,
    advertencia_seguridad: origen.advertencia_seguridad, notas: origen.notas, components: origen.components, skills: origen.skills,
  })
  console.log('Ficha del kit: placa', origen.placa_id, '· alimentación:', origen.alimentacion)
  console.log(SUBIR ? 'Hecho.' : 'Simulación: nada se escribió. Usa --subir para aplicar.')
}
main().catch(e => { console.error(e); process.exit(1) })
