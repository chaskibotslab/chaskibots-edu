import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'
import { slugDe } from '@/lib/cursosColegio'

export const dynamic = 'force-dynamic'

const fail = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status })

// Agrega un proyecto vacío a un kit. El circuito, el código y la guía se
// completan después en el editor.
export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id: kitId } = await ctx.params
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response
  if (auth.session.role !== 'admin') return fail('Solo un administrador puede agregar proyectos', 403)

  try {
    const body = await request.json()
    const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : ''
    const tipo = body.tipo
    if (!titulo) return fail('Escribe el título del proyecto')
    if (!['principal', 'practica', 'adicional'].includes(tipo)) return fail('Tipo de proyecto no válido')

    const { data: kit, error: kitError } = await supabaseAdmin.from('kits').select('id').eq('id', kitId).maybeSingle()
    if (kitError) return fail(kitError.message, 500)
    if (!kit) return fail('Kit no encontrado', 404)

    const { data: existentes, error: exError } = await supabaseAdmin.from('kit_proyectos').select('slug, tipo, orden').eq('kit_id', kitId)
    if (exError) return fail(exError.message, 500)
    const lista = existentes || []
    if (tipo === 'principal' && lista.some(p => p.tipo === 'principal')) return fail('Este kit ya tiene un proyecto principal. Agrégalo como práctica.', 409)

    const base = slugDe(titulo)
    let slug = base
    for (let n = 2; lista.some(p => p.slug === slug); n++) slug = `${base}-${n}`

    const { data, error } = await supabaseAdmin.from('kit_proyectos')
      .insert({ kit_id: kitId, titulo, slug, tipo, objetivos: [], orden: Math.max(0, ...lista.map(p => p.orden || 0)) + 1 })
      .select('id').single()
    if (error) return fail(error.message, 500)
    return NextResponse.json({ success: true, id: data.id })
  } catch (e: any) {
    return fail(e?.message || 'Error interno', 500)
  }
}
