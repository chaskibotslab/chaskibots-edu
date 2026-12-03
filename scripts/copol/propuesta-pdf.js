/**
 * Genera «Propuesta_COPOL_por_grado.pdf»: qué recibe y qué hace cada grado de COPOL
 * (kit de madera + kit extra de electrónica + plataforma), con el valor por estudiante.
 *
 * Los datos salen de la plataforma (kits, lecciones y materiales de school-copol), así el
 * documento siempre coincide con lo que está cargado.
 *
 *   node scripts/copol/propuesta-pdf.js
 */
const fs = require('fs')
const path = require('path')
const os = require('os')
const { execFileSync } = require('child_process')
const sharp = require('sharp')
const { MANUALES } = require('../guias/copol-manuales.js')

const ROOT = path.join(__dirname, '..', '..')
const SALIDA = path.join(ROOT, 'Propuesta_COPOL_por_grado.pdf')
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'copol-pdf-'))
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]))
const BASE = env.NEXT_PUBLIC_SUPABASE_URL, KEY = env.SUPABASE_SERVICE_ROLE_KEY
const get = async p => (await fetch(`${BASE}/rest/v1/${p}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } })).json()
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')

// Orden, nombre del grado y uso de la plataforma (además de las lecciones del kit).
const GRADOS = [
  ['kit-copol-inicial-1', 'Inicial 1', '3 a 4 años', 'eolico', 'La luciérnaga mágica', [
    'El docente proyecta cada lección: fotos grandes de cada paso, sin necesidad de leer.',
    'Plantilla A4 de la luciérnaga para imprimir a tamaño real: muestra dónde pegar el cobre, el LED y la pila.',
    'Preguntas de comprobación con imágenes, que se responden en grupo.',
  ]],
  ['kit-copol-inicial-2', 'Inicial 2', '4 a 5 años', 'solar', 'El monstruo de ojos brillantes', [
    'El docente proyecta cada lección: fotos grandes de cada paso, sin necesidad de leer.',
    'Plantilla A4 del monstruo para imprimir a tamaño real.',
    'Preguntas de comprobación con imágenes, que se responden en grupo.',
  ]],
  ['kit-copol-primero-egb', '1.º EGB', '5 a 6 años', 'garabateador', 'El semáforo de papel', [
    'Lecciones guiadas paso a paso con foto; plantilla A4 del semáforo para imprimir.',
    'Preguntas de comprobación al final de cada lección.',
    'Simulador LEGO WeDo 2.0: primeros programas con bloques de íconos.',
  ]],
  ['kit-copol-segundo-egb', '2.º EGB', '6 a 7 años', 'perro', 'Interruptor táctil mágico', [
    'Lecciones guiadas con el dibujo del circuito de cada práctica en la protoboard.',
    'Preguntas de comprobación y reto «Demuestra lo que aprendiste».',
    'Simulador LEGO WeDo 2.0: motores y sensores con bloques.',
  ]],
  ['kit-copol-tercero-egb', '3.º EGB', '7 a 8 años', 'carretilla', 'Casa iluminada', [
    'Lecciones guiadas con el dibujo del circuito de cada práctica.',
    'Preguntas de comprobación y entrega de tareas (foto de la maqueta terminada).',
    'Simulador LEGO WeDo 2.0 y primeros retos de programación por bloques.',
  ]],
  ['kit-copol-cuarto-egb', '4.º EGB', '8 a 9 años', 'tragamonedas', 'Farola inteligente', [
    'Lecciones guiadas con el dibujo del circuito de cada práctica y tabla «si algo no funciona».',
    'Preguntas de comprobación y entrega de tareas con calificación del docente.',
    'ChaskiBlocks: programación por bloques. Simulador LEGO EV3.',
  ]],
  ['kit-copol-quinto-egb', '5.º EGB', '9 a 10 años', 'cangrejo', 'Tanque de agua inteligente', [
    'Lecciones guiadas con el dibujo del circuito de cada práctica y tabla «si algo no funciona».',
    'Preguntas de comprobación y entrega de tareas con calificación del docente.',
    'ChaskiBlocks: programación por bloques. Simulador LEGO EV3.',
  ]],
  ['kit-copol-sexto-egb', '6.º EGB', '10 a 11 años', null, 'Semáforo inteligente con paso peatonal', [
    'Cada proyecto trae el diagrama de conexiones cable por cable y el programa explicado por partes.',
    'Laboratorio de robótica 3D: el circuito se arma y se prueba en pantalla antes de armarlo de verdad.',
    'Programación del Arduino UNO con Arduino IDE y entrega de tareas con calificación del docente.',
  ]],
  ['kit-copol-septimo-egb', '7.º EGB', '11 a 12 años', null, 'Basurero inteligente con apertura automática', [
    'Cada proyecto trae el diagrama de conexiones cable por cable y el programa explicado por partes.',
    'Laboratorio de robótica 3D: el circuito se arma y se prueba en pantalla antes de armarlo de verdad.',
    'Curso de Python (24 lecciones) como introducción a la programación con texto.',
  ]],
]
const ES_MADERA = /eolico|solar|pintador|perro|carretilla|tragamonedas|cangrejo/
const minutos = l => parseInt(l.guia?.reto?.duracion) || 0
const horas = min => (min / 60).toFixed(1).replace('.', ',').replace(',0', '')

let n = 0
async function imagen(url, ancho = 360) { // baja la imagen, la reduce y devuelve su ruta local (así el PDF pesa poco)
  if (!url) return null
  let buf
  if (url.startsWith('/')) buf = fs.readFileSync(path.join(ROOT, 'public', url))
  else { const r = await fetch(url); if (!r.ok) return null; buf = Buffer.from(await r.arrayBuffer()) }
  const destino = path.join(TMP, `img-${n++}.jpg`)
  await sharp(buf).flatten({ background: '#ffffff' }).resize({ width: ancho, withoutEnlargement: true }).jpeg({ quality: 80 }).toFile(destino)
  return 'file:///' + destino.split(path.sep).join('/')
}

async function main() {
  const kits = await get('kits?school_id=eq.school-copol&select=*')
  const ids = kits.map(k => k.id).join(',')
  const lecciones = await get(`kit_proyectos?kit_id=in.(${ids})&select=id,kit_id,titulo,slug,tipo,orden,descripcion,guia&order=orden`)
  const esquemas = await get(`kit_esquemas?proyecto_id=in.(${lecciones.map(l => l.id).join(',')})&select=proyecto_id,tipo,url,contenido`)
  const kitMat = await get(`kit_materiales?kit_id=in.(${ids})&select=kit_id,cantidad,nota,materiales(id,nombre,categoria)`)

  const tarjeta = async (l, etiqueta) => {
    const esq = esquemas.find(e => e.proyecto_id === l.id)
    let img = await imagen(l.guia?.reto?.fotoUrl || (esq?.tipo === 'imagen' ? esq.url : null))
    if (!img && esq?.tipo === 'svg' && esq.contenido) { // esquema de conexiones dibujado (Arduino)
      const destino = path.join(TMP, `esq-${n++}.jpg`)
      await sharp(Buffer.from(esq.contenido), { density: 96 }).flatten({ background: '#ffffff' }).resize({ width: 420 }).jpeg({ quality: 82 }).toFile(destino)
      img = 'file:///' + destino.split(path.sep).join('/')
    }
    const min = minutos(l)
    return `<div class="lec">${img ? `<img src="${img}">` : '<div class="sinimg">Diagrama de conexiones y programa en la plataforma</div>'}
      <div><span class="tag ${etiqueta[1]}">${etiqueta[0]}</span>${min ? `<span class="min">${min} min</span>` : ''}
      <b>${esc(l.titulo.replace(/^Kit de madera · /, ''))}</b><p>${esc(l.descripcion)}</p></div></div>`
  }

  const resumen = [], paginas = []
  for (const [kitId, grado, edad, manual, proyecto, plataforma] of GRADOS) {
    const kit = kits.find(k => k.id === kitId), lecs = lecciones.filter(l => l.kit_id === kitId)
    const madera = lecs.filter(l => ES_MADERA.test(l.slug)), elec = lecs.filter(l => !ES_MADERA.test(l.slug))
    const esProyecto = l => manual ? (l.guia?.reto?.fotoUrl || '').startsWith('/kits/circuitos/') && l.tipo !== 'adicional' : l.tipo === 'principal'
    const pre = elec.filter(l => !esProyecto(l) && l.tipo !== 'adicional'), principal = elec.filter(esProyecto), extra = elec.filter(l => l.tipo === 'adicional')
    const m = manual && MANUALES[manual]
    const mats = kitMat.filter(x => x.kit_id === kitId && !/^kit-madera/.test(x.materiales.id))
      .sort((a, b) => a.materiales.nombre.localeCompare(b.materiales.nombre))
      .map(x => `<li>${x.cantidad ? `<b>${x.cantidad} ×</b> ` : ''}${esc(x.materiales.nombre)}${!x.cantidad && x.nota ? ` (${esc(x.nota)})` : ''}</li>`).join('')
    const minTotal = lecs.reduce((s, l) => s + minutos(l), 0)
    const precio = Number(kit.price)
    resumen.push({ grado, madera: m ? `${m.nombre} (${m.modelo})` : '—', proyecto, lecciones: lecs.length, min: minTotal, precio, sinDuracion: lecs.filter(l => !minutos(l)).length })

    const portada = await imagen(kit.image_url, 1000)
    let h = `<section class="grado"><header><div><small>Institución Educativa COPOL · Programa de robótica y electrónica</small><h2>${grado}</h2><span class="edad">${edad}</span></div>
      <div class="precio"><small>Valor por estudiante</small><b>$${precio}</b><small>kit completo + plataforma</small></div></header>
      <h3 class="nombre">${esc(kit.name)}</h3>
      <div class="dos">
        <div class="caja">${portada ? `<img class="portada" src="${portada}">` : ''}</div>
        <div class="caja incluye"><h4>Qué recibe cada estudiante</h4><table>
          ${m ? `<tr><td>1</td><td><b>Kit de madera: ${esc(m.nombre)}</b> (modelo ${m.modelo})<br>${m.piezas.length} tipos de pieza · armado en ${m.pasos.length} pasos con manual ilustrado</td></tr>` : ''}
          <tr><td>${m ? 2 : 1}</td><td><b>Kit ${m ? 'extra de electrónica' : `de electrónica y programación con ${/sexto/.test(kitId) ? 'Arduino UNO' : 'ESP32'}`}</b><br>Proyecto: ${esc(proyecto)}</td></tr>
          <tr><td>${m ? 3 : 2}</td><td><b>Plataforma edu.chaskibots.com</b><br>${lecs.length} lecciones guiadas${minTotal ? ` · ${horas(minTotal)} horas de clase` : ''}${m ? ' · manual de armado en PDF' : ''}</td></tr>
        </table></div>
      </div>`
    if (m) h += `<div class="dos"><div class="caja"><h4>Kit de madera · ${esc(m.nombre)}</h4><p>${esc(m.funciona)}</p><p class="cadena">${esc(m.cadena)}</p>
        <p><b>Piezas:</b> ${m.piezas.map(p => esc(p[0]) + (/^\d+$/.test(p[1]) ? ` (${p[1]})` : '')).join(' · ')}.</p></div>
        <div class="caja"><h4>Kit extra · materiales de electrónica</h4><ul class="mats">${mats}</ul></div></div>`
    else h += `<div class="caja"><h4>Materiales del kit</h4><ul class="mats tres">${mats}</ul></div>`

    h += `<h4 class="ruta">Ruta de aprendizaje · circuitos y proyectos de electrónica</h4><div class="lecs">`
    for (const [i, l] of pre.entries()) h += await tarjeta(l, [`Pre-proyecto ${i + 1}`, 'pre'])
    for (const l of principal) h += await tarjeta(l, ['Proyecto principal', 'pri'])
    for (const l of extra) h += await tarjeta(l, ['Proyecto adicional', 'adi'])
    h += `</div>`
    if (madera.length) {
      h += `<h4 class="ruta">Ruta de aprendizaje · kit de madera</h4><div class="lecs">`
      for (const [i, l] of madera.entries()) h += await tarjeta(l, i === madera.length - 1 ? ['Robot terminado', 'pri'] : [`Armado ${i + 1}`, 'mad'])
      h += `</div>`
    }
    h += `<div class="caja plataforma"><h4>En la plataforma, este grado…</h4><ul>${plataforma.map(t => `<li>${esc(t)}</li>`).join('')}
      <li>Cada lección sigue el mismo método: el reto, las piezas, los pasos con foto, la prueba («qué debe pasar» y «si algo no funciona») y las preguntas.</li></ul></div></section>`
    paginas.push(h)
  }

  const total = resumen.reduce((s, r) => s + r.lecciones, 0)
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 13mm 12mm; }
    * { box-sizing: border-box; } body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; font-size: 9.6pt; line-height: 1.38; margin: 0; }
    h1 { font-size: 30pt; margin: 0; color: #0b4fb3; line-height: 1.1; } h2 { font-size: 22pt; margin: 0; color: #0b4fb3; } h3 { margin: 6px 0; font-size: 13pt; } h4 { margin: 0 0 4px; font-size: 10.5pt; color: #0b4fb3; }
    small { color: #6b7280; font-size: 8pt; } p { margin: 3px 0; }
    .tapa { height: 262mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always; }
    .tapa .franja { background: linear-gradient(120deg, #0b4fb3, #1c7ed6); color: #fff; border-radius: 18px; padding: 28px 30px; } .tapa h1 { color: #fff; } .tapa p { font-size: 12.5pt; }
    .tapa .tres { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 22px; } .tapa .tres div { border: 1.5px solid #cfe0fa; border-radius: 14px; padding: 14px; } .tapa .tres b { color: #0b4fb3; font-size: 12pt; display: block; margin-bottom: 4px; }
    table.res { width: 100%; border-collapse: collapse; margin-top: 8px; } table.res th { background: #0b4fb3; color: #fff; text-align: left; padding: 6px 7px; font-size: 8.8pt; } table.res td { padding: 6px 7px; border-bottom: 1px solid #e5e7eb; vertical-align: top; } table.res td.n { text-align: center; white-space: nowrap; } table.res td.v { font-weight: 700; color: #0b4fb3; text-align: right; white-space: nowrap; font-size: 11pt; }
    .resumen { page-break-after: always; } .nota { background: #f3f7ff; border-left: 4px solid #1c7ed6; border-radius: 8px; padding: 9px 12px; margin-top: 12px; }
    section.grado { page-break-before: always; } section.grado:first-of-type { page-break-before: auto; }
    header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #0b4fb3; padding-bottom: 6px; } .edad { color: #6b7280; }
    .precio { background: #0b4fb3; color: #fff; border-radius: 12px; padding: 6px 16px; text-align: center; } .precio small { color: #dbeafe; display: block; } .precio b { font-size: 21pt; line-height: 1.05; }
    .nombre { color: #111827; } .dos { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-bottom: 9px; }
    .caja { border: 1.2px solid #dbe3ef; border-radius: 11px; padding: 9px 11px; break-inside: avoid; } .portada { width: 100%; border-radius: 6px; display: block; }
    .incluye table { border-collapse: collapse; } .incluye td { padding: 5px 4px; vertical-align: top; border-bottom: 1px solid #eef2f7; } .incluye td:first-child { font-weight: 800; color: #fff; } .incluye td:first-child { width: 22px; } .incluye tr td:first-child { background: #1c7ed6; border-radius: 6px; text-align: center; }
    .cadena { background: #fff7e6; border-radius: 6px; padding: 3px 8px; color: #b45309; font-weight: 600; }
    ul { margin: 2px 0; padding-left: 16px; } .mats { columns: 2; column-gap: 14px; font-size: 8.8pt; } .mats.tres { columns: 3; }
    .ruta { margin: 10px 0 5px; border-left: 4px solid #f59f00; padding-left: 7px; color: #111827; }
    .lecs { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; } .lec { display: flex; gap: 8px; border: 1px solid #e5e7eb; border-radius: 9px; padding: 6px; break-inside: avoid; font-size: 8.6pt; }
    .lec img, .sinimg { width: 92px; height: 66px; object-fit: contain; border-radius: 5px; background: #f8fafc; flex: none; } .sinimg { font-size: 6.6pt; color: #64748b; display: flex; align-items: center; text-align: center; padding: 4px; border: 1px dashed #cbd5e1; }
    .lec b { display: block; font-size: 9.2pt; } .lec p { margin: 1px 0 0; color: #4b5563; }
    .tag { font-size: 7pt; font-weight: 700; border-radius: 20px; padding: 1px 7px; text-transform: uppercase; letter-spacing: .3px; } .pre { background: #e7f5ff; color: #1864ab; } .pri { background: #d3f9d8; color: #2b8a3e; } .adi { background: #f3e8ff; color: #7e22ce; } .mad { background: #fff4e6; color: #d9480f; }
    .min { float: right; color: #6b7280; font-size: 7.6pt; }
    .plataforma { margin-top: 9px; background: #f3f7ff; border-color: #cfe0fa; }
  </style></head><body>
  <div class="tapa"><div class="franja"><small style="color:#dbeafe;font-size:10pt;letter-spacing:1px">CHASKI BOTS LAB · ROBÓTICA, AUTOMATIZACIÓN Y ELECTRÓNICA</small>
    <h1>Programa de robótica y electrónica educativa</h1><p>Institución Educativa COPOL · de Inicial 1 a 7.º EGB</p>
    <p style="font-size:10.5pt">Qué recibe y qué hace cada grado: kit de madera, kit extra de electrónica y plataforma, con el valor por estudiante.</p></div>
    <div class="tres"><div><b>1 · Kit de madera</b>Un robot o máquina que el estudiante arma con manual ilustrado paso a paso: energía eólica y solar, engranajes, manivelas y circuitos con motor.</div>
    <div><b>2 · Kit extra de electrónica</b>Componentes reales para armar circuitos: de la cinta de cobre y el LED en Inicial hasta la programación de un Arduino UNO en 6.º y de un ESP32 en 7.º.</div>
    <div><b>3 · Plataforma</b>${total} lecciones guiadas en edu.chaskibots.com: pre-proyectos, proyecto principal, fotos de cada paso, preguntas, simuladores y tareas.</div></div>
    <p style="margin-top:26px;color:#6b7280">Documento generado el ${new Date().toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' })} a partir del contenido cargado en la plataforma.</p></div>

  <div class="resumen"><h2>Resumen por grado</h2><p>Cada grado trabaja primero unos <b>pre-proyectos</b> (prácticas cortas con un resultado visible) y después su <b>proyecto principal</b>.</p>
    <table class="res"><tr><th>Grado</th><th>Kit de madera</th><th>Proyecto de electrónica (kit extra)</th><th>Lecciones en la plataforma</th><th>Horas de clase</th><th>Valor por estudiante</th></tr>
    ${resumen.map(r => `<tr><td><b>${r.grado}</b></td><td>${esc(r.madera)}</td><td>${esc(r.proyecto)}</td><td class="n">${r.lecciones}</td><td class="n">${horas(r.min)}${r.sinDuracion ? ' +' : ''}</td><td class="v">$${r.precio}</td></tr>`).join('')}
    </table>
    <div class="nota"><b>El valor por estudiante incluye:</b> el kit de madera del grado (de Inicial 1 a 5.º), el kit extra de electrónica con todos sus componentes y el acceso a la plataforma con las lecciones, plantillas, manuales y simuladores de su grado. En 6.º el kit es de electrónica y programación con Arduino UNO, y en 7.º con la placa ESP32.</div>
    <div class="nota"><b>Horas de clase:</b> suma del tiempo estimado de las lecciones guiadas. El signo «+» indica proyectos adicionales de ritmo libre, que amplían ese tiempo.</div>
    <h3 style="margin-top:16px;color:#0b4fb3">Cómo es una lección en la plataforma</h3>
    <table class="res"><tr><th>Etapa</th><th>Qué ve el estudiante</th></tr>
      <tr><td><b>1 · El reto</b></td><td>Qué va a construir y para qué sirve en la vida real, con la foto o el dibujo del circuito terminado.</td></tr>
      <tr><td><b>2 · Las piezas</b></td><td>Cada componente con su foto, para qué sirve y qué cuidado tiene.</td></tr>
      <tr><td><b>3 · Los pasos</b></td><td>El armado paso a paso; en los kits de madera, con la foto de cada paso del manual.</td></tr>
      <tr><td><b>4 · El programa</b></td><td>Solo en 6.º y 7.º: el código del Arduino o del ESP32 explicado por partes.</td></tr>
      <tr><td><b>5 · La prueba</b></td><td>Qué debe pasar y qué revisar si algo no funciona.</td></tr>
      <tr><td><b>6 · Demuestra</b></td><td>Un reto extra y preguntas de comprobación.</td></tr></table>
    <div class="nota"><b>Para el docente:</b> cada docente ve solo sus grados, puede proyectar las lecciones, imprimir plantillas y manuales, asignar tareas y revisar las entregas de sus estudiantes.</div>
  </div>
  ${paginas.join('\n')}</body></html>`

  const archivo = path.join(TMP, 'propuesta.html')
  fs.writeFileSync(archivo, html)
  const navegador = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f))
  if (fs.existsSync(SALIDA)) fs.unlinkSync(SALIDA)
  execFileSync(navegador, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', `--user-data-dir=${path.join(TMP, 'perfil')}`, `--print-to-pdf=${SALIDA}`, 'file:///' + archivo.replace(/\\/g, '/')], { stdio: 'ignore' })
  for (let i = 0; i < 60 && !fs.existsSync(SALIDA); i++) await new Promise(r => setTimeout(r, 500)) // el navegador puede terminar de escribir un momento después
  console.log(fs.existsSync(SALIDA) ? 'Listo:' : 'NO se generó:', SALIDA)
  console.table(resumen)
}
main().catch(e => { console.error(e); process.exit(1) })
