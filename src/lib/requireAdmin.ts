// Guard para las rutas /api/admin/*. Antes ninguna de estas rutas verificaba
// sesión del lado del servidor — solo la PÁGINA /admin/* estaba protegida
// por el middleware, así que cualquiera podía llamar estos endpoints
// directo por HTTP sin haber iniciado sesión nunca (incluyendo promoverse
// a admin vía /api/admin/users). Mismo criterio que ya usa el middleware
// para las páginas de admin: admin o teacher, no cualquier usuario.

import { NextRequest, NextResponse } from 'next/server'
import { verifySessionCookie, SESSION_COOKIE_NAME, SessionPayload } from '@/lib/session'
import { supabaseAdmin } from '@/lib/supabase'

// La cookie dura 7 días y lleva el rol escrito dentro. Sin esta comprobación,
// una cuenta desactivada, borrada o a la que se le quitó el rol de docente
// seguía entrando hasta que la cookie venciera. Aquí la cuenta se consulta en
// la base (como mucho una vez por minuto por persona) y manda lo que diga la
// base, no lo que diga la cookie.
const VIGENCIA_MS = 60_000
const vigencia = new Map<string, { t: number; role: SessionPayload['role'] | null }>()

function rolDe(valor: unknown): SessionPayload['role'] {
  const r = String(valor ?? '').trim().toLowerCase()
  if (r.includes('admin')) return 'admin'
  if (r.includes('teacher') || r.includes('prof') || r.includes('docente')) return 'teacher'
  return 'student'
}

export async function cuentaVigente(session: SessionPayload | null): Promise<SessionPayload | null> {
  if (!session) return null
  const guardado = vigencia.get(session.id)
  if (guardado && Date.now() - guardado.t < VIGENCIA_MS) {
    return guardado.role ? { ...session, role: guardado.role } : null
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('users').select('role, is_active, expires_at').eq('id', session.id).maybeSingle()
    // Si la base no responde no se expulsa a todo el mundo: vale la cookie firmada.
    if (error) { console.error('[sesión] no se pudo comprobar la cuenta:', error.message); return session }
    const vencida = data?.expires_at && new Date(data.expires_at) < new Date()
    const role = !data || data.is_active === false || vencida ? null : rolDe(data.role)
    if (vigencia.size > 5000) vigencia.clear()
    vigencia.set(session.id, { t: Date.now(), role })
    return role ? { ...session, role } : null
  } catch (e) {
    console.error('[sesión] no se pudo comprobar la cuenta:', e)
    return session
  }
}

export async function requireAdmin(request: NextRequest): Promise<
  { ok: true; session: SessionPayload } | { ok: false; response: NextResponse }
> {
  const session = await cuentaVigente(await verifySessionCookie(request.cookies.get(SESSION_COOKIE_NAME)?.value))
  if (!session) {
    return { ok: false, response: NextResponse.json({ success: false, error: 'No autenticado' }, { status: 401 }) }
  }
  if (session.role !== 'admin' && session.role !== 'teacher') {
    return { ok: false, response: NextResponse.json({ success: false, error: 'No autorizado' }, { status: 403 }) }
  }
  return { ok: true, session }
}

// Solo administradores. Los kits los comparten colegios y docentes distintos:
// un docente no puede cambiar ni borrar los de nadie.
export async function requireSoloAdmin(request: NextRequest): ReturnType<typeof requireAdmin> {
  const auth = await requireAdmin(request)
  if (auth.ok && auth.session.role !== 'admin') {
    return { ok: false, response: NextResponse.json({ success: false, error: 'Solo un administrador puede hacer esto' }, { status: 403 }) }
  }
  return auth
}

// Cualquier usuario con sesión válida (admin, teacher o student). Para las
// rutas /api/* que usan los estudiantes (entregas, progreso, archivos) y que
// antes aceptaban llamadas sin haber iniciado sesión.
export async function requireSession(request: NextRequest): Promise<
  { ok: true; session: SessionPayload } | { ok: false; response: NextResponse }
> {
  const session = await cuentaVigente(await verifySessionCookie(request.cookies.get(SESSION_COOKIE_NAME)?.value))
  if (!session) {
    return { ok: false, response: NextResponse.json({ success: false, error: 'No autenticado' }, { status: 401 }) }
  }
  return { ok: true, session }
}
