/**
 * COPOL — malla 2027: dibujos de los circuitos sin placa (pilas o batería y protoboard).
 *
 *   node scripts/copol/dibujos-malla.js            genera public/kits/copol/malla-*.webp
 *   node scripts/copol/dibujos-malla.js <carpeta>  además guarda una hoja «todos.png» para revisarlos
 *
 * Cada dibujo se describe con sus ramas (de la línea roja a la negra) o con una etapa de transistor.
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const OUT = path.join(__dirname, '..', '..', 'public', 'kits', 'copol')
const F = 'font-family="DejaVu Sans, Verdana, Arial, sans-serif"'
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const txt = (x, y, s, { size = 22, w = 'bold', fill = '#1f1f1f', a = 'start' } = {}) => `<text x="${x}" y="${y}" ${F} font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}">${esc(s)}</text>`
const cable = (pts, color = '#222', w = 6) => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const nudo = (x, y, c = '#222') => `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/>`
const ROJO = '#e03131', GRIS = '#8a8a8a', AZUL = '#1c7ed6'
const Y1 = 200, Y2 = 840
const BANDAS = { '100 Ω': ['#8b4513', '#111', '#8b4513'], '220 Ω': ['#e03131', '#e03131', '#8b4513'], '470 Ω': ['#f2c200', '#7b2fbe', '#8b4513'] }
const COLOR = { rojo: '#e03131', amarillo: '#f5b800', verde: '#2fb344', azul: '#1c7ed6', blanco: '#f4f4f4', multicolor: '#c77dff' }
const rot = (x, y, s, lado = 'der') => txt(lado === 'der' ? x + 46 : x - 46, y + 8, s, { a: lado === 'der' ? 'start' : 'end' })

// ───────────────────────── piezas (centradas en x, y; el cable de la rama pasa por detrás) ─────────────────────────
const PIEZA = {
  r: (x, y, p, lado) => `<rect x="${x - 17}" y="${y - 46}" width="34" height="92" rx="15" fill="#ecd3a0" stroke="#9a7648" stroke-width="3"/>` +
    (BANDAS[p.valor] || BANDAS['220 Ω']).map((c, i) => `<rect x="${x - 16}" y="${y - 28 + i * 17}" width="32" height="9" fill="${c}"/>`).join('') +
    `<rect x="${x - 16}" y="${y + 28}" width="32" height="8" fill="#c9a227"/>` + rot(x - 10, y, p.etiqueta || p.valor, lado),
  led: (x, y, p, lado) => {
    const c = COLOR[p.color] || p.color
    return `<circle cx="${x}" cy="${y}" r="44" fill="${c === '#f4f4f4' ? '#ffe066' : c}" opacity="0.25"/><circle cx="${x}" cy="${y}" r="27" fill="${c}" stroke="#555" stroke-width="3"/>` +
      `<circle cx="${x + 9}" cy="${y - 9}" r="7" fill="#fff" opacity="0.7"/>` + txt(x - 24, y - 30, '+', { size: 26, fill: ROJO, a: 'middle' }) + rot(x, y, p.etiqueta || `LED ${p.color}`, lado)
  },
  btn: (x, y, p, lado) => `<rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="8" fill="#3b3b3b"/><circle cx="${x}" cy="${y}" r="19" fill="#d6336c" stroke="#111" stroke-width="3"/>` + rot(x, y, p.etiqueta || 'Botón', lado),
  int: (x, y, p, lado) => `<rect x="${x - 26}" y="${y - 40}" width="52" height="80" rx="8" fill="#2b2b2b"/><rect x="${x - 14}" y="${y - 30}" width="28" height="34" rx="5" fill="#f1f3f5"/>` + rot(x - 6, y, p.etiqueta || 'Interruptor', lado),
  pot: (x, y, p, lado) => `<rect x="${x - 30}" y="${y - 30}" width="60" height="60" rx="8" fill="#2f6fde" stroke="#1b4fae" stroke-width="3"/><circle cx="${x}" cy="${y}" r="19" fill="#f1f3f5" stroke="#777" stroke-width="2"/>` +
    `<line x1="${x - 11}" y1="${y + 11}" x2="${x + 11}" y2="${y - 11}" stroke="#666" stroke-width="5" stroke-linecap="round"/>` + rot(x, y, p.etiqueta || 'Perilla', lado),
  motor: (x, y, p, lado) => `<circle cx="${x}" cy="${y}" r="46" fill="#ced4da" stroke="#6c757d" stroke-width="4"/><circle cx="${x}" cy="${y}" r="9" fill="#495057"/>` +
    (p.helice ? `<ellipse cx="${x - 30}" cy="${y}" rx="30" ry="9" fill="#ff922b" opacity="0.9"/><ellipse cx="${x + 30}" cy="${y}" rx="30" ry="9" fill="#ff922b" opacity="0.9"/><circle cx="${x}" cy="${y}" r="7" fill="#495057"/>` : txt(x, y - 16, 'M', { size: 22, a: 'middle', fill: '#495057' })) +
    rot(x + 18, y, p.etiqueta || 'Motor', lado),
  buzzer: (x, y, p, lado) => `<circle cx="${x}" cy="${y}" r="36" fill="#212529"/><circle cx="${x}" cy="${y}" r="7" fill="#868e96"/>` + txt(x - 20, y - 40, '+', { size: 26, fill: ROJO, a: 'middle' }) + rot(x + 6, y, p.etiqueta || 'Buzzer', lado),
}

// Fuente a la izquierda y las dos líneas de la protoboard.
function fuente(tipo, xFin = 1000) {
  const [n, sub, color] = { '3 V': ['3 V', 'Portapilas 2 AA', '#2f9e44'], '6 V': ['6 V', '4 pilas AAA', '#f08c00'], '9 V': ['9 V', 'Batería 9 V', '#f2b705'] }[tipo]
  return `<rect x="60" y="560" width="118" height="175" rx="8" fill="#202020"/><rect x="60" y="605" width="118" height="64" fill="${color}"/>` + txt(119, 650, n, { size: 34, a: 'middle' }) +
    `<circle cx="92" cy="550" r="12" fill="#b9b9b9" stroke="#777" stroke-width="2"/><circle cx="146" cy="550" r="12" fill="#b9b9b9" stroke="#777" stroke-width="2"/>` +
    txt(68, 556, '+', { size: 30, fill: ROJO, a: 'middle' }) + txt(172, 556, '–', { size: 30, a: 'middle' }) + txt(119, 768, sub, { size: 20, a: 'middle' }) +
    cable([[92, 550], [92, Y1], [xFin, Y1]], ROJO) + cable([[146, 548], [146, 520], [215, 520], [215, Y2], [xFin, Y2]], '#222') +
    txt(240, Y1 - 16, 'línea roja (+)', { size: 19, fill: ROJO, w: 'normal' }) + txt(240, Y2 + 32, 'línea negra (–)', { size: 19, w: 'normal' })
}

function rama(x, piezas, { y1 = Y1, y2 = Y2, lado = 'der', nudos = true } = {}) {
  const paso = (y2 - y1) / (piezas.length + 1)
  return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${GRIS}" stroke-width="6"/>` + (nudos ? nudo(x, y1, ROJO) + nudo(x, y2) : '') +
    piezas.map((p, i) => PIEZA[p.t](x, Math.round(y1 + paso * (i + 1)), p, lado)).join('')
}

function nota(x, y, w, titulo, lineas) {
  const h = 34 + (titulo ? 38 : 0) + lineas.length * 31
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff8d6" stroke="#e0b422" stroke-width="3"/>` + (titulo ? txt(x + 20, y + 44, titulo, { size: 23, fill: '#1c5fd4' }) : '') +
    lineas.map((l, i) => txt(x + 20, y + (titulo ? 82 : 44) + i * 31, l, { size: 20, w: 'normal' })).join('')
}

const lienzo = (titulo, sub, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="920" viewBox="0 0 1400 920"><rect width="1400" height="920" fill="#fff"/>` +
  txt(700, 72, titulo, { size: 40, fill: '#1c5fd4', a: 'middle' }) + txt(700, 118, sub, { size: 24, w: 'normal', fill: '#555', a: 'middle' }) + cuerpo + '</svg>'

/** Circuito de ramas en paralelo: cada rama va de la línea roja a la negra. */
function ramas(titulo, sub, tipo, lista, notas) {
  const x0 = 330, x1 = 790, n = lista.length
  const xs = lista.map((_, i) => (n === 1 ? 520 : Math.round(x0 + (i * (x1 - x0)) / (n - 1))))
  return lienzo(titulo, sub, fuente(tipo) + lista.map((piezas, i) => rama(xs[i], piezas)).join('') + nota(1045, 300, 330, '¿Qué armas hoy?', notas))
}

/** Etapa de transistor: la carga va de la línea roja al colector; la orden llega a la base por una resistencia. */
function etapa(titulo, sub, tipo, { carga, base, diodo = false, nombre = '2N2222A', rBase = '220 Ω' }, notas) {
  const x = 440, y = 570, xl = x + 150, xp = 800, xr = 695
  const E = [x - 26, y + 130], B = [x, y + 130], C = [x + 26, y + 130]
  const pata = dx => `<line x1="${x + dx}" y1="${y + 62}" x2="${x + dx}" y2="${y + 130}" stroke="${GRIS}" stroke-width="6"/>`
  const letra = (dx, l) => txt(x + dx, y + 58, l, { size: 19, fill: '#fff', a: 'middle' })
  const yFin = 640
  let s = fuente(tipo) + rama(xl, carga, { y2: yFin, nudos: false }) + nudo(xl, Y1, ROJO) +
    cable([C, [x + 26, 740], [xl, 740], [xl, yFin]]) + cable([E, [x - 26, Y2]]) + nudo(x - 26, Y2) +
    pata(-26) + pata(0) + pata(26) + `<path d="M ${x - 36} ${y + 66} L ${x - 36} ${y + 26} Q ${x - 36} ${y} ${x} ${y} Q ${x + 36} ${y} ${x + 36} ${y + 26} L ${x + 36} ${y + 66} Z" fill="#202020"/>` +
    letra(-24, 'E') + letra(0, 'B') + letra(24, 'C') + txt(x - 50, y + 30, nombre, { size: 20, a: 'end' }) +
    cable([B, [x, 790], [xp, 790]], AZUL) +
    `<rect x="${xr - 46}" y="${790 - 17}" width="92" height="34" rx="15" fill="#ecd3a0" stroke="#9a7648" stroke-width="3"/>` +
    (BANDAS[rBase] || BANDAS['220 Ω']).map((c, i) => `<rect x="${xr - 28 + i * 17}" y="${790 - 16}" width="9" height="32" fill="${c}"/>`).join('') + txt(xr, 760, `${rBase} (base)`, { size: 19, a: 'middle' })
  if (diodo) {
    const ym = Math.round(Y1 + (yFin - Y1) / (carga.length + 1) * carga.findIndex(p => p.t === 'motor') + (yFin - Y1) / (carga.length + 1))
    s += cable([[xl, ym - 78], [xl - 90, ym - 78], [xl - 90, ym + 78], [xl, ym + 78]], GRIS) +
      `<rect x="${xl - 104}" y="${ym - 30}" width="28" height="60" rx="4" fill="#212529"/><rect x="${xl - 104}" y="${ym - 30}" width="28" height="12" fill="#ced4da"/>` + txt(xl - 116, ym - 2, 'Diodo', { size: 20, a: 'end' }) + txt(xl - 116, ym + 24, '(franja arriba)', { size: 17, w: 'normal', a: 'end' })
  }
  if (base === 'boton') s += cable([[xp, Y1], [xp, 790]], AZUL) + nudo(xp, Y1, ROJO) + PIEZA.btn(xp, 480, { etiqueta: 'Botón' }, 'der')
  if (base === 'perilla') s += `<line x1="${xp + 50}" y1="${Y1}" x2="${xp + 50}" y2="${Y2}" stroke="${GRIS}" stroke-width="6"/>` + nudo(xp + 50, Y1, ROJO) + nudo(xp + 50, Y2) +
    cable([[xp + 20, 480], [xp, 480], [xp, 790]], AZUL) + PIEZA.pot(xp + 50, 480, {}, 'der')
  if (base === 'sonda') s += cable([[xp, Y1], [xp, 420]], ROJO) + nudo(xp, Y1, ROJO) + cable([[xp, 540], [xp, 790]], AZUL) +
    `<circle cx="${xp}" cy="428" r="11" fill="#fff" stroke="${ROJO}" stroke-width="5"/><circle cx="${xp}" cy="532" r="11" fill="#fff" stroke="${AZUL}" stroke-width="5"/>` + txt(xp + 24, 488, 'puntas libres', { size: 20, fill: AZUL })
  return lienzo(titulo, sub, s + nota(1045, 250, 330, '¿Qué armas hoy?', notas))
}

const led = (color, etiqueta) => ({ t: 'led', color, etiqueta })
const r = (valor, etiqueta) => ({ t: 'r', valor, etiqueta })
const D = {}

// ───────────────────────── 2.º EGB · 3 V ─────────────────────────
D['malla-2do-led-rojo'] = ramas('2.º EGB · ENCIENDE UNA LUZ', 'Dos pilas, una resistencia y un LED rojo', '3 V', [[r('100 Ω'), led('rojo')]],
  ['La corriente sale del +,', 'cruza la resistencia y el', 'LED, y vuelve al –.', '', 'Pata larga del LED', 'hacia la línea roja.'])
D['malla-2do-colores'] = ramas('2.º EGB · LUCES DE COLORES', 'Rojo y verde con resistencia; el azul va directo', '3 V', [[r('100 Ω'), led('rojo')], [r('100 Ω'), led('verde')], [led('azul')]],
  ['Arma una rama a la vez.', 'Solo tienes una resistencia:', 'pásala de la roja a la verde.', '', 'El LED azul necesita casi', 'los 3 V: va sin resistencia.'])
D['malla-2do-dos-blancas'] = ramas('2.º EGB · DOS LUCES A LA VEZ', 'Cada LED blanco tiene su propio camino', '3 V', [[led('blanco', 'LED blanco 1')], [led('blanco', 'LED blanco 2')]],
  ['Dos caminos, uno junto', 'al otro: eso es «paralelo».', '', 'Si quitas un LED,', 'el otro sigue encendido.'])
D['malla-2do-motor'] = ramas('2.º EGB · EL MOTOR GIRA', 'Las pilas mueven el motor: cambia los cables y gira al revés', '3 V', [[{ t: 'motor', helice: true, etiqueta: 'Motor con hélice' }]],
  ['Cable del motor a la línea', 'roja y el otro a la negra.', '', 'Intercambia los dos cables:', 'el motor gira al revés.'])
D['malla-2do-robot-de-caja'] = ramas('2.º EGB · ROBOT DE CAJA', 'Dos ojos de luz y una hélice, con un solo interruptor', '3 V', [[led('blanco', 'Ojo 1')], [led('blanco', 'Ojo 2')], [{ t: 'motor', helice: true, etiqueta: 'Hélice' }]],
  ['Tres caminos en paralelo:', 'dos ojos y un motor.', '', 'El interruptor del', 'portapilas enciende y', 'apaga todo el robot.'])

// ───────────────────────── 3.º EGB · 9 V ─────────────────────────
D['malla-3ro-led-con-pulsador'] = ramas('3.º EGB · UNA LUZ CON PULSADOR', 'El pulsador abre y cierra el camino', '9 V', [[{ t: 'btn', etiqueta: 'Pulsador' }, r('470 Ω'), led('rojo')]],
  ['Mientras presionas,', 'el camino está cerrado', 'y el LED enciende.', '', 'Al soltar, se abre', 'y se apaga.'])
D['malla-3ro-semaforo'] = ramas('3.º EGB · SEMÁFORO DE TRES LUCES', 'Tres ramas iguales: mueve un cable para cambiar de luz', '9 V', [[r('470 Ω'), led('rojo')], [r('470 Ω'), led('amarillo')], [r('470 Ω'), led('verde')]],
  ['Cada LED tiene su', 'resistencia de 470 Ω.', '', 'Para cambiar de luz,', 'desconecta una rama de la', 'línea roja y conecta otra.'])
D['malla-3ro-multicolor'] = ramas('3.º EGB · LUZ MULTICOLOR', 'Un LED que cambia solo de color, con interruptor', '9 V', [[{ t: 'int' }, r('470 Ω'), led('multicolor', 'LED multicolor')]],
  ['El interruptor se queda', 'en su posición: no hay', 'que mantenerlo presionado.', '', 'El LED multicolor trae un', 'chip que cambia el color.'])
D['malla-3ro-motor-con-interruptor'] = ramas('3.º EGB · UN MOTOR CON INTERRUPTOR', 'La batería mueve la rueda; el interruptor la detiene', '9 V', [[{ t: 'int' }, { t: 'motor', etiqueta: 'Motor con rueda' }]],
  ['Interruptor y motor', 'en el mismo camino.', '', 'Intercambia los cables', 'del motor: la rueda', 'gira al revés.'])
D['malla-3ro-carrito'] = lienzo('3.º EGB · CARRITO DE DOS MOTORES', 'Un interruptor enciende los dos motores y los faros', fuente('9 V') +
  `<line x1="330" y1="${Y1}" x2="330" y2="330" stroke="${GRIS}" stroke-width="6"/>` + nudo(330, Y1, ROJO) + PIEZA.int(330, 290, { etiqueta: 'Interruptor' }, 'der') +
  cable([[330, 330], [330, 380], [900, 380]], ROJO) + txt(600, 366, 'línea encendida (después del interruptor)', { size: 19, fill: ROJO, w: 'normal', a: 'middle' }) +
  [[440, [{ t: 'motor', etiqueta: 'Izq.' }]], [650, [{ t: 'motor', etiqueta: 'Der.' }]], [850, [r('470 Ω'), led('amarillo', 'Faro')]]].map(([x, p]) => rama(x, p, { y1: 380 })).join('') +
  nota(1045, 300, 330, '¿Qué armas hoy?', ['El interruptor corta', 'la línea roja de todo.', '', 'Si el carrito gira en', 'círculos, intercambia los', 'cables de un motor.']))

// ───────────────────────── 6.º EGB · 6 V ─────────────────────────
D['malla-6to-led-y-resistencia'] = ramas('6.º EGB · EL LED Y SU RESISTENCIA', 'Polaridad: el LED solo conduce en un sentido', '6 V', [[r('220 Ω'), led('rojo')]],
  ['Pata larga (ánodo)', 'hacia la línea roja.', '', 'Gira el LED: no enciende', 'y no se daña.'])
D['malla-6to-serie'] = ramas('6.º EGB · DOS LED EN SERIE', 'Un solo camino para la corriente', '6 V', [[r('220 Ω'), led('rojo', 'LED 1'), led('rojo', 'LED 2')]],
  ['Los dos LED miran hacia', 'el mismo lado.', '', 'Si quitas uno, el camino', 'se corta y el otro', 'también se apaga.'])
D['malla-6to-paralelo'] = ramas('6.º EGB · DOS LED EN PARALELO', 'Cada LED con su resistencia y su camino', '6 V', [[r('220 Ω'), led('rojo', 'LED 1')], [r('220 Ω'), led('rojo', 'LED 2')]],
  ['Dos caminos.', '', 'Si quitas un LED, el otro', 'sigue encendido, y los', 'dos brillan más que', 'en serie.'])
D['malla-6to-timbre'] = ramas('6.º EGB · ENTRADA DIGITAL: EL TIMBRE', 'Un botón: suena o no suena', '6 V', [[{ t: 'btn', etiqueta: 'Botonera' }, { t: 'buzzer' }]],
  ['Señal digital:', 'solo dos estados.', '', 'Presionado: suena.', 'Suelto: silencio.'])
D['malla-6to-perilla-y-luz'] = etapa('6.º EGB · ENTRADA ANALÓGICA: LA PERILLA', 'La perilla manda una corriente pequeña a la base y regula la luz', '6 V',
  { carga: [r('220 Ω'), led('rojo')], base: 'perilla' }, ['Orillas de la perilla a las', 'dos líneas; su centro, por', 'una resistencia, a la base.', '', 'Gira despacio: el brillo', 'cambia poco a poco.'])
D['malla-6to-motor-con-transistor'] = etapa('6.º EGB · EL MOTOR Y SU TRANSISTOR', 'El botón da la orden; la corriente del motor pasa por el transistor', '6 V',
  { carga: [{ t: 'motor', etiqueta: 'Motor' }], base: 'boton', diodo: true }, ['Cara plana hacia ti:', 'emisor, base, colector.', '', 'El diodo protege al', 'transistor cuando el', 'motor se apaga.'])
D['malla-7mo-detector-de-agua'] = etapa('7.º EGB · DETECTOR DE AGUA', 'El agua deja pasar una corriente muy pequeña entre las dos puntas', '6 V',
  { carga: [r('220 Ω'), led('rojo')], base: 'sonda' }, ['El dibujo muestra un', 'transistor. Con dos unidos', '(emisor del 1.º a la base', 'del 2.º) el detector es', 'mucho más sensible.'])

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  for (const [n, svg] of Object.entries(D)) await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(path.join(OUT, `${n}.webp`))
  console.log(Object.keys(D).length, 'dibujos en', OUT)
  const dir = process.argv[2]
  if (dir) {
    fs.mkdirSync(dir, { recursive: true })
    const ids = Object.keys(D), cols = 3, w = 700, h = 460
    const celdas = await Promise.all(ids.map(async (id, i) => ({ input: await sharp(Buffer.from(D[id])).resize(w, h).png().toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })))
    await sharp({ create: { width: cols * w, height: Math.ceil(ids.length / cols) * h, channels: 3, background: '#ffffff' } }).composite(celdas).png().toFile(path.join(dir, 'todos.png'))
  }
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1) })
module.exports = { D }
