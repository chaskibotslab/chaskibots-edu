import { NextRequest, NextResponse } from 'next/server'
import { 
  createCourseUser, 
  createBulkUsers, 
  getCourseUsers,
  getAllUsers,
  updateUser,
  regenerateAccessCode 
} from '@/lib/supabase-auth'
import { cache } from '@/lib/cache'
import { getUserFriendlyError } from '@/lib/airtable-errors'
import { requireAdmin } from '@/lib/requireAdmin'

export const dynamic = 'force-dynamic'

// requireAdmin deja pasar a admin y a teacher. Sin este control extra un
// profesor podía crear cuentas admin, subirse el rol a sí mismo, o regenerar
// el código del administrador y entrar con él.

const isStaffRole = (role: unknown) => {
  const r = String(role ?? '').toLowerCase()
  return r.includes('admin') || r.includes('teacher') || r.includes('prof') || r.includes('docente')
}

// Un docente administra estudiantes. Las cuentas de otros docentes y la del
// administrador solo las toca un administrador: antes un docente podía darle
// un código nuevo a otro docente y entrar con su cuenta.
async function targetIsAdmin(userId: string): Promise<boolean> {
  const { supabaseAdmin } = await import('@/lib/supabase')
  const { data } = await supabaseAdmin.from('users').select('role').eq('id', userId).limit(1)
  return isStaffRole(data?.[0]?.role)
}

// La lista de usuarios trae el código de acceso de cada persona. A un docente
// no se le entregan los códigos del personal: con el del administrador podía
// iniciar sesión como administrador.
function sinCodigosDelPersonal<T extends { role?: string; accessCode?: string }>(users: T[], verTodo: boolean): T[] {
  return verTodo ? users : users.map(u => (isStaffRole(u.role) ? { ...u, accessCode: '' } : u))
}

// El grupo (courses_catalog) manda: nivel y colegio se toman de él. Antes se
// guardaban tal como venían del formulario y una persona podía quedar en un
// grupo de otro colegio o de otro nivel (ej. nivel "chaski1" de Chaski Bots LAb
// dentro de un grupo de 1° BGU del Colegio Demo).
async function alignWithGroup<T extends { courseId?: string; courseName?: string; levelId?: string; schoolId?: string; schoolName?: string }>(fields: T): Promise<T> {
  if (!fields.courseId) return fields
  const { supabaseAdmin } = await import('@/lib/supabase')
  const { data: group } = await supabaseAdmin
    .from('courses_catalog')
    .select('name, level_id, school_id, school_name')
    .eq('id', fields.courseId)
    .maybeSingle()
  if (!group) return fields
  return {
    ...fields,
    courseName: group.name || fields.courseName,
    levelId: group.level_id || fields.levelId,
    schoolId: group.school_id || fields.schoolId,
    schoolName: group.school_name || fields.schoolName,
  }
}

const soloAdmin = () =>
  NextResponse.json({ success: false, error: 'Solo un administrador puede hacer esto' }, { status: 403 })

// GET - Obtener usuarios (todos o filtrados)
export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response
  const { searchParams } = new URL(request.url)
  const courseId = searchParams.get('courseId')
  const esAdmin = auth.session.role === 'admin'
  
  // Caché de usuarios - 5 minutos (los usuarios pueden cambiar más frecuentemente)
  const CACHE_KEY = `users:${courseId || 'all'}`

  try {
    // Intentar obtener del caché primero
    const cached = cache.get<any[]>(CACHE_KEY)
    if (cached) {
      console.log('[API Users] Usando caché para:', courseId || 'todos')
      return NextResponse.json({ success: true, users: sinCodigosDelPersonal(cached, esAdmin) })
    }

    console.log('[API Users] Consultando Airtable, courseId:', courseId)

    // Si hay courseId, filtrar por curso
    if (courseId) {
      const users = await getCourseUsers(courseId)
      console.log('[API Users] Got', users.length, 'users for course')
      cache.set(CACHE_KEY, users, 5 * 60 * 1000) // 5 minutos
      return NextResponse.json({ success: true, users: sinCodigosDelPersonal(users, esAdmin) })
    }

    // Si no hay courseId, obtener todos los usuarios
    const users = await getAllUsers()
    console.log('[API Users] Got', users.length, 'total users from Airtable')
    cache.set(CACHE_KEY, users, 5 * 60 * 1000) // 5 minutos
    return NextResponse.json({ success: true, users: sinCodigosDelPersonal(users, esAdmin) })

  } catch (error: any) {
    console.error('[API Users] Error getting users:', error)
    
    const errorMessage = error?.message || ''
    if (errorMessage.includes('429') || errorMessage.includes('BILLING_LIMIT')) {
      return NextResponse.json(
        { success: false, error: getUserFriendlyError(429, errorMessage), users: [] },
        { status: 429 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: 'Error al obtener usuarios', users: [] },
      { status: 500 }
    )
  }
}

// POST - Crear usuario(s)
export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response
  try {
    const body = await request.json()
    const {
      action,
      name,
      role,
      email,
      expiresAt,
      count,
      namePrefix,
      programId,
      programName
    } = body
    const { courseId, courseName, levelId, schoolId, schoolName } = await alignWithGroup({
      courseId: body.courseId as string | undefined,
      courseName: body.courseName as string | undefined,
      levelId: body.levelId as string | undefined,
      schoolId: body.schoolId as string | undefined,
      schoolName: body.schoolName as string | undefined,
    })

    // Importar lista de nombres
    if (action === 'import') {
      const { names } = body

      if (!names || !Array.isArray(names) || names.length === 0 || !levelId) {
        return NextResponse.json(
          { success: false, error: 'Se requiere una lista de nombres y nivel' },
          { status: 400 }
        )
      }

      // Crear usuarios uno por uno con sus nombres reales
      const createdUsers = []
      const errors = []

      for (const studentName of names) {
        try {
          const result = await createCourseUser(
            studentName,
            'student',
            courseId || '',
            courseName || '',
            levelId,
            '', // email
            '', // expiresAt
            programId || '',
            programName || '',
            schoolId || '',
            schoolName || ''
          )
          if (result.success) {
            createdUsers.push(result.user)
          } else {
            errors.push({ name: studentName, error: result.error })
          }
        } catch (err) {
          errors.push({ name: studentName, error: 'Error de conexión' })
        }
      }

      // Invalidar caché de usuarios
      cache.invalidateByPrefix('users:')

      return NextResponse.json({
        success: true,
        created: createdUsers.length,
        users: createdUsers,
        errors: errors.length > 0 ? errors : undefined,
        message: `${createdUsers.length} de ${names.length} usuarios creados`
      })
    }

    // Crear múltiples usuarios con prefijo
    if (action === 'bulk') {
      if (!levelId || !count) {
        return NextResponse.json(
          { success: false, error: 'Faltan campos requeridos para creación en lote' },
          { status: 400 }
        )
      }

      const result = await createBulkUsers(
        courseId || '',
        courseName || '',
        levelId,
        count,
        namePrefix || 'Estudiante',
        expiresAt
      )

      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        )
      }

      // Invalidar caché de usuarios
      cache.invalidateByPrefix('users:')

      return NextResponse.json({
        success: true,
        users: result.users,
        message: `${count} usuarios creados exitosamente`
      })
    }

    // Crear usuario individual
    if (isStaffRole(role) && auth.session.role !== 'admin') return soloAdmin()
    if (!name || !role || !levelId) {
      return NextResponse.json(
        { success: false, error: 'Faltan campos requeridos: nombre, rol y nivel' },
        { status: 400 }
      )
    }

    // No generar valores automáticos - dejar vacío si no se proporciona
    const finalCourseId = courseId || ''
    const finalCourseName = courseName || ''

    const result = await createCourseUser(
      name,
      role,
      finalCourseId,
      finalCourseName,
      levelId,
      email,
      expiresAt,
      programId || '',
      programName || '',
      schoolId || '',
      schoolName || ''
    )

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400 }
      )
    }

    // Si es profesor y tiene curso asignado, crear entrada en teacher_courses
    if (role === 'teacher' && finalCourseId && result.user?.id) {
      try {
        const { supabaseAdmin } = await import('@/lib/supabase')
        const { error: tcError } = await supabaseAdmin.from('teacher_courses').insert({
          teacher_id: result.user.id,
          teacher_name: name,
          course_id: finalCourseId,
          course_name: finalCourseName,
          level_id: levelId,
          school_id: schoolId || null,
          school_name: schoolName || null,
        })
        if (tcError) console.error('[API Users] teacher_courses error:', tcError.message)
        else console.log('[API Users] Created teacher_courses assignment for new teacher')
      } catch (assignError) {
        console.error('[API Users] Error creating teacher_courses assignment:', assignError)
        // No fallar la creación del usuario por esto
      }
    }

    // Invalidar caché de usuarios
    cache.invalidateByPrefix('users:')

    return NextResponse.json({
      success: true,
      user: result.user,
      message: 'Usuario creado exitosamente'
    })

  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json(
      { success: false, error: 'Error al crear usuario' },
      { status: 500 }
    )
  }
}

// PATCH - Actualizar usuario (regenerar código, desactivar)
export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response
  try {
    const body = await request.json()
    const { userId, action } = body

    if (!userId || !action) {
      return NextResponse.json(
        { success: false, error: 'userId y action son requeridos' },
        { status: 400 }
      )
    }

    if (auth.session.role !== 'admin') {
      if (isStaffRole(body.role) || await targetIsAdmin(userId)) return soloAdmin()
    }

    if (action === 'regenerate') {
      const result = await regenerateAccessCode(userId)
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        )
      }
      // Invalidar caché de usuarios
      cache.invalidateByPrefix('users:')

      return NextResponse.json({
        success: true,
        newCode: result.newCode,
        message: 'Código regenerado exitosamente'
      })
    }

    if (action === 'deactivate') {
      const result = await updateUser(userId, { isActive: false })
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: 'Error al desactivar usuario' },
          { status: 400 }
        )
      }
      // Invalidar caché de usuarios
      cache.invalidateByPrefix('users:')

      return NextResponse.json({
        success: true,
        message: 'Usuario desactivado exitosamente'
      })
    }

    if (action === 'activate') {
      const result = await updateUser(userId, { isActive: true })
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: 'Error al activar usuario' },
          { status: 400 }
        )
      }
      // Invalidar caché de usuarios
      cache.invalidateByPrefix('users:')

      return NextResponse.json({
        success: true,
        message: 'Usuario activado exitosamente'
      })
    }

    if (action === 'update') {
      const { name, email, role, programId, programName, expiresAt, accessCode } = body
      const { levelId, courseId, courseName, schoolId, schoolName } = await alignWithGroup({
        levelId: body.levelId, courseId: body.courseId, courseName: body.courseName, schoolId: body.schoolId, schoolName: body.schoolName,
      })
      const result = await updateUser(userId, {
        name,
        email,
        levelId,
        role,
        courseId,
        courseName,
        schoolId,
        schoolName,
        programId,
        programName,
        expiresAt,
        accessCode
      })
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        )
      }
      // Invalidar caché de usuarios
      cache.invalidateByPrefix('users:')

      return NextResponse.json({
        success: true,
        message: 'Usuario actualizado exitosamente'
      })
    }

    return NextResponse.json(
      { success: false, error: 'Acción no válida' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      { success: false, error: 'Error al actualizar usuario' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar usuario
export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin(request)
  if (!auth.ok) return auth.response
  try {
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId es requerido' },
        { status: 400 }
      )
    }

    if (auth.session.role !== 'admin' && await targetIsAdmin(userId)) return soloAdmin()

    // Eliminar usuario de Supabase
    const { supabaseAdmin } = await import('@/lib/supabase')
    const { error: deleteError } = await supabaseAdmin.from('users').delete().eq('id', userId)

    if (deleteError) {
      console.error('Error deleting user from Supabase:', deleteError.message)
      return NextResponse.json(
        { success: false, error: 'Error al eliminar usuario' },
        { status: 400 }
      )
    }

    // Invalidar caché de usuarios
    cache.invalidateByPrefix('users:')

    return NextResponse.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    })

  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { success: false, error: 'Error al eliminar usuario' },
      { status: 500 }
    )
  }
}
