import { describe, it, expect, vi, beforeEach } from 'vitest'

// Base de datos en memoria con lo justo de supabase-js para estas rutas.
let db: Record<string, any[]> = {}
let fallaEn = ''
let rol = 'admin'
let n = 0

function tabla(nombre: string) {
  const filtros: ((r: any) => boolean)[] = []
  let accion = 'leer'
  let datos: any = null
  const correr = () => {
    db[nombre] ||= []
    if (accion === 'insertar') {
      if (fallaEn === nombre) return { data: null, error: { message: 'falla simulada' } }
      const filas = (Array.isArray(datos) ? datos : [datos]).map(f => ({ id: `${nombre}-${++n}`, ...f }))
      db[nombre].push(...filas)
      return { data: filas, error: null }
    }
    const pasa = (r: any) => filtros.every(f => f(r))
    const filas = db[nombre].filter(pasa)
    if (accion === 'borrar') db[nombre] = db[nombre].filter(r => !pasa(r))
    if (accion === 'cambiar') filas.forEach(r => Object.assign(r, datos))
    return { data: filas, error: null }
  }
  const uno = async () => { const r = correr(); return { data: r.data?.[0] ?? null, error: r.error } }
  const q: any = {
    select: () => q, order: () => q, limit: () => q,
    insert: (d: any) => { accion = 'insertar'; datos = d; return q },
    update: (d: any) => { accion = 'cambiar'; datos = d; return q },
    delete: () => { accion = 'borrar'; return q },
    eq: (c: string, v: any) => { filtros.push(r => r[c] === v); return q },
    in: (c: string, v: any[]) => { filtros.push(r => v.includes(r[c])); return q },
    not: (c: string) => { filtros.push(r => r[c] != null); return q },
    maybeSingle: uno, single: uno,
    then: (ok: any, mal: any) => Promise.resolve(correr()).then(ok, mal),
  }
  return q
}

vi.mock('@/lib/supabase', () => ({ supabaseAdmin: { from: (t: string) => tabla(t) } }))
vi.mock('@/lib/requireAdmin', () => {
  const requireAdmin = async () => ({ ok: true, session: { id: 'x', role: rol } })
  return { requireAdmin, requireSoloAdmin: async () => rol === 'admin' ? requireAdmin() : { ok: false, response: Response.json({ success: false }, { status: 403 }) } }
})

import { GET, POST, PATCH as renombrar } from '@/app/api/admin/cursos-colegio/route'
import { PATCH as publicar } from '@/app/api/admin/kits/[id]/route'
import { POST as agregarProyecto } from '@/app/api/admin/kits/[id]/proyectos/route'
import { PATCH as editarProyecto } from '@/app/api/admin/kits/[id]/proyectos/[proyectoId]/route'
import { DELETE as borrarColegio } from '@/app/api/schools/route'
import { quitarConexionDePasos } from '@/lib/cursosColegio'
import { planAnualDe } from '@/data/planAnual'

const req = (body: any = {}) => ({ json: async () => body }) as any
const ctx = (p: any) => ({ params: Promise.resolve(p) }) as any

beforeEach(() => {
  fallaEn = ''
  rol = 'admin'
  db = {
    schools: [{ id: 'dewey', name: 'John Dewey' }, { id: 'copol', name: 'COPOL' }],
    levels: [{ id: 'sexto', name: '6° EGB' }, { id: 'octavo', name: '8° EGB' }],
    programs: [{ id: 'robotica', name: 'Robótica' }, { id: 'ia', name: 'IA' }],
    kits: [{ id: 'k1', name: 'Arduino', level_id: 'octavo', school_id: 'copol', curso_id: 'c1', visible: true, placa_id: 'uno', price: 45, description: 'Kit de COPOL' }],
    courses: [{ id: 'c1', name: '8vo COPOL' }],
    courses_catalog: [{ id: 'g1', name: '8vo COPOL', level_id: 'octavo', school_id: 'copol', program_ids: ['robotica'] }],
    kit_proyectos: [{ id: 'p1', kit_id: 'k1', slug: 'semaforo', titulo: 'Semáforo', tipo: 'principal', orden: 1 }, { id: 'p2', kit_id: 'k1', slug: 'led', titulo: 'LED', tipo: 'practica', orden: 2 }],
    kit_conexiones: [{ id: 'x1', proyecto_id: 'p1', componente: 'LED', pin_placa: 'D9', orden: 1 }],
    kit_codigos: [{ id: 'y1', proyecto_id: 'p2', contenido: 'void setup(){}' }],
    kit_materiales: [{ id: 'm1', kit_id: 'k1', material_id: 'led', cantidad: 3 }],
  }
})

describe('cursos por colegio', () => {
  it('lista también los colegios sin cursos', async () => {
    const { colegios } = await (await GET(req())).json()
    expect(colegios.map((c: any) => [c.id, c.cursos.length])).toEqual([['dewey', 0], ['copol', 1]])
    expect(colegios[1].cursos[0]).toMatchObject({ nombre: '8vo COPOL', kits: [{ id: 'k1', proyectos: 2, publicado: true }] })
  })

  it('crea grupo, ficha, asignación y kit enlazados, y el kit nace oculto', async () => {
    const { success, kitId } = await (await POST(req({ schoolId: 'dewey', levelId: 'sexto', programIds: ['ia', 'inventado'] }))).json()
    expect(success).toBe(true)
    const kit = db.kits.find(k => k.id === kitId)
    expect(kit).toMatchObject({ school_id: 'dewey', level_id: 'sexto', visible: false })
    expect(db.courses.find(c => c.id === kit.curso_id)).toMatchObject({ level_id: 'sexto', program_id: 'ia' })
    expect(db.school_courses[0]).toMatchObject({ school_id: 'dewey', course_id: kit.curso_id })
    expect(db.courses_catalog.find(g => g.school_id === 'dewey')).toMatchObject({ level_id: 'sexto', program_ids: ['ia'] })
  })

  it('copia proyectos, circuito y código sin tocar el original', async () => {
    const { kitId } = await (await POST(req({ schoolId: 'dewey', levelId: 'octavo', copiarDe: 'k1' }))).json()
    const nuevos = db.kit_proyectos.filter(p => p.kit_id === kitId)
    expect(nuevos.map(p => p.slug)).toEqual(['semaforo', 'led'])
    expect(db.kit_conexiones.filter(c => c.proyecto_id === nuevos[0].id)).toHaveLength(1)
    expect(db.kit_codigos.filter(c => c.proyecto_id === nuevos[1].id)).toHaveLength(1)
    expect(db.kit_conexiones.filter(c => c.proyecto_id === 'p1')).toHaveLength(1)
    expect(db.kits.find(k => k.id === kitId)).toMatchObject({ placa_id: 'uno', price: 45, description: null })
  })

  it('reutiliza el grupo que ya existe', async () => {
    db.kits = []
    await POST(req({ schoolId: 'copol', levelId: 'octavo' }))
    expect(db.courses_catalog).toHaveLength(1)
    expect(db.kits).toHaveLength(1)
  })

  it('no duplica el kit de un grado', async () => {
    expect((await POST(req({ schoolId: 'copol', levelId: 'octavo' }))).status).toBe(409)
    expect(db.kits).toHaveLength(1)
  })

  it('si falla a medias no deja nada suelto', async () => {
    fallaEn = 'kit_conexiones'
    expect((await POST(req({ schoolId: 'dewey', levelId: 'octavo', copiarDe: 'k1' }))).status).toBe(500)
    expect([db.kits.length, db.courses.length, db.courses_catalog.length, db.school_courses.length]).toEqual([1, 1, 1, 0])
  })

  it('una copia de COPOL conserva el plan del año, y la copia de la copia también', async () => {
    db.kits[0].id = 'kit-copol-sexto-egb'
    db.kit_proyectos.forEach(p => { p.kit_id = 'kit-copol-sexto-egb' })
    const a = await (await POST(req({ schoolId: 'dewey', levelId: 'sexto', copiarDe: 'kit-copol-sexto-egb' }))).json()
    const b = await (await POST(req({ schoolId: 'copol', levelId: 'sexto', copiarDe: a.kitId }))).json()
    expect(planAnualDe('kit-copol-sexto-egb')).toBeTruthy()
    expect(planAnualDe(a.kitId)).toBe(planAnualDe('kit-copol-sexto-egb'))
    expect(planAnualDe(b.kitId)).toBe(planAnualDe('kit-copol-sexto-egb'))
    expect(a.kitId).not.toBe(b.kitId)
    const vacio = await (await POST(req({ schoolId: 'dewey', levelId: 'octavo' }))).json()
    expect(planAnualDe(vacio.kitId)).toBeNull()
  })

  it('asigna al docente, publica si se pide y no deja nada del colegio original', async () => {
    db.users = [{ id: 'd1', name: 'Ana', role: 'teacher' }, { id: 'e1', name: 'Leo', role: 'student' }]
    db.kit_codigos[0].contenido = '// Institucion Educativa COPOL\nlcd.print("Carro COPOL");'
    const antes = structuredClone([db.kits[0], db.kit_proyectos, db.kit_codigos, db.kit_conexiones, db.kit_materiales, db.courses_catalog])
    const { kitId } = await (await POST(req({ schoolId: 'dewey', levelId: 'octavo', copiarDe: 'k1', docenteId: 'd1', publicar: true }))).json()
    const grupo = db.courses_catalog.find(g => g.school_id === 'dewey')
    expect(db.teacher_courses).toMatchObject([{ teacher_id: 'd1', course_id: grupo.id, school_id: 'dewey', level_id: 'octavo' }])
    expect(db.kits.find(k => k.id === kitId).visible).toBe(true)
    expect(db.kit_codigos.at(-1).contenido).toBe('// John Dewey\nlcd.print("Carro ROBOT");')
    // COPOL queda idéntico: sus filas son las primeras y nadie las tocó.
    const ahora = [db.kits[0], db.kit_proyectos, db.kit_codigos, db.kit_conexiones, db.kit_materiales, db.courses_catalog]
    antes.forEach((a, i) => expect(Array.isArray(a) ? (ahora[i] as any[]).slice(0, a.length) : ahora[i]).toEqual(a))
    expect((await POST(req({ schoolId: 'dewey', levelId: 'sexto', docenteId: 'e1' }))).status).toBe(400)
  })

  it('cambia el nombre del curso solo en ese colegio', async () => {
    db.users = [{ id: 'e1', course_id: 'g1', course_name: '8vo COPOL' }]
    await POST(req({ schoolId: 'dewey', levelId: 'octavo', copiarDe: 'k1' }))
    expect((await renombrar(req({ schoolId: 'dewey', levelId: 'octavo', nombre: 'Robótica Octavo A' }))).status).toBe(200)
    const { colegios } = await (await GET(req())).json()
    expect(colegios.map((c: any) => c.cursos[0].nombre)).toEqual(['Robótica Octavo A', '8vo COPOL'])
    expect(db.users[0].course_name).toBe('8vo COPOL')
    expect((await renombrar(req({ schoolId: 'dewey', levelId: 'octavo', nombre: ' ' }))).status).toBe(400)
  })

  it('un docente no puede cambiar los proyectos de ningún kit', async () => {
    rol = 'teacher'
    expect((await editarProyecto(req({ titulo: 'Otro' }), ctx({ id: 'k1', proyectoId: 'p1' }))).status).toBe(403)
    expect(db.kit_proyectos[0].titulo).toBe('Semáforo')
  })

  it('un docente no puede crear cursos', async () => {
    rol = 'teacher'
    expect((await POST(req({ schoolId: 'dewey', levelId: 'sexto' }))).status).toBe(403)
  })
})

describe('proyectos del kit', () => {
  it('agrega con slug único y un solo principal', async () => {
    expect((await agregarProyecto(req({ titulo: 'Semáforo', tipo: 'practica' }), ctx({ id: 'k1' }))).status).toBe(200)
    expect(db.kit_proyectos.at(-1)).toMatchObject({ slug: 'semaforo-2', orden: 3 })
    expect((await agregarProyecto(req({ titulo: 'Otro', tipo: 'principal' }), ctx({ id: 'k1' }))).status).toBe(409)
  })

  it('no publica un kit vacío', async () => {
    db.kit_proyectos = []
    expect((await publicar(req({ publicado: true }), ctx({ id: 'k1' }))).status).toBe(400)
  })

  it('reemplaza la tabla de conexiones', async () => {
    await editarProyecto(req({ conexiones: [{ componente: 'Servo', pinComponente: 'Señal', pinPlaca: 'D5' }] }), ctx({ id: 'k1', proyectoId: 'p1' }))
    expect(db.kit_conexiones.map(c => [c.componente, c.pin_placa])).toEqual([['Servo', 'D5']])
  })

  it('al quitar una conexión corre los pasos de la guía', () => {
    expect(quitarConexionDePasos([{ conexiones: [0, 1, 2] }, {}], 1)).toEqual([{ conexiones: [0, 1] }, {}])
  })
})

it('no borra un colegio que tiene cursos', async () => {
  const pedir = (id: string) => borrarColegio({ url: `http://x/api/schools?id=${id}` } as any)
  expect((await pedir('copol')).status).toBe(409)
  expect((await pedir('dewey')).status).toBe(200)
})
