'use client'

import { useEffect, useState } from 'react'

/** Id del hueco que deja la barra del simulador abierto para las pestañas propias de cada simulador. */
export const RANURA_SIMULADOR = 'ranura-simulador'

/**
 * Hueco de la barra superior (cuando el simulador está abierto a pantalla completa) donde un
 * simulador puede poner sus pestañas, para no apilar dos barras. Devuelve null si no hay barra:
 * entonces el simulador dibuja sus pestañas en su propia fila.
 */
export function useRanuraSimulador(): HTMLElement | null {
  const [ranura, setRanura] = useState<HTMLElement | null>(null)
  useEffect(() => { setRanura(document.getElementById(RANURA_SIMULADOR)) }, [])
  return ranura
}
