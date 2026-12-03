/**
 * COPOL — imágenes, plantillas, kit de madera y prácticas nuevas, puestos en la plataforma.
 *
 * Qué hace (se puede ejecutar más de una vez; no borra nada):
 *   1. Sube al almacenamiento público "kit-fotos" (carpeta copol/):
 *        - el dibujo del circuito de cada práctica (public/kits/copol/*.webp, ver scripts/copol/dibujos.js)
 *        - las plantillas A4 de los kits de cinta de cobre (PNG; el PDF se sirve desde public/kits/copol/)
 *        - la foto del kit de madera de cada curso (fotos/copol-madera/, carpeta fuera del repositorio)
 *        - una portada por kit: kit de madera + kit electrónico
 *   2. Crea las lecciones nuevas de scripts/guias/copol-ampliacion.js.
 *   3. Pone en cada lección su propia imagen (etapa "El reto" y esquema) y la plantilla para imprimir.
 *   4. Añade el kit de madera a la lista de materiales y a nombre, descripción y portada del kit.
 *
 *   node scripts/copol/dibujos.js          (antes, si cambiaron los dibujos)
 *   node scripts/copol-materiales.js       muestra lo que haría
 *   node scripts/copol-materiales.js --subir   lo hace (guarda copia en backups/)
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const sharp = require('sharp')
const { EXTRA } = require('./guias/copol-ampliacion.js')
const { MANUALES, QUITAR } = require('./guias/copol-manuales.js')

const ROOT = path.join(__dirname, '..')
const SUBIR = process.argv.includes('--subir')
const BUCKET = 'kit-fotos'
const DIBUJOS = path.join(ROOT, 'public', 'kits', 'copol')
const FOTOS = path.join(ROOT, 'fotos', 'copol-madera')
const FOTOS_MANUAL = path.join(ROOT, 'fotos', 'copol-manuales') // las saca scripts/copol/extraer-manuales.py
const FOTOS_INICIAL = path.join(ROOT, 'fotos', 'copol-iniciales') // recortes de la foto del kit de Inicial

const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l))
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
const TIPOS = { webp: 'image/webp', png: 'image/png' } // el almacenamiento no acepta PDF: los PDF se sirven desde public/kits/copol/
async function subir(nombre, buf, ext) {
  const destino = `copol/${nombre}-${crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8)}.${ext}`
  const url = `${BASE}/storage/v1/object/public/${BUCKET}/${destino}`
  if (SUBIR) {
    const res = await fetch(`${BASE}/storage/v1/object/${BUCKET}/${destino}`, { method: 'POST', headers: { ...auth, 'Content-Type': TIPOS[ext], 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' }, body: buf })
    if (!res.ok) throw new Error(`subir ${destino}: ${res.status} ${(await res.text()).slice(0, 200)}`)
  }
  return url
}

// ───────────────────────── qué lleva cada kit ─────────────────────────
const final = n => `/kits/circuitos/kit-${n}.webp`
const KITS = {
  'kit-copol-inicial-1': {
    grado: 'Inicial 1', manual: 'eolico', nombre: 'Generador eólico y caminos de cobre', electronico: 'la luciérnaga mágica (cinta de cobre)', circuito: final(1),
    plantilla: 'plantilla-inicial-1-luciernaga', conPlantilla: ['copol-luciernaga-pistas-de-cobre', 'copol-luciernaga-interruptor-de-papel', 'copol-la-luciernaga-magica'],
    fotos: { 'copol-luciernaga-luz-con-interruptor': 'i-0-luz-con-interruptor', 'copol-luciernaga-led-y-pila': 'i1-1-led-y-pila', 'copol-luciernaga-pistas-de-cobre': 'i1-2-pistas-de-cobre', 'copol-luciernaga-interruptor-de-papel': 'i1-3-interruptor-de-papel', 'copol-la-luciernaga-magica': final(1) },
  },
  'kit-copol-inicial-2': {
    grado: 'Inicial 2', manual: 'solar', nombre: 'Auto solar y caminos de cobre', electronico: 'el monstruo de ojos brillantes (cinta de cobre)', circuito: final(2),
    plantilla: 'plantilla-inicial-2-monstruo', conPlantilla: ['copol-monstruo-primer-ojo', 'copol-monstruo-dos-pistas', 'copol-monstruo-segundo-ojo', 'copol-el-monstruo-de-ojos-brillantes'],
    fotos: { 'copol-monstruo-luz-con-interruptor': 'i-0-luz-con-interruptor', 'copol-monstruo-primer-ojo': 'i2-1-primer-ojo', 'copol-monstruo-dos-pistas': 'i2-2-dos-pistas', 'copol-monstruo-segundo-ojo': 'i2-3-segundo-ojo', 'copol-el-monstruo-de-ojos-brillantes': final(2) },
  },
  'kit-copol-primero-egb': {
    grado: '1ro EGB', manual: 'garabateador', electronico: 'el semáforo de papel (cinta de cobre)', circuito: final(3),
    nombre: 'Robot garabateador y semáforo de papel',
    plantilla: 'plantilla-1ro-semaforo', conPlantilla: ['copol-semaforo-papel-luz-con-boton', 'copol-semaforo-papel-pila-con-pinza', 'copol-semaforo-papel-tres-luces', 'copol-el-semaforo-de-papel'],
    fotos: { 'copol-semaforo-papel-luz-con-boton': '1ro-1-luz-con-boton', 'copol-semaforo-papel-pila-con-pinza': '1ro-2-pila-con-pinza', 'copol-semaforo-papel-tres-luces': '1ro-3-tres-luces', 'copol-el-semaforo-de-papel': final(3) },
  },
  'kit-copol-segundo-egb': {
    grado: '2do EGB', manual: 'perro', electronico: 'el interruptor táctil mágico', circuito: final(4),
    nombre: 'Perro robot e interruptor táctil mágico',
    fotos: { 'copol-tactil-enciende-led': '2do-1-enciende-led', 'copol-tactil-un-transistor': '2do-2-un-transistor', 'copol-tactil-par-darlington': '2do-3-par-darlington', 'copol-interruptor-tactil-magico': final(4), 'copol-tactil-detector-de-humedad': final(4) },
  },
  'kit-copol-tercero-egb': {
    grado: '3ro EGB', manual: 'carretilla', electronico: 'la casa iluminada', circuito: final(5),
    nombre: 'Robot carretilla y casa iluminada',
    fotos: { 'copol-casa-enciende-led': '3ro-1-enciende-led', 'copol-casa-serie-y-paralelo': '3ro-2-serie-y-paralelo', 'copol-casa-cuatro-luces': '3ro-3-cuatro-luces', 'copol-casa-dimmer': '3ro-4-dimmer', 'copol-casa-iluminada': final(5) },
    orden: { 'copol-casa-enciende-led': -4, 'copol-casa-serie-y-paralelo': -3, 'copol-casa-cuatro-luces': -2 },
  },
  'kit-copol-cuarto-egb': {
    grado: '4to EGB', manual: 'tragamonedas', electronico: 'la farola inteligente', circuito: final(6),
    nombre: 'Robot tragamonedas y farola inteligente',
    fotos: { 'copol-farola-enciende-led': '4to-1-enciende-led', 'copol-farola-luz-que-obedece': '4to-2-luz-que-obedece', 'copol-farola-un-transistor': '4to-3-un-transistor', 'copol-farola-divisor-con-ldr': '4to-4-divisor-con-ldr', 'copol-farola-inteligente': final(6) },
    orden: { 'copol-farola-enciende-led': -8 },
  },
  'kit-copol-quinto-egb': {
    grado: '5to EGB', manual: 'cangrejo', electronico: 'el tanque de agua inteligente', circuito: final(7),
    nombre: 'Cangrejo biónico y tanque de agua inteligente', quitarMaterial: 'kit-madera-carro-rc',
    fotos: { 'copol-tanque-enciende-led': '5to-1-enciende-led', 'copol-tanque-led-con-pulsador': '5to-2-led-con-pulsador', 'copol-tanque-un-transistor': '5to-3-un-transistor', 'copol-tanque-sondas-en-agua': '5to-4-sondas-en-agua', 'copol-tanque-de-agua-inteligente': final(7) },
    orden: { 'copol-tanque-enciende-led': -8 },
  },
  'kit-copol-sexto-egb': { grado: '6to EGB', placa: 'Arduino UNO', mosaico: ['board-uno-r3', 'protoboard-400', 'servo-sg90', 'sensor-ir-fc51'] },
  'kit-copol-septimo-egb': { grado: '7mo EGB', mosaico: ['board-esp32-devkit', 'sensor-ultrasonico-hcsr04', 'servo-sg90', 'protoboard-400'] },
}
// Fotos sueltas de materiales que no tenían (fotos/copol-madera/mat-<id>.jpg|png|webp).
const MATERIALES_SUELTOS = ['pinza-papel', 'cartulina', 'boton-cartulina', 'caja-carton', 'botella-transparente']

const buscar = (dir, base) => ['jpg', 'jpeg', 'png', 'webp'].map(e => path.join(dir, `${base}.${e}`)).find(f => fs.existsSync(f))
const foto = async archivo => sharp(archivo).flatten({ background: '#ffffff' }).resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: false, kernel: 'lanczos3' }).webp({ quality: 86 }).toBuffer()

// Convierte un manual de armado en sus lecciones (una fila de kit_proyectos por lección).
const FALTA = { problema: 'Falta una pieza o una tabla se rompió', revisa: 'Busca dentro de la funda y entre los restos de la plancha de madera. Si no aparece, avisa a tu docente: una tabla rota se puede pegar con goma blanca.' }
const NO_ENCAJA = { problema: 'Una pieza no encaja', revisa: 'Mira otra vez su número y hacia dónde va el dibujo en la foto del paso. No la fuerces: la madera fina se quiebra.' }
function leccionesDeManual(m, u) {
  const nombrePieza = ([n, c]) => /^\d+$/.test(c) && c !== '1' ? `${c} × ${n}` : /^\d+$/.test(c) || c === '—' ? n : `${n} — ${c}`
  return m.lecciones.map((l, i) => {
    const ultima = i === m.lecciones.length - 1
    const pasos = []
    if (l.pasos) for (let n = l.pasos[0]; n <= l.pasos[1]; n++) { const [titulo, texto, consejo] = m.pasos[n - 1]; pasos.push({ titulo, texto, ...(consejo ? { consejo } : {}), fotoUrl: u.pasos[n - 1] }) }
    for (const [titulo, texto, consejo] of l.extra || []) pasos.push({ titulo, texto, ...(consejo ? { consejo } : {}) })
    if (ultima) pasos.push({ titulo: '¿Cómo funciona?', texto: `${m.funciona} El camino de la energía: ${m.cadena}.` })
    const guia = {
      reto: {
        texto: l.reto, paraQue: ultima ? `¿Sabías que…? ${m.sabias}` : l.paraQue, duracion: l.duracion,
        fotoUrl: l.fotoPiezas && u.piezas ? u.piezas : i === 0 || ultima || !l.pasos ? u.portada : u.pasos[l.pasos[1] - 1],
        manualUrl: `/kits/copol/${m.pdf}`,
      },
      piezas: l.piezas.map(k => { const [, , paraQue, cuidado] = m.piezas[k]; return { nombre: nombrePieza(m.piezas[k]), paraQue, ...(cuidado ? { cuidado } : {}) } }),
      pasos, codigo: [],
      prueba: { queDebePasar: l.debePasar, siNoFunciona: ultima ? m.fallas.map(([problema, revisa]) => ({ problema, revisa })) : [NO_ENCAJA, FALTA] },
      demuestra: { reto: ultima ? `Reto Chaski: ${m.retoChaski}` : l.demuestra, preguntas: l.preguntas.map(([pregunta, opciones, explicacion]) => ({ pregunta, opciones: [...opciones], correcta: 0, explicacion })) },
    }
    return [l.slug, l.titulo, l.tipo, l.orden, l.descripcion, l.objetivos, guia]
  })
}
const fotoPaso = async archivo => sharp(archivo).flatten({ background: '#ffffff' }).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 84 }).toBuffer()

// Portada: kit de madera a la izquierda y kit electrónico a la derecha, con su rótulo.
async function portada(maderaBuf, circuitoBuf, grado) {
  const W = 1200, H = 680, mitad = W / 2
  const a = await sharp(maderaBuf).resize({ width: mitad - 60, height: H - 150, fit: 'inside' }).png().toBuffer()
  const b = await sharp(circuitoBuf).resize({ width: mitad - 40, height: H - 150, fit: 'inside' }).png().toBuffer()
  const ma = await sharp(a).metadata(), mb = await sharp(b).metadata()
  const f = 'font-family="DejaVu Sans, Verdana, Arial, sans-serif"'
  const rotulos = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>
    <line x1="${mitad}" y1="90" x2="${mitad}" y2="${H - 20}" stroke="#dee2e6" stroke-width="3"/>
    <text x="${W / 2}" y="46" ${f} font-size="30" font-weight="bold" fill="#1c5fd4" text-anchor="middle">Kit ${grado} · COPOL: dos partes</text>
    <rect x="${mitad / 2 - 150}" y="66" width="300" height="42" rx="21" fill="#fff4e6" stroke="#e8590c" stroke-width="2"/><text x="${mitad / 2}" y="95" ${f} font-size="23" font-weight="bold" fill="#d9480f" text-anchor="middle">1 · Kit de madera</text>
    <rect x="${mitad * 1.5 - 150}" y="66" width="300" height="42" rx="21" fill="#e7f5ff" stroke="#1c7ed6" stroke-width="2"/><text x="${mitad * 1.5}" y="95" ${f} font-size="23" font-weight="bold" fill="#1864ab" text-anchor="middle">2 · Kit electrónico</text></svg>`)
  return sharp(rotulos).composite([
    { input: a, left: Math.round(mitad / 2 - ma.width / 2), top: Math.round(120 + (H - 140 - ma.height) / 2) },
    { input: b, left: Math.round(mitad * 1.5 - mb.width / 2), top: Math.round(120 + (H - 140 - mb.height) / 2) },
  ]).webp({ quality: 86 }).toBuffer()
}
async function mosaico(urls, grado, placa = 'ESP32') {
  const W = 1200, H = 680
  const partes = []
  for (const [i, u] of urls.entries()) {
    const r = await fetch(u); if (!r.ok) continue
    const b = await sharp(Buffer.from(await r.arrayBuffer())).flatten({ background: '#ffffff' }).resize({ width: 270, height: 420, fit: 'inside' }).png().toBuffer()
    const m = await sharp(b).metadata()
    partes.push({ input: b, left: Math.round(30 + i * 290 + (270 - m.width) / 2), top: Math.round(140 + (460 - m.height) / 2) })
  }
  const fondo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><text x="${W / 2}" y="60" font-family="DejaVu Sans, Verdana, Arial, sans-serif" font-size="30" font-weight="bold" fill="#1c5fd4" text-anchor="middle">Kit ${grado} · COPOL: electrónica y programación con ${placa}</text></svg>`)
  return sharp(fondo).composite(partes).webp({ quality: 86 }).toBuffer()
}

async function main() {
  const enc = encodeURIComponent
  const kits = await rest('GET', `kits?school_id=eq.school-copol&select=*`)
  const ids = kits.map(k => k.id)
  const proyectos = await rest('GET', `kit_proyectos?kit_id=in.(${ids.join(',')})&select=*`)
  const esquemas = await rest('GET', `kit_esquemas?proyecto_id=in.(${proyectos.map(p => p.id).join(',')})&select=*`)
  const kitMat = await rest('GET', `kit_materiales?kit_id=in.(${ids.join(',')})&select=*`)
  const materiales = await rest('GET', `materiales?select=*`)
  if (SUBIR) {
    fs.mkdirSync(path.join(ROOT, 'backups'), { recursive: true })
    const copia = path.join(ROOT, 'backups', `copol-materiales-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
    fs.writeFileSync(copia, JSON.stringify({ kits, proyectos, esquemas, kitMat, materiales }))
    console.log('Copia de seguridad:', copia)
  }

  // 1. Imágenes
  const url = {}
  for (const f of fs.readdirSync(DIBUJOS)) {
    const ext = f.split('.').pop()
    const base = f.replace(/\.\w+$/, ''), archivo = path.join(DIBUJOS, f)
    // El almacenamiento solo acepta WebP: la plantilla PNG se sube convertida (vista previa).
    if (ext === 'webp') url[f] = await subir(base, fs.readFileSync(archivo), 'webp')
    if (ext === 'png') url[f] = await subir(base, await sharp(archivo).webp({ quality: 90 }).toBuffer(), 'webp')
  }
  const dibujo = v => v.startsWith('/') ? v : url[`${v}.webp`]
  const faltan = []
  for (const id of MATERIALES_SUELTOS) {
    const a = buscar(FOTOS, `mat-${id}`)
    if (!a) { faltan.push(`mat-${id}`); continue }
    const u = await subir(`mat-${id}`, await foto(a), 'webp')
    if (materiales.find(m => m.id === id)) await rest('PATCH', `materiales?id=eq.${enc(id)}`, { foto_url: u })
  }

  // Kit electrónico real de Inicial 1 y 2 (foto «Kit Iniciales - componentes»): recortes por pieza.
  const local = {}
  if (fs.existsSync(FOTOS_INICIAL)) for (const f of fs.readdirSync(FOTOS_INICIAL)) local[f.replace(/\.\w+$/, '')] = await subir(`inicial-${f.replace(/\.\w+$/, '')}`, await foto(path.join(FOTOS_INICIAL, f)), 'webp')
  const INICIAL = [ // [material, nombre, categoría, cantidad, nota]
    ['portapila-cr2032-interruptor', 'Portapila CR2032 con interruptor y cables', 'alimentacion', 1, 'Guarda la pila de botón y la enciende o apaga.'],
    ['led-10mm-rojo', 'LED rojo grande (10 mm)', 'componente', 1, 'Para la primera luz: es fácil de agarrar.'],
    ['led-generico', null, null, 4, 'De 5 mm: azul, naranja, verde y transparente.'],
    ['led-con-cables', 'LED con cables rojo y negro', 'componente', 2, 'Son dos iguales: sirven para luces que deben brillar parejo. Rojo al +, negro al –.'],
  ]
  if (local['kit-completo']) for (const kitId of ['kit-copol-inicial-1', 'kit-copol-inicial-2']) {
    for (const [id, nombre, categoria, cantidad, nota] of INICIAL) {
      if (nombre && !materiales.find(x => x.id === id)) { await rest('POST', 'materiales', { id, nombre, categoria, foto_url: local[id] }); materiales.push({ id }) }
      if (kitMat.find(x => x.kit_id === kitId && x.material_id === id)) await rest('PATCH', `kit_materiales?kit_id=eq.${enc(kitId)}&material_id=eq.${enc(id)}`, { cantidad, nota })
      else await rest('POST', 'kit_materiales', { kit_id: kitId, material_id: id, cantidad, nota, incluido: true })
    }
  }

  // Reparte la respuesta correcta entre las posiciones (en el archivo va siempre primera).
  let turno = 0
  const repartir = g => { for (const pr of g.demuestra.preguntas) { const pos = turno++ % pr.opciones.length; const [b] = pr.opciones.splice(pr.correcta, 1); pr.opciones.splice(pos, 0, b); pr.correcta = pos } return g }

  for (const [kitId, c] of Object.entries(KITS)) {
    const kit = kits.find(k => k.id === kitId)
    if (!kit) { console.log('¡No existe', kitId); continue }
    const cambios = {}
    let fotoMadera = null

    if (c.mosaico) {
      const fotosMat = c.mosaico.map(id => materiales.find(m => m.id === id)?.foto_url).filter(Boolean)
      if (fotosMat.length >= 2) cambios.image_url = await subir(`portada-${kitId.replace('kit-copol-', '')}`, await mosaico(fotosMat, c.grado, c.placa), 'webp')
    } else {
      // Kit de madera: la foto, el nombre y las lecciones salen del manual de armado.
      const m = MANUALES[c.manual], archivo = c.manual, matId = m.material, nombreMadera = `${m.nombre.toLowerCase()} (modelo ${m.modelo})`
      const dirManual = path.join(FOTOS_MANUAL, archivo)
      const a = buscar(dirManual, 'portada')
      if (a) {
        const buf = await foto(a)
        fotoMadera = await subir(`madera-${archivo}`, buf, 'webp')
        const u = { portada: fotoMadera, pasos: [] }
        const lamina = buscar(dirManual, 'piezas')
        if (lamina) u.piezas = await subir(`manual-${archivo}-piezas`, await sharp(lamina).flatten({ background: '#ffffff' }).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 86 }).toBuffer(), 'webp')
        for (let n = 1; n <= m.pasos.length; n++) u.pasos.push(await subir(`manual-${archivo}-paso-${String(n).padStart(2, '0')}`, await fotoPaso(path.join(dirManual, `paso-${String(n).padStart(2, '0')}.png`)), 'webp'))
        c.lecManual = leccionesDeManual(m, u)
        const circuito = fs.readFileSync(path.join(ROOT, 'public', c.circuito))
        cambios.image_url = await subir(`portada-${kitId.replace('kit-copol-', '')}`, await portada(buf, circuito, c.grado), 'webp')
        cambios.images = [fotoMadera, /inicial/.test(kitId) && local['kit-completo'], c.circuito].filter(Boolean).join(',')
      } else faltan.push(archivo)
      // material "kit de madera"
      const nombreMat = `Kit de madera: ${m.nombre.toLowerCase()} (${m.modelo})`, notaMat = 'Con manual de armado paso a paso. La lista completa de piezas está en la primera lección del kit de madera.'
      if (!materiales.find(x => x.id === matId)) { await rest('POST', 'materiales', { id: matId, nombre: nombreMat, categoria: 'componente', foto_url: fotoMadera }); materiales.push({ id: matId }) }
      else await rest('PATCH', `materiales?id=eq.${enc(matId)}`, { nombre: nombreMat, ...(fotoMadera ? { foto_url: fotoMadera } : {}) })
      if (!kitMat.find(x => x.kit_id === kitId && x.material_id === matId)) await rest('POST', 'kit_materiales', { kit_id: kitId, material_id: matId, cantidad: 1, nota: notaMat, incluido: true })
      else await rest('PATCH', `kit_materiales?kit_id=eq.${enc(kitId)}&material_id=eq.${enc(matId)}`, { nota: notaMat })
      if (c.quitarMaterial) await rest('DELETE', `kit_materiales?kit_id=eq.${enc(kitId)}&material_id=eq.${enc(c.quitarMaterial)}`)
      if (c.nombre) cambios.name = c.nombre
      const resto = (kit.description || '').replace(/^Kit [^.]*COPOL\.\s*(Dos partes:[^.]*\.\s*)?/, '').replace(/Kit de madera[^.]*\.\s*/g, '')
      cambios.description = `Kit ${c.grado} — COPOL. Dos partes: 1) kit de madera: ${nombreMadera}; 2) kit electrónico: ${c.electronico}. ${resto}`.trim()
    }
    if (Object.keys(cambios).length) await rest('PATCH', `kits?id=eq.${enc(kitId)}`, cambios)

    // 2. Lecciones nuevas
    for (const slug of QUITAR[kitId] || []) {
      const i = proyectos.findIndex(p => p.kit_id === kitId && p.slug === slug)
      if (i >= 0) { await rest('DELETE', `kit_proyectos?id=eq.${proyectos[i].id}`); proyectos.splice(i, 1); console.log('  se quita la lección', slug) }
    }
    const nuevas = [...(EXTRA[kitId] || []), ...(c.lecManual || [])]
    for (const [slug, titulo, tipo, orden, descripcion, objetivos, guia] of nuevas) {
      repartir(guia)
      for (const pz of guia.piezas) if (pz.fotoUrl?.startsWith('local:')) { const u = local[pz.fotoUrl.slice(6)]; if (u) pz.fotoUrl = u; else delete pz.fotoUrl }
      const fila = { kit_id: kitId, titulo, slug, tipo, orden, descripcion, objetivos, guia }
      const ya = proyectos.find(p => p.kit_id === kitId && p.slug === slug)
      if (ya) { Object.assign(ya, fila); await rest('PATCH', `kit_proyectos?id=eq.${ya.id}`, fila) }
      else { const r = await rest('POST', 'kit_proyectos', fila); proyectos.push(r ? r[0] : { ...fila, id: null, nueva: true }) }
    }

    // 3. Imagen y plantilla de cada lección
    const plantillaPng = c.plantilla && url[`${c.plantilla}.png`], plantillaPdf = c.plantilla && `/kits/copol/${c.plantilla}.pdf`
    for (const p of proyectos.filter(p => p.kit_id === kitId)) {
      if (!p.guia?.reto) continue
      const g = JSON.parse(JSON.stringify(p.guia)), antes = JSON.stringify(p.guia)
      const img = c.fotos?.[p.slug] ? dibujo(c.fotos[p.slug]) : null
      // No se pisa una foto real subida a mano desde el editor.
      const nuestra = u => !u || u.startsWith('/kits/circuitos/') || u.includes('/kit-fotos/copol/')
      if (img && nuestra(g.reto.fotoUrl)) g.reto.fotoUrl = img
      if (c.conPlantilla?.includes(p.slug) && plantillaPdf) {
        g.reto.plantillaUrl = plantillaPdf
        const pieza = { nombre: 'Plantilla impresa (hoja A4)', paraQue: 'Muestra dónde pegar la cinta de cobre, el LED y la pila. Tu docente la imprime al 100 % (tamaño real).', fotoUrl: plantillaPng }
        const i = g.piezas.findIndex(x => x.nombre === pieza.nombre)
        if (i >= 0) g.piezas[i] = pieza; else g.piezas.unshift(pieza)
      }
      const fila = {}
      if (JSON.stringify(g) !== antes) fila.guia = g
      if (c.orden?.[p.slug] != null && p.orden !== c.orden[p.slug]) fila.orden = c.orden[p.slug]
      if (Object.keys(fila).length && p.id) await rest('PATCH', `kit_proyectos?id=eq.${p.id}`, fila)
      // esquema propio de la práctica
      if (c.fotos?.[p.slug] && p.id) {
        const e = esquemas.find(e => e.proyecto_id === p.id)
        if (!e) await rest('POST', 'kit_esquemas', { proyecto_id: p.id, tipo: 'imagen', url: img })
        else if (e.tipo === 'imagen' && nuestra(e.url) && e.url !== img) await rest('PATCH', `kit_esquemas?id=eq.${e.id}`, { url: img })
      }
    }
    const lista = proyectos.filter(p => p.kit_id === kitId)
    console.log(`${kitId}: ${lista.length} lecciones (${nuevas.length} de esta ampliación) · portada ${cambios.image_url ? 'sí' : 'NO'} · foto madera ${c.mosaico ? '—' : fotoMadera ? 'sí' : 'NO'}${c.plantilla ? ' · plantilla sí' : ''}`)
  }
  if (faltan.length) console.log('Fotos que faltan en fotos/copol-madera/:', faltan.join(', '))
  console.log(SUBIR ? 'Hecho.' : 'Simulación: nada se escribió. Usa --subir para aplicar.')
}
main().catch(e => { console.error(e); process.exit(1) })
