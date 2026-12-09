/**
 * ChaskiBlocks IA: proyectos guardados en la cuenta del alumno (tabla `blockly_projects`).
 * Se distinguen de los de ChaskiBlocks Robótica por `levelId = 'chaskiblocks-ia'`.
 */
import type { Proyecto } from './motor'

export const NIVEL_NUBE = 'chaskiblocks-ia'

export interface ProyectoNube { id: string; nombre: string; actualizado: string; datos: Proyecto }

const aProyecto = (p: any): ProyectoNube => ({ id: String(p.id), nombre: p.projectName || 'Sin nombre', actualizado: p.updatedAt || p.createdAt || '', datos: p.projectData })

export async function listarNube(userId: string): Promise<ProyectoNube[]> {
  const r = await fetch(`/api/blockly-projects?userId=${encodeURIComponent(userId)}&levelId=${NIVEL_NUBE}`, { cache: 'no-store' })
  if (!r.ok) throw new Error(r.status === 401 ? 'Tu sesión venció. Vuelve a entrar.' : 'No pude leer tus proyectos.')
  const d = await r.json()
  return (d.projects || []).filter((p: any) => p.projectData?.formato === 'chaskiblocks-ia').map(aProyecto)
}

/** Guarda el proyecto: si ya tiene `id` lo actualiza; si no, lo crea. Devuelve el id. */
export async function guardarNube(o: { id?: string | null; userId: string; userName: string; datos: Proyecto }): Promise<string> {
  const cuerpo = o.id
    ? { id: o.id, projectName: o.datos.nombre, projectData: o.datos }
    : { userId: o.userId, userName: o.userName, projectName: o.datos.nombre, projectData: o.datos, levelId: NIVEL_NUBE, isPublic: false }
  const r = await fetch('/api/blockly-projects', { method: o.id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
  const d = await r.json().catch(() => ({}))
  if (!r.ok || d.error) throw new Error(r.status === 401 ? 'Tu sesión venció. Vuelve a entrar.' : r.status === 404 ? 'Ese proyecto ya no existe en tu cuenta.' : 'No pude guardar en tu cuenta.')
  return o.id || String(d.project?.id || '')
}

export async function borrarNube(id: string): Promise<void> {
  const r = await fetch(`/api/blockly-projects?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
  if (!r.ok) throw new Error('No pude borrar el proyecto.')
}
