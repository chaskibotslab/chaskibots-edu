/**
 * COPOL — dibujo del circuito de CADA práctica y plantillas para imprimir.
 *
 * Hasta ahora todas las prácticas de un kit mostraban el dibujo del circuito final.
 * Aquí se dibuja lo que el estudiante arma en cada clase (un LED, un transistor, etc.)
 * y las hojas A4 de los kits de cinta de cobre (dónde pegar el cobre, el LED y la pila).
 *
 *   node scripts/copol/dibujos.js     → public/kits/copol/*.webp y plantilla-*.png
 *
 * Los PDF de las plantillas se sacan de los PNG (ver scripts/copol-materiales.js).
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const OUT = path.join(__dirname, '..', '..', 'public', 'kits', 'copol')
const F = 'font-family="DejaVu Sans, Verdana, Arial, sans-serif"'
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

// ───────────────────────── piezas de dibujo (lienzo 1400 × 920) ─────────────────────────
const txt = (x, y, s, { size = 22, w = 'bold', fill = '#1f1f1f', a = 'start' } = {}) =>
  `<text x="${x}" y="${y}" ${F} font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}">${esc(s)}</text>`
const cable = (pts, color = '#222', w = 6) =>
  `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const nudo = (x, y, c = '#222') => `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/>`
const ROJO = '#e03131', GRIS = '#8a8a8a', COBRE = '#c87533'

const BANDAS = {
  '470 Ω': ['#f2c200', '#7b2fbe', '#8b4513'],
  '1 kΩ': ['#8b4513', '#111', '#e03131'],
  '4,7 kΩ': ['#f2c200', '#7b2fbe', '#e03131'],
}
const COLOR = { rojo: '#e03131', amarillo: '#f5b800', verde: '#2fb344', azul: '#1c7ed6', blanco: '#f4f4f4' }

function resistencia(x, y, { vertical = true, valor = '470 Ω', etiqueta = valor, lado = 'der' } = {}) {
  const b = BANDAS[valor] || BANDAS['470 Ω']
  const cuerpo = vertical
    ? `<rect x="${x - 17}" y="${y - 46}" width="34" height="92" rx="15" fill="#ecd3a0" stroke="#9a7648" stroke-width="3"/>` +
      b.map((c, i) => `<rect x="${x - 16}" y="${y - 28 + i * 17}" width="32" height="9" fill="${c}"/>`).join('') +
      `<rect x="${x - 16}" y="${y + 28}" width="32" height="8" fill="#c9a227"/>`
    : `<rect x="${x - 46}" y="${y - 17}" width="92" height="34" rx="15" fill="#ecd3a0" stroke="#9a7648" stroke-width="3"/>` +
      b.map((c, i) => `<rect x="${x - 28 + i * 17}" y="${y - 16}" width="9" height="32" fill="${c}"/>`).join('') +
      `<rect x="${x + 28}" y="${y - 16}" width="8" height="32" fill="#c9a227"/>`
  const t = !etiqueta ? '' : vertical
    ? txt(lado === 'der' ? x + 34 : x - 34, y + 8, etiqueta, { a: lado === 'der' ? 'start' : 'end' })
    : txt(x, lado === 'arriba' ? y - 30 : y + 50, etiqueta, { a: 'middle' })
  return cuerpo + t
}

// LED visto de frente. mas: dónde va el signo + (lado de la pata larga).
function led(x, y, color = 'rojo', { on = true, etiqueta = '', mas = 'arriba', lado = 'izq' } = {}) {
  const c = COLOR[color] || color
  const dx = mas === 'der' ? 34 : mas === 'izq' ? -34 : 20, dy = mas === 'arriba' ? -30 : mas === 'abajo' ? 44 : -14
  return (on ? `<circle cx="${x}" cy="${y}" r="44" fill="${c}" opacity="0.22"/>` : '') +
    `<circle cx="${x}" cy="${y}" r="27" fill="${on ? c : '#d9d2c0'}" stroke="#555" stroke-width="3"/>` +
    `<circle cx="${x + 9}" cy="${y - 9}" r="7" fill="#fff" opacity="0.7"/>` +
    txt(x + dx, y + dy, '+', { size: 26, fill: ROJO, a: 'middle' }) +
    (etiqueta ? txt(lado === 'izq' ? x - 46 : x + 46, y + 8, etiqueta, { a: lado === 'izq' ? 'end' : 'start' }) : '')
}

function bateria(x, y) { // bornes: + en (x+32, y-10), – en (x+86, y-10)
  return `<rect x="${x}" y="${y}" width="118" height="175" rx="8" fill="#202020"/>` +
    `<rect x="${x}" y="${y + 45}" width="118" height="64" fill="#f2b705"/>` +
    txt(x + 59, y + 90, '9 V', { size: 34, a: 'middle' }) +
    `<circle cx="${x + 32}" cy="${y - 10}" r="12" fill="#b9b9b9" stroke="#777" stroke-width="2"/>` +
    `<polygon points="${x + 73},${y - 2} ${x + 99},${y - 2} ${x + 86},${y - 18}" fill="#b9b9b9" stroke="#777" stroke-width="2"/>` +
    txt(x + 8, y - 4, '+', { size: 30, fill: ROJO, a: 'middle' }) + txt(x + 112, y - 4, '–', { size: 30, a: 'middle' }) +
    txt(x + 59, y + 208, 'Batería 9 V', { size: 20, a: 'middle' })
}

// Transistor con la cara plana hacia ti: patas E, B y C de izquierda a derecha.
function transistor(x, y, nombre = '2N3904') {
  const pata = (dx) => `<line x1="${x + dx}" y1="${y + 62}" x2="${x + dx}" y2="${y + 130}" stroke="${GRIS}" stroke-width="6"/>`
  const letra = (dx, l) => txt(x + dx, y + 58, l, { size: 19, fill: '#fff', a: 'middle' })
  return {
    svg: pata(-26) + pata(0) + pata(26) +
      `<path d="M ${x - 36} ${y + 66} L ${x - 36} ${y + 26} Q ${x - 36} ${y} ${x} ${y} Q ${x + 36} ${y} ${x + 36} ${y + 26} L ${x + 36} ${y + 66} Z" fill="#202020"/>` +
      letra(-24, 'E') + letra(0, 'B') + letra(24, 'C') + txt(x, y - 12, nombre, { size: 20, a: 'middle' }),
    E: [x - 26, y + 130], B: [x, y + 130], C: [x + 26, y + 130],
  }
}

const potenciometro = (x, y, etiqueta = 'Potenciómetro 5 kΩ', lado = 'der') =>
  `<rect x="${x - 30}" y="${y - 30}" width="60" height="60" rx="8" fill="#2f6fde" stroke="#1b4fae" stroke-width="3"/>` +
  `<circle cx="${x}" cy="${y}" r="19" fill="#f1f3f5" stroke="#777" stroke-width="2"/><line x1="${x - 11}" y1="${y + 11}" x2="${x + 11}" y2="${y - 11}" stroke="#666" stroke-width="5" stroke-linecap="round"/>` +
  txt(lado === 'der' ? x + 44 : x - 44, y + 8, etiqueta, { a: lado === 'der' ? 'start' : 'end' })

const ldr = (x, y, etiqueta = 'LDR', lado = 'der') =>
  `<circle cx="${x}" cy="${y}" r="30" fill="#fbe8b0" stroke="#b8860b" stroke-width="4"/>` +
  `<path d="M ${x - 14} ${y - 15} v 30 h 9 v -30 h 9 v 30 h 9 v -30" fill="none" stroke="#c0392b" stroke-width="4"/>` +
  txt(lado === 'der' ? x + 44 : x - 44, y + 8, etiqueta, { a: lado === 'der' ? 'start' : 'end' })

const pulsador = (x, y, etiqueta = 'Pulsador', lado = 'der') =>
  `<rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="8" fill="#3b3b3b"/><circle cx="${x}" cy="${y}" r="19" fill="#d6336c" stroke="#111" stroke-width="3"/>` +
  txt(lado === 'der' ? x + 46 : x - 46, y + 8, etiqueta, { a: lado === 'der' ? 'start' : 'end' })

function caja(x, y, w, titulo, lineas, color = 'amarillo') {
  const [f, s] = color === 'azul' ? ['#e7f5ff', '#74b9ef'] : ['#fff8d6', '#e0b422']
  const h = 34 + (titulo ? 38 : 0) + lineas.length * 32
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${f}" stroke="${s}" stroke-width="3"/>` +
    (titulo ? txt(x + 22, y + 44, titulo, { size: 23, fill: '#1c5fd4' }) : '') +
    lineas.map((l, i) => txt(x + 22, y + (titulo ? 82 : 44) + i * 32, l, { size: 21, w: 'normal' })).join('')
}

function lienzo(titulo, sub, cuerpo, h = 920) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="${h}" viewBox="0 0 1400 ${h}"><rect width="1400" height="${h}" fill="#fff"/>` +
    txt(700, 72, titulo, { size: 42, fill: '#1c5fd4', a: 'middle' }) + txt(700, 118, sub, { size: 24, w: 'normal', fill: '#555', a: 'middle' }) + cuerpo + '</svg>'
}

// Batería a la izquierda y las dos líneas de la protoboard: roja (+) arriba, negra (–) abajo.
const Y1 = 200, Y2 = 840
function rieles(xFin = 1000, etiquetas = true) {
  return bateria(60, 560) +
    cable([[92, 550], [92, Y1], [xFin, Y1]], ROJO) + cable([[146, 548], [146, 520], [205, 520], [205, Y2], [xFin, Y2]], '#222') +
    (etiquetas ? txt(xFin + 14, Y1 + 8, 'línea roja (+)', { size: 19, fill: ROJO, w: 'normal' }) + txt(xFin + 14, Y2 + 8, 'línea negra (–)', { size: 19, w: 'normal' }) : '')
}

// Una rama vertical entre las dos líneas: lista de piezas de arriba hacia abajo.
function rama(x, piezas, { y1 = Y1, y2 = Y2, lado = 'der' } = {}) {
  const paso = (y2 - y1) / (piezas.length + 1)
  let s = `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${GRIS}" stroke-width="6"/>` + nudo(x, y1) + nudo(x, y2)
  piezas.forEach((p, i) => {
    const y = Math.round(y1 + paso * (i + 1))
    if (p.t === 'r') s += resistencia(x, y, { valor: p.valor, etiqueta: p.etiqueta ?? p.valor, lado })
    if (p.t === 'led') s += led(x, y, p.color, { on: p.on !== false, etiqueta: p.etiqueta || '', mas: 'arriba', lado: lado === 'der' ? 'der' : 'izq' })
    if (p.t === 'pot') s += potenciometro(x, y, p.etiqueta, lado)
    if (p.t === 'ldr') s += ldr(x, y, p.etiqueta, lado)
    if (p.t === 'btn') s += pulsador(x, y, p.etiqueta, lado)
  })
  return s
}

// ───────────────────────── circuitos con batería de 9 V ─────────────────────────
const D = {}

const unLed = (kit, nombre, color, valor, etiqueta) => lienzo(`${kit} · PRÁCTICA 1 · ENCIENDE UN LED`, `${nombre}: una batería, una resistencia y una luz`,
  rieles() + rama(600, [{ t: 'r', valor, etiqueta }, { t: 'led', color, etiqueta: `LED ${color}` }]) +
  caja(900, 330, 450, '¿Qué armas hoy?', ['La corriente sale del +, pasa', 'por la resistencia y el LED,', 'y vuelve al – de la batería.', '', 'Pata larga del LED hacia el +.']) +
  caja(250, 420, 250, '', ['La resistencia', 'cuida al LED.'], 'azul'))

// Transistor con el LED en el colector y la resistencia de base con un extremo libre.
function etapaTransistor({ color, rLed, rLedTxt, base, xFin = 1000, ledTxt = 'LED', etiquetas = true }) {
  const t = transistor(760, 570)
  return {
    t, svg: rieles(xFin, etiquetas) +
      `<line x1="900" y1="${Y1}" x2="900" y2="720" stroke="${GRIS}" stroke-width="6"/>` + nudo(900, Y1) +
      resistencia(900, 300, { valor: rLed, etiqueta: rLedTxt || rLed }) + led(900, 440, color, { etiqueta: ledTxt, mas: 'arriba', lado: 'der' }) +
      cable([t.C, [786, 720], [900, 720], [900, 470]]) + cable([t.E, [734, Y2]]) + nudo(734, Y2) +
      t.svg + (base ? cable([t.B, [760, 780], [base, 780]], '#1c7ed6') : ''),
  }
}

const unTransistor = (kit, nombre, color, rLed, rLedTxt, rBase, n = 2) => {
  const e = etapaTransistor({ color, rLed, rLedTxt, base: 990 })
  return lienzo(`${kit} · PRÁCTICA ${n} · EL TRANSISTOR`, `${nombre}: una corriente pequeña en la base enciende el LED`,
    e.svg + resistencia(1040, 780, { vertical: false, valor: rBase, etiqueta: `${rBase} (base)`, lado: 'arriba' }) +
    `<line x1="1086" y1="780" x2="1150" y2="780" stroke="${GRIS}" stroke-width="6"/><circle cx="1158" cy="780" r="11" fill="#fff" stroke="#1c7ed6" stroke-width="5"/>` +
    txt(1180, 772, 'extremo libre:', { size: 20, fill: '#1c7ed6' }) + txt(1180, 800, 'tu “botón”', { size: 20, fill: '#1c7ed6' }) +
    caja(250, 290, 430, '¿Qué armas hoy?', ['Toca la línea roja con el', 'extremo libre: el LED enciende.', 'Suéltalo: se apaga.']) +
    caja(250, 480, 330, '', ['Cara plana hacia ti:', 'patas E, B y C.'], 'azul'))
}

D['2do-1-enciende-led'] = unLed('2.º EGB', 'Interruptor táctil', 'amarillo', '470 Ω')
D['3ro-1-enciende-led'] = unLed('3.º EGB', 'Casa iluminada', 'amarillo', '470 Ω')
D['4to-1-enciende-led'] = unLed('4.º EGB', 'Farola inteligente', 'blanco', '470 Ω')
D['5to-1-enciende-led'] = unLed('5.º EGB', 'Tanque de agua', 'rojo', '1 kΩ', 'Resistencia del LED')
D['2do-2-un-transistor'] = unTransistor('2.º EGB', 'Interruptor táctil', 'amarillo', '470 Ω', null, '1 kΩ')
D['4to-3-un-transistor'] = unTransistor('4.º EGB', 'Farola inteligente', 'blanco', '470 Ω', null, '1 kΩ', 3)
D['5to-3-un-transistor'] = unTransistor('5.º EGB', 'Tanque de agua', 'rojo', '1 kΩ', 'Resistencia del LED', '470 Ω', 3)

// 2.º · par Darlington (sin las placas todavía).
D['2do-3-par-darlington'] = (() => {
  const t2 = transistor(640, 570, 'Transistor 2'), t1 = transistor(820, 570, 'Transistor 1')
  return lienzo('2.º EGB · PRÁCTICA 3 · EL PAR DARLINGTON', 'Dos transistores en equipo: el primero ayuda al segundo',
    rieles(1060) +
    `<line x1="960" y1="${Y1}" x2="960" y2="720" stroke="${GRIS}" stroke-width="6"/>` + nudo(960, Y1) +
    resistencia(960, 290, { valor: '470 Ω' }) + led(960, 420, 'amarillo', { etiqueta: 'LED', lado: 'der' }) +
    cable([t1.C, [846, 720], [960, 720], [960, 450]]) +                                   // colector 1 → LED
    cable([t2.C, [666, 722], [730, 722], [730, 510], [960, 510]]) + nudo(960, 510) + // colector 2 → mismo punto
    cable([t1.E, [794, 745], [640, 745], t2.B], '#9c36b5') +                             // emisor 1 → base 2
    cable([t2.E, [614, Y2]]) + nudo(614, Y2) +                                           // emisor 2 → negativo
    cable([t1.B, [820, 800], [990, 800]], '#1c7ed6') + resistencia(1040, 800, { vertical: false, valor: '1 kΩ', etiqueta: '1 kΩ', lado: 'arriba' }) +
    `<line x1="1086" y1="800" x2="1150" y2="800" stroke="${GRIS}" stroke-width="6"/><circle cx="1158" cy="800" r="11" fill="#fff" stroke="#1c7ed6" stroke-width="5"/>` +
    txt(1180, 808, 'extremo libre', { size: 20, fill: '#1c7ed6' }) +
    t2.svg + t1.svg + txt(745, 498, 'colectores unidos', { size: 18, fill: '#444', w: 'normal' }) + txt(717, 772, 'emisor 1 → base 2', { size: 17, fill: '#9c36b5', w: 'normal', a: 'middle' }) +
    caja(250, 250, 400, '¿Qué armas hoy?', ['Toca el extremo libre con un', 'dedo y la línea roja con otro:', 'el LED enciende con tu piel.']))
})()

// 3.º · serie y paralelo (dos armados).
D['3ro-2-serie-y-paralelo'] = (() => {
  const marco = (x, t) => `<rect x="${x}" y="150" width="600" height="740" rx="22" fill="#fbfbfd" stroke="#ced4da" stroke-width="3"/>` + txt(x + 300, 196, t, { size: 26, a: 'middle', fill: '#1c5fd4' })
  const lineas = (x) => cable([[x + 60, 250], [x + 540, 250]], ROJO) + cable([[x + 60, 800], [x + 540, 800]], '#222') + txt(x + 62, 238, '+ 9 V', { size: 19, fill: ROJO }) + txt(x + 62, 830, '–', { size: 24 })
  const o = { y1: 250, y2: 800 }
  return lienzo('3.º EGB · PRÁCTICA 2 · SERIE Y PARALELO', 'El mismo par de LED, conectado de dos maneras',
    marco(70, 'EN SERIE: uno detrás del otro') + lineas(70) + rama(370, [{ t: 'r', valor: '470 Ω' }, { t: 'led', color: 'amarillo', etiqueta: 'LED 1' }, { t: 'led', color: 'amarillo', etiqueta: 'LED 2' }], o) +
    txt(370, 866, 'Si sacas un LED, se apagan los dos.', { size: 20, a: 'middle', w: 'normal' }) +
    marco(730, 'EN PARALELO: cada uno con su camino') + lineas(730) +
    rama(920, [{ t: 'r', valor: '470 Ω' }, { t: 'led', color: 'amarillo', etiqueta: 'LED 1' }], { ...o, lado: 'izq' }) + rama(1140, [{ t: 'r', valor: '470 Ω' }, { t: 'led', color: 'amarillo', etiqueta: 'LED 2' }], o) +
    txt(1030, 866, 'Si sacas un LED, el otro sigue encendido.', { size: 20, a: 'middle', w: 'normal' }))
})()

D['3ro-3-cuatro-luces'] = lienzo('3.º EGB · PRÁCTICA 3 · CUATRO LUCES EN PARALELO', 'Cuatro caminos iguales: cada LED con su resistencia',
  rieles(1180) + [420, 640, 860, 1080].map((x, i) => rama(x, [{ t: 'r', valor: '470 Ω', etiqueta: i === 0 ? '470 Ω' : '' }, { t: 'led', color: ['amarillo', 'rojo', 'verde', 'azul'][i], etiqueta: `Luz ${i + 1}` }])).join('') +
  txt(700, 900, 'Deja espacio junto a la luz 4: en el proyecto final llevará el dímmer.', { size: 21, a: 'middle', w: 'normal', fill: '#444' }))

D['3ro-4-dimmer'] = lienzo('3.º EGB · PRÁCTICA 4 · EL DÍMMER', 'Una perilla que sube y baja el brillo de la luz',
  rieles() + rama(600, [{ t: 'pot', etiqueta: 'Potenciómetro 5 kΩ' }, { t: 'r', valor: '470 Ω' }, { t: 'led', color: 'amarillo', etiqueta: 'LED' }]) +
  caja(880, 300, 470, '¿Qué armas hoy?', ['Usa la pata del centro y una', 'pata de la orilla del', 'potenciómetro.', '', 'Gira la perilla: la luz sube', 'y baja de brillo.']))

// 4.º · la LDR directa y el divisor.
D['4to-2-luz-que-obedece'] = lienzo('4.º EGB · PRÁCTICA 2 · LA LUZ QUE OBEDECE A LA LUZ', 'La LDR deja pasar más corriente cuando recibe luz',
  rieles() + rama(600, [{ t: 'r', valor: '470 Ω' }, { t: 'led', color: 'blanco', etiqueta: 'LED blanco' }, { t: 'ldr', etiqueta: 'LDR (sensor de luz)' }]) +
  caja(900, 300, 440, '¿Qué armas hoy?', ['Con luz sobre la LDR,', 'el LED brilla.', 'Tapa la LDR con el dedo:', 'el LED se apaga.']) +
  caja(900, 560, 440, '', ['La LDR no tiene lado: puede ir', 'en cualquier sentido.'], 'azul'))

D['4to-4-divisor-con-ldr'] = (() => {
  const e = etapaTransistor({ color: 'blanco', rLed: '470 Ω', base: 0, xFin: 1240 })
  return lienzo('4.º EGB · PRÁCTICA 4 · LA LDR DA LA ORDEN', 'A oscuras, el punto medio sube y el transistor enciende el LED',
    e.svg + `<line x1="1160" y1="${Y1}" x2="1160" y2="${Y2}" stroke="${GRIS}" stroke-width="6"/>` + nudo(1160, Y1) + nudo(1160, Y2) +
    resistencia(1160, 330, { valor: '4,7 kΩ' }) + ldr(1160, 700, 'LDR') + nudo(1160, 520) + txt(1180, 512, 'punto medio', { size: 19, fill: '#444', w: 'normal' }) +
    cable([e.t.B, [760, 780], [870, 780]], '#1c7ed6') + resistencia(930, 780, { vertical: false, valor: '1 kΩ', etiqueta: '1 kΩ' }) + cable([[976, 780], [1060, 780], [1060, 520], [1160, 520]], '#1c7ed6') +
    caja(250, 290, 420, '¿Qué armas hoy?', ['Con luz: LED apagado.', 'Tapa la LDR: LED encendido.', '¡Es una luz de noche!']))
})()

// 5.º · pulsador y sondas en agua.
D['5to-2-led-con-pulsador'] = lienzo('5.º EGB · PRÁCTICA 2 · UNA LUZ CON PULSADOR', 'El pulsador abre y cierra el camino de la corriente',
  rieles() + rama(600, [{ t: 'btn', etiqueta: 'Pulsador' }, { t: 'r', valor: '1 kΩ', etiqueta: 'Resistencia del LED' }, { t: 'led', color: 'rojo', etiqueta: 'LED rojo' }]) +
  caja(900, 330, 440, '¿Qué armas hoy?', ['Presiona: el camino se cierra', 'y el LED enciende.', 'Suelta: el camino se abre', 'y el LED se apaga.']))

D['5to-4-sondas-en-agua'] = (() => {
  const e = etapaTransistor({ color: 'rojo', rLed: '1 kΩ', rLedTxt: 'Resistencia del LED', base: 0, xFin: 1010, ledTxt: '', etiquetas: false })
  const vaso = `<path d="M 1020 500 L 1040 810 L 1250 810 L 1270 500" fill="#eef7ff" stroke="#9db4c8" stroke-width="5"/><path d="M 1027 600 L 1040 808 L 1250 808 L 1263 600 Z" fill="#a9d8ff"/>`
  return lienzo('5.º EGB · PRÁCTICA 4 · SONDAS EN EL AGUA', 'El agua con sal lleva un poquito de corriente hasta la base',
    e.svg + vaso +
    cable([[1010, Y1], [1200, Y1], [1200, 250]], ROJO) + resistencia(1200, 300, { valor: '470 Ω' }) + cable([[1200, 346], [1200, 740]], ROJO) +
    cable([e.t.B, [760, 780], [985, 780], [985, 440], [1090, 440], [1090, 740]], '#1c7ed6') +
    txt(1214, 470, 'sonda común', { size: 18, fill: ROJO }) + txt(1080, 426, 'sonda de nivel', { size: 18, fill: '#1c7ed6', a: 'middle' }) +
    txt(1145, 880, 'vaso con agua y una pizca de sal', { size: 19, a: 'middle', w: 'normal' }) +
    caja(250, 290, 420, '¿Qué armas hoy?', ['Puntas fuera del agua:', 'LED apagado.', 'Las dos puntas en el agua:', 'LED encendido.']))
})()

// ───────────────────────── circuitos de papel (pila de botón) ─────────────────────────
const hoja = (fill = '#fff8f0', stroke = '#d9b38c') => `<rect x="220" y="160" width="960" height="690" rx="24" fill="${fill}" stroke="${stroke}" stroke-width="5"/>`
const cobre = (pts, w = 16) => cable(pts, COBRE, w)
const pila = (x, y, r = 60) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d0d3d8" stroke="#8a8f98" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r - 14}" fill="none" stroke="#aeb3bb" stroke-width="3"/>` +
  txt(x, y - 4, 'CR2032', { size: 20, a: 'middle', fill: '#333' }) + txt(x, y + 24, '3 V +', { size: 19, a: 'middle', fill: '#333' })
const lugarPila = (x, y) => `<circle cx="${x}" cy="${y}" r="60" fill="none" stroke="#8a8f98" stroke-width="4" stroke-dasharray="10 8"/>` + txt(x, y + 6, 'aquí va la pila', { size: 16, a: 'middle', w: 'normal', fill: '#666' })
const esquina = () => `<polygon points="905,850 1180,850 1180,565" fill="#ffd6e7" opacity="0.9"/><line x1="905" y1="850" x2="1180" y2="565" stroke="#c2255c" stroke-width="5" stroke-dasharray="14 10"/>`
const flecha = () => `<path d="M 1108 686 Q 1040 620 968 660" fill="none" stroke="#a61e4d" stroke-width="5"/><polygon points="960,662 982,650 980,672" fill="#a61e4d"/>`
// LED de papel con las patas abiertas; horizontal: pata + a la derecha.
const ledPapel = (x, y, color, on, horizontal = true) => (horizontal
  ? `<line x1="${x - 44}" y1="${y}" x2="${x + 44}" y2="${y}" stroke="#8a8f98" stroke-width="6"/>`
  : `<line x1="${x}" y1="${y - 44}" x2="${x}" y2="${y + 44}" stroke="#8a8f98" stroke-width="6"/>`) + led(x, y, color, { on, mas: horizontal ? 'der' : 'arriba' })

D['i1-1-led-y-pila'] = lienzo('INICIAL 1 · PRÁCTICA 1 · EL LED ABRAZA A LA PILA', 'Sin cobre todavía: solo una luz y una pila',
  `<rect x="220" y="160" width="960" height="690" rx="24" fill="#f3fbff" stroke="#9fd3f5" stroke-width="5"/>` +
  // vista de lado: pila delgada con una pata a cada lado
  `<rect x="560" y="470" width="280" height="46" rx="12" fill="#d0d3d8" stroke="#8a8f98" stroke-width="5"/>` + txt(700, 500, 'pila', { size: 22, a: 'middle', fill: '#333' }) +
  txt(860, 482, 'lado + (liso, con letras)', { size: 20, fill: ROJO }) + txt(860, 514, 'lado –', { size: 20 }) +
  cable([[420, 380], [520, 380], [600, 462], [800, 462]], '#8a8f98', 7) + cable([[420, 430], [500, 430], [600, 524], [760, 524]], '#8a8f98', 7) +
  led(380, 405, 'verde', { on: true, mas: 'arriba' }) +
  txt(560, 350, 'patita larga: arriba, toca el +', { size: 21, fill: ROJO }) + txt(560, 590, 'patita corta: abajo, toca el –', { size: 21 }) +
  caja(300, 660, 800, '', ['Aprieta las dos patitas contra la pila con tus dedos: ¡la luz se enciende!', 'Si no enciende, dale la vuelta a la pila.'], 'azul'))

// Portapila con interruptor (el del kit real de Inicial): la pila va adentro y salen dos cablecitos.
D['i-0-luz-con-interruptor'] = lienzo('INICIAL · PRIMERA LUZ CON INTERRUPTOR', 'Una pila guardada, un interruptor y una luz',
  `<rect x="220" y="160" width="960" height="690" rx="24" fill="#f3fbff" stroke="#9fd3f5" stroke-width="5"/>` +
  // portapila
  `<rect x="300" y="420" width="250" height="230" rx="30" fill="#f1f3f5" stroke="#868e96" stroke-width="5"/>` + pila(425, 550, 70) +
  `<rect x="500" y="400" width="18" height="34" rx="5" fill="#222"/>` + txt(560, 412, 'interruptor', { size: 21 }) +
  txt(425, 690, 'portapila (la pila va adentro)', { size: 20, a: 'middle', w: 'normal', fill: '#555' }) +
  // cables y uniones
  cable([[550, 500], [700, 500], [800, 392], [905, 392]], '#adb5bd', 7) + cable([[550, 580], [700, 580], [800, 442], [905, 442]], '#adb5bd', 7) +
  nudo(905, 392, '#e8590c') + nudo(905, 442, '#e8590c') +
  cable([[905, 392], [1000, 392]], '#8a8f98', 7) + cable([[905, 442], [1000, 442]], '#8a8f98', 7) +
  led(1040, 417, 'rojo', { on: true, mas: 'arriba', lado: 'der' }) +
  txt(905, 350, 'enrolla el cable en la patita', { size: 20, a: 'middle', fill: '#d9480f' }) +
  txt(1040, 500, 'LED grande', { size: 21, a: 'middle' }) +
  caja(620, 640, 520, '', ['1. Enrolla un cable en cada patita.', '2. Mueve el interruptor: ¡luz!', '3. ¿No enciende? Cambia los cables', '   de patita y prueba otra vez.'], 'azul') +
  caja(250, 190, 520, '', ['Las dos patitas no deben tocarse', 'entre sí: la luz se apagaría.'], 'amarillo'))

const luciernagaBase = (conPila, conEsquina, on) => hoja('#fff3f8', '#e2a6c0') + (conEsquina ? esquina() : '') +
  cobre([[655, 438], [1130, 438], [1130, 765]]) + cobre([[572, 438], [572, 642], [845, 642]]) +
  ledPapel(614, 438, 'verde', on) + txt(760, 500, 'Camino + (cinta de cobre)', { size: 21, fill: '#8a4b16' }) + txt(640, 690, 'Camino –', { size: 21, fill: '#8a4b16' }) +
  txt(614, 385, 'LED', { size: 21, a: 'middle' }) +
  `<rect x="1095" y="745" width="70" height="70" rx="6" fill="${COBRE}"/>` + (conPila ? pila(905, 642) : lugarPila(905, 642))

D['i1-2-pistas-de-cobre'] = lienzo('INICIAL 1 · PRÁCTICA 2 · LOS CAMINOS DE COBRE', 'Dos caminos brillantes: uno para el + y otro para el –',
  luciernagaBase(false, false, false) + caja(250, 190, 520, '', ['Patita larga sobre el camino +.', 'Patita corta sobre el camino –.', 'Los dos caminos no se tocan.'], 'azul') +
  txt(1000, 835, 'cuadrito de cobre en la esquina', { size: 18, a: 'middle', w: 'normal', fill: '#666' }))

D['i1-3-interruptor-de-papel'] = lienzo('INICIAL 1 · PRÁCTICA 3 · EL INTERRUPTOR DE PAPEL', 'Doblas la esquina y el camino se cierra: ¡luz!',
  luciernagaBase(true, true, true) + flecha() + txt(1020, 895, 'Dobla esta esquina sobre la pila y presiona', { size: 21, a: 'middle', fill: '#a61e4d' }) +
  caja(250, 190, 520, '', ['Esquina doblada: el cobre toca', 'la pila y la luz se enciende.', 'Esquina abierta: la luz se apaga.'], 'azul'))

const monstruoBase = ({ ojo2, lugar2, largo, on }) => hoja('#f6f3ff', '#b9a6f0') + esquina() +
  cobre([[540, 300], largo ? [1130, 300] : [540, 300]].concat(largo ? [[1130, 765]] : [])) + cobre([[540, 300], [540, 380]]) +
  (largo ? '' : cobre([[540, 300], [1130, 300], [1130, 765]])) +
  cobre([[540, 470], [540, 555], [905, 555], [905, 585]]) +
  (ojo2 || lugar2 ? cobre([[715, 300], [715, 380]]) + cobre([[715, 470], [715, 555]]) : '') +
  ledPapel(540, 425, 'rojo', on, false) +
  (ojo2 ? ledPapel(715, 425, 'rojo', on, false) : lugar2 ? `<circle cx="715" cy="425" r="40" fill="#fff" stroke="#888" stroke-width="4" stroke-dasharray="9 7"/>` + txt(770, 432, 'aquí irá el 2.º ojo', { size: 19, w: 'normal', fill: '#555' }) : '') +
  txt(930, 280, 'Camino +', { size: 21, fill: '#8a4b16' }) + txt(700, 600, 'Camino –', { size: 21, fill: '#8a4b16' }) + `<rect x="1095" y="745" width="70" height="70" rx="6" fill="${COBRE}"/>` + pila(905, 642)

D['i2-1-primer-ojo'] = lienzo('INICIAL 2 · PRÁCTICA 1 · EL PRIMER OJO', 'Un camino que sube, un camino que baja y una luz',
  monstruoBase({ on: true }) + flecha() + caja(250, 660, 470, '', ['Patita larga hacia arriba (+).', 'Dobla la esquina sobre la pila.'], 'azul'))
D['i2-2-dos-pistas'] = lienzo('INICIAL 2 · PRÁCTICA 2 · DOS CAMINOS LARGOS', 'Alarga el cobre para que llegue al lugar del segundo ojo',
  monstruoBase({ lugar2: true, on: true }) + flecha() + caja(250, 660, 470, '', ['El camino de arriba y el de', 'abajo no se tocan entre sí.'], 'azul'))
D['i2-3-segundo-ojo'] = lienzo('INICIAL 2 · PRÁCTICA 3 · EL SEGUNDO OJO', 'Dos luces con una sola pila: cada una con su propio camino',
  monstruoBase({ ojo2: true, on: true }) + flecha() + caja(250, 660, 470, '', ['Los dos LED van igual:', 'patita larga hacia arriba.'], 'azul'))

// 1.º · semáforo de papel
function semaforoBase(luces, { conPila = true } = {}) {
  const Y = [300, 450, 600], col = ['rojo', 'amarillo', 'verde'], nom = ['Botón rojo', 'Botón amarillo', 'Botón verde']
  let s = `<rect x="220" y="160" width="960" height="720" rx="24" fill="#f8fafc" stroke="#adb5bd" stroke-width="5"/>` +
    cobre([[440, 250], [440, 820], [985, 820]]) + cobre([[1050, 250], [1050, 700]]) +
    txt(300, 550, 'Camino –', { size: 21, fill: '#8a4b16' }) + txt(1075, 420, 'Camino +', { size: 21, fill: '#8a4b16' })
  luces.forEach(i => {
    s += cobre([[440, Y[i]], [596, Y[i]]]) + cobre([[690, Y[i]], [905, Y[i]]]) + cobre([[985, Y[i]], [1050, Y[i]]]) + ledPapel(642, Y[i], col[i], true) +
      `<rect x="890" y="${Y[i] - 38}" width="112" height="76" rx="10" fill="#ffdeeb" stroke="#d6336c" stroke-width="4" opacity="0.92"/><rect x="912" y="${Y[i] - 9}" width="68" height="18" fill="${COBRE}"/>` +
      txt(946, Y[i] - 48, nom[i], { size: 18, a: 'middle', fill: '#a61e4d' })
  })
  return s + (conPila ? pila(1050, 760) + `<path d="M 1006 690 v -34 h 88 v 34" fill="none" stroke="#111" stroke-width="9"/>` + txt(1110, 660, 'Pinza', { size: 19 }) : lugarPila(1050, 760))
}
D['1ro-1-luz-con-boton'] = lienzo('1.º EGB · PRÁCTICA 1 · UNA LUZ CON BOTÓN', 'El camino está cortado: el botón de papel lo une cuando lo presionas',
  semaforoBase([0], { conPila: false }) + caja(250, 640, 150, '', ['corte de', 'un dedo'], 'azul') + caja(500, 690, 440, '', ['Presiona el botón: el cobre de la', 'tapita une el corte y la luz enciende.'], 'azul'), 940)
D['1ro-3-tres-luces'] = lienzo('1.º EGB · PRÁCTICA 3 · TRES LUCES, TRES BOTONES', 'Tres ramales que salen del mismo camino + y llegan al mismo camino –',
  semaforoBase([0, 1, 2]) + caja(500, 690, 440, '', ['Cada botón enciende solo su luz.'], 'azul'), 940)
D['1ro-2-pila-con-pinza'] = lienzo('1.º EGB · PRÁCTICA 2 · LA PILA CON PINZA', 'La pila queda apretada entre los dos caminos de cobre',
  `<rect x="220" y="160" width="960" height="690" rx="24" fill="#f8fafc" stroke="#adb5bd" stroke-width="5"/>` +
  txt(700, 230, 'Visto de lado', { size: 26, a: 'middle', fill: '#1c5fd4' }) +
  `<rect x="330" y="560" width="740" height="16" fill="#e9ecef" stroke="#adb5bd" stroke-width="2"/>` + txt(1000, 606, 'hoja', { size: 20, w: 'normal', fill: '#555' }) +
  `<rect x="330" y="544" width="560" height="16" fill="${COBRE}"/>` + txt(340, 612, 'Camino – (debajo de la pila)', { size: 21, fill: '#8a4b16' }) +
  `<rect x="620" y="484" width="250" height="60" rx="14" fill="#d0d3d8" stroke="#8a8f98" stroke-width="5"/>` + txt(745, 522, 'pila: lado + arriba', { size: 21, a: 'middle', fill: '#333' }) +
  `<path d="M 1060 552 Q 1110 510 1010 476 L 640 476" fill="none" stroke="${COBRE}" stroke-width="16" stroke-linecap="round"/>` + txt(330, 440, 'Camino + doblado', { size: 21, fill: '#8a4b16' }) +
  `<path d="M 700 440 L 700 400 L 830 400 L 830 440" fill="none" stroke="#111" stroke-width="12"/><path d="M 700 600 L 700 640 L 830 640 L 830 600" fill="none" stroke="#111" stroke-width="12"/>` +
  `<line x1="830" y1="400" x2="900" y2="350" stroke="#111" stroke-width="8"/><line x1="830" y1="640" x2="900" y2="690" stroke="#111" stroke-width="8"/>` + txt(915, 356, 'pinza de papel', { size: 21 }) + txt(330, 468, 'encima de la pila', { size: 21, fill: '#8a4b16' }) +
  caja(300, 720, 800, '', ['La pinza aprieta hoja, cobre y pila.', 'No debe tocar a la vez el cobre de arriba y el de abajo.'], 'azul'))

// ───────────────────────── plantillas A4 para imprimir (medidas en mm) ─────────────────────────
const P = {}
const mm = (x, y, s, { size = 4, w = 'normal', fill = '#222', a = 'start' } = {}) => `<text x="${x}" y="${y}" ${F} font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}">${esc(s)}</text>`
// Banda donde se pega la cinta de cobre (6 mm de ancho).
const banda = (pts, signo) => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#777" stroke-width="6.6" stroke-linejoin="miter"/>` +
  `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${signo === '+' ? '#ffe3e3' : '#e7f0ff'}" stroke-width="6" stroke-linejoin="miter"/>`
const marcaLed = (x, y, horizontal, nombre = 'LED') => `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="#222" stroke-width="0.6"/>` + mm(x, y + 1.3, nombre, { size: 3, a: 'middle', w: 'bold' }) +
  (horizontal ? mm(x + 7, y - 4.5, 'pata larga +', { size: 3, fill: '#c92a2a' }) + mm(x - 7, y - 4.5, 'pata corta –', { size: 3, a: 'end', fill: '#1c4fae' })
    : mm(x + 7, y - 6, 'pata larga +', { size: 3, fill: '#c92a2a' }) + mm(x + 7, y + 8, 'pata corta –', { size: 3, fill: '#1c4fae' }))
// Pila en (168, 255); el cuadrito de la esquina (197, 284) cae justo encima al doblar por la línea punteada.
const zonaPila = () => `<circle cx="168" cy="255" r="10" fill="#fff" stroke="#222" stroke-width="0.6" stroke-dasharray="2 1.2"/>` + mm(168, 253.5, 'PILA', { size: 3.2, a: 'middle', w: 'bold' }) + mm(168, 258, 'lado + arriba', { size: 2.6, a: 'middle' }) +
  `<rect x="191" y="278" width="12" height="12" fill="#ffe3e3" stroke="#777" stroke-width="0.5"/>` + mm(197, 285.3, '+', { size: 5, a: 'middle', w: 'bold', fill: '#c92a2a' }) +
  `<line x1="210" y1="242" x2="155" y2="297" stroke="#c2255c" stroke-width="0.7" stroke-dasharray="3 2"/>` + mm(180, 268, 'dobla por aquí', { size: 3.2, fill: '#c2255c', w: 'bold' }).replace('<text ', '<text transform="rotate(-45 180 268)" ')
function plantilla(titulo, grado, cuerpo, pasos, cajaPasos = [12, 205, 95]) {
  const [bx, by, bw] = cajaPasos
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="1754" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>` +
    mm(12, 16, titulo, { size: 8, w: 'bold', fill: '#1c5fd4' }) + mm(12, 23, `${grado} · Plantilla para imprimir en A4 al 100 % (tamaño real) · ChaskiBots`, { size: 3.4, fill: '#555' }) +
    mm(12, 34, 'Nombre: ______________________________', { size: 4.5 }) +
    `<line x1="140" y1="31" x2="190" y2="31" stroke="#222" stroke-width="0.5"/><line x1="140" y1="29" x2="140" y2="33" stroke="#222" stroke-width="0.5"/><line x1="190" y1="29" x2="190" y2="33" stroke="#222" stroke-width="0.5"/>` + mm(165, 28.5, 'esta raya debe medir 5 cm', { size: 2.8, a: 'middle', fill: '#555' }) +
    `<rect x="${bx + 2}" y="38.5" width="10" height="5" fill="#ffe3e3" stroke="#777" stroke-width="0.5"/>` + mm(bx + 14, 42.5, 'pega aquí cinta de cobre: camino +', { size: 3.2 }) +
    `<rect x="${bx + 80}" y="38.5" width="10" height="5" fill="#e7f0ff" stroke="#777" stroke-width="0.5"/>` + mm(bx + 92, 42.5, 'pega aquí cinta de cobre: camino –', { size: 3.2 }) +
    cuerpo + zonaPila() +
    `<rect x="${bx}" y="${by}" width="${bw}" height="${8 + pasos.length * 6.2}" rx="3" fill="#fff" stroke="#999" stroke-width="0.4"/>` +
    pasos.map((p, i) => mm(bx + 3, by + 7 + i * 6.2, `${i + 1}. ${p}`, { size: 3.3 })).join('') + '</svg>'
}

P['plantilla-inicial-1-luciernaga'] = plantilla('La luciérnaga mágica', 'Inicial 1',
  // luciérnaga para colorear
  `<ellipse cx="70" cy="118" rx="34" ry="15" fill="none" stroke="#222" stroke-width="0.7"/><circle cx="30" cy="116" r="11" fill="none" stroke="#222" stroke-width="0.7"/><circle cx="26" cy="113" r="1.6" fill="#222"/>` +
  `<path d="M 24 106 Q 20 92 10 92 M 31 105 Q 32 90 24 86" fill="none" stroke="#222" stroke-width="0.7"/>` +
  `<ellipse cx="62" cy="92" rx="24" ry="11" fill="none" stroke="#222" stroke-width="0.7" transform="rotate(-18 62 92)"/><ellipse cx="88" cy="90" rx="24" ry="11" fill="none" stroke="#222" stroke-width="0.7" transform="rotate(22 88 90)"/>` +
  `<path d="M 55 104 v 28 M 70 103 v 30 M 85 105 v 26" fill="none" stroke="#222" stroke-width="0.4"/>` + mm(60, 150, 'Colorea tu luciérnaga', { size: 3.6, a: 'middle', fill: '#666' }) +
  banda([[131, 118], [197, 118], [197, 278]], '+') + banda([[119, 118], [112, 118], [112, 255], [158, 255]], '-') + marcaLed(125, 118, true) +
  mm(165, 112.5, 'camino +', { size: 3.4, w: 'bold', fill: '#c92a2a' }) + mm(116, 190, 'camino –', { size: 3.4, w: 'bold', fill: '#1c4fae' }),
  ['Pega cobre sobre el camino + (rosado).', 'Pega cobre sobre el camino – (celeste).', 'Pega el LED: pata larga al +, corta al –.', 'Pon la pila en su círculo, lado + arriba.', 'Dobla la esquina sobre la pila y presiona.', 'Colorea. ¡No pintes sobre el cobre!'])

P['plantilla-inicial-2-monstruo'] = plantilla('El monstruo de ojos brillantes', 'Inicial 2',
  `<circle cx="92" cy="118" r="58" fill="none" stroke="#bbb" stroke-width="0.5" stroke-dasharray="2 2"/>` + mm(92, 183, 'Dibuja aquí la cara de tu monstruo: cuernos, boca, dientes…', { size: 3.2, a: 'middle', fill: '#666' }) +
  banda([[70, 104], [70, 92], [197, 92], [197, 278]], '+') + banda([[115, 104], [115, 92]], '+') +
  banda([[70, 116], [70, 132], [168, 132], [168, 245]], '-') + banda([[115, 116], [115, 132]], '-') +
  marcaLed(70, 110, false, 'OJO') + marcaLed(115, 110, false, 'OJO') +
  mm(150, 87, 'camino +', { size: 3.4, w: 'bold', fill: '#c92a2a' }) + mm(140, 139, 'camino –', { size: 3.4, w: 'bold', fill: '#1c4fae' }),
  ['Pega cobre sobre el camino + (rosado).', 'Pega cobre sobre el camino – (celeste).', 'Pega un LED en cada ojo: pata larga arriba.', 'Pon la pila en su círculo, lado + arriba.', 'Dobla la esquina sobre la pila y presiona.', 'Dibuja tu monstruo y ponle nombre.'])

P['plantilla-1ro-semaforo'] = (() => {
  const Y = [80, 125, 170], n = ['ROJO', 'AMARILLO', 'VERDE']
  let s = `<rect x="70" y="62" width="30" height="126" rx="6" fill="none" stroke="#222" stroke-width="0.7"/><rect x="82" y="188" width="6" height="14" fill="none" stroke="#222" stroke-width="0.7"/>` +
    banda([[40, 70], [40, 255], [158, 255]], '-') + banda([[197, 70], [197, 278]], '+')
  Y.forEach((y, i) => {
    s += banda([[40, y], [79, y]], '-') + banda([[91, y], [132, y]], '+') + banda([[150, y], [197, y]], '+') +
      `<rect x="127" y="${y - 9}" width="28" height="18" rx="2" fill="none" stroke="#c2255c" stroke-width="0.6" stroke-dasharray="2 1.2"/>` + mm(141, y - 10.5, 'botón: pégalo solo por un borde', { size: 2.7, a: 'middle', fill: '#c2255c' }) + mm(141, y + 1.2, 'corte', { size: 2.8, a: 'middle', fill: '#666' }) +
      `<circle cx="85" cy="${y}" r="5.5" fill="#fff" stroke="#222" stroke-width="0.6"/>` + mm(85, y + 12, n[i], { size: 2.8, a: 'middle', w: 'bold' }) + mm(92, y - 4.5, '+', { size: 4, fill: '#c92a2a', w: 'bold' })
  })
  return plantilla('El semáforo de papel', '1.º EGB', s + mm(46, 100, 'camino –', { size: 3.4, w: 'bold', fill: '#1c4fae' }) + mm(193, 220, 'camino +', { size: 3.4, w: 'bold', fill: '#c92a2a', a: 'end' }),
    ['Pega cobre en el camino – (celeste) y en el + (rosado).', 'Deja vacío el corte de cada ramal: ahí va el botón.', 'Pega los LED: pata larga hacia el lado derecho (+).', 'Pega cada botón por un borde, con su cobre hacia abajo.', 'Pila en su círculo (+ arriba), dobla la esquina y pon la pinza.'], [48, 206, 112])
})()

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  for (const [n, svg] of Object.entries(D)) await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(path.join(OUT, `${n}.webp`))
  for (const [n, svg] of Object.entries(P)) await sharp(Buffer.from(svg)).png().toFile(path.join(OUT, `${n}.png`))
  console.log(Object.keys(D).length, 'dibujos y', Object.keys(P).length, 'plantillas en', OUT)
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1) })
module.exports = { D, P }
