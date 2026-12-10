/**
 * COPOL — carga la malla 2027 del colegio (scripts/guias/copol-malla-2027.js).
 *
 * Por cada grado: crea o actualiza las clases de la malla como prácticas, en el orden de los
 * cuatro parciales; pone el proyecto integrador como principal; y pasa a «adicionales» los
 * proyectos ChaskiBots que ya estaban. No borra nada y se puede ejecutar más de una vez.
 *
 *   node scripts/copol-malla.js            muestra lo que haría
 *   node scripts/copol-malla.js --subir    lo hace (guarda copia en backups/)
 *   node scripts/copol-malla.js --subir kit-copol-cuarto-egb    solo ese grado
 */
const fs = require('fs')
const path = require('path')
const { MALLA } = require('./guias/copol-malla-2027.js')

const ROOT = path.join(__dirname, '..')
const SUBIR = process.argv.includes('--subir')
const SOLO = process.argv.slice(2).filter(a => a.startsWith('kit-'))
const envFile = [path.join(ROOT, '.env.local'), path.join(ROOT, '..', 'chaskibots-edu', '.env.local')].find(f => fs.existsSync(f))
const env = Object.fromEntries(fs.readFileSync(envFile, 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l))
  .map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^["']|["']$/g, '')] }))
const BASE = env.NEXT_PUBLIC_SUPABASE_URL, KEY = env.SUPABASE_SERVICE_ROLE_KEY
const auth = { apikey: KEY, Authorization: `Bearer ${KEY}` }

async function rest(method, pathname, body) {
  if (method !== 'GET' && !SUBIR) return null
  const res = await fetch(`${BASE}/rest/v1/${pathname}`, { method, headers: { ...auth, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${pathname}: ${res.status} ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : null
}

/** Revisa la forma de cada clase antes de tocar la base. */
function revisar(kitId, m) {
  const errores = [], slugs = new Set()
  const todas = [...m.parciales.flatMap(([, cs]) => cs), m.principal]
  for (const c of todas) {
    const e = t => errores.push(`${kitId} · ${c.slug}: ${t}`)
    if (slugs.has(c.slug)) e('slug repetido'); slugs.add(c.slug)
    const g = c.guia
    if (!g.reto.texto || !g.reto.paraQue) e('falta el reto o el para qué')
    if (g.piezas.length < 1 || g.piezas.some(p => !p || !p.nombre || !p.paraQue)) e('pieza sin nombre o sin explicación')
    if (g.pasos.length < 4 || g.pasos.some(p => !p.titulo || !p.texto)) e('menos de 4 pasos o un paso vacío')
    if (g.prueba.queDebePasar.length < 2 || g.prueba.siNoFunciona.length < 2) e('falta qué debe pasar o qué revisar')
    if (g.demuestra.preguntas.length < 3) e('menos de 3 preguntas')
    for (const q of g.demuestra.preguntas) if (q.opciones.length !== 3 || new Set(q.opciones).size !== 3 || !q.explicacion) e(`pregunta mal formada: ${q.pregunta}`)
    if (!c.objetivos?.length || !c.descripcion) e('falta descripción u objetivos')
    // Proyectos con placa: la tabla de conexiones, los pasos y el programa deben coincidir.
    if (c.conexiones) {
      if (!c.programa) e('tiene conexiones pero no programa')
      const usadas = new Set()
      for (const p of g.pasos) for (const i of p.conexiones || []) { if (i < 0 || i >= c.conexiones.length) e(`paso «${p.titulo}» apunta a una conexión que no existe`); usadas.add(i) }
      const sinPaso = c.conexiones.map((x, i) => (usadas.has(i) ? null : `${x[0]} ${x[1]}`)).filter(Boolean)
      if (sinPaso.length) e(`conexiones que ningún paso arma: ${sinPaso.join(', ')}`)
      for (const [comp, , pin] of c.conexiones) {
        const m = /^(D|A)(\d+)$/.exec(pin)
        if (!m) continue
        const n = m[1] === 'A' ? `A${m[2]}` : m[2]
        if (!new RegExp(`(^|[^\\w])${n}([^\\w]|$)`).test(c.programa)) e(`el pin ${pin} (${comp}) no aparece en el programa`)
      }
    }
  }
  return errores
}

async function main() {
  const kitIds = Object.keys(MALLA).filter(k => !SOLO.length || SOLO.includes(k))
  const errores = kitIds.flatMap(k => revisar(k, MALLA[k]))
  if (errores.length) { console.error(errores.join('\n')); process.exit(1) }

  if (process.argv.includes('--programas')) { // deja cada programa en una carpeta para compilarlo con arduino-cli
    const dir = process.argv[process.argv.indexOf('--programas') + 1]
    for (const k of kitIds) for (const c of [...MALLA[k].parciales.flatMap(([, cs]) => cs), MALLA[k].principal]) if (c.programa) {
      const nombre = c.slug.replace(/-/g, '_'); fs.mkdirSync(path.join(dir, nombre), { recursive: true }); fs.writeFileSync(path.join(dir, nombre, `${nombre}.ino`), c.programa)
    }
    return
  }
  const kits = await rest('GET', `kits?id=in.(${kitIds.join(',')})&select=*`)
  const proyectos = await rest('GET', `kit_proyectos?kit_id=in.(${kitIds.join(',')})&select=*`)
  if (SUBIR) {
    fs.mkdirSync(path.join(ROOT, 'backups'), { recursive: true })
    const copia = path.join(ROOT, 'backups', `copol-malla-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
    fs.writeFileSync(copia, JSON.stringify({ kits, proyectos }))
    console.log('Copia de seguridad:', copia)
  }

  let turno = 0
  const repartir = g => { for (const pr of g.demuestra.preguntas) { const pos = turno++ % pr.opciones.length; const [b] = pr.opciones.splice(pr.correcta, 1); pr.opciones.splice(pos, 0, b); pr.correcta = pos } return g }

  for (const kitId of kitIds) {
    const m = MALLA[kitId], kit = kits.find(k => k.id === kitId)
    if (!kit) { console.log('¡No existe', kitId); continue }
    const actuales = proyectos.filter(p => p.kit_id === kitId)
    const filas = [], extras = {}
    for (const c of [...m.parciales.flatMap(([, cs]) => cs), m.principal]) if (c.conexiones) extras[c.slug] = c
    // Circuito dibujado de una clase sin placa: se sube al almacenamiento y queda como esquema de la lección.
    const dibujos = Object.fromEntries([...m.parciales.flatMap(([, cs]) => cs), m.principal].filter(c => c.dibujo).map(c => [c.slug, c.dibujo]))
    const dibujar = async (id, nombre) => {
      const archivo = path.join(ROOT, 'public', 'kits', 'copol', `${nombre}.webp`)
      if (!fs.existsSync(archivo)) throw new Error(`Falta el dibujo ${nombre}.webp: corre node scripts/copol/dibujos-malla.js`)
      if (!SUBIR) return
      const buf = fs.readFileSync(archivo)
      const destino = `copol/${nombre}-${require('crypto').createHash('sha1').update(buf).digest('hex').slice(0, 8)}.webp`
      const r = await fetch(`${BASE}/storage/v1/object/kit-fotos/${destino}`, { method: 'POST', headers: { ...auth, 'Content-Type': 'image/webp', 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' }, body: buf })
      if (!r.ok) throw new Error(`subir ${destino}: ${r.status} ${(await r.text()).slice(0, 200)}`)
      await rest('DELETE', `kit_esquemas?proyecto_id=eq.${id}`)
      await rest('POST', 'kit_esquemas', { proyecto_id: id, tipo: 'imagen', url: `${BASE}/storage/v1/object/public/kit-fotos/${destino}` })
    }
    // Armado paso a paso: cada paso de la guía lleva su cuadro (el circuito como va quedando en ese momento).
    const subidas = {}
    const fotosPaso = async f => {
      const nombre = dibujos[f.slug]
      if (!nombre) return
      for (const [i, paso] of f.guia.pasos.entries()) {
        const cuadro = path.join(ROOT, 'public', 'kits', 'copol', 'pasos', `${nombre}-${i + 1}.webp`)
        const archivo = fs.existsSync(cuadro) ? cuadro : path.join(ROOT, 'public', 'kits', 'copol', `${nombre}.webp`)
        const buf = fs.readFileSync(archivo)
        const destino = `copol/pasos/${nombre}-${require('crypto').createHash('sha1').update(buf).digest('hex').slice(0, 10)}.webp`
        if (SUBIR && !subidas[destino]) {
          const r = await fetch(`${BASE}/storage/v1/object/kit-fotos/${destino}`, { method: 'POST', headers: { ...auth, 'Content-Type': 'image/webp', 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' }, body: buf })
          if (!r.ok) throw new Error(`subir ${destino}: ${r.status} ${(await r.text()).slice(0, 200)}`)
          subidas[destino] = true
        }
        paso.fotoUrl = `${BASE}/storage/v1/object/public/kit-fotos/${destino}`
      }
    }
    // Conexiones y programa de un proyecto con placa: se reemplazan completos.
    const tecnico = async (id, c) => {
      await rest('DELETE', `kit_conexiones?proyecto_id=eq.${id}`)
      await rest('POST', 'kit_conexiones', c.conexiones.map(([componente, pin_componente, pin_placa, nota], i) => ({ proyecto_id: id, componente, pin_componente, pin_placa, nota: nota || null, orden: i + 1 })))
      await rest('DELETE', `kit_codigos?proyecto_id=eq.${id}`)
      await rest('POST', 'kit_codigos', { proyecto_id: id, lenguaje: 'arduino', contenido: c.programa, version: 1 })
    }
    m.parciales.forEach(([parcial, clases], i) => clases.forEach((c, j) => {
      const etiqueta = parcial.split(' · ')[0].replace('Parcial ', 'P')
      filas.push({ kit_id: kitId, slug: c.slug, titulo: `${etiqueta} · ${c.titulo}`, tipo: 'practica', orden: -1000 + (i + 1) * 100 + j + 1, descripcion: c.descripcion, objetivos: c.objetivos, guia: repartir(c.guia) })
    }))
    const pr = m.principal
    filas.push({ kit_id: kitId, slug: pr.slug, titulo: pr.titulo, tipo: 'principal', orden: 1, descripcion: pr.descripcion, objetivos: pr.objetivos, guia: repartir(pr.guia) })

    // Los proyectos que ya estaban pasan a adicionales (se quita el principal anterior antes de poner el nuevo).
    const propios = new Set(filas.map(f => f.slug))
    const anteriores = actuales.filter(p => !propios.has(p.slug))
    const orden = s => { const i = (m.nuestros || []).indexOf(s); return i < 0 ? 99 : i }
    anteriores.sort((a, b) => orden(a.slug) - orden(b.slug) || a.orden - b.orden)
    let n = 2, movidas = 0
    for (const p of anteriores) {
      const cambio = { tipo: 'adicional', orden: n++ }
      if (p.tipo !== cambio.tipo || p.orden !== cambio.orden) { await rest('PATCH', `kit_proyectos?id=eq.${p.id}`, cambio); movidas++ }
    }
    let nuevas = 0, actualizadas = 0
    for (const f of filas) {
      const ya = actuales.find(p => p.slug === f.slug)
      await fotosPaso(f)
      if (ya) {
        // No se pisa una foto o un video que el docente haya puesto a mano desde el editor.
        if (ya.guia?.reto?.fotoUrl) f.guia.reto.fotoUrl = ya.guia.reto.fotoUrl
        if (ya.guia?.reto?.videoUrl) f.guia.reto.videoUrl = ya.guia.reto.videoUrl
        await rest('PATCH', `kit_proyectos?id=eq.${ya.id}`, f); actualizadas++
        if (extras[f.slug]) await tecnico(ya.id, extras[f.slug])
        if (dibujos[f.slug]) await dibujar(ya.id, dibujos[f.slug])
      } else {
        const r = await rest('POST', 'kit_proyectos', f); nuevas++
        if (extras[f.slug] && r) await tecnico(r[0].id, extras[f.slug])
        if (dibujos[f.slug]) await dibujar(r ? r[0].id : null, dibujos[f.slug])
      }
    }
    await rest('PATCH', `kits?id=eq.${encodeURIComponent(kitId)}`, { name: m.nombre, description: m.descripcion, proyecto_principal: m.proyectoPrincipal, ...(m.placa ? { placa_id: m.placa } : {}), ...(m.alimentacion ? { alimentacion: m.alimentacion } : {}), ...(m.notas ? { notas: m.notas } : {}) })
    console.log(`${kitId}: ${filas.length} clases de la malla (${nuevas} nuevas, ${actualizadas} actualizadas) · ${Object.keys(extras).length} con conexiones y programa · ${anteriores.length} proyectos ChaskiBots como adicionales (${movidas} movidos)`)
    for (const [parcial, clases] of m.parciales) console.log(`   ${parcial}: ${clases.map(c => c.titulo).join(' | ')}`)
    console.log(`   Proyecto integrador: ${pr.titulo}`)
  }
  console.log(SUBIR ? 'Hecho.' : 'Simulación: nada se escribió. Usa --subir para aplicar.')
}
main().catch(e => { console.error(e); process.exit(1) })
