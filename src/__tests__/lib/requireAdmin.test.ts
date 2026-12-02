// ============================================
// TESTS - requireAdmin (guard de sesión para /api/admin/*)
//
// Regresión para el hallazgo: las 8 rutas de /api/admin/* no verificaban
// sesión del lado del servidor — cualquiera podía llamarlas directo por
// HTTP sin loguearse (incluida auto-promoción a admin vía /api/admin/users).
// ============================================

import { describe, it, expect, vi } from 'vitest'

const verifySessionCookieMock = vi.fn()
vi.mock('@/lib/session', () => ({
  verifySessionCookie: (...args: any[]) => verifySessionCookieMock(...args),
  SESSION_COOKIE_NAME: 'chaskibots_session',
}))

// Fila de la tabla users que devuelve la base para la cuenta de la sesión.
const filaUsuario = vi.fn()
vi.mock('@/lib/supabase', () => ({
  supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve(filaUsuario()) }) }) }) },
}))

import { requireAdmin } from '@/lib/requireAdmin'

function makeRequest(cookieValue?: string) {
  return {
    cookies: { get: () => (cookieValue !== undefined ? { value: cookieValue } : undefined) },
  } as any
}

const sesion = (id: string, role: string) => ({ id, role, exp: Date.now() + 10000 })
const fila = (role: string, extra: Record<string, unknown> = {}) => ({ data: { role, is_active: true, expires_at: null, ...extra }, error: null })

describe('requireAdmin', () => {
  it('rejects with 401 when there is no session cookie', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(null)
    const result = await requireAdmin(makeRequest(undefined))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.response.status).toBe(401)
  })

  it('rejects with 403 when the session role is student', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(sesion('alumno', 'student'))
    filaUsuario.mockReturnValueOnce(fila('student'))
    const result = await requireAdmin(makeRequest('valid-but-student'))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.response.status).toBe(403)
  })

  it('allows a valid admin session', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(sesion('admin1', 'admin'))
    filaUsuario.mockReturnValueOnce(fila('admin'))
    const result = await requireAdmin(makeRequest('valid-admin'))
    expect(result.ok).toBe(true)
  })

  it('allows a valid teacher session (same policy as the admin pages middleware)', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(sesion('profe1', 'teacher'))
    filaUsuario.mockReturnValueOnce(fila('Docente'))
    const result = await requireAdmin(makeRequest('valid-teacher'))
    expect(result.ok).toBe(true)
  })

  // La cookie dura 7 días: lo que manda es la cuenta en la base, no la cookie.
  it('rechaza una cuenta desactivada aunque su cookie siga siendo válida', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(sesion('profe-baja', 'teacher'))
    filaUsuario.mockReturnValueOnce(fila('teacher', { is_active: false }))
    const result = await requireAdmin(makeRequest('cookie-vieja'))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.response.status).toBe(401)
  })

  it('rechaza una cuenta borrada', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(sesion('borrado', 'admin'))
    filaUsuario.mockReturnValueOnce({ data: null, error: null })
    const result = await requireAdmin(makeRequest('cookie-vieja'))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.response.status).toBe(401)
  })

  it('rechaza una cuenta con fecha de vencimiento pasada', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(sesion('vencido', 'teacher'))
    filaUsuario.mockReturnValueOnce(fila('teacher', { expires_at: '2020-01-01T00:00:00Z' }))
    const result = await requireAdmin(makeRequest('cookie-vieja'))
    expect(result.ok).toBe(false)
  })

  it('un docente al que se le quitó el rol deja de pasar aunque la cookie diga docente', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(sesion('exprofe', 'teacher'))
    filaUsuario.mockReturnValueOnce(fila('student'))
    const result = await requireAdmin(makeRequest('cookie-vieja'))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.response.status).toBe(403)
  })

  it('si la base no responde, vale la cookie firmada (no se expulsa a todos)', async () => {
    verifySessionCookieMock.mockResolvedValueOnce(sesion('admin2', 'admin'))
    filaUsuario.mockReturnValueOnce({ data: null, error: { message: 'sin conexión' } })
    const result = await requireAdmin(makeRequest('valid-admin'))
    expect(result.ok).toBe(true)
  })
})
