// Contraseña propia del personal: ponerla, cambiarla y cómo cambia el inicio de sesión.
import { describe, it, expect, vi, beforeEach } from 'vitest'

// Base simulada: una sola tabla `users` en memoria.
let filas: any[] = []
function consulta() {
  const filtros: Array<(f: any) => boolean> = []
  let cambios: any = null
  const q: any = {}
  // ilike como en Postgres: % y _ son comodines salvo que vengan escapados con \.
  const coincide = (texto: string, v: string) => {
    let re = ''
    for (let i = 0; i < v.length; i++) {
      const c = v[i]
      if (c === '\\' && i + 1 < v.length) re += v[++i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      else if (c === '%') re += '.*'
      else if (c === '_') re += '.'
      else re += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }
    return new RegExp(`^${re}$`, 'i').test(texto)
  }
  q.select = () => q
  q.eq = (c: string, v: any) => { filtros.push(f => f[c] === v); return q }
  q.neq = (c: string, v: any) => { filtros.push(f => f[c] !== v); return q }
  q.ilike = (c: string, v: string) => { filtros.push(f => coincide(String(f[c] || ''), v)); return q }
  q.limit = () => q
  q.update = (c: any) => { cambios = c; return q }
  const ejecutar = () => {
    const hallados = filas.filter(f => filtros.every(x => x(f)))
    if (cambios) hallados.forEach(f => Object.assign(f, cambios))
    return hallados
  }
  q.maybeSingle = () => Promise.resolve({ data: ejecutar()[0] || null, error: null })
  q.then = (ok: any, mal: any) => Promise.resolve({ data: ejecutar(), error: null }).then(ok, mal)
  return q
}
vi.mock('@/lib/supabase', () => ({ supabaseAdmin: { from: () => consulta() } }))

let sesion: any = null
vi.mock('@/lib/requireAdmin', () => ({
  requireSession: async () => (sesion ? { ok: true, session: sesion } : { ok: false, response: new Response('{}', { status: 401 }) }),
}))

import { POST } from '@/app/api/auth/password/route'
import { validateAccessCode, validateEmailPassword } from '@/lib/supabase-auth'

let n = 0
const pedir = (cuerpo: any) => POST(new Request('http://x/api/auth/password', {
  method: 'POST', body: JSON.stringify(cuerpo), headers: { 'x-real-ip': `10.0.0.${++n}` },
}) as any)

beforeEach(() => {
  filas = [
    { id: 'profe', name: 'Maria Lopez', role: 'teacher', email: null, access_code: 'PRABC234', password: 'PRABC234', password_hash: null, is_active: true },
    { id: 'jefe', name: 'Admin', role: 'admin', email: 'jefe@colegio.ec', access_code: 'ADXYZ789', password: 'ADXYZ789', password_hash: null, is_active: true },
    { id: 'nina', name: 'Ana', role: 'student', email: null, access_code: 'ESQWE456', password: 'ESQWE456', password_hash: null, is_active: true },
  ]
  sesion = { id: 'profe', role: 'teacher' }
})

describe('contraseña propia del personal', () => {
  it('sin sesión no se puede', async () => {
    sesion = null
    expect((await pedir({ newPassword: 'mi-gato-come-4-peces' })).status).toBe(401)
  })

  it('un estudiante no pone contraseña: sigue con su código', async () => {
    sesion = { id: 'nina', role: 'student' }
    expect((await pedir({ newPassword: 'mi-gato-come-4-peces' })).status).toBe(403)
    expect((await validateAccessCode('ESQWE456')).success).toBe(true)
  })

  it('un docente sin correo debe dar uno, y que no sea de otra cuenta', async () => {
    expect((await pedir({ newPassword: 'mi-gato-come-4-peces' })).status).toBe(400)
    expect((await pedir({ newPassword: 'mi-gato-come-4-peces', email: 'JEFE@colegio.ec' })).status).toBe(400)
    expect(filas[0].password_hash).toBeNull()
  })

  it('rechaza contraseñas débiles o que contienen el código o el nombre', async () => {
    expect((await pedir({ newPassword: 'corta1', email: 'maria@colegio.ec' })).status).toBe(400)
    expect((await pedir({ newPassword: 'PRABC234-y-mas', email: 'maria@colegio.ec' })).status).toBe(400)
    expect((await pedir({ newPassword: 'soy-maria-12345', email: 'maria@colegio.ec' })).status).toBe(400)
    expect(filas[0].password_hash).toBeNull()
  })

  it('al ponerla: queda cifrada, se borra la legible, el código deja de servir y entra con correo', async () => {
    const res = await pedir({ newPassword: 'mi-gato-come-4-peces', email: 'Maria@Colegio.ec' })
    expect(res.status).toBe(200)
    const profe = filas[0]
    expect(profe.password_hash).toMatch(/^scrypt\$/)
    expect(profe.password_hash).not.toContain('gato')
    expect(profe.password).toBeNull()
    expect(profe.email).toBe('maria@colegio.ec')

    expect((await validateAccessCode('PRABC234')).success).toBe(false)
    expect((await validateEmailPassword('maria@colegio.ec', 'PRABC234')).success).toBe(false)
    expect((await validateEmailPassword('maria@colegio.ec', 'otra-clave-12345')).success).toBe(false)
    expect((await validateEmailPassword('MARIA@colegio.ec', 'mi-gato-come-4-peces')).success).toBe(true)
  })

  it('cambiarla exige la contraseña actual', async () => {
    await pedir({ newPassword: 'mi-gato-come-4-peces', email: 'maria@colegio.ec' })
    const antes = filas[0].password_hash
    expect((await pedir({ newPassword: 'un-perro-salta-9-veces' })).status).toBe(401)
    expect((await pedir({ newPassword: 'un-perro-salta-9-veces', currentPassword: 'no-es-esta-123' })).status).toBe(401)
    expect(filas[0].password_hash).toBe(antes)
    expect((await pedir({ newPassword: 'un-perro-salta-9-veces', currentPassword: 'mi-gato-come-4-peces' })).status).toBe(200)
    expect((await validateEmailPassword('maria@colegio.ec', 'un-perro-salta-9-veces')).success).toBe(true)
    expect((await validateEmailPassword('maria@colegio.ec', 'mi-gato-come-4-peces')).success).toBe(false)
  })

  it('quien aún no puso contraseña entra como antes (código, o correo + código)', async () => {
    expect((await validateAccessCode('ADXYZ789')).success).toBe(true)
    expect((await validateEmailPassword('jefe@colegio.ec', 'ADXYZ789')).success).toBe(true)
    expect((await validateEmailPassword('jefe@colegio.ec', '')).success).toBe(false)
  })

  it('un correo con comodines no encuentra cuentas ajenas', async () => {
    expect((await validateEmailPassword('%', 'ADXYZ789')).success).toBe(false)
    expect((await validateEmailPassword('jefe@colegio.e_', 'ADXYZ789')).success).toBe(false)
  })
})
