/**
 * Modelos WeDo 2.0 armados con piezas LEGO reales (LDraw, en public/ldraw/wedo).
 *
 * Los datos salen de `guiasWeDo.generado.ts`, que escribe `scripts/ldraw/modelosWeDo.js` junto con
 * los .mpd: así cada paso coincide con un `0 STEP` del modelo. Para cambiar un modelo se edita ese
 * script y se vuelve a ejecutar; no se toca el archivo generado.
 */
import datos from './guiasWeDo.generado'
import type { ModeloId } from './engineWeDo'

export interface PasoWeDo {
  /** Pieza del catálogo que el alumno debe elegir en «Construir» (public/ldraw/piezas/<tipo>.mpd). */
  tipo: string
  titulo: string
  info: string
  /** Cuántas piezas iguales se colocan en este paso. */
  piezas: number
}

/** Grupo de piezas que gira junto (ruedas, aspas, barrera…). Medidas en LDU, en el sistema del modelo. */
export interface ParteMovil {
  nombre: string
  /** Pasos de armado cuyas piezas forman la parte. */
  pasos: number[]
  pivote: number[]
  eje: number[]
  /** De dónde sale el ángulo: grados que lleva el motor, centímetros recorridos por Milo, apertura (0–100) o inclinación de los brazos del mono (grados). */
  fuente: 'giro' | 'x' | 'apertura' | 'balanceo'
  /** Radianes por unidad de la fuente (en «x», por cada LDU recorrida). */
  factor: number
}

export interface GuiaWeDo {
  id: ModeloId
  nombre: string
  emoji: string
  descripcion: string
  equipo: string
  archivo: string
  pasos: PasoWeDo[]
  partes: ParteMovil[]
  /** Dónde está la luz del hub. */
  luz: number[]
  /** `frente`: hasta dónde llega el modelo hacia adelante. `radio`: radio de la rueda (Milo). */
  /** `torno`: punto del eje donde se enrolla el hilo (grúa). */
  medidas: { frente: number; radio?: number; torno?: number[] }
}

export const GUIAS_WEDO = datos as GuiaWeDo[]
export const guiaWeDo = (id: string) => GUIAS_WEDO.find(g => g.id === id)

/** Centímetros de la escena por cada LDU: los modelos se dibujan a 1,5 veces su tamaño real. */
export const CM_POR_LDU = 0.06
