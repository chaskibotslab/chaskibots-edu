import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'

export const dynamic = 'force-dynamic'

// Edita el texto y el codigo de un proyecto de kit (principal, adicional o
// practica): titulo, descripcion, objetivos y el codigo Arduino. El
// esquema (diagrama/imagen) se edita aparte en el sub-recurso /esquema.
export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string; proyectoId: string }> }) {
  const params = await ctx.params
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const { titulo, descripcion, objetivos, codigo, guia, conexiones } = body
    if (titulo !== undefined && !String(titulo).trim()) return NextResponse.json({ success: false, error: 'El proyecto necesita un título' }, { status: 400 })
    if (conexiones !== undefined && (!Array.isArray(conexiones) || conexiones.some((c: any) => !String(c?.componente ?? '').trim()))) {
      return NextResponse.json({ success: false, error: 'Cada conexión necesita el nombre del componente' }, { status: 400 })
    }

    const { data: proyecto, error: proyErr } = await supabaseAdmin
      .from('kit_proyectos')
      .select('id, kit_id')
      .eq('id', params.proyectoId)
      .eq('kit_id', params.id)
      .maybeSingle()
    if (proyErr) return NextResponse.json({ success: false, error: proyErr.message }, { status: 500 })
    if (!proyecto) return NextResponse.json({ success: false, error: 'Proyecto no encontrado' }, { status: 404 })

    const updateFields: Record<string, any> = {}
    if (titulo !== undefined) updateFields.titulo = titulo
    if (descripcion !== undefined) updateFields.descripcion = descripcion
    if (objetivos !== undefined) updateFields.objetivos = objetivos
    if (guia !== undefined) updateFields.guia = guia

    if (Object.keys(updateFields).length > 0) {
      const { error: updErr } = await supabaseAdmin.from('kit_proyectos').update(updateFields).eq('id', proyecto.id)
      if (updErr) return NextResponse.json({ success: false, error: updErr.message }, { status: 500 })
    }

    if (codigo !== undefined) {
      const { data: existing } = await supabaseAdmin.from('kit_codigos').select('id').eq('proyecto_id', proyecto.id).maybeSingle()
      if (existing) {
        const { error: codErr } = await supabaseAdmin.from('kit_codigos').update({ contenido: codigo }).eq('id', existing.id)
        if (codErr) return NextResponse.json({ success: false, error: codErr.message }, { status: 500 })
      } else {
        const { error: codErr } = await supabaseAdmin.from('kit_codigos').insert({ proyecto_id: proyecto.id, lenguaje: 'arduino', contenido: codigo, version: 1 })
        if (codErr) return NextResponse.json({ success: false, error: codErr.message }, { status: 500 })
      }
    }

    // Tabla de conexiones completa: de ella sale el diagrama. Primero se insertan
    // las nuevas y luego se borran las anteriores, para no perderlas si falla.
    if (conexiones !== undefined) {
      const { data: antes, error: antErr } = await supabaseAdmin.from('kit_conexiones').select('id').eq('proyecto_id', proyecto.id)
      if (antErr) return NextResponse.json({ success: false, error: antErr.message }, { status: 500 })
      if (conexiones.length > 0) {
        const { error: insErr } = await supabaseAdmin.from('kit_conexiones').insert(conexiones.map((c: any, i: number) => ({
          proyecto_id: proyecto.id,
          componente: String(c.componente).trim(),
          pin_componente: String(c.pinComponente ?? '').trim(),
          pin_placa: String(c.pinPlaca ?? '').trim(),
          nota: String(c.nota ?? '').trim() || null,
          orden: i + 1,
        })))
        if (insErr) return NextResponse.json({ success: false, error: insErr.message }, { status: 500 })
      }
      if (antes?.length) {
        const { error: delErr } = await supabaseAdmin.from('kit_conexiones').delete().in('id', antes.map(c => c.id))
        if (delErr) return NextResponse.json({ success: false, error: delErr.message }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Error interno' }, { status: 500 })
  }
}

// Borra un proyecto del kit con su circuito, código y guía (en cascada).
export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string; proyectoId: string }> }) {
  const params = await ctx.params
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response
  if (auth.session.role !== 'admin') return NextResponse.json({ success: false, error: 'Solo un administrador puede borrar proyectos' }, { status: 403 })

  const { data, error } = await supabaseAdmin.from('kit_proyectos').delete().eq('id', params.proyectoId).eq('kit_id', params.id).select('id')
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  if (!data?.length) return NextResponse.json({ success: false, error: 'Proyecto no encontrado' }, { status: 404 })
  return NextResponse.json({ success: true })
}
