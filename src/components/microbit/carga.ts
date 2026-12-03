/**
 * Carga de un programa a una micro:bit real.
 *
 * El programa (MicroPython) se guarda como `main.py` dentro del MicroPython oficial de la placa
 * (los dos .hex de `public/microbit/`, uno para la V1 y otro para la V2). Hay dos caminos:
 *  - USB directo (WebUSB, Chrome o Edge): `cargarPorUSB`.
 *  - Descargar el .hex y arrastrarlo a la unidad MICROBIT: `descargarHex` (sirve en cualquier navegador).
 *
 * Usa las librerías oficiales de la Micro:bit Educational Foundation.
 */

const RUTA_V1 = '/microbit/micropython-v1.hex'
const RUTA_V2 = '/microbit/micropython-v2.hex'

export type Etapa = 'preparando' | 'conectando' | 'cargando' | 'listo'
export type AlProgreso = (etapa: Etapa, porcentaje?: number) => void
export class ErrorDeCarga extends Error {}

/** Cosas del programa que solo existen en la micro:bit V2 (la V1 no tiene logo táctil, micrófono ni parlante propio). */
const SOLO_V2: [RegExp, string][] = [
  [/pin_logo/, 'el logo táctil'],
  [/microphone/, 'el micrófono'],
  [/get_strength/, 'la fuerza total del acelerómetro'],
]
export function usaSoloV2(python: string): string[] { return SOLO_V2.filter(([re]) => re.test(python)).map(([, que]) => que) }

let firmware: Promise<[string, string]> | null = null
function leerFirmware(): Promise<[string, string]> {
  if (!firmware) {
    const leer = async (ruta: string) => {
      const r = await fetch(ruta)
      const t = r.ok ? await r.text() : ''
      if (!t.startsWith(':')) throw new ErrorDeCarga('No pude descargar el MicroPython de la placa. Revisa tu internet y vuelve a intentar.')
      return t
    }
    firmware = Promise.all([leer(RUTA_V1), leer(RUTA_V2)])
    firmware.catch(() => { firmware = null })
  }
  return firmware
}

/** MicroPython de las dos versiones de la placa con el programa guardado como main.py. */
async function armar(python: string) {
  if (!python.trim()) throw new ErrorDeCarga('Tu programa está vacío: agrega bloques dentro de un evento antes de cargarlo.')
  const [{ MicropythonFsHex, microbitBoardId }, [v1, v2]] = await Promise.all([import('@microbit/microbit-fs'), leerFirmware()])
  const fs = new MicropythonFsHex([{ hex: v1, boardId: microbitBoardId.V1 }, { hex: v2, boardId: microbitBoardId.V2 }])
  fs.write('main.py', python)
  return { fs, microbitBoardId }
}

/** El archivo .hex completo (MicroPython + programa) que sirve para V1 y V2. */
export async function hexUniversal(python: string): Promise<string> { return (await armar(python)).fs.getUniversalHex() }

/** ¿Este navegador puede hablar con la placa por USB? */
export const hayUSB = () => typeof navigator !== 'undefined' && 'usb' in navigator

let conexion: any = null

/** Carga el programa por el cable USB. El navegador abre su ventana para elegir la placa. */
export async function cargarPorUSB(python: string, progreso: AlProgreso): Promise<'V1' | 'V2'> {
  if (!hayUSB()) throw new ErrorDeCarga('Este navegador no puede conectarse por USB. Usa Chrome o Edge en una computadora, o descarga el archivo .hex.')
  progreso('preparando')
  const [{ fs, microbitBoardId }, { createUSBConnection }] = await Promise.all([armar(python), import('@microbit/microbit-connection/usb')])
  try {
    if (!conexion) { conexion = createUSBConnection(); await conexion.initialize() }
    progreso('conectando')
    await conexion.connect()
    const version: 'V1' | 'V2' = conexion.getBoardVersion()
    const faltan = version === 'V1' ? usaSoloV2(python) : []
    if (faltan.length) throw new ErrorDeCarga(`Tu placa es una micro:bit V1 y el programa usa ${faltan.join(' y ')}, que solo tiene la V2. Quita esos bloques o usa una placa V2.`)
    progreso('cargando', 0)
    await conexion.flash(async (v: 'V1' | 'V2') => fs.getIntelHex(microbitBoardId[v]), {
      partial: true,
      progress: (_etapa: string, p?: number) => progreso('cargando', p === undefined ? undefined : Math.round(Math.min(1, p) * 100)),
    })
    progreso('listo', 100)
    return version
  } catch (e) {
    throw e instanceof ErrorDeCarga ? e : new ErrorDeCarga(explicar(e))
  }
}

/** Suelta la placa (para poder usarla desde otra pestaña o programa). */
export async function desconectar() { try { await conexion?.disconnect() } catch { /* ya estaba suelta */ } }

/** Descarga el .hex (sirve para V1 y V2): se arrastra a la unidad MICROBIT que aparece al conectar la placa. */
export async function descargarHex(python: string, nombre = 'microbit-chaskibots') {
  const url = URL.createObjectURL(new Blob([await hexUniversal(python)], { type: 'application/octet-stream' }))
  const a = document.createElement('a')
  a.href = url; a.download = nombre.replace(/[^\w-]+/g, '-') + '.hex'
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

function explicar(e: any): string {
  const codigo: string = e?.code || '', texto = String(e?.message || e || '')
  switch (codigo) {
    case 'no-device-selected': case 'aborted': return 'No elegiste ninguna placa. Conecta la micro:bit con el cable USB, pulsa «Cargar por USB» y elige «BBC micro:bit» en la ventana del navegador.'
    case 'device-in-use': return 'Otra pestaña o programa está usando la placa. Cierra otras páginas de micro:bit (MakeCode, el editor de Python) y vuelve a intentar.'
    case 'device-disconnected': return 'La placa se desconectó. Revisa el cable (debe ser un cable de datos, no solo de carga) y vuelve a intentar.'
    case 'firmware-update-required': return 'Tu micro:bit tiene un firmware muy antiguo y no acepta la carga directa. Usa «Descargar .hex» y arrastra el archivo a la unidad MICROBIT.'
    case 'timeout': return 'La placa tardó demasiado en responder. Desconéctala, vuelve a conectarla e intenta otra vez.'
    case 'unsupported': case 'disabled': return 'Este navegador no puede conectarse por USB. Usa Chrome o Edge en una computadora, o descarga el archivo .hex.'
    case 'permission-denied': return 'El navegador no dio permiso para usar el USB. Revisa los permisos del sitio y vuelve a intentar.'
  }
  if (/not enough space|no space|too large/i.test(texto)) return 'El programa es demasiado grande para la placa.'
  return 'No pude cargar el programa' + (texto ? `: ${texto}` : '') + '. Desconecta y vuelve a conectar la placa, o usa «Descargar .hex».'
}
