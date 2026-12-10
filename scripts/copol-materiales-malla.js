/**
 * COPOL — malla 2027: lista de materiales de cada kit según la lista de útiles del colegio.
 *
 *   node scripts/copol-materiales-malla.js <carpeta>   guarda una hoja con los dibujos nuevos y muestra lo que haría
 *   node scripts/copol-materiales-malla.js --subir     crea los materiales que faltan (con su dibujo) y actualiza las listas
 *
 * Lo que el kit ya tenía y no está en la lista del colegio NO se borra: queda marcado como «no incluido»,
 * con la nota de que solo hace falta para los proyectos adicionales ChaskiBots. El kit de madera no se toca.
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const sharp = require('sharp')

const F = 'font-family="DejaVu Sans, Verdana, Arial, sans-serif"'
const t = (x, y, s, size = 30, fill = '#1f2937', a = 'middle') => `<text x="${x}" y="${y}" ${F} font-size="${size}" font-weight="bold" fill="${fill}" text-anchor="${a}">${s}</text>`
const sombra = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="22" fill="#0f172a" opacity="0.10"/>`
const cable = (d, color, w = 14) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const ROJO = '#dc2626', NEGRO = '#111827', METAL = '#cbd5e1', METAL2 = '#94a3b8'
const pila = (x, y, w, h, txt) => `<rect x="${x}" y="${y + 14}" width="${w}" height="${h}" rx="12" fill="#f59e0b"/><rect x="${x}" y="${y + 14}" width="${w}" height="${h / 3}" rx="12" fill="#1f2937"/><rect x="${x + w / 2 - 14}" y="${y}" width="28" height="20" rx="5" fill="${METAL}"/>${t(x + w / 2, y + h * 0.7, txt, 26, '#7c2d12')}`
const pines = (x0, y, n, paso, largo = 90) => Array.from({ length: n }, (_, i) => `<rect x="${x0 + i * paso - 7}" y="${y}" width="14" height="${largo}" fill="${METAL2}"/>`).join('')
const led5 = (x, y, c) => `<rect x="${x - 8}" y="${y + 60}" width="8" height="150" fill="${METAL2}"/><rect x="${x + 14}" y="${y + 60}" width="8" height="120" fill="${METAL2}"/><path d="M${x - 50} ${y + 70} V${y - 30} A57 57 0 0 1 ${x + 64} ${y - 30} V${y + 70} Z" fill="${c}" opacity="0.9"/><rect x="${x - 60}" y="${y + 60}" width="134" height="22" rx="6" fill="${c}"/>`

// Materiales nuevos del catálogo: [nombre, categoría, dibujo]
const NUEVOS = {
  'resistencia-100': ['Resistencia de 100 Ω', 'componente', `${sombra(450, 560, 300)}<rect x="110" y="440" width="680" height="14" fill="${METAL2}"/><rect x="300" y="380" width="300" height="134" rx="60" fill="#ecd3a0" stroke="#9a7648" stroke-width="6"/>
    <rect x="350" y="383" width="34" height="128" fill="#8b4513"/><rect x="415" y="383" width="34" height="128" fill="#111"/><rect x="480" y="383" width="34" height="128" fill="#8b4513"/><rect x="545" y="383" width="24" height="128" fill="#c9a227"/>${t(450, 660, '100 Ω', 56)}${t(450, 720, 'café · negro · café', 28, '#64748b')}`],
  'portapilas-2aa-interruptor': ['Portapilas 2×AA con interruptor (3 V)', 'alimentacion', `${sombra(430, 760, 280)}${cable('M620 330 C740 300 760 420 830 380', ROJO)}${cable('M620 420 C730 430 750 520 830 500', NEGRO)}
    <rect x="230" y="190" width="400" height="520" rx="30" fill="#1f2937"/>${pila(270, 300, 130, 340, 'AA')}${pila(450, 300, 130, 340, 'AA')}<rect x="340" y="215" width="180" height="60" rx="10" fill="#374151"/><rect x="350" y="225" width="80" height="40" rx="6" fill="#f8fafc"/>${t(470, 256, 'ON', 24, '#f8fafc')}`],
  'pila-aa': ['Pila AA', 'alimentacion', `${sombra(450, 780, 160)}${pila(350, 150, 200, 580, 'AA 1,5 V')}`],
  'motor-dc': ['Motor DC', 'actuador', `${sombra(450, 740, 280)}${cable('M320 420 C200 380 180 520 90 470', ROJO)}${cable('M320 500 C220 520 200 620 100 600', NEGRO)}
    <rect x="300" y="320" width="330" height="280" rx="40" fill="${METAL}" stroke="${METAL2}" stroke-width="6"/><rect x="300" y="320" width="60" height="280" rx="20" fill="#f8fafc" stroke="${METAL2}" stroke-width="6"/><rect x="630" y="430" width="50" height="60" rx="8" fill="${METAL2}"/><rect x="680" y="448" width="130" height="24" rx="6" fill="#64748b"/>${t(480, 475, 'Motor DC', 34, '#334155')}`],
  'helice': ['Hélice', 'componente', `${sombra(450, 760, 240)}<g fill="#fb923c" stroke="#c2410c" stroke-width="6">${[0, 120, 240].map(a => `<ellipse cx="450" cy="300" rx="70" ry="170" transform="rotate(${a} 450 450)"/>`).join('')}</g><circle cx="450" cy="450" r="50" fill="#1f2937"/><circle cx="450" cy="450" r="14" fill="${METAL}"/>`],
  'led-multicolor': ['LED multicolor (cambia solo de color)', 'componente', `${sombra(450, 780, 160)}<circle cx="450" cy="400" r="210" fill="#c084fc" opacity="0.18"/>${led5(443, 460, '#f8fafc').replace(/opacity="0.9"/, 'opacity="0.95" stroke="#cbd5e1" stroke-width="5"')}
    <circle cx="420" cy="440" r="20" fill="#ef4444"/><circle cx="466" cy="440" r="20" fill="#22c55e"/><circle cx="443" cy="482" r="20" fill="#3b82f6"/>${t(360, 720, '+', 44, ROJO)}`],
  'motor-amarillo-rueda': ['Motor amarillo con caja reductora y llanta', 'actuador', `${sombra(450, 770, 320)}${cable('M250 430 C170 380 150 300 90 300', ROJO)}${cable('M250 470 C160 470 150 400 80 400', NEGRO)}
    <rect x="230" y="380" width="430" height="140" rx="24" fill="#facc15" stroke="#ca8a04" stroke-width="6"/><rect x="190" y="400" width="90" height="100" rx="20" fill="${METAL}"/><circle cx="660" cy="450" r="210" fill="#1f2937"/><circle cx="660" cy="450" r="150" fill="#facc15"/><circle cx="660" cy="450" r="34" fill="#f8fafc" stroke="#ca8a04" stroke-width="6"/>`],
  'interruptor-12mm': ['Interruptor', 'componente', `${sombra(450, 700, 250)}${pines(350, 560, 3, 100, 110)}<rect x="240" y="330" width="420" height="240" rx="30" fill="#1f2937"/><rect x="290" y="250" width="320" height="120" rx="24" fill="#374151"/><rect x="310" y="262" width="140" height="96" rx="16" fill="#f8fafc"/>${t(540, 325, 'O', 44, '#9ca3af')}${t(380, 325, 'I', 44, '#1f2937')}`],
  'rueda-loca': ['Rueda loca', 'componente', `${sombra(450, 760, 240)}<rect x="250" y="200" width="400" height="60" rx="14" fill="${METAL}" stroke="${METAL2}" stroke-width="6"/><circle cx="300" cy="230" r="14" fill="#64748b"/><circle cx="600" cy="230" r="14" fill="#64748b"/>
    <path d="M330 260 H570 L540 520 H360 Z" fill="${METAL}" stroke="${METAL2}" stroke-width="6"/><circle cx="450" cy="590" r="150" fill="#f8fafc" stroke="${METAL2}" stroke-width="8"/><circle cx="410" cy="540" r="34" fill="#ffffff" opacity="0.9"/>`],
  'semaforo-led': ['Módulo semáforo LED', 'componente', `${sombra(450, 800, 220)}${pines(360, 690, 4, 60, 100)}<rect x="300" y="110" width="300" height="600" rx="30" fill="#1f2937"/>${[['#ef4444', 220], ['#facc15', 390], ['#22c55e', 560]].map(([c, y]) => `<circle cx="450" cy="${y}" r="92" fill="${c}" opacity="0.25"/><circle cx="450" cy="${y}" r="66" fill="${c}"/>`).join('')}${t(450, 850, 'GND · R · Y · G', 28, '#475569')}`],
  'diodo-1n4007': ['Diodo', 'componente', `${sombra(450, 560, 300)}<rect x="110" y="440" width="680" height="14" fill="${METAL2}"/><rect x="310" y="380" width="280" height="134" rx="16" fill="#1f2937"/><rect x="520" y="380" width="40" height="134" fill="${METAL}"/>${t(450, 660, 'Diodo', 50)}${t(450, 720, 'la franja marca el lado –', 28, '#64748b')}`],
  'transistor-2n2222a': ['Transistor 2N2222A', 'componente', `${sombra(450, 800, 220)}${pines(370, 520, 3, 80, 250)}<path d="M290 540 V330 Q290 200 450 200 Q610 200 610 330 V540 Z" fill="#1f2937"/><rect x="290" y="500" width="320" height="40" fill="#111827"/>${t(450, 390, '2N2222A', 44, '#f8fafc')}${t(370, 850, 'E', 34, '#475569')}${t(450, 850, 'B', 34, '#475569')}${t(530, 850, 'C', 34, '#475569')}`],
  'potenciometro-500k': ['Potenciómetro de 500 kΩ', 'componente', `${sombra(450, 800, 240)}${pines(350, 620, 3, 100, 150)}<rect x="250" y="330" width="400" height="300" rx="30" fill="#2563eb" stroke="#1e40af" stroke-width="6"/><circle cx="450" cy="480" r="110" fill="#f8fafc" stroke="${METAL2}" stroke-width="6"/><rect x="430" y="150" width="40" height="260" rx="14" fill="${METAL}" stroke="${METAL2}" stroke-width="5"/>${t(450, 500, '500 kΩ', 38, '#1e3a8a')}`],
  'l293d': ['Puente H L293D', 'componente', `${sombra(450, 700, 320)}${pines(215, 250, 8, 68, 70)}${pines(215, 580, 8, 68, 70)}<rect x="170" y="310" width="560" height="280" rx="14" fill="#1f2937"/><path d="M170 420 A30 30 0 0 1 170 480 Z" fill="#4b5563"/>${t(450, 470, 'L293D', 70, '#e5e7eb')}${t(450, 760, '16 patas · maneja 2 motores', 30, '#475569')}`],
  'portapilas-4aaa': ['Portabaterías 4×AAA (6 V)', 'alimentacion', `${sombra(430, 760, 300)}${cable('M690 330 C790 300 800 420 850 380', ROJO)}${cable('M690 420 C780 430 790 520 850 500', NEGRO)}
    <rect x="170" y="210" width="530" height="480" rx="30" fill="#1f2937"/>${[0, 1, 2, 3].map(i => pila(204 + i * 120, 290, 96, 320, 'AAA')).join('')}`],
  'linterna': ['Linterna', 'herramienta', `${sombra(450, 700, 330)}<path d="M640 300 L820 220 V640 L640 560 Z" fill="${METAL}" stroke="${METAL2}" stroke-width="6"/><rect x="130" y="340" width="520" height="180" rx="30" fill="#1f2937"/><rect x="330" y="310" width="120" height="50" rx="12" fill="#ef4444"/>
    <path d="M830 260 L890 230 M840 430 H900 M830 600 L890 630" stroke="#f59e0b" stroke-width="12" stroke-linecap="round"/>`],
  'capacitor-10uf': ['Capacitor electrolítico de 10 µF', 'componente', `${sombra(450, 800, 200)}<rect x="400" y="560" width="14" height="220" fill="${METAL2}"/><rect x="486" y="560" width="14" height="180" fill="${METAL2}"/><rect x="320" y="170" width="260" height="410" rx="34" fill="#1d4ed8"/><rect x="500" y="170" width="80" height="410" rx="20" fill="#e5e7eb"/>${[260, 340, 420].map(y => t(540, y, '–', 50, '#1f2937')).join('')}${t(410, 390, '10µF', 44, '#f8fafc')}`],
  'motor-paso-a-paso': ['Motor paso a paso 28BYJ-48 con controlador ULN2003', 'actuador', `${sombra(450, 780, 340)}${cable('M330 520 C380 640 470 560 520 640', '#f97316', 10)}${cable('M310 520 C360 670 460 600 520 670', '#eab308', 10)}${cable('M290 520 C330 700 450 640 520 700', '#3b82f6', 10)}
    <circle cx="290" cy="360" r="190" fill="${METAL}" stroke="${METAL2}" stroke-width="8"/><rect x="230" y="150" width="120" height="60" rx="10" fill="#3b82f6"/><circle cx="290" cy="400" r="40" fill="#f8fafc" stroke="${METAL2}" stroke-width="6"/><rect x="278" y="380" width="24" height="40" fill="#ca8a04"/>
    <rect x="520" y="460" width="320" height="280" rx="16" fill="#15803d"/><rect x="560" y="500" width="130" height="90" rx="8" fill="#1f2937"/>${[0, 1, 2, 3].map(i => `<circle cx="${730 + (i % 2) * 50}" cy="${520 + Math.floor(i / 2) * 50}" r="14" fill="#ef4444"/>`).join('')}${t(680, 690, 'IN1 IN2 IN3 IN4', 26, '#dcfce7')}`],
  'joystick': ['Módulo joystick', 'sensor', `${sombra(450, 790, 300)}${pines(300, 700, 5, 75, 90)}<rect x="220" y="330" width="460" height="380" rx="24" fill="#1f2937"/><circle cx="450" cy="510" r="150" fill="#374151"/><rect x="420" y="250" width="60" height="260" rx="20" fill="#111827"/><ellipse cx="450" cy="250" rx="130" ry="60" fill="#111827"/><ellipse cx="450" cy="236" rx="100" ry="40" fill="#374151"/>${t(450, 850, 'GND · 5V · VRx · VRy · SW', 26, '#475569')}`],
  'oled-i2c': ['Pantalla OLED I2C 0,96"', 'actuador', `${sombra(450, 780, 300)}${pines(330, 150, 4, 80, 90)}<rect x="200" y="220" width="500" height="500" rx="24" fill="#1d4ed8"/><rect x="240" y="300" width="420" height="300" rx="10" fill="#020617"/>${t(450, 420, '24.5 C', 64, '#7dd3fc')}${t(450, 510, 'Casa OK', 46, '#7dd3fc')}${t(450, 680, 'GND VCC SCL SDA', 28, '#dbeafe')}`],
}

// Lista de útiles del colegio por kit: [material, cantidad, nota]
const BASE_4_5 = [['semaforo-led', 2], ['resistencia-220-330', 10, '220 Ω'], ['diodo-1n4007', 2], ['pulsador', 4, 'Botoneras de 12 mm'], ['transistor-2n2222a', 6], ['buzzer-activo', 2], ['potenciometro-500k', 2],
  ['protoboard', 1], ['ldr-2-patas', 3], ['l293d', 1], ['motor-amarillo-rueda', 2], ['bateria-9v', 1], ['portabateria-9v-broche', 1], ['portapilas-4aaa', 1, 'Con 4 pilas AAA'], ['jumper-mm', 20], ['jumper-hh', 20], ['jumper-mh', 20]]
const LISTAS = {
  'kit-copol-segundo-egb': [['resistencia-100', 1], ['cinta-cobre', null], ['portapilas-2aa-interruptor', 1], ['pila-aa', 2], ['protoboard', 1], ['led-azul', 1], ['led-rojo', 1], ['led-verde', 1], ['led-blanco', 2], ['pinza-papel', 1], ['motor-dc', 1], ['caja-carton', 1]],
  'kit-copol-tercero-egb': [['resistencia-470', 5], ['portabateria-9v-broche', 1], ['protoboard', 1], ['bateria-9v', 1], ['led-amarillo', 1], ['led-rojo', 1], ['led-verde', 1], ['led-multicolor', 2], ['pinza-papel', 1], ['motor-amarillo-rueda', 2],
    ['caja-carton', 1], ['potenciometro-5k', 1], ['interruptor-12mm', 1], ['rueda-loca', 1], ['cinta-cobre', null], ['pulsador', 1], ['jumper-mm', 10]],
  'kit-copol-cuarto-egb': [...BASE_4_5, ['helice', 1], ['motor-dc', 1], ['linterna', 1]],
  'kit-copol-quinto-egb': [...BASE_4_5, ['board-uno-r3', 1, 'Añadido por ChaskiBots para los proyectos con Arduino'], ['cable-usb-ab', 1], ['sensor-ultrasonico-hcsr04', 1], ['servo-sg90', 1], ['display-7seg', 1], ['motor-dc', 2], ['helice', 2]],
  'kit-copol-sexto-egb': [['board-uno-r3', 1], ['cable-usb-ab', 1], ['protoboard-400', 2], ['led-generico', 10], ['resistencia-220-330', 10, '220 Ω'], ['diodo-1n4007', 2], ['capacitor-10uf', 1], ['pulsador', 4, 'Botoneras de 12 mm'], ['motor-paso-a-paso', 1],
    ['transistor-2n2222a', 6], ['buzzer-activo', 2], ['potenciometro-500k', 2], ['sensor-pir-hcsr501', 1], ['joystick', 1], ['lcd-16x2-i2c', 1], ['l293d', 1], ['motor-amarillo-rueda', 2], ['bateria-9v', 1], ['portabateria-9v-broche', 1],
    ['portapilas-4aaa', 1, 'Con 4 pilas AAA'], ['jumper-mm', 20, '30 cm'], ['jumper-hh', 20, '30 cm'], ['jumper-mh', 20, '30 cm']],
  'kit-copol-septimo-egb': [['board-nano-v3', 1], ['cable-usb-mini', 1], ['protoboard-400', 2], ['oled-i2c', 1], ['sensor-dht11-modulo', 1], ['sensor-humedad-suelo', 1], ['rele-1canal', 1], ['motor-dc', 1], ['helice', 1], ['transistor-2n2222a', 2],
    ['diodo-1n4007', 2], ['capacitor-10uf', 1], ['led-generico', 10], ['resistencia-220-330', 10, '220 Ω'], ['pulsador', 4, 'Botoneras de 12 mm'], ['buzzer-activo', 2], ['potenciometro-500k', 2], ['bateria-9v', 1], ['portabateria-9v-broche', 1],
    ['portapilas-4aaa', 1, 'Con 4 pilas AAA'], ['jumper-mm', 20, '30 cm'], ['jumper-hh', 20, '30 cm'], ['jumper-mh', 20, '30 cm']],
}
const NOTA_EXTRA = 'Solo para los proyectos adicionales ChaskiBots (no está en la lista del colegio)'

const svg = cuerpo => `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900"><rect width="900" height="900" fill="#ffffff"/>${cuerpo}</svg>`
const render = id => sharp(Buffer.from(svg(NUEVOS[id][2]))).webp({ quality: 88 }).toBuffer()

async function main() {
  const arg = process.argv[2], SUBIR = arg === '--subir'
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
  const enc = encodeURIComponent

  if (arg && !SUBIR) {
    fs.mkdirSync(arg, { recursive: true })
    const ids = Object.keys(NUEVOS), cols = 5
    const celdas = await Promise.all(ids.map(async (id, i) => ({ input: await sharp(await render(id)).resize(280, 280).png().toBuffer(), left: (i % cols) * 280, top: Math.floor(i / cols) * 280 })))
    await sharp({ create: { width: cols * 280, height: Math.ceil(ids.length / cols) * 280, channels: 3, background: '#ffffff' } }).composite(celdas).png().toFile(path.join(arg, 'nuevos.png'))
  }

  const materiales = await rest('GET', 'materiales?select=id,foto_url')
  const kitMat = await rest('GET', `kit_materiales?kit_id=in.(${Object.keys(LISTAS).join(',')})&select=*`)
  const usados = new Set(Object.values(LISTAS).flat().map(x => x[0]))
  const faltan = [...usados].filter(id => !materiales.find(m => m.id === id))
  const sinDibujo = faltan.filter(id => !NUEVOS[id])
  if (sinDibujo.length) throw new Error(`Materiales que no existen ni tienen dibujo: ${sinDibujo.join(', ')}`)
  if (SUBIR) fs.writeFileSync(path.join(raiz, 'backups', `copol-materiales-malla-${new Date().toISOString().replace(/[:.]/g, '-')}.json`), JSON.stringify({ materiales, kitMat }))

  for (const id of faltan) {
    const [nombre, categoria] = NUEVOS[id]
    let url = null
    if (SUBIR) {
      const buf = await render(id)
      const destino = `materiales/mat-${id}-${crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8)}.webp`
      const r = await fetch(`${BASE}/storage/v1/object/kit-fotos/${destino}`, { method: 'POST', headers: { ...auth, 'Content-Type': 'image/webp', 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' }, body: buf })
      if (!r.ok) throw new Error(`subir ${destino}: ${r.status} ${(await r.text()).slice(0, 200)}`)
      url = `${BASE}/storage/v1/object/public/kit-fotos/${destino}`
    }
    await rest('POST', 'materiales', { id, nombre, categoria, foto_url: url })
  }
  console.log(`Materiales nuevos en el catálogo: ${faltan.length} (${faltan.join(', ')})`)

  for (const [kitId, lista] of Object.entries(LISTAS)) {
    const actuales = kitMat.filter(x => x.kit_id === kitId)
    let nuevos = 0, ajustados = 0, extras = 0
    for (const [id, cantidad, nota] of lista) {
      const fila = { cantidad: cantidad ?? null, nota: nota || null, incluido: true }
      if (actuales.find(x => x.material_id === id)) { await rest('PATCH', `kit_materiales?kit_id=eq.${enc(kitId)}&material_id=eq.${enc(id)}`, fila); ajustados++ }
      else { await rest('POST', 'kit_materiales', { kit_id: kitId, material_id: id, ...fila }); nuevos++ }
    }
    const enLista = new Set(lista.map(x => x[0]))
    for (const x of actuales) if (!enLista.has(x.material_id) && !x.material_id.startsWith('kit-madera')) {
      await rest('PATCH', `kit_materiales?kit_id=eq.${enc(kitId)}&material_id=eq.${enc(x.material_id)}`, { incluido: false, nota: NOTA_EXTRA }); extras++
    }
    console.log(`${kitId}: ${lista.length} materiales del colegio (${nuevos} nuevos, ${ajustados} ya estaban) · ${extras} quedan como «no incluidos» para los proyectos adicionales`)
  }
  console.log(SUBIR ? 'Hecho.' : 'Simulación: nada se escribió. Usa --subir para aplicar.')
}
main().catch(e => { console.error(e.message); process.exit(1) })
