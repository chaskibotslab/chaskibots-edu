/** COPOL — quita el precio de los kits (guarda los valores anteriores en backups/). Uso: node scripts/copol-sin-precios.js --subir */
const fs = require('fs')
const path = require('path')

async function main() {
  const SUBIR = process.argv.includes('--subir')
  const raiz = path.join(__dirname, '..')
  const envFile = [path.join(raiz, '.env.local'), path.join(raiz, '..', 'chaskibots-edu', '.env.local')].find(f => fs.existsSync(f))
  const env = Object.fromEntries(fs.readFileSync(envFile, 'utf8').split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l)).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^["']|["']$/g, '')]))
  const BASE = env.NEXT_PUBLIC_SUPABASE_URL
  const h = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' }
  const antes = await (await fetch(`${BASE}/rest/v1/kits?id=like.kit-copol-*&select=id,price`, { headers: h })).json()
  console.log('Antes:', antes.map(x => `${x.id.slice(10)}: ${x.price}`).join(' · '))
  if (!SUBIR) return console.log('Simulación: nada se escribió.')
  fs.writeFileSync(path.join(raiz, 'backups', 'copol-precios-2026-12-09.json'), JSON.stringify(antes))
  const r = await fetch(`${BASE}/rest/v1/kits?id=like.kit-copol-*`, { method: 'PATCH', headers: h, body: JSON.stringify({ price: null }) })
  const ahora = await r.json()
  console.log(r.status, 'Ahora:', ahora.map(x => `${x.id.slice(10)}: ${x.price}`).join(' · '))
}
main().catch(e => { console.error(e.message); process.exit(1) })
