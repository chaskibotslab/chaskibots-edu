import type { PlanAnual } from './tipos'
import { INICIAL_1, INICIAL_2 } from './inicial'
import { PRIMERO, SEGUNDO, TERCERO } from './elemental'
import { CUARTO, QUINTO } from './media45'
import { SEXTO, SEPTIMO } from './media67'
import { planDeKit } from '@/lib/planDeKit'

export type { PlanAnual, ClasePlan, TrimestrePlan, TipoClase } from './tipos'

/** Plan del año por grado (el que se escribió para COPOL). */
const PLANES_ANUALES: Record<string, PlanAnual> = {
  'inicial-1': INICIAL_1,
  'inicial-2': INICIAL_2,
  'primero-egb': PRIMERO,
  'segundo-egb': SEGUNDO,
  'tercero-egb': TERCERO,
  'cuarto-egb': CUARTO,
  'quinto-egb': QUINTO,
  'sexto-egb': SEXTO,
  'septimo-egb': SEPTIMO,
}

/** Plan del año de un kit de Academia, también si es copia de otro. */
export function planAnualDe(kitId: string): PlanAnual | null {
  return PLANES_ANUALES[planDeKit(kitId) ?? ''] ?? null
}

/** Nombre corto de la herramienta, para el resumen «qué uso y cuándo». */
export function herramientaCorta(herramienta: string): string {
  const partes = herramienta.split(' · ')
  if (herramienta.startsWith('Kit')) return 'Kit del curso (pestaña Lecciones)'
  if (herramienta.startsWith('Simuladores')) return (partes[1] || 'Simuladores').replace(' (tipo Scratch)', '')
  if (herramienta.startsWith('Pestaña IA en Vivo')) return `IA en Vivo · ${partes[1] || ''}`
  if (herramienta.startsWith('Menú Laboratorio')) return 'Laboratorio de robótica 3D'
  return 'Sin pantalla ni kit'
}
