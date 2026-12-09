/**
 * Letras, números e íconos para la pantalla de 5×5 LED del simulador de micro:bit.
 * Cada dibujo son 5 filas separadas por «/»; «#» es un LED encendido.
 */

const LETRAS: Record<string, string> = {
  '0': '.##../#..#./#..#./#..#./.##..', '1': '..#../.##../..#../..#../.###.', '2': '###../...#./.##../#..../####.',
  '3': '###../...#./.##../...#./###..', '4': '..##./.#.#./#..#./####./...#.', '5': '####./#..../###../...#./###..',
  '6': '.##../#..../###../#..#./.##..', '7': '####./...#./..#../.#.../.#...', '8': '.##../#..#./.##../#..#./.##..',
  '9': '.##../#..#./.###./...#./.##..',
  A: '.##../#..#./####./#..#./#..#.', B: '###../#..#./###../#..#./###..', C: '.###./#..../#..../#..../.###.',
  D: '###../#..#./#..#./#..#./###..', E: '####./#..../###../#..../####.', F: '####./#..../###../#..../#....',
  G: '.###./#..../#.##./#..#./.###.', H: '#..#./#..#./####./#..#./#..#.', I: '###../.#.../.#.../.#.../###..',
  J: '####./...#./...#./#..#./.##..', K: '#..#./#.#../##.../#.#../#..#.', L: '#..../#..../#..../#..../####.',
  M: '#...#/##.##/#.#.#/#...#/#...#', N: '#...#/##..#/#.#.#/#..##/#...#', 'Ñ': '####./...../##.#./#.##./#..#.',
  O: '.##../#..#./#..#./#..#./.##..', P: '###../#..#./###../#..../#....', Q: '.##../#..#./#..#./.##../..##.',
  R: '###../#..#./###../#.#../#..#.', S: '.###./#..../.##../...#./###..', T: '#####/..#../..#../..#../..#..',
  U: '#..#./#..#./#..#./#..#./.##..', V: '#...#/#...#/#...#/.#.#./..#..', W: '#...#/#...#/#.#.#/##.##/#...#',
  X: '#...#/.#.#./..#../.#.#./#...#', Y: '#...#/.#.#./..#../..#../..#..', Z: '####./..#../.#.../#..../####.',
  '!': '.#.../.#.../.#.../...../.#...', '?': '###../...#./.##../...../.#...', '.': '...../...../...../...../.#...',
  ',': '...../...../...../.#.../#....', ':': '...../.#.../...../.#.../.....', '-': '...../...../###../...../.....',
  '+': '...../.#.../###../.#.../.....', '=': '...../###../...../###../.....', '/': '...#./..#../.#.../#..../.....',
  '°': '.#.../#.#../.#.../...../.....', '%': '#..#./..#../.#.../#..#./.....', '¡': '.#.../...../.#.../.#.../.#...',
  '¿': '.#.../...../.##../#..../.###.', '(': '.#.../#..../#..../#..../.#...', ')': '#..../.#.../.#.../.#.../#....',
  '<': '..#../.#.../#..../.#.../..#..', '>': '#..../.#.../..#../.#.../#....', '*': '...../#.#../.#.../#.#../.....',
  "'": '.#.../.#.../...../...../.....', '"': '#.#../#.#../...../...../.....', '#': '.#.#./#####/.#.#./#####/.#.#.',
}
const SIN_TILDE: Record<string, string> = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ü': 'U' }

export interface Icono { id: string; nombre: string; dibujo: string }
export const ICONOS: Icono[] = [
  { id: 'corazon', nombre: '❤ corazón', dibujo: '.#.#./#####/#####/.###./..#..' },
  { id: 'corazon_chico', nombre: '♥ corazón pequeño', dibujo: '...../.#.#./.###./..#../.....' },
  { id: 'feliz', nombre: '🙂 feliz', dibujo: '...../.#.#./...../#...#/.###.' },
  { id: 'triste', nombre: '🙁 triste', dibujo: '...../.#.#./...../.###./#...#' },
  { id: 'sorprendido', nombre: '😮 sorprendido', dibujo: '.#.#./...../..#../.#.#./..#..' },
  { id: 'dormido', nombre: '😴 dormido', dibujo: '...../##.##/...../.###./.....' },
  { id: 'enojado', nombre: '😠 enojado', dibujo: '#...#/.#.#./...../#####/#.#.#' },
  { id: 'si', nombre: '✔ sí', dibujo: '...../....#/...#./#.#../.#...' },
  { id: 'no', nombre: '✖ no', dibujo: '#...#/.#.#./..#../.#.#./#...#' },
  { id: 'cuadrado', nombre: '⬜ cuadrado (papel)', dibujo: '#####/#...#/#...#/#...#/#####' },
  { id: 'cuadrado_chico', nombre: '▫ cuadrado pequeño (piedra)', dibujo: '...../.###./.###./.###./.....' },
  { id: 'tijeras', nombre: '✂ tijeras', dibujo: '##..#/##.#./..#../##.#./##..#' },
  { id: 'diamante', nombre: '◇ diamante', dibujo: '..#../.#.#./#...#/.#.#./..#..' },
  { id: 'sol', nombre: '☀ sol', dibujo: '#.#.#/.###./#####/.###./#.#.#' },
  { id: 'luna', nombre: '🌙 luna', dibujo: '..##./.##../.##../.##../..##.' },
  { id: 'casa', nombre: '🏠 casa', dibujo: '..#../.###./#####/.###./.#.#.' },
  { id: 'pato', nombre: '🦆 pato', dibujo: '.##../###../.####/.###./.....' },
  { id: 'fantasma', nombre: '👻 fantasma', dibujo: '.###./#.#.#/#####/#####/#.#.#' },
  { id: 'nota', nombre: '♪ nota musical', dibujo: '..#../..##./..#../###../###..' },
  { id: 'paraguas', nombre: '☂ paraguas', dibujo: '.###./#####/..#../#.#../.#...' },
  { id: 'gota', nombre: '💧 gota', dibujo: '..#../.###./#####/#####/.###.' },
  { id: 'rayo', nombre: '⚡ rayo', dibujo: '...#./..#../.###./..#../.#...' },
]

export const FLECHAS: Record<string, string> = {
  norte: '..#../.###./#.#.#/..#../..#..', sur: '..#../..#../#.#.#/.###./..#..',
  este: '..#../...#./#####/...#./..#..', oeste: '..#../.#.../#####/.#.../..#..',
}

/** Convierte un dibujo («#..../...» o 25 caracteres de 0/1) en 25 valores de brillo. */
export function aLeds(dibujo: string, brillo = 9): number[] {
  const limpio = dibujo.replace(/[^#.01]/g, '')
  return Array.from({ length: 25 }, (_, i) => (limpio[i] === '#' || limpio[i] === '1' ? brillo : 0))
}

export const dibujoDeIcono = (id: string) => (ICONOS.find(i => i.id === id) || ICONOS[0]).dibujo

function dibujoDeLetra(c: string): string {
  const m = c.toUpperCase()
  return LETRAS[m] || LETRAS[SIN_TILDE[m]] || LETRAS['?']
}

/** Columnas (de 5 LED cada una) de un texto, con una columna vacía entre letras. Para el texto que pasa. */
export function columnasDeTexto(texto: string): boolean[][] {
  const cols: boolean[][] = []
  for (const c of texto) {
    if (c === ' ') { cols.push(Array(5).fill(false), Array(5).fill(false), Array(5).fill(false)); continue }
    const filas = dibujoDeLetra(c).split('/')
    let ancho = 5
    while (ancho > 1 && filas.every(f => f[ancho - 1] !== '#')) ancho--
    for (let x = 0; x < ancho; x++) cols.push(filas.map(f => f[x] === '#'))
    cols.push(Array(5).fill(false))
  }
  return cols
}

/** Una sola letra o cifra, quieta y centrada. */
export function ledsDeLetra(c: string, brillo = 9): number[] {
  const filas = dibujoDeLetra(c).split('/')
  let ancho = 5
  while (ancho > 1 && filas.every(f => f[ancho - 1] !== '#')) ancho--
  const margen = Math.floor((5 - ancho) / 2)
  const leds = Array(25).fill(0)
  filas.forEach((f, y) => { for (let x = 0; x < ancho; x++) if (f[x] === '#') leds[y * 5 + x + margen] = brillo })
  return leds
}
