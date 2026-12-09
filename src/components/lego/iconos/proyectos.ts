/**
 * «Mis proyectos»: programas por íconos que el alumno guarda con nombre, en su navegador.
 * Cada simulador usa su propia clave (WeDo y EV3 no se mezclan).
 */
import type { Icono } from './nucleo'

export interface Proyecto { id: string; nombre: string; fecha: number; iconos: Icono[] }

const MAXIMO = 40

export function listarProyectos(clave: string): Proyecto[] {
  try {
    const l = JSON.parse(localStorage.getItem(clave) || '[]')
    return Array.isArray(l) ? l.filter(p => p && typeof p.id === 'string' && Array.isArray(p.iconos)) : []
  } catch { return [] }
}
const escribir = (clave: string, lista: Proyecto[]) => { try { localStorage.setItem(clave, JSON.stringify(lista.slice(0, MAXIMO))) } catch { /* sin almacenamiento */ } }

/** Crea un proyecto vacío con el siguiente nombre libre («Proyecto 3»). */
export function crearProyecto(clave: string): Proyecto {
  const lista = listarProyectos(clave)
  let n = lista.length + 1
  while (lista.some(p => p.nombre === `Proyecto ${n}`)) n++
  const nuevo: Proyecto = { id: `p${Date.now().toString(36)}`, nombre: `Proyecto ${n}`, fecha: Date.now(), iconos: [] }
  escribir(clave, [nuevo, ...lista])
  return nuevo
}
export function cambiarProyecto(clave: string, id: string, cambios: Partial<Pick<Proyecto, 'nombre' | 'iconos'>>) {
  escribir(clave, listarProyectos(clave).map(p => (p.id === id ? { ...p, ...cambios, fecha: Date.now() } : p)))
}
export function borrarProyecto(clave: string, id: string) { escribir(clave, listarProyectos(clave).filter(p => p.id !== id)) }

/** «hoy», «ayer», «hace 5 días»… */
export function haceCuanto(fecha: number): string {
  const dias = Math.floor((Date.now() - fecha) / 86_400_000)
  return dias <= 0 ? 'Hoy' : dias === 1 ? 'Ayer' : `Hace ${dias} días`
}
