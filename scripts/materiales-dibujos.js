/**
 * Dibujos propios para los materiales del catálogo que no tenían imagen.
 *
 *   node scripts/materiales-dibujos.js <carpeta>   guarda los .webp en esa carpeta para revisarlos
 *   node scripts/materiales-dibujos.js --subir     los sube al almacenamiento y los asigna en `materiales.foto_url`
 *
 * Son ilustraciones hechas aquí (SVG → WebP): no usan fotos de terceros.
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const sharp = require('sharp')

const F = 'font-family="DejaVu Sans, Verdana, Arial, sans-serif"'
const t = (x, y, s, size = 30, fill = '#1f2937', a = 'middle', w = 'bold') => `<text x="${x}" y="${y}" ${F} font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}">${s}</text>`
const sombra = (cx, cy, rx, ry = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0f172a" opacity="0.10"/>`
const cable = (d, color, w = 14) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const ROJO = '#dc2626', NEGRO = '#111827', METAL = '#cbd5e1', METAL2 = '#94a3b8'

const pilaAA = (x, y) => `<rect x="${x}" y="${y + 18}" width="92" height="330" rx="14" fill="#f59e0b"/><rect x="${x}" y="${y + 18}" width="92" height="110" rx="14" fill="#1f2937"/>
  <rect x="${x + 30}" y="${y}" width="32" height="24" rx="6" fill="${METAL}"/><rect x="${x}" y="${y + 322}" width="92" height="26" rx="10" fill="${METAL2}"/>${t(x + 46, y + 90, '+', 44, '#fff')}${t(x + 46, y + 240, 'AA', 30, '#7c2d12')}`

const D = {
  'buzzer-activo': `${sombra(450, 700, 230)}
    <rect x="388" y="600" width="14" height="130" fill="${METAL2}"/><rect x="498" y="600" width="14" height="110" fill="${METAL2}"/>
    <path d="M250 330 V600 A200 60 0 0 0 650 600 V330 Z" fill="#1f2937"/>
    <ellipse cx="450" cy="330" rx="200" ry="62" fill="#374151"/><ellipse cx="450" cy="330" rx="150" ry="44" fill="#1f2937"/>
    <ellipse cx="450" cy="330" rx="30" ry="10" fill="#030712"/>
    <rect x="300" y="250" width="150" height="46" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>${t(375, 284, 'QUITAR', 24, '#64748b')}
    ${t(330, 480, '+', 70, '#f8fafc')}${t(395, 790, '+ (pata larga)', 28, '#475569')}`,
  'cable-usb-mini': `${sombra(450, 760, 300)}
    ${cable('M250 420 C250 760 650 760 650 520', '#1f2937', 26)}
    <rect x="170" y="230" width="160" height="200" rx="16" fill="#1f2937"/><rect x="195" y="120" width="110" height="116" rx="6" fill="${METAL}" stroke="${METAL2}" stroke-width="4"/>
    <rect x="215" y="150" width="26" height="26" fill="#475569"/><rect x="259" y="150" width="26" height="26" fill="#475569"/>
    <rect x="590" y="400" width="120" height="130" rx="14" fill="#1f2937"/><path d="M612 330 H688 L700 356 V402 H600 V356 Z" fill="${METAL}" stroke="${METAL2}" stroke-width="4"/>
    ${t(250, 95, 'USB', 30, '#475569')}${t(650, 305, 'Mini-USB', 30, '#475569')}`,
  'bomba-agua-5v': `${sombra(450, 770, 240)}
    ${cable('M540 250 C620 150 700 220 760 140', ROJO)}${cable('M570 270 C660 200 720 280 800 210', NEGRO)}
    <rect x="300" y="250" width="300" height="440" rx="60" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
    <rect x="300" y="560" width="300" height="130" rx="50" fill="#e2e8f0"/>
    <rect x="390" y="690" width="120" height="50" rx="10" fill="#94a3b8"/>
    <rect x="150" y="330" width="160" height="70" rx="20" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/><ellipse cx="156" cy="365" rx="14" ry="30" fill="#94a3b8"/>
    <circle cx="450" cy="470" r="70" fill="#dbeafe" stroke="#93c5fd" stroke-width="6"/>${t(450, 483, '5 V', 36, '#1d4ed8')}
    ${t(150, 300, 'salida de agua', 26, '#475569')}${t(450, 810, 'entrada de agua', 26, '#475569')}`,
  'portapilas-4aa': `${sombra(430, 760, 300)}
    ${cable('M690 330 C790 300 800 420 850 380', ROJO)}${cable('M690 420 C780 430 790 520 850 500', NEGRO)}
    <rect x="170" y="190" width="530" height="520" rx="30" fill="#1f2937"/><rect x="195" y="215" width="480" height="470" rx="18" fill="#374151"/>
    ${[0, 1, 2, 3].map(i => pilaAA(214 + i * 116, 270)).join('')}`,
  'cargador-celular': `${sombra(450, 770, 220)}
    <rect x="380" y="130" width="34" height="130" rx="8" fill="${METAL}" stroke="${METAL2}" stroke-width="4"/><rect x="486" y="130" width="34" height="130" rx="8" fill="${METAL}" stroke="${METAL2}" stroke-width="4"/>
    <rect x="270" y="250" width="360" height="460" rx="60" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
    <rect x="370" y="600" width="160" height="60" rx="10" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/><rect x="390" y="622" width="120" height="18" rx="4" fill="#475569"/>
    ${t(450, 440, '5 V', 64, '#334155')}${t(450, 500, 'salida USB', 28, '#64748b')}`,
  'tomacorriente': `${sombra(450, 790, 230)}
    <rect x="250" y="130" width="400" height="630" rx="36" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
    ${[250, 520].map(y => `<rect x="330" y="${y}" width="240" height="190" rx="50" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="5"/>
      <rect x="395" y="${y + 40}" width="20" height="70" rx="6" fill="#334155"/><rect x="485" y="${y + 40}" width="20" height="70" rx="6" fill="#334155"/>
      <circle cx="450" cy="${y + 148}" r="15" fill="#334155"/>`).join('')}
    <circle cx="450" cy="475" r="12" fill="#cbd5e1"/>
    <path d="M450 150 l-34 60 h68 z" fill="#f59e0b"/>${t(450, 202, '!', 34, '#1f2937')}`,
  'interruptor': `${sombra(450, 790, 230)}
    <rect x="250" y="130" width="400" height="630" rx="36" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
    <rect x="360" y="260" width="180" height="370" rx="22" fill="#e2e8f0" stroke="#94a3b8" stroke-width="5"/>
    <path d="M372 272 H528 V440 L372 470 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="4"/>
    <path d="M372 470 L528 440 V618 H372 Z" fill="#cbd5e1"/>
    <rect x="442" y="310" width="16" height="60" rx="8" fill="#16a34a"/><circle cx="450" cy="560" r="22" fill="none" stroke="#64748b" stroke-width="8"/>
    <circle cx="450" cy="190" r="12" fill="#cbd5e1"/><circle cx="450" cy="700" r="12" fill="#cbd5e1"/>`,
  'fuente-5v': `${sombra(430, 770, 300)}
    ${cable('M560 520 C760 520 700 720 800 700', '#1f2937', 18)}
    <rect x="780" y="668" width="90" height="60" rx="10" fill="#1f2937"/><rect x="866" y="684" width="30" height="28" rx="6" fill="${METAL}"/>
    <rect x="300" y="140" width="30" height="110" rx="8" fill="${METAL}" stroke="${METAL2}" stroke-width="4"/><rect x="410" y="140" width="30" height="110" rx="8" fill="${METAL}" stroke="${METAL2}" stroke-width="4"/>
    <rect x="180" y="240" width="390" height="460" rx="40" fill="#1f2937"/>
    <rect x="225" y="330" width="300" height="250" rx="14" fill="#f8fafc"/>
    ${t(375, 430, '5 V', 70, '#1f2937')}${t(375, 490, 'corriente continua', 24, '#475569')}${t(375, 540, 'entrada 110 V', 24, '#475569')}`,
  'foco': `${sombra(450, 800, 180)}
    <circle cx="450" cy="340" r="240" fill="#fde68a" opacity="0.35"/>
    <path d="M450 110 C290 110 220 240 250 360 C275 450 350 480 360 570 H540 C550 480 625 450 650 360 C680 240 610 110 450 110 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="8"/>
    <path d="M400 560 L420 400 L450 440 L480 400 L500 560" fill="none" stroke="#d97706" stroke-width="8" stroke-linejoin="round"/>
    <rect x="352" y="570" width="196" height="150" rx="16" fill="${METAL}"/>
    ${[0, 1, 2].map(i => `<rect x="346" y="${596 + i * 40}" width="208" height="16" rx="8" fill="${METAL2}"/>`).join('')}
    <path d="M400 720 H500 L480 770 H420 Z" fill="#475569"/>`,
  'conversor-logico-i2c': `${sombra(450, 730, 280)}
    <rect x="170" y="230" width="560" height="440" rx="24" fill="#b91c1c"/><rect x="170" y="230" width="560" height="440" rx="24" fill="none" stroke="#7f1d1d" stroke-width="6"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${215 + i * 94}" cy="282" r="22" fill="#fde68a" stroke="#b45309" stroke-width="5"/><circle cx="${215 + i * 94}" cy="282" r="9" fill="#fff"/>
      <circle cx="${215 + i * 94}" cy="618" r="22" fill="#fde68a" stroke="#b45309" stroke-width="5"/><circle cx="${215 + i * 94}" cy="618" r="9" fill="#fff"/>`).join('')}
    ${['HV4', 'HV3', 'GND', 'HV', 'HV2', 'HV1'].map((s, i) => t(215 + i * 94, 340, s, 24, '#fee2e2')).join('')}
    ${['LV4', 'LV3', 'GND', 'LV', 'LV2', 'LV1'].map((s, i) => t(215 + i * 94, 578, s, 24, '#fee2e2')).join('')}
    ${[0, 1, 2, 3].map(i => `<rect x="${262 + i * 104}" y="420" width="64" height="60" rx="6" fill="#111827"/><rect x="${256 + i * 104}" y="432" width="76" height="10" fill="${METAL}"/><rect x="${256 + i * 104}" y="458" width="76" height="10" fill="${METAL}"/>`).join('')}
    ${t(450, 175, '5 V  (lado alto)', 28, '#475569')}${t(450, 790, '3,3 V  (lado bajo)', 28, '#475569')}`,
  'sensor-ldr': `${sombra(450, 740, 300)}
    ${[0, 1, 2].map(i => `<rect x="80" y="${388 + i * 62}" width="110" height="18" rx="6" fill="${METAL2}"/>`).join('')}
    <rect x="180" y="300" width="520" height="300" rx="20" fill="#1d4ed8"/><rect x="180" y="300" width="520" height="300" rx="20" fill="none" stroke="#1e3a8a" stroke-width="6"/>
    ${['VCC', 'GND', 'AO'].map((s, i) => t(260, 408 + i * 62, s, 26, '#dbeafe')).join('')}
    <rect x="360" y="380" width="130" height="130" rx="10" fill="#2563eb" stroke="#bfdbfe" stroke-width="5"/><circle cx="425" cy="445" r="38" fill="#f8fafc"/><rect x="400" y="438" width="50" height="14" rx="4" fill="#475569"/>
    <rect x="690" y="405" width="60" height="16" fill="${METAL2}"/><rect x="690" y="480" width="60" height="16" fill="${METAL2}"/>
    <circle cx="800" cy="450" r="78" fill="#fef3c7" stroke="#b45309" stroke-width="7"/>
    <path d="M748 420 H852 V444 H748 V468 H852 V492 H760" fill="none" stroke="#b91c1c" stroke-width="8" stroke-linejoin="round"/>
    ${t(800, 350, 'LDR', 28, '#475569')}${t(425, 560, 'ajuste', 22, '#dbeafe')}
    ${cable('M700 190 L745 255', '#f59e0b', 8)}${cable('M790 170 L800 250', '#f59e0b', 8)}${cable('M880 190 L850 260', '#f59e0b', 8)}${t(790, 140, 'luz', 28, '#b45309')}`,
}

const svg = cuerpo => `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900"><rect width="900" height="900" fill="#ffffff"/>${cuerpo}</svg>`
const render = id => sharp(Buffer.from(svg(D[id]))).webp({ quality: 88 }).toBuffer()

async function main() {
  const arg = process.argv[2]
  if (!arg) { console.log('Uso: node scripts/materiales-dibujos.js <carpeta> | --subir'); return }
  if (arg !== '--subir') {
    fs.mkdirSync(arg, { recursive: true })
    for (const id of Object.keys(D)) fs.writeFileSync(path.join(arg, `mat-${id}.webp`), await render(id))
    const celdas = await Promise.all(Object.keys(D).map(async (id, i) => ({ input: await sharp(await render(id)).resize(300, 300).png().toBuffer(), left: (i % 4) * 300, top: Math.floor(i / 4) * 300 })))
    await sharp({ create: { width: 1200, height: 900, channels: 3, background: '#ffffff' } }).composite(celdas).png().toFile(path.join(arg, 'todos.png'))
    console.log(`${Object.keys(D).length} dibujos en ${arg}`)
    return
  }
  const raiz = path.join(__dirname, '..')
  const envFile = [path.join(raiz, '.env.local'), path.join(raiz, '..', 'chaskibots-edu', '.env.local')].find(f => fs.existsSync(f))
  const env = Object.fromEntries(fs.readFileSync(envFile, 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^["']|["']$/g, '')]))
  const BASE = env.NEXT_PUBLIC_SUPABASE_URL
  const auth = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` }
  for (const id of Object.keys(D)) {
    const buf = await render(id)
    const destino = `materiales/mat-${id}-${crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8)}.webp`
    const r = await fetch(`${BASE}/storage/v1/object/kit-fotos/${destino}`, { method: 'POST', headers: { ...auth, 'Content-Type': 'image/webp', 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' }, body: buf })
    if (!r.ok) throw new Error(`subir ${destino}: ${r.status} ${(await r.text()).slice(0, 200)}`)
    const url = `${BASE}/storage/v1/object/public/kit-fotos/${destino}`
    // Solo se asigna a materiales que siguen sin imagen: nunca reemplaza una foto puesta a mano.
    const p = await fetch(`${BASE}/rest/v1/materiales?id=eq.${encodeURIComponent(id)}&foto_url=is.null`, { method: 'PATCH', headers: { ...auth, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify({ foto_url: url }) })
    if (!p.ok) throw new Error(`materiales ${id}: ${p.status} ${(await p.text()).slice(0, 200)}`)
    console.log(`${id}: ${(await p.json()).length ? 'imagen asignada' : 'ya tenía imagen, no se tocó'}`)
  }
}
main().catch(e => { console.error(e.message); process.exit(1) })
