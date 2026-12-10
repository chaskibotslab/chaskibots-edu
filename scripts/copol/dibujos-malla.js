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
// Capa con nombre: en los cuadros «paso a paso» las capas que aún no se arman quedan casi invisibles.
const g = (t, s) => `<g data-t="${t}">${s}</g>`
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
  return g('pilas', `<rect x="60" y="560" width="118" height="175" rx="8" fill="#202020"/><rect x="60" y="605" width="118" height="64" fill="${color}"/>` + txt(119, 650, n, { size: 34, a: 'middle' }) +
    `<circle cx="92" cy="550" r="12" fill="#b9b9b9" stroke="#777" stroke-width="2"/><circle cx="146" cy="550" r="12" fill="#b9b9b9" stroke="#777" stroke-width="2"/>` +
    txt(68, 556, '+', { size: 30, fill: ROJO, a: 'middle' }) + txt(172, 556, '–', { size: 30, a: 'middle' }) + txt(119, 768, sub, { size: 20, a: 'middle' }) +
    cable([[92, 550], [92, Y1]], ROJO) + cable([[146, 548], [146, 520], [215, 520], [215, Y2]], '#222')) + cable([[92, Y1], [xFin, Y1]], ROJO) + cable([[215, Y2], [xFin, Y2]], '#222') +
    txt(240, Y1 - 16, 'línea roja (+)', { size: 19, fill: ROJO, w: 'normal' }) + txt(240, Y2 + 32, 'línea negra (–)', { size: 19, w: 'normal' })
}

function rama(x, piezas, { y1 = Y1, y2 = Y2, lado = 'der', nudos = true, tag = 'a' } = {}) {
  const paso = (y2 - y1) / (piezas.length + 1)
  return g(tag + '.w', `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${GRIS}" stroke-width="6"/>` + (nudos ? nudo(x, y1, ROJO) + nudo(x, y2) : '')) +
    piezas.map((p, i) => g(`${tag}.${i}`, PIEZA[p.t](x, Math.round(y1 + paso * (i + 1)), p, lado))).join('')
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
  return lienzo(titulo, sub, fuente(tipo) + lista.map((piezas, i) => rama(xs[i], piezas, { tag: 'abc'[i] })).join('') + nota(1045, 300, 330, '¿Qué armas hoy?', notas))
}

/** Etapa de transistor: la carga va de la línea roja al colector; la orden llega a la base por una resistencia. */
function etapa(titulo, sub, tipo, { carga, base, diodo = false, nombre = '2N2222A', rBase = '220 Ω' }, notas) {
  const x = 440, y = 570, xl = x + 150, xp = 800, xr = 695
  const E = [x - 26, y + 130], B = [x, y + 130], C = [x + 26, y + 130]
  const pata = dx => `<line x1="${x + dx}" y1="${y + 62}" x2="${x + dx}" y2="${y + 130}" stroke="${GRIS}" stroke-width="6"/>`
  const letra = (dx, l) => txt(x + dx, y + 58, l, { size: 19, fill: '#fff', a: 'middle' })
  const yFin = 640
  let s = fuente(tipo) + rama(xl, carga, { y2: yFin, nudos: false, tag: 'c' }) + g('c.w', nudo(xl, Y1, ROJO)) +
    g('t.c', cable([C, [x + 26, 740], [xl, 740], [xl, yFin]])) + g('t.e', cable([E, [x - 26, Y2]]) + nudo(x - 26, Y2)) +
    g('t.0', pata(-26) + pata(0) + pata(26) + `<path d="M ${x - 36} ${y + 66} L ${x - 36} ${y + 26} Q ${x - 36} ${y} ${x} ${y} Q ${x + 36} ${y} ${x + 36} ${y + 26} L ${x + 36} ${y + 66} Z" fill="#202020"/>` +
    letra(-24, 'E') + letra(0, 'B') + letra(24, 'C') + txt(x - 50, y + 30, nombre, { size: 20, a: 'end' })) +
    g('b', cable([B, [x, 790], [xp, 790]], AZUL) +
    `<rect x="${xr - 46}" y="${790 - 17}" width="92" height="34" rx="15" fill="#ecd3a0" stroke="#9a7648" stroke-width="3"/>` +
    (BANDAS[rBase] || BANDAS['220 Ω']).map((c, i) => `<rect x="${xr - 28 + i * 17}" y="${790 - 16}" width="9" height="32" fill="${c}"/>`).join('') + txt(xr, 760, `${rBase} (base)`, { size: 19, a: 'middle' }))
  if (diodo) {
    const ym = Math.round(Y1 + (yFin - Y1) / (carga.length + 1) * carga.findIndex(p => p.t === 'motor') + (yFin - Y1) / (carga.length + 1))
    s += g('d', diodoEn(xl, ym))
  }
  if (base === 'boton') s += g('o', cable([[xp, Y1], [xp, 790]], AZUL) + nudo(xp, Y1, ROJO) + PIEZA.btn(xp, 480, { etiqueta: 'Botón' }, 'der'))
  if (base === 'perilla') s += g('o.0', `<line x1="${xp + 50}" y1="${Y1}" x2="${xp + 50}" y2="${Y2}" stroke="${GRIS}" stroke-width="6"/>` + nudo(xp + 50, Y1, ROJO) + nudo(xp + 50, Y2) + PIEZA.pot(xp + 50, 480, {}, 'der')) +
    g('o.1', cable([[xp + 20, 480], [xp, 480], [xp, 790]], AZUL))
  if (base === 'sonda') s += g('o', cable([[xp, Y1], [xp, 420]], ROJO) + nudo(xp, Y1, ROJO) + cable([[xp, 540], [xp, 790]], AZUL) +
    `<circle cx="${xp}" cy="428" r="11" fill="#fff" stroke="${ROJO}" stroke-width="5"/><circle cx="${xp}" cy="532" r="11" fill="#fff" stroke="${AZUL}" stroke-width="5"/>` + txt(xp + 24, 488, 'puntas libres', { size: 20, fill: AZUL }))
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
  g('k', `<line x1="330" y1="${Y1}" x2="330" y2="330" stroke="${GRIS}" stroke-width="6"/>` + nudo(330, Y1, ROJO) + PIEZA.int(330, 290, { etiqueta: 'Interruptor' }, 'der') +
  cable([[330, 330], [330, 380], [900, 380]], ROJO) + txt(600, 366, 'línea encendida (después del interruptor)', { size: 19, fill: ROJO, w: 'normal', a: 'middle' })) +
  [[440, [{ t: 'motor', etiqueta: 'Izq.' }]], [650, [{ t: 'motor', etiqueta: 'Der.' }]], [850, [r('470 Ω'), led('amarillo', 'Faro')]]].map(([x, p], i) => rama(x, p, { y1: 380, tag: 'abc'[i] })).join('') +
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

// ───────────────────────── piezas y trazados añadidos (4.º, y los que faltaban de 2.º, 3.º, 6.º y 7.º) ─────────────────────────
PIEZA.ldr = (x, y, p, lado) => `<circle cx="${x}" cy="${y}" r="30" fill="#f08c00" stroke="#8a4b00" stroke-width="3"/><path d="M ${x - 18} ${y - 10} h 36 v 7 h -36 v 7 h 36 v 7 h -36" fill="none" stroke="#7a2e00" stroke-width="4"/>` + rot(x, y, p.etiqueta || 'LDR (sensor de luz)', lado)
PIEZA.cap = (x, y, p, lado) => `<rect x="${x - 26}" y="${y - 42}" width="52" height="84" rx="10" fill="#1c4fd4"/><rect x="${x + 8}" y="${y - 42}" width="18" height="84" rx="6" fill="#dee2e6"/>` + txt(x - 34, y - 40, '+', { size: 26, fill: ROJO, a: 'middle' }) + rot(x, y, p.etiqueta || 'Capacitor', lado)
const transistor = (x, y, nombre, lado = 'izq') => {
  const pata = dx => `<line x1="${x + dx}" y1="${y + 62}" x2="${x + dx}" y2="${y + 130}" stroke="${GRIS}" stroke-width="6"/>`
  const letra = (dx, l) => txt(x + dx, y + 58, l, { size: 19, fill: '#fff', a: 'middle' })
  return pata(-26) + pata(0) + pata(26) + `<path d="M ${x - 36} ${y + 66} L ${x - 36} ${y + 26} Q ${x - 36} ${y} ${x} ${y} Q ${x + 36} ${y} ${x + 36} ${y + 26} L ${x + 36} ${y + 66} Z" fill="#202020"/>` +
    letra(-24, 'E') + letra(0, 'B') + letra(24, 'C') + (lado === 'izq' ? txt(x - 50, y + 30, nombre, { size: 20, a: 'end' }) : txt(x, y - 12, nombre, { size: 20, a: 'middle' }))
}
const rH = (xc, y, valor, etiqueta) => `<rect x="${xc - 46}" y="${y - 17}" width="92" height="34" rx="15" fill="#ecd3a0" stroke="#9a7648" stroke-width="3"/>` +
  (BANDAS[valor] || BANDAS['220 Ω']).map((c, i) => `<rect x="${xc - 28 + i * 17}" y="${y - 16}" width="9" height="32" fill="${c}"/>`).join('') + txt(xc, y - 30, etiqueta || valor, { size: 19, a: 'middle' })
function diodoEn(xl, ym) {
  return cable([[xl, ym - 78], [xl - 90, ym - 78], [xl - 90, ym + 78], [xl, ym + 78]], GRIS) +
  `<rect x="${xl - 104}" y="${ym - 30}" width="28" height="60" rx="4" fill="#212529"/><rect x="${xl - 104}" y="${ym - 30}" width="28" height="12" fill="#ced4da"/>` + txt(xl - 116, ym - 2, 'Diodo', { size: 20, a: 'end' }) + txt(xl - 116, ym + 24, '(franja arriba)', { size: 17, w: 'normal', a: 'end' })
}

/** Una llave (botón o interruptor) corta la línea roja; después de ella salen varias ramas. */
function conLlave(titulo, sub, tipo, llave, rotulo, lista, notas) {
  const xs = lista.length === 2 ? [480, 760] : [440, 650, 850]
  return lienzo(titulo, sub, fuente(tipo) + g('k.0', `<line x1="330" y1="${Y1}" x2="330" y2="330" stroke="${GRIS}" stroke-width="6"/>` + nudo(330, Y1, ROJO) + PIEZA[llave.t](330, 290, llave, 'der')) +
    g('k.1', cable([[330, 330], [330, 380], [900, 380]], ROJO) + txt(620, 366, rotulo, { size: 19, fill: ROJO, w: 'normal', a: 'middle' })) +
    lista.map((p, i) => rama(xs[i], p, { y1: 380, tag: 'abc'[i] })).join('') + nota(1045, 300, 330, '¿Qué armas hoy?', notas))
}

/** Dos transistores en equipo (T1 manda a T2) que mueven un motor. La orden llega por un botón o por la LDR con su perilla. */
function par(titulo, sub, orden, notas) {
  const xl = 590, yFin = 640, ym = 420, xp = 860
  let s = fuente('6 V') + g('m', `<line x1="${xl}" y1="${Y1}" x2="${xl}" y2="${yFin}" stroke="${GRIS}" stroke-width="6"/>` + nudo(xl, Y1, ROJO) + PIEZA.motor(xl, ym, { etiqueta: 'Motor' }, 'der')) + g('d', diodoEn(xl, ym)) +
    g('t2.c', cable([[466, 700], [466, 740], [xl, 740], [xl, yFin]])) + g('t2.e', cable([[414, 700], [414, Y2]]) + nudo(414, Y2)) +                // T2: colector al motor, emisor al negativo
    g('g', cable([[674, 700], [674, 765], [440, 765], [440, 700]], '#2f9e44')) +                                                    // emisor de T1 → base de T2
    g('cc', cable([[726, 700], [726, 714], [775, 714], [775, 548], [xl, 548]]) + nudo(xl, 548)) +                                    // colector de T1 → colectores
    g('b', cable([[700, 700], [700, 790], [xp, 790]], AZUL) + rH(790, 790, '220 Ω', '220 Ω')) +
    g('t2.0', transistor(440, 570, 'T2')) + g('t1.0', transistor(700, 570, 'T1'))
  if (orden === 'boton') s += g('o', cable([[xp, Y1], [xp, 790]], AZUL) + nudo(xp, Y1, ROJO) + PIEZA.btn(xp, 440, { etiqueta: 'Botón' }, 'der'))
  if (orden === 'luz') s += g('o', cable([[xp, Y1], [xp, 790]], AZUL) + nudo(xp, Y1, ROJO) + PIEZA.ldr(xp, 400, { etiqueta: 'LDR' }, 'der')) +
    g('p', cable([[700, 790], [700, 816], [940, 816], [940, 730]], AZUL) + nudo(700, 790, AZUL) + cable([[970, 700], [985, 700], [985, Y2]]) + nudo(985, Y2) +
    PIEZA.pot(940, 700, { etiqueta: ' ' }, 'der') + txt(940, 655, 'Perilla', { size: 20, a: 'middle' }))
  return lienzo(titulo, sub, s + nota(1045, 250, 330, '¿Qué armas hoy?', notas))
}

/** Circuito sobre cartulina: dos caminos de cinta de cobre y las piezas pegadas entre ellos. */
function cobre(titulo, sub, lista, notas, conR) {
  const xs = lista.length === 1 ? [620] : [500, 760], tira = y => `<rect x="300" y="${y - 12}" width="680" height="24" rx="6" fill="#d9822b" stroke="#a85d12" stroke-width="2"/>`
  return lienzo(titulo, sub, `<rect x="270" y="150" width="740" height="740" rx="14" fill="#fdf6e3" stroke="#d8c9a0" stroke-width="3"/>` + txt(990, 880, 'cartulina o caja', { size: 18, w: 'normal', fill: '#8a7a50', a: 'end' }) +
    fuente('3 V') + (conR ? g('r', PIEZA.r(92, 380, { valor: '100 Ω' }, 'der')) : '') + g('tiras.p', tira(Y1) + txt(640, Y1 + 44, 'camino de cobre +', { size: 19, fill: '#a85d12', a: 'middle' })) + g('tiras.n', tira(Y2) + txt(640, Y2 - 26, 'camino de cobre –', { size: 19, fill: '#a85d12', a: 'middle' })) +
    lista.map((p, i) => rama(xs[i], p, { y1: Y1 + 60, y2: Y2 - 60, nudos: false, tag: 'abc'[i] }) + g('abc'[i] + '.w', cable([[xs[i], Y1], [xs[i], Y1 + 60]], GRIS) + cable([[xs[i], Y2 - 60], [xs[i], Y2]], GRIS))).join('') + nota(1045, 300, 330, '¿Qué armas hoy?', notas))
}

// 2.º y 3.º: los que faltaban
D['malla-2do-camino-de-cobre'] = cobre('2.º EGB · UN CAMINO DE COBRE', 'Dos tiras de cobre que no se tocan llevan la energía al LED', [[led('rojo')]],
  ['Pata larga del LED sobre', 'el camino +, pata corta', 'sobre el camino –.', '', 'La resistencia va en el', 'cable rojo de las pilas.'], true)
D['malla-2do-ojos-de-luz'] = cobre('2.º EGB · LOS OJOS DE LUZ', 'Por dentro de la caja: un camino une las patas largas y otro las cortas', [[led('blanco', 'Ojo 1')], [led('blanco', 'Ojo 2')]],
  ['Las dos patas largas', 'al camino +.', 'Las dos patas cortas', 'al camino –.', '', 'Los caminos no se tocan.'])
D['malla-3ro-dos-motores'] = conLlave('3.º EGB · DOS MOTORES A LA VEZ', 'Los dos motores en paralelo, con un solo interruptor', '9 V', { t: 'int', etiqueta: 'Interruptor' }, 'después del interruptor',
  [[{ t: 'motor', etiqueta: 'Motor izq.' }], [{ t: 'motor', etiqueta: 'Motor der.' }]], ['Los cables del segundo', 'motor van en las mismas', 'filas que los del primero.', '', 'Si giran al revés uno del', 'otro, intercambia los', 'cables de un solo motor.'])
D['malla-3ro-faros'] = ramas('3.º EGB · FAROS Y LUZ DE FIESTA', 'Cada luz con su propia resistencia', '9 V', [[r('470 Ω'), led('amarillo', 'Faro')], [r('470 Ω'), led('multicolor', 'Luz de fiesta')]],
  ['Dos caminos en paralelo,', 'cada uno con su', 'resistencia de 470 Ω.', '', 'Las dos luces usan la', 'misma batería.'])

// 4.º EGB · 6 V (4 pilas AAA)
D['malla-4to-semaforo-a-mano'] = lienzo('4.º EGB · EL SEMÁFORO A MANO', 'Una resistencia y un cable viajero que eliges dónde conectar', fuente('6 V') +
  g('r', `<line x1="330" y1="${Y1}" x2="330" y2="400" stroke="${GRIS}" stroke-width="6"/>` + nudo(330, Y1, ROJO) + PIEZA.r(330, 300, { valor: '220 Ω' }, 'der')) +
  g('v', cable([[330, 400], [330, 440], [480, 440], [480, 500]], AZUL) + txt(500, 476, 'cable viajero', { size: 19, fill: AZUL })) +
  g('s', [[480, 'rojo', 'R'], [650, 'amarillo', 'Y'], [820, 'verde', 'G']].map(([x, c, l]) => `<line x1="${x}" y1="500" x2="${x}" y2="760" stroke="${GRIS}" stroke-width="6"/>` + PIEZA.led(x, 630, { color: c, etiqueta: `pata ${l}` }, 'der') +
    `<circle cx="${x}" cy="500" r="11" fill="#fff" stroke="${AZUL}" stroke-width="5"/>`).join('') +
  cable([[480, 760], [820, 760]], GRIS) +
  `<rect x="420" y="540" width="500" height="190" rx="16" fill="none" stroke="#adb5bd" stroke-width="3" stroke-dasharray="10 8"/>` + txt(430, 530, 'módulo semáforo', { size: 18, w: 'normal', fill: '#868e96' })) +
  g('gnd', cable([[650, 760], [650, Y2]], GRIS) + nudo(650, Y2) + txt(670, 808, 'pata GND', { size: 19 })) +
  nota(1045, 300, 330, '¿Qué armas hoy?', ['El cable viajero lleva', 'la corriente a una sola', 'luz a la vez.', '', 'Muévelo de R a Y', 'y luego a G.']))
D['malla-4to-boton-luz-y-timbre'] = conLlave('4.º EGB · BOTÓN, LUZ Y TIMBRE', 'Una orden, dos resultados: luz y sonido', '6 V', { t: 'btn', etiqueta: 'Botonera' }, 'fila de la orden',
  [[r('220 Ω'), led('verde', 'Luz G')], [{ t: 'buzzer' }]], ['Al presionar, la corriente', 'llega a la fila de la orden', 'y se reparte en dos', 'caminos.', '', 'Pata larga del buzzer', 'hacia la fila de la orden.'])
D['malla-4to-transistor'] = etapa('4.º EGB · EL TRANSISTOR: UN INTERRUPTOR QUE OBEDECE', 'El botón solo da la orden; la luz pasa por el transistor', '6 V',
  { carga: [r('220 Ω'), led('rojo', 'Luz R')], base: 'boton' }, ['Cara plana hacia ti:', 'emisor, base, colector.', '', 'Una corriente pequeña', 'en la base deja pasar', 'una grande a la luz.'])
D['malla-4to-perilla-de-brillo'] = etapa('4.º EGB · LA PERILLA DE BRILLO', 'La perilla regula la corriente de la base y, con ella, la luz', '6 V',
  { carga: [r('220 Ω'), led('amarillo', 'Luz Y')], base: 'perilla' }, ['Orillas de la perilla a', 'las dos líneas; el centro,', 'a la resistencia de la base.', '', 'Gira despacio de un', 'tope al otro.'])
D['malla-4to-sensor-de-luz'] = ramas('4.º EGB · EL SENSOR DE LUZ', 'Con más luz, la LDR deja pasar más corriente', '6 V', [[r('220 Ω'), { t: 'ldr' }, led('verde', 'Luz G')]],
  ['Todo en un solo camino.', '', 'Alumbra la LDR con la', 'linterna: la luz verde', 'brilla más.', 'Tápala: casi se apaga.'])
D['malla-4to-motor-con-transistores'] = par('4.º EGB · EL MOTOR CON DOS TRANSISTORES', 'T1 recibe la orden y manda a T2, que mueve el motor', 'boton',
  ['Cable verde: emisor de', 'T1 a la base de T2.', 'Los dos colectores van', 'juntos al motor.', '', 'El diodo protege a los', 'transistores.'])
D['malla-4to-medio-robot'] = par('4.º EGB · MEDIO ROBOT: UN OJO Y UNA RUEDA', 'La luz en la LDR da la orden; la perilla ajusta la sensibilidad', 'luz',
  ['Igual que la clase', 'anterior, sin botón.', '', 'Con luz en la LDR,', 'el motor gira.', 'Gira la perilla hasta que', 'el motor apenas se detenga.'])
D['malla-4to-robot-seguidor'] = (() => {
  const ojo = (x, l) => PIEZA.ldr(x, 250, { etiqueta: ' ' }, 'der') + txt(x, 200, l, { size: 20, a: 'middle' })
  const rueda = (x, l) => `<rect x="${x - 28}" y="640" width="56" height="150" rx="14" fill="#212529"/>` + txt(x, 830, l, { size: 20, a: 'middle' })
  const mitad = (x, l) => `<rect x="${x - 70}" y="440" width="140" height="80" rx="12" fill="#e7f5ff" stroke="${AZUL}" stroke-width="3"/>` + txt(x, 476, 'Medio robot', { size: 18, a: 'middle' }) + txt(x, 502, l, { size: 17, w: 'normal', a: 'middle' })
  return lienzo('4.º EGB · ROBOT SEGUIDOR DE LUZ', 'Visto desde arriba: dos «medios robots» con los ojos cruzados',
    `<rect x="330" y="300" width="560" height="470" rx="26" fill="#f8f0dc" stroke="#c9b27a" stroke-width="4"/>` + txt(610, 345, 'ADELANTE', { size: 20, fill: '#8a7a50', a: 'middle' }) + txt(610, 750, 'ATRÁS', { size: 20, fill: '#8a7a50', a: 'middle' }) +
    rueda(302, 'Motor izquierdo') + rueda(918, 'Motor derecho') +
    g('x', cable([[470, 280], [470, 380], [750, 440]], ROJO, 7) + cable([[750, 280], [750, 380], [470, 440]], AZUL, 7) + ojo(470, 'LDR izquierda') + ojo(750, 'LDR derecha')) +
    g('h1', cable([[470, 520], [470, 600], [330, 715]], AZUL, 7) + mitad(470, 'mueve la izquierda')) + g('h2', cable([[750, 520], [750, 600], [890, 715]], ROJO, 7) + mitad(750, 'mueve la derecha')) +
    `<circle cx="610" cy="330" r="0"/>` + nota(1045, 280, 330, '¿Qué armas hoy?', ['Cada mitad es el circuito', '«Medio robot».', '', 'La LDR izquierda maneja', 'el motor DERECHO y la', 'derecha el IZQUIERDO:', 'así gira hacia la luz.']))
})()

// 6.º y 7.º: los que faltaban
D['malla-6to-capacitor'] = (() => {
  const x = 440, y = 570, xl = 590, yFin = 640, xp = 800
  return lienzo('6.º EGB · EL CAPACITOR: LUZ DE CORTESÍA', 'El capacitor guarda energía y la suelta poco a poco por la perilla', fuente('6 V') +
    rama(xl, [r('220 Ω'), led('rojo')], { y2: yFin, nudos: false, tag: 'c' }) + g('c.w', nudo(xl, Y1, ROJO)) + g('t', cable([[x + 26, 700], [x + 26, 740], [xl, 740], [xl, yFin]]) + cable([[x - 26, 700], [x - 26, Y2]]) + nudo(x - 26, Y2) + transistor(x, y, '2N2222A')) +
    g('b', cable([[x, 700], [x, 790], [xp, 790], [xp, 480]], AZUL) + rH(660, 790, '220 Ω', '220 Ω (base)') + PIEZA.pot(xp, 660, { etiqueta: ' ' }, 'der') + txt(xp - 44, 668, 'Perilla', { size: 20, a: 'end' })) +
    g('o', cable([[xp, Y1], [xp, 480]], AZUL) + nudo(xp, Y1, ROJO) + PIEZA.btn(xp, 330, { etiqueta: 'Botonera' }, 'der') + nudo(xp, 480, AZUL) + txt(xp + 18, 466, 'punto de carga', { size: 19, fill: AZUL })) +
    g('cap', cable([[xp, 480], [930, 480], [930, Y2]], GRIS) + nudo(930, Y2) + PIEZA.cap(930, 640, { etiqueta: ' ' }, 'der') + txt(930, 580, 'Capacitor', { size: 20, a: 'middle' })) +
    nota(1045, 250, 330, '¿Qué armas hoy?', ['Al presionar, el capacitor', 'se carga y la luz enciende.', '', 'Al soltar, la luz sigue', 'encendida un momento.', 'La perilla cambia', 'cuánto dura.']))
})()
D['malla-7mo-el-rele'] = lienzo('7.º EGB · EL RELÉ: UN INTERRUPTOR QUE OBEDECE', 'El botón da la orden; el relé cierra el camino del ventilador', fuente('6 V') +
  g('al', cable([[420, Y1], [420, 420], [470, 420]], ROJO) + nudo(420, Y1, ROJO) + cable([[470, 500], [380, 500], [380, Y2]]) + nudo(380, Y2)) +
  g('o', cable([[470, 580], [420, 580], [420, 700]], AZUL) + cable([[420, 700], [420, Y2]], AZUL) + nudo(420, Y2) + PIEZA.btn(420, 720, { etiqueta: ' ' }, 'der') + txt(462, 728, 'Botonera', { size: 20 })) +
  g('v', cable([[820, Y1], [820, 420], [740, 420]], ROJO) + nudo(820, Y1, ROJO) + cable([[740, 500], [900, 500], [900, Y2]], GRIS) + nudo(900, Y2) + PIEZA.motor(900, 660, { helice: true, etiqueta: ' ' }, 'der') + txt(900, 740, 'Ventilador', { size: 20, a: 'middle' })) +
  `<rect x="470" y="370" width="270" height="260" rx="14" fill="#1c7ed6"/><rect x="560" y="410" width="110" height="150" rx="8" fill="#1864ab"/>` + txt(615, 494, 'RELÉ', { size: 26, fill: '#fff', a: 'middle' }) +
  [['VCC', 420], ['GND', 500], ['IN', 580]].map(([l, yy]) => txt(482, yy + 7, l, { size: 19, fill: '#fff' })).join('') + [['COM', 420], ['NO', 500], ['NC', 580]].map(([l, yy]) => txt(728, yy + 7, l, { size: 19, fill: '#fff', a: 'end' })).join('') +
  nota(1045, 300, 330, '¿Qué armas hoy?', ['Lado izquierdo: la orden', '(VCC, GND e IN).', 'Lado derecho: el camino', 'del ventilador (COM y NO).', '', 'Al presionar, el relé', 'hace «clic» y cierra.']))

// ───────────────────────── cuadros «paso a paso» ─────────────────────────
// Por cada lección: qué capas se AGREGAN en cada paso de su guía (se acumulan). Un paso puede usar otro dibujo: { d, ver }.
// Después del último paso listado el circuito se ve completo.
const PASOS = {
  'malla-2do-led-rojo': [['pilas'], ['a.0'], ['a.1']],
  'malla-2do-colores': [['pilas', 'a'], ['b'], ['c']],
  'malla-2do-dos-blancas': [['a'], ['b'], ['pilas']],
  'malla-2do-motor': [[], ['a'], ['pilas']],
  'malla-2do-camino-de-cobre': [[], ['tiras'], ['a'], ['r', 'pilas']],
  'malla-2do-ojos-de-luz': [[], ['a', 'b'], ['tiras.p'], ['tiras.n'], ['pilas']],
  'malla-2do-robot-de-caja': [['a', 'b'], ['c.w'], ['c'], [], ['pilas']],
  'malla-3ro-led-con-pulsador': [['a.0'], ['a.1'], ['a.2'], ['pilas']],
  'malla-3ro-semaforo': [['a'], ['b', 'c'], [], ['pilas']],
  'malla-3ro-multicolor': [['a.0'], ['a.1'], ['a.2'], ['pilas']],
  'malla-3ro-motor-con-interruptor': [['a.0'], ['a.1'], ['pilas']],
  'malla-3ro-dos-motores': [['k', 'a'], ['b'], ['pilas']],
  'malla-3ro-faros': [[], ['a'], ['b'], [], ['pilas']],
  'malla-3ro-carrito': [['k'], ['a', 'b'], ['c'], ['pilas']],
  'malla-4to-semaforo-a-mano': [['s'], ['gnd'], ['r'], ['v'], ['pilas']],
  'malla-4to-boton-luz-y-timbre': [['k.0'], ['k.1'], ['a'], ['b'], ['pilas']],
  'malla-4to-transistor': [['t.0'], ['t.e'], ['c', 't.c'], ['o', 'b'], ['pilas']],
  'malla-4to-perilla-de-brillo': [['t', 'c', 'b'], [], ['o.0'], ['o.1'], ['pilas']],
  'malla-4to-sensor-de-luz': [['a.0'], ['a.1'], ['a.2'], ['pilas']],
  'malla-4to-motor-con-transistores': [['t1.0', 't2.0'], ['g', 't2.e'], ['m', 't2.c', 'cc'], ['d'], ['o', 'b'], ['pilas']],
  'malla-4to-medio-robot': [['t1', 't2', 'g', 'cc', 'm', 'd', 'b'], ['o'], ['p'], ['pilas']],
  'malla-4to-robot-seguidor': [['h1'], ['h2'], ['x']],
  'malla-6to-led-y-resistencia': [['a.0'], ['a.1'], [], ['pilas']],
  'malla-6to-paralelo': [{ d: 'malla-6to-serie', ver: ['a'] }, { d: 'malla-6to-serie' }, { d: 'malla-6to-serie' }, { ver: ['a', 'b'] }],
  'malla-6to-perilla-y-luz': [{ d: 'malla-6to-timbre', ver: ['a'] }, { d: 'malla-6to-timbre' }, { ver: ['t'] }, { ver: ['t', 'c'] }, { ver: ['t', 'c', 'b', 'o'] }],
  'malla-6to-motor-con-transistor': [['t'], ['c'], ['d'], ['o', 'b'], ['pilas']],
  'malla-6to-capacitor': [['t', 'c'], ['o'], ['cap'], ['b'], ['pilas']],
  'malla-7mo-detector-de-agua': [['t'], [], ['c'], ['o', 'b'], ['pilas']],
  'malla-7mo-el-rele': [['al'], ['o'], ['v'], ['pilas']],
}
// Deja casi invisibles las capas que todavía no se arman. `ver` nulo = todo visible.
function cuadro(svg, ver) {
  if (!ver) return svg
  const todas = [...new Set([...svg.matchAll(/data-t="([^"]+)"/g)].map(m => m[1]))]
  const dentro = (t, s) => t === s || t.startsWith(s + '.')
  const visible = t => ver.some(s => dentro(t, s)) || (t.endsWith('.w') && (ver.some(s => s.startsWith(t.slice(0, -1))) || todas.some(o => o !== t && o.startsWith(t.slice(0, -1)) && ver.some(s => dentro(o, s)))))
  return svg.replace(/<g data-t="([^"]+)">/g, (m, t) => (visible(t) ? m : `<g data-t="${t}" opacity="0.1">`))
}
/** Cuadros de una lección: uno por paso listado. Cada cuadro es el SVG de ese momento del armado. */
function cuadros(nombre) {
  let acum = []
  return (PASOS[nombre] || []).map(p => {
    if (Array.isArray(p)) { acum = [...acum, ...p]; return cuadro(D[nombre], acum) }
    return cuadro(D[p.d || nombre], p.ver || null)
  })
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  for (const [n, svg] of Object.entries(D)) await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(path.join(OUT, `${n}.webp`))
  // Cuadros paso a paso: public/kits/copol/pasos/<dibujo>-<n>.webp
  const dirPasos = path.join(OUT, 'pasos'); fs.rmSync(dirPasos, { recursive: true, force: true }); fs.mkdirSync(dirPasos, { recursive: true })
  let total = 0
  for (const n of Object.keys(PASOS)) for (const [i, svg] of cuadros(n).entries()) { await sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(path.join(dirPasos, `${n}-${i + 1}.webp`)); total++ }
  console.log(Object.keys(D).length, 'dibujos en', OUT, '·', total, 'cuadros paso a paso')
  const dir = process.argv[2], filtro = process.argv[3]
  if (dir) {
    fs.mkdirSync(dir, { recursive: true })
    const sel = Object.keys(D).filter(i => !filtro || new RegExp(filtro.replace(/^pasos:/, '')).test(i))
    const lista = filtro && filtro.startsWith('pasos:') ? sel.flatMap(id => cuadros(id)) : sel.map(id => D[id])
    const ids = lista, cols = filtro && filtro.startsWith('pasos:') ? 6 : 3, w = filtro && filtro.startsWith('pasos:') ? 350 : 700, h = filtro && filtro.startsWith('pasos:') ? 230 : 460
    const celdas = await Promise.all(ids.map(async (id, i) => ({ input: await sharp(Buffer.from(id)).resize(w, h).png().toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })))
    await sharp({ create: { width: cols * w, height: Math.ceil(ids.length / cols) * h, channels: 3, background: '#ffffff' } }).composite(celdas).png().toFile(path.join(dir, 'todos.png'))
  }
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1) })
module.exports = { D, PASOS, cuadros }
