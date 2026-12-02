// Poner o cambiar la contraseña propia (administrador y docentes).
// Los estudiantes siguen entrando con su código de acceso.
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireSession } from '@/lib/requireAdmin'
import { hashPassword, verifyPassword, passwordProblem } from '@/lib/password'
import { getClientIp, checkLoginLock, recordFailedLogin, resetLoginAttempts } from '@/lib/loginRateLimit'

export const dynamic = 'force-dynamic'

const error = (mensaje: string, status = 400) => NextResponse.json({ success: false, error: mensaje }, { status })
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// En una búsqueda con ilike, % y _ son comodines: se escapan para comparar el correo tal cual.
const literal = (v: string) => v.replace(/[\\%_]/g, c => `\\${c}`)

// ¿Ya tiene contraseña propia? ¿Tiene correo? (para que la página sepa qué pedir)
export async function GET(request: NextRequest) {
  const auth = await requireSession(request)
  if (!auth.ok) return auth.response
  const { data, error: e } = await supabaseAdmin.from('users').select('email, password_hash').eq('id', auth.session.id).maybeSingle()
  if (e || !data) return error('No se pudo leer la cuenta', 500)
  return NextResponse.json({
    success: true,
    esPersonal: auth.session.role !== 'student',
    tieneClave: !!data.password_hash,
    correo: data.email || '',
  })
}

export async function POST(request: NextRequest) {
  const auth = await requireSession(request)
  if (!auth.ok) return auth.response
  if (auth.session.role === 'student') return error('Los estudiantes entran con su código de acceso.', 403)

  const ip = `clave:${getClientIp(request)}`
  if (checkLoginLock(ip).locked) return error('Demasiados intentos. Espera unos minutos.', 429)

  const cuerpo = await request.json().catch(() => null)
  const nueva = cuerpo?.newPassword
  const actual = typeof cuerpo?.currentPassword === 'string' ? cuerpo.currentPassword : ''
  const correoNuevo = typeof cuerpo?.email === 'string' ? cuerpo.email.trim().toLowerCase() : ''

  const { data: fila, error: e } = await supabaseAdmin
    .from('users').select('id, name, email, access_code, password_hash').eq('id', auth.session.id).maybeSingle()
  if (e || !fila) return error('No se pudo leer la cuenta', 500)

  // Con contraseña ya puesta, cambiarla exige la anterior: una sesión abierta
  // en una computadora compartida no basta para quedarse con la cuenta.
  if (fila.password_hash && !(await verifyPassword(actual, fila.password_hash))) {
    recordFailedLogin(ip)
    return error('La contraseña actual no es correcta.', 401)
  }

  // Se entra con correo + contraseña: la cuenta necesita un correo, y que sea solo suyo.
  let correo = (fila.email || '').trim().toLowerCase()
  if (!correo) {
    if (!CORREO.test(correoNuevo)) return error('Escribe un correo válido: lo usarás para entrar.')
    const { data: otro } = await supabaseAdmin.from('users').select('id').ilike('email', literal(correoNuevo)).neq('id', fila.id).limit(1)
    if (otro && otro.length > 0) return error('Ese correo ya lo usa otra cuenta.')
    correo = correoNuevo
  }

  const problema = passwordProblem(nueva, [fila.access_code, correo.split('@')[0], ...String(fila.name || '').split(/\s+/)])
  if (problema) return error(problema)

  const { error: e2 } = await supabaseAdmin.from('users')
    // `password` (texto legible, igual al código) deja de existir para esta cuenta.
    .update({ password_hash: await hashPassword(nueva), password: null, email: correo })
    .eq('id', fila.id)
  if (e2) {
    console.error('[clave] no se pudo guardar:', e2.message)
    return error('No se pudo guardar la contraseña. ¿Falta preparar la base de datos?', 500)
  }
  resetLoginAttempts(ip)
  return NextResponse.json({ success: true, correo })
}
