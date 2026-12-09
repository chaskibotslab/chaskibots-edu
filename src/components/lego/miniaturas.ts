/**
 * Miniaturas de los robots para la galería de «Armar».
 * Se dibujan una sola vez, de una en una, con un único lienzo 3D oculto y se guardan como imagen.
 */
import * as THREE from 'three'
import { cargarLDraw } from './ldraw'

const hechas = new Map<string, Promise<string>>()
let cola: Promise<unknown> = Promise.resolve()
let lienzo: { renderer: THREE.WebGLRenderer; escena: THREE.Scene; camara: THREE.PerspectiveCamera } | null = null

function preparar() {
  if (lienzo) return lienzo
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setSize(480, 360, false)
  renderer.setPixelRatio(1)
  const escena = new THREE.Scene()
  escena.add(new THREE.AmbientLight(0xffffff, 0.9))
  const sol = new THREE.DirectionalLight(0xffffff, 1.2); sol.position.set(120, 180, 90); escena.add(sol)
  const relleno = new THREE.DirectionalLight(0xffffff, 0.4); relleno.position.set(-80, 60, -100); escena.add(relleno)
  const camara = new THREE.PerspectiveCamera(32, 360 / 270, 1, 2000)
  camara.position.set(-190, 130, -230)
  camara.lookAt(0, 0, 0)
  lienzo = { renderer, escena, camara }
  return lienzo
}

/** Encaja el objeto en el lienzo (de `ancho` × `alto` píxeles) y devuelve la imagen. */
function retratar(g: THREE.Object3D, ancho: number, alto: number): string {
  const { renderer, escena, camara } = preparar()
  renderer.setSize(ancho, alto, false)
  camara.aspect = ancho / alto
  camara.updateProjectionMatrix()
  g.rotation.x = Math.PI // LDraw usa Y hacia abajo
  g.updateMatrixWorld(true)
  const caja = new THREE.Box3().setFromObject(g)
  const tam = caja.getSize(new THREE.Vector3())
  const centro = caja.getCenter(new THREE.Vector3())
  const s = 168 / Math.max(tam.x, tam.y, tam.z || 1)
  g.scale.setScalar(s)
  g.position.set(-centro.x * s, -centro.y * s, -centro.z * s)
  escena.add(g)
  renderer.render(escena, camara)
  const url = renderer.domElement.toDataURL('image/png')
  escena.remove(g)
  return url
}

async function dibujar(archivo: string, grande: boolean): Promise<string> {
  const g = await cargarLDraw(archivo)
  return grande ? retratar(g, 960, 720) : retratar(g, 480, 360)
}

const piezas = new Map<string, string>()

/**
 * Imagen de una pieza suelta (o de varias iguales: se dibuja una), tal como va en el modelo, con su color.
 * `clave` identifica la pieza para no dibujarla dos veces. Es inmediata: la pieza ya está cargada.
 */
export function miniaturaPieza(clave: string, pieza: THREE.Object3D): string {
  let url = piezas.get(clave)
  if (url) return url
  const copia = pieza.clone(true)
  copia.position.set(0, 0, 0)
  copia.quaternion.identity()
  copia.scale.setScalar(1)
  copia.visible = true
  const g = new THREE.Group()
  g.add(copia)
  try { url = retratar(g, 240, 180) } catch { url = '' }
  if (url) piezas.set(clave, url)
  return url
}

/** Imagen (data URL) del robot terminado. Se rechaza si el equipo no puede dibujar en 3D. */
export function miniatura(archivo: string, grande = false): Promise<string> {
  const clave = archivo + (grande ? '#grande' : '')
  let p = hechas.get(clave)
  if (!p) {
    // de una en una, con una pausa entre robots para no trabar la página
    p = cola.then(() => new Promise(ok => setTimeout(ok, 60))).then(() => dibujar(archivo, grande))
    cola = p.catch(() => undefined)
    p.catch(() => hechas.delete(clave))
    hechas.set(clave, p)
  }
  return p
}
