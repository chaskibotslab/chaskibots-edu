/**
 * Modelos de visión de ChaskiBlocks (Google MediaPipe, licencia Apache 2.0). Se sirven desde este
 * mismo sitio (public/modelos-ia), así funcionan aunque la red del colegio bloquee otras páginas.
 */
import type { FaceLandmarker, GestureRecognizer, ImageEmbedder, ObjectDetector, PoseLandmarker } from '@mediapipe/tasks-vision'

const BASE = '/modelos-ia'
const ARCHIVOS = { wasmLoaderPath: `${BASE}/mediapipe/vision_wasm_internal.js`, wasmBinaryPath: `${BASE}/mediapipe/vision_wasm_internal.wasm` }

/** Crea el modelo en la tarjeta gráfica; si el equipo no puede, en el procesador. */
async function crear<T>(archivo: string, hacer: (base: { modelAssetPath: string; delegate: 'GPU' | 'CPU' }) => Promise<T>): Promise<{ modelo: T; lento: boolean }> {
  const modelAssetPath = `${BASE}/${archivo}`
  try { return { modelo: await hacer({ modelAssetPath, delegate: 'GPU' }), lento: false } }
  catch { return { modelo: await hacer({ modelAssetPath, delegate: 'CPU' }), lento: true } }
}
const v = () => import('@mediapipe/tasks-vision')

export const crearHuellas = async () => { const { ImageEmbedder: M } = await v(); return crear<ImageEmbedder>('mobilenet_v3_large.tflite', baseOptions => M.createFromOptions(ARCHIVOS, { baseOptions, l2Normalize: true, runningMode: 'IMAGE' })) }
export const crearObjetos = async () => { const { ObjectDetector: M } = await v(); return crear<ObjectDetector>('efficientdet_lite2.tflite', baseOptions => M.createFromOptions(ARCHIVOS, { baseOptions, scoreThreshold: 0.4, maxResults: 15, runningMode: 'VIDEO' })) }
export const crearCuerpo = async () => { const { PoseLandmarker: M } = await v(); return crear<PoseLandmarker>('pose_landmarker_lite.task', baseOptions => M.createFromOptions(ARCHIVOS, { baseOptions, numPoses: 1, runningMode: 'VIDEO' })) }
export const crearManos = async () => { const { GestureRecognizer: M } = await v(); return crear<GestureRecognizer>('gesture_recognizer.task', baseOptions => M.createFromOptions(ARCHIVOS, { baseOptions, numHands: 2, runningMode: 'VIDEO' })) }
export const crearCara = async () => { const { FaceLandmarker: M } = await v(); return crear<FaceLandmarker>('face_landmarker.task', baseOptions => M.createFromOptions(ARCHIVOS, { baseOptions, numFaces: 1, outputFaceBlendshapes: true, runningMode: 'VIDEO' })) }

/** Los 33 puntos de MediaPipe con los nombres que usan los bloques. */
export const PUNTOS_CUERPO: Record<string, number> = {
  nose: 0, left_eye: 2, right_eye: 5, left_ear: 7, right_ear: 8, left_shoulder: 11, right_shoulder: 12, left_elbow: 13, right_elbow: 14,
  left_wrist: 15, right_wrist: 16, left_hip: 23, right_hip: 24, left_knee: 25, right_knee: 26, left_ankle: 27, right_ankle: 28,
}

type P3 = { x: number; y: number; z: number }
const dist = (a: P3, b: P3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

/** Cuenta los dedos estirados con los puntos en 3D: funciona aunque la mano esté inclinada. */
export function leerMano(lm: P3[] | undefined, gestoModelo = ''): { dedos: number; gesto: string } {
  if (!lm || lm.length < 21) return { dedos: 0, gesto: '' }
  // un dedo está estirado si la punta queda más lejos de la muñeca que su nudillo del medio
  const [indice, medio, anular, menique] = [8, 12, 16, 20].map(p => dist(lm[p], lm[0]) > dist(lm[p - 2], lm[0]) * 1.12)
  const pulgar = dist(lm[4], lm[17]) > dist(lm[3], lm[17]) * 1.08
  const dedos = [pulgar, indice, medio, anular, menique].filter(Boolean).length
  const delModelo: Record<string, string> = { Closed_Fist: 'puno', Open_Palm: 'abierta', Victory: 'paz', Pointing_Up: 'senalar', Thumb_Up: 'pulgar', Thumb_Down: 'pulgar_abajo', ILoveYou: 'te_quiero' }
  const gesto = delModelo[gestoModelo]
    ?? (dedos === 0 ? 'puno' : dedos === 5 ? 'abierta'
      : indice && medio && !anular && !menique ? 'paz'
        : indice && !medio && !anular && !menique ? 'senalar' : '')
  return { dedos, gesto }
}

/** Expresiones de la cara, de 0 a 100. */
export interface Cara { visible: boolean; ojos_cerrados: number; boca_abierta: number; sonrisa: number; cejas: number }
export const SIN_CARA: Cara = { visible: false, ojos_cerrados: 0, boca_abierta: 0, sonrisa: 0, cejas: 0 }
export function leerCara(expresiones: { categoryName: string; score: number }[] | undefined, previa: Cara): Cara {
  if (!expresiones?.length) return SIN_CARA
  const de = (n: string) => expresiones.find(e => e.categoryName === n)?.score || 0
  const suave = (antes: number, ahora: number) => Math.round(previa.visible ? antes * 0.4 + ahora * 60 : ahora * 100)
  return {
    visible: true,
    // los dos ojos a la vez: un guiño no cuenta como dormirse
    ojos_cerrados: suave(previa.ojos_cerrados, Math.min(de('eyeBlinkLeft'), de('eyeBlinkRight'))),
    boca_abierta: suave(previa.boca_abierta, de('jawOpen')),
    sonrisa: suave(previa.sonrisa, (de('mouthSmileLeft') + de('mouthSmileRight')) / 2),
    cejas: suave(previa.cejas, de('browInnerUp')),
  }
}
