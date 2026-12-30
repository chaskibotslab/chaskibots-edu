import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'
import { buildKitFichas } from '@/lib/kitFicha'

export const dynamic = 'force-dynamic'

// Ficha completa de un kit: datos generales + placa + materiales + cada
// proyecto (principal y adicionales) con sus conexiones, esquema y codigo.
export async function GET(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const params = await ctx.params
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response

  try {
    const { data: kitRow, error: kitError } = await supabaseAdmin
      .from('kits')
      .select('*')
      .eq('id', params.id)
      .maybeSingle()

    if (kitError) return NextResponse.json({ success: false, error: kitError.message }, { status: 500 })
    if (!kitRow) return NextResponse.json({ success: false, error: 'Kit no encontrado' }, { status: 404 })

    const [kit] = await buildKitFichas([kitRow])
    return NextResponse.json({ success: true, kit })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Error interno' }, { status: 500 })
  }
}

// Publica u oculta el kit para los estudiantes, y cambia su nombre, placa o precio.
export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const params = await ctx.params
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response
  const fail = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status })
  if (auth.session.role !== 'admin') return fail('Solo un administrador puede cambiar el kit', 403)

  try {
    const body = await request.json()
    const cambios: Record<string, any> = {}
    if (typeof body.publicado === 'boolean') cambios.visible = body.publicado
    if (typeof body.nombre === 'string') {
      if (!body.nombre.trim()) return fail('El kit necesita un nombre')
      cambios.name = body.nombre.trim()
    }
    if (body.placaId !== undefined) cambios.placa_id = body.placaId || null
    if (body.precio !== undefined) {
      const precio = Number(body.precio)
      if (body.precio !== null && body.precio !== '' && !(precio >= 0)) return fail('Precio no válido')
      cambios.price = body.precio === null || body.precio === '' ? null : precio
    }
    if (Object.keys(cambios).length === 0) return fail('No hay cambios que guardar')

    if (cambios.visible) {
      const { data, error } = await supabaseAdmin.from('kit_proyectos').select('tipo').eq('kit_id', params.id)
      if (error) return fail(error.message, 500)
      if (!data?.length) return fail('Agrega al menos un proyecto antes de publicar')
    }

    const { data, error } = await supabaseAdmin.from('kits').update(cambios).eq('id', params.id).select('id').maybeSingle()
    if (error) return fail(error.message, 500)
    if (!data) return fail('Kit no encontrado', 404)
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return fail(e?.message || 'Error interno', 500)
  }
}
