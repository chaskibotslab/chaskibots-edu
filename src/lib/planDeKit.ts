// Los kits de COPOL (kit-copol-<grado>) siguen un plan del año, clase por clase,
// que usa también sus proyectos adicionales. Una copia para otro colegio debe
// conservar ambas cosas, así que su id recuerda qué plan sigue:
//   kit-plan-<grado del plan>--<único>
// Las copias de una copia también lo conservan.

/** Grado del plan del año que sigue este kit, o null si no sigue ninguno. */
export function planDeKit(kitId: string): string | null {
  return kitId.match(/^kit-(?:copol|plan)-(.+?)(?:--.*)?$/)?.[1] ?? null
}

/** Id para un kit nuevo, copiado o no de otro. */
export function idDeKitNuevo(unico: string, copiadoDe?: string | null): string {
  const plan = copiadoDe ? planDeKit(copiadoDe) : null
  return plan ? `kit-plan-${plan}--${unico}` : `kit-${unico}`
}
