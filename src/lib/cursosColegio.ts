// Un "curso" de un colegio es un colegio + un grado. En la base está repartido:
//   courses_catalog  el grupo: personas y programas (Robótica, IA…)
//   kits             el kit con sus proyectos (opcional)
//   courses + school_courses  la ficha que da nombre al curso con kit
// Aquí se juntan para mostrarlos como una sola cosa. Quien los crea juntos es
// /api/admin/cursos-colegio.

export interface GrupoCurso { id: string; nombre: string; programIds: string[]; docentes: string[]; estudiantes: number }
export interface KitCurso { id: string; nombre: string; publicado: boolean; proyectos: number }
export interface CursoColegio { levelId: string; nivel: string; nombre: string; grupos: GrupoCurso[]; kits: KitCurso[] }
export interface ColegioCursos { id: string; nombre: string; cursos: CursoColegio[] }

interface Filas {
  schools: any[]
  levels: any[]
  groups: any[]
  kits: any[]
  courses: any[]
  proyectos: any[]
  asignaciones: any[]
  estudiantes: any[]
}

export function agruparCursos(f: Filas): ColegioCursos[] {
  const orden = new Map(f.levels.map((l, i) => [l.id, i]))
  const nivelDe = new Map(f.levels.map(l => [l.id, l.name as string]))
  const nombreCurso = new Map(f.courses.map(c => [c.id, c.name as string]))

  return f.schools.map(s => {
    const cursos = new Map<string, CursoColegio>()
    const curso = (levelId: string) => {
      if (!cursos.has(levelId)) cursos.set(levelId, { levelId, nivel: nivelDe.get(levelId) || levelId || 'Sin grado', nombre: '', grupos: [], kits: [] })
      return cursos.get(levelId)!
    }
    for (const k of f.kits.filter(k => k.school_id === s.id)) {
      const c = curso(k.level_id || '')
      c.nombre ||= nombreCurso.get(k.curso_id) || ''
      c.kits.push({ id: k.id, nombre: k.name, publicado: k.visible !== false, proyectos: f.proyectos.filter(p => p.kit_id === k.id).length })
    }
    for (const g of f.groups.filter(g => g.school_id === s.id)) {
      const c = curso(g.level_id || '')
      c.nombre ||= g.name
      c.grupos.push({
        id: g.id,
        nombre: g.name,
        programIds: g.program_ids || [],
        docentes: f.asignaciones.filter(a => a.course_id === g.id).map(a => a.teacher_name || 'Docente'),
        estudiantes: f.estudiantes.filter(u => u.course_id === g.id).length,
      })
    }
    for (const c of cursos.values()) c.nombre ||= c.kits[0]?.nombre || c.nivel
    return {
      id: s.id,
      nombre: s.name,
      cursos: [...cursos.values()].sort((a, b) => (orden.get(a.levelId) ?? 999) - (orden.get(b.levelId) ?? 999)),
    }
  })
}

export function slugDe(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'proyecto'
}

// Los pasos de la guía señalan las conexiones por su posición en la tabla: al
// quitar una fila hay que correr los números de las siguientes.
export function quitarConexionDePasos<P extends { conexiones?: number[] }>(pasos: P[], quitada: number): P[] {
  return pasos.map(p => p.conexiones
    ? { ...p, conexiones: p.conexiones.filter(i => i !== quitada).map(i => (i > quitada ? i - 1 : i)) }
    : p)
}
