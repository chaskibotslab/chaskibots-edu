import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { requireAdmin } from '@/lib/requireAdmin'
import { cache } from '@/lib/cache'
import { agruparCursos } from '@/lib/cursosColegio'
import { idDeKitNuevo } from '@/lib/planDeKit'

export const dynamic = 'force-dynamic'

const PROGRAMAS = ['robotica', 'ia', 'hacking', 'diseno']
const fail = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status })

async function soloAdmin(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response
  if (auth.session.role !== 'admin') return fail('Solo un administrador puede gestionar los cursos', 403)
  return null
}

const esDocente = (rol: unknown) => /teacher|prof|docente/i.test(String(rol ?? '')) && !/admin/i.test(String(rol ?? ''))
const esEstudiante = (rol: unknown) => !/admin|teacher|prof|docente/i.test(String(rol ?? ''))

// GET — todos los colegios (también los que aún no tienen cursos ni kits) con
// sus cursos, más las listas que necesita el formulario de "Agregar curso".
export async function GET(request: NextRequest) {
  const no = await soloAdmin(request)
  if (no) return no
  try {
    const res = await Promise.all([
      supabaseAdmin.from('schools').select('id, name').order('name'),
      supabaseAdmin.from('levels').select('id, name, grade_number').order('grade_number', { ascending: true }),
      supabaseAdmin.from('courses_catalog').select('id, name, level_id, school_id, program_ids').order('name'),
      supabaseAdmin.from('kits').select('id, name, level_id, school_id, curso_id, visible').not('school_id', 'is', null),
      supabaseAdmin.from('courses').select('id, name'),
      supabaseAdmin.from('kit_proyectos').select('id, kit_id'),
      supabaseAdmin.from('teacher_courses').select('course_id, teacher_name'),
      supabaseAdmin.from('users').select('id, name, course_id, role').order('name'),
      supabaseAdmin.from('programs').select('id, name').in('id', PROGRAMAS),
      supabaseAdmin.from('placas').select('id, nombre').order('nombre'),
    ])
    const error = res.find(r => r.error)?.error
    if (error) return fail(error.message, 500)
    const [schools, levels, groups, kits, courses, proyectos, asignaciones, usuarios, programs, placas] = res.map(r => (r.data || []) as any[])

    return NextResponse.json({
      success: true,
      colegios: agruparCursos({ schools, levels, groups, kits, courses, proyectos, asignaciones, estudiantes: usuarios.filter(u => esEstudiante(u.role)) }),
      niveles: levels.map(l => ({ id: l.id, name: l.name })),
      programas: PROGRAMAS.map(id => programs.find(p => p.id === id)).filter(Boolean),
      docentes: usuarios.filter(u => esDocente(u.role)).map(u => ({ id: u.id, name: u.name })),
      placas: placas.map(p => ({ id: p.id, name: p.nombre })),
    })
  } catch (e: any) {
    return fail(e?.message || 'Error interno', 500)
  }
}

// PATCH — cambia el nombre de un curso (colegio + grado) en todos los sitios que
// lo guardan. Si tiene varios grupos (paralelos), cada grupo conserva el suyo.
export async function PATCH(request: NextRequest) {
  const no = await soloAdmin(request)
  if (no) return no
  try {
    const body = await request.json()
    const schoolId = String(body.schoolId ?? '')
    const levelId = String(body.levelId ?? '')
    const nombre = String(body.nombre ?? '').trim()
    if (!schoolId || !levelId) return fail('Falta el curso')
    if (!nombre) return fail('El curso necesita un nombre')

    const [kits, grupos] = await Promise.all([
      supabaseAdmin.from('kits').select('curso_id').eq('school_id', schoolId).eq('level_id', levelId),
      supabaseAdmin.from('courses_catalog').select('id').eq('school_id', schoolId).eq('level_id', levelId),
    ])
    const errorLectura = kits.error || grupos.error
    if (errorLectura) return fail(errorLectura.message, 500)

    const fichas = (kits.data || []).map(k => k.curso_id).filter(Boolean)
    const grupo = grupos.data?.length === 1 ? grupos.data[0].id : null
    if (!fichas.length && !grupo) return fail('Este curso tiene varios grupos: cambia el nombre de cada uno por separado')

    const cambios: PromiseLike<{ error: any }>[] = []
    if (fichas.length) cambios.push(supabaseAdmin.from('courses').update({ name: nombre }).in('id', fichas))
    if (grupo) {
      cambios.push(
        supabaseAdmin.from('courses_catalog').update({ name: nombre }).eq('id', grupo),
        supabaseAdmin.from('users').update({ course_name: nombre }).eq('course_id', grupo),
        supabaseAdmin.from('teacher_courses').update({ course_name: nombre }).eq('course_id', grupo),
      )
    }
    const error = (await Promise.all(cambios)).find(r => r.error)?.error
    if (error) return fail(error.message, 500)
    cache.invalidateByPrefix('courses:')
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return fail(e?.message || 'Error interno', 500)
  }
}

// Copia al kit nuevo los materiales y los proyectos (circuito, código, guía) de otro kit.
async function copiarContenido(origen: string, destino: string, colegio: string) {
  const leer = async (tabla: string, columna: string, valores: string[]) => {
    if (valores.length === 0) return [] as any[]
    const { data, error } = await (supabaseAdmin.from(tabla) as any).select('*').in(columna, valores)
    if (error) throw new Error(error.message)
    return (data || []) as any[]
  }
  const escribir = async (tabla: string, filas: any[]) => {
    if (filas.length === 0) return
    const { error } = await (supabaseAdmin.from(tabla) as any).insert(filas)
    if (error) throw new Error(error.message)
  }

  const materiales = await leer('kit_materiales', 'kit_id', [origen])
  await escribir('kit_materiales', materiales.map(m => ({ kit_id: destino, material_id: m.material_id, cantidad: m.cantidad, nota: m.nota, incluido: m.incluido })))

  const proyectos = await leer('kit_proyectos', 'kit_id', [origen])
  if (proyectos.length === 0) return
  const nuevos = proyectos.map(({ id: _id, created_at: _c, ...p }) => ({ ...p, kit_id: destino }))
  const { data: creados, error } = await supabaseAdmin.from('kit_proyectos').insert(nuevos).select('id, slug')
  if (error) throw new Error(error.message)
  const idPorSlug = new Map((creados || []).map((p: any) => [p.slug, p.id]))
  const nuevoId = new Map(proyectos.map(p => [p.id, idPorSlug.get(p.slug)]))

  for (const tabla of ['kit_conexiones', 'kit_esquemas', 'kit_codigos']) {
    const filas = await leer(tabla, 'proyecto_id', proyectos.map(p => p.id))
    await escribir(tabla, filas.map(({ id: _id, created_at: _c, ...x }) => ({
      ...x,
      proyecto_id: nuevoId.get(x.proyecto_id),
      // Algunos programas escriben el nombre del colegio original en la pantalla LCD
      // (16 letras por línea: se cambia por una palabra del mismo largo).
      ...(tabla === 'kit_codigos' && x.contenido
        ? { contenido: x.contenido.replace(/Instituci[oó]n Educativa COPOL/g, () => colegio).replace(/\bCOPOL\b/g, 'ROBOT') }
        : {}),
    })))
  }
}

// POST — crea el curso completo y enlazado de una vez: grupo con sus programas
// y, si lleva kit, la ficha del curso y el kit. Si el colegio ya tiene parte
// (por ejemplo el grupo), la reutiliza y crea solo lo que falta. El kit nace
// oculto, salvo que se pida publicarlo (`publicar`) y tenga proyectos.
// Con `docenteId` deja además al docente asignado al grupo.
export async function POST(request: NextRequest) {
  const no = await soloAdmin(request)
  if (no) return no

  // Lo creado, en orden, para deshacerlo si algo falla a medias.
  const creado: { tabla: string; id: string }[] = []
  try {
    const body = await request.json()
    const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
    const schoolId = texto(body.schoolId)
    const levelId = texto(body.levelId)
    const conKit = body.conKit !== false
    const programIds: string[] = Array.isArray(body.programIds) ? PROGRAMAS.filter(p => body.programIds.includes(p)) : []
    const copiarDe = texto(body.copiarDe)
    const docenteId = texto(body.docenteId)
    if (!schoolId || !levelId) return fail('Elige el colegio y el grado')

    const [escuela, nivel, gruposRes, kitsRes] = await Promise.all([
      supabaseAdmin.from('schools').select('id, name').eq('id', schoolId).maybeSingle(),
      supabaseAdmin.from('levels').select('id, name').eq('id', levelId).maybeSingle(),
      supabaseAdmin.from('courses_catalog').select('id, name, program_ids').eq('school_id', schoolId).eq('level_id', levelId),
      supabaseAdmin.from('kits').select('id').eq('school_id', schoolId).eq('level_id', levelId),
    ])
    const errorLectura = [escuela, nivel, gruposRes, kitsRes].find(r => r.error)?.error
    if (errorLectura) return fail(errorLectura.message, 500)
    if (!escuela.data) return fail('El colegio no existe', 404)
    if (!nivel.data) return fail('El grado no existe', 404)
    const grupos = gruposRes.data || []
    if (conKit && (kitsRes.data || []).length > 0) return fail('Ese colegio ya tiene un kit en ese grado. Ábrelo con «Editar» para agregarle proyectos.', 409)
    if (!conKit && grupos.length > 0) return fail('Ese colegio ya tiene ese curso.', 409)

    let kitOrigen: any = null
    if (conKit && copiarDe) {
      const { data, error } = await supabaseAdmin.from('kits').select('*').eq('id', copiarDe).maybeSingle()
      if (error) return fail(error.message, 500)
      if (!data) return fail('El kit que quieres copiar ya no existe', 404)
      kitOrigen = data
    }

    let docente: any = null
    if (docenteId) {
      const { data, error } = await supabaseAdmin.from('users').select('id, name, role').eq('id', docenteId).maybeSingle()
      if (error) return fail(error.message, 500)
      if (!data || !esDocente(data.role)) return fail('El docente elegido no existe')
      docente = data
    }

    const nombre = texto(body.nombre) || grupos[0]?.name || `${nivel.data.name} ${escuela.data.name}`
    const sufijo = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
    const insertar = async (tabla: string, fila: Record<string, any>) => {
      const { data, error } = await (supabaseAdmin.from(tabla) as any).insert(fila).select('id').single()
      if (error) throw new Error(error.message)
      creado.push({ tabla, id: data.id })
      return data.id as string
    }

    // 1. El grupo: donde se inscriben docentes y estudiantes, con sus programas.
    let grupo: any = grupos[0]
    if (!grupo) {
      const program_ids = programIds.length ? programIds : ['robotica']
      const id = await insertar('courses_catalog', {
        id: `grupo-${sufijo}`, name: nombre, level_id: levelId, school_id: schoolId, school_name: escuela.data.name,
        max_students: 30, current_students: 0, is_active: true, program_ids,
      })
      grupo = { id, name: nombre, program_ids }
    }
    if (docente) {
      const { data: ya, error } = await supabaseAdmin.from('teacher_courses').select('id').eq('teacher_id', docente.id).eq('course_id', grupo.id).limit(1)
      if (error) throw new Error(error.message)
      if (!ya?.length) {
        await insertar('teacher_courses', {
          teacher_id: docente.id, teacher_name: docente.name, course_id: grupo.id, course_name: grupo.name,
          level_id: levelId, school_id: schoolId, school_name: escuela.data.name, program_ids: grupo.program_ids || [],
        })
      }
    }

    let kitId: string | null = null
    if (conKit) {
      // 2. La ficha del curso y su enlace con el colegio.
      const nombreKit = texto(body.nombreKit) || kitOrigen?.name || `Kit ${nombre}`
      const programa = programIds[0] || grupos[0]?.program_ids?.[0] || 'robotica'
      const cursoId = await insertar('courses', {
        id: `curso-${sufijo}`, name: nombre, description: `${nombreKit} — ${escuela.data.name}`, level_id: levelId,
        program_id: programa, modality: 'presencial', icon: '🤖', color: '#1e88e5', is_active: true,
      })
      await insertar('school_courses', { school_id: schoolId, course_id: cursoId, classroom: '', academic_year: String(new Date().getFullYear()), is_active: true })

      // 3. El kit, oculto hasta publicarlo.
      const precio = Number(body.precio)
      const base = kitOrigen || {}
      kitId = await insertar('kits', {
        id: idDeKitNuevo(sufijo, kitOrigen?.id), level_id: levelId, school_id: schoolId, curso_id: cursoId, name: nombreKit,
        // La descripción del kit copiado suele nombrar al otro colegio: no se arrastra.
        description: null,
        price: Number.isFinite(precio) && precio > 0 ? precio : base.price ?? null,
        placa_id: texto(body.placaId) || base.placa_id || null,
        components: base.components ?? null, skills: base.skills ?? null, images: base.images ?? null,
        video_url: base.video_url ?? null, tutorial_url: base.tutorial_url ?? null, image_url: base.image_url ?? null,
        proyecto_principal: base.proyecto_principal ?? null, alimentacion: base.alimentacion ?? null,
        advertencia_seguridad: base.advertencia_seguridad ?? null,
        activo: true, visible: false,
      })
      if (kitOrigen) {
        await copiarContenido(kitOrigen.id, kitId, escuela.data.name)
        if (body.publicar === true) {
          const { error } = await supabaseAdmin.from('kits').update({ visible: true }).eq('id', kitId)
          if (error) throw new Error(error.message)
        }
      }
    }

    cache.invalidateByPrefix('courses:')
    return NextResponse.json({ success: true, kitId })
  } catch (e: any) {
    const sinDeshacer: string[] = []
    for (const c of creado.reverse()) {
      const { error } = await (supabaseAdmin.from(c.tabla) as any).delete().eq('id', c.id)
      if (error) sinDeshacer.push(`${c.tabla}/${c.id}`)
    }
    if (sinDeshacer.length) console.error('[cursos-colegio] quedó a medias:', sinDeshacer)
    return fail(`No se pudo crear el curso: ${e?.message || 'error interno'}`, 500)
  }
}
