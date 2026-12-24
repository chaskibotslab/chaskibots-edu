/**
 * Bloques Blockly del simulador de micro:bit: definición, tema, caja de herramientas y dos
 * generadores: JavaScript (lo que corre en el simulador, con llamadas `api.*`) y MicroPython
 * (el mismo programa como se escribiría para una placa real).
 */
import { sinPaso } from '@/lib/pasosBloques'
import { ICONOS, FLECHAS, dibujoDeIcono } from './fuente'
import { MELODIAS } from './motor'

const C_BASICO = '#1E90FF', C_ENTRADA = '#D400D4', C_LED = '#5C2D91', C_MUSICA = '#E63022', C_PINES = '#B4009E'
const C_BUCLES = '#00AA00', C_LOGICA = '#00A4A6', C_VARIABLES = '#DC143C', C_MATE = '#9400D3', C_TEXTO = '#B8860B'

const BOTONES: [string, string][] = [['A', 'A'], ['B', 'B'], ['A+B', 'AB']]
const GESTOS: [string, string][] = [
  ['agitar', 'agitar'], ['inclinar a la izquierda', 'izquierda'], ['inclinar a la derecha', 'derecha'],
  ['logo hacia arriba', 'logo_arriba'], ['logo hacia abajo', 'logo_abajo'], ['pantalla hacia arriba', 'pantalla_arriba'], ['pantalla hacia abajo', 'pantalla_abajo'],
]
const PINES: [string, string][] = [['P0', '0'], ['P1', '1'], ['P2', '2']]
const EJES: [string, string][] = [['x (izquierda-derecha)', 'x'], ['y (adelante-atrás)', 'y'], ['z (arriba-abajo)', 'z'], ['fuerza total', 'fuerza']]
export const NOTAS: [string, string][] = [
  ['Do', '262'], ['Re', '294'], ['Mi', '330'], ['Fa', '349'], ['Sol', '392'], ['La', '440'], ['Si', '494'],
  ['Do alto', '523'], ['Re alto', '587'], ['Mi alto', '659'], ['Sol alto', '784'],
]
const LISTA_MELODIAS: [string, string][] = [['escala', 'escala'], ['alegre', 'alegre'], ['triste', 'triste'], ['alarma', 'alarma'], ['victoria', 'victoria']]
const LISTA_FLECHAS: [string, string][] = [['↑ arriba', 'norte'], ['↓ abajo', 'sur'], ['→ derecha', 'este'], ['← izquierda', 'oeste']]

/** Bloques que empiezan un programa: solo lo que cuelga de ellos se ejecuta. */
export const EVENTOS = ['mb_al_iniciar', 'mb_por_siempre', 'mb_al_boton', 'mb_al_gesto', 'mb_al_pin', 'mb_al_logo', 'mb_al_sonido']

export function definirBloquesMicrobit(Blockly: any) {
  const evento = (type: string, message0: string, args: unknown[] = [], tooltip = '') => ({
    type, message0: message0 + ' %' + (args.length + 1) + ' %' + (args.length + 2),
    args0: [...args, { type: 'input_dummy' }, { type: 'input_statement', name: 'DO' }], colour: type === 'mb_al_iniciar' || type === 'mb_por_siempre' ? C_BASICO : C_ENTRADA, tooltip,
  })
  const orden = (type: string, message0: string, args0: unknown[], colour: string, tooltip = '') => ({ type, message0, args0, previousStatement: null, nextStatement: null, inputsInline: true, colour, tooltip })
  const valor = (type: string, message0: string, args0: unknown[], output: string, colour: string, tooltip = '') => ({ type, message0, args0, output, inputsInline: true, colour, tooltip })
  const n = (name: string) => ({ type: 'input_value', name, check: 'Number' })
  const lista = (name: string, options: [string, string][]) => ({ type: 'field_dropdown', name, options })

  // «mostrar LEDs»: una cuadrícula de 5×5 casillas
  const cuadricula: Record<string, unknown> = { type: 'mb_mostrar_leds', message0: 'mostrar LEDs %1', args0: [{ type: 'input_dummy' }], previousStatement: null, nextStatement: null, colour: C_BASICO, tooltip: 'Marca las casillas de los LED que quieres encender.' }
  for (let y = 0; y < 5; y++) {
    cuadricula['message' + (y + 1)] = '%1 %2 %3 %4 %5 %6'
    cuadricula['args' + (y + 1)] = [...[0, 1, 2, 3, 4].map(x => ({ type: 'field_checkbox', name: `L${y}${x}`, checked: false })), { type: 'input_dummy' }]
  }

  Blockly.defineBlocksWithJsonArray([
    evento('mb_al_iniciar', 'al iniciar', [], 'Se ejecuta una sola vez, al encender la placa.'),
    evento('mb_por_siempre', 'por siempre', [], 'Se repite sin parar mientras la placa esté encendida.'),
    evento('mb_al_boton', 'al presionar el botón %1', [lista('B', BOTONES)]),
    evento('mb_al_gesto', 'al %1', [lista('G', GESTOS)]),
    evento('mb_al_pin', 'al tocar el pin %1', [lista('P', PINES)]),
    evento('mb_al_logo', 'al tocar el logo'),
    evento('mb_al_sonido', 'al oír un sonido fuerte', [], 'El micrófono oye un aplauso o un grito.'),

    orden('mb_mostrar_numero', 'mostrar número %1', [n('NUM')], C_BASICO),
    orden('mb_mostrar_texto', 'mostrar texto %1', [{ type: 'input_value', name: 'TXT' }], C_BASICO, 'Una letra se queda quieta; un texto largo pasa de derecha a izquierda.'),
    orden('mb_mostrar_icono', 'mostrar ícono %1', [lista('I', ICONOS.map(i => [i.nombre, i.id] as [string, string]))], C_BASICO),
    cuadricula,
    orden('mb_mostrar_flecha', 'mostrar flecha %1', [lista('D', LISTA_FLECHAS)], C_BASICO),
    orden('mb_borrar', 'borrar la pantalla', [], C_BASICO),
    orden('mb_pausa', 'pausa %1 ms', [n('MS')], C_BASICO, '1000 ms = 1 segundo.'),

    orden('mb_punto', 'encender LED x %1 y %2', [n('X'), n('Y')], C_LED, 'x va de 0 (izquierda) a 4 (derecha); y va de 0 (arriba) a 4 (abajo).'),
    orden('mb_apagar', 'apagar LED x %1 y %2', [n('X'), n('Y')], C_LED),
    orden('mb_alternar', 'cambiar LED x %1 y %2', [n('X'), n('Y')], C_LED, 'Si está encendido lo apaga; si está apagado lo enciende.'),
    valor('mb_encendido', '¿LED x %1 y %2 encendido?', [n('X'), n('Y')], 'Boolean', C_LED),
    orden('mb_barras', 'gráfico de barras de %1 hasta %2', [n('V'), n('MAX')], C_LED, 'Llena la pantalla según el valor: con el máximo se encienden los 25 LED.'),
    orden('mb_brillo', 'fijar brillo %1', [n('V')], C_LED, 'De 0 (apagado) a 255 (máximo).'),

    valor('mb_boton', '¿botón %1 presionado?', [lista('B', BOTONES)], 'Boolean', C_ENTRADA),
    valor('mb_logo_tocado', '¿logo tocado?', [], 'Boolean', C_ENTRADA),
    valor('mb_pin_tocado', '¿pin %1 tocado?', [lista('P', PINES)], 'Boolean', C_ENTRADA),
    valor('mb_gesto_es', '¿el gesto es %1 ?', [lista('G', GESTOS.slice(1))], 'Boolean', C_ENTRADA),
    valor('mb_temperatura', 'temperatura (°C)', [], 'Number', C_ENTRADA),
    valor('mb_luz', 'nivel de luz', [], 'Number', C_ENTRADA, 'De 0 (oscuro) a 255 (mucha luz).'),
    valor('mb_brujula', 'rumbo de la brújula (°)', [], 'Number', C_ENTRADA, '0 = norte, 90 = este, 180 = sur, 270 = oeste.'),
    valor('mb_sonido', 'nivel de sonido', [], 'Number', C_ENTRADA, 'De 0 (silencio) a 255 (muy fuerte).'),
    valor('mb_aceleracion', 'aceleración %1', [lista('E', EJES)], 'Number', C_ENTRADA, 'De -1023 a 1023. Con la placa acostada, x e y valen 0.'),
    valor('mb_tiempo', 'tiempo encendida (ms)', [], 'Number', C_ENTRADA),

    orden('mb_tono', 'tocar nota %1 por %2 ms', [lista('N', NOTAS), n('MS')], C_MUSICA),
    orden('mb_silencio', 'silencio %1 ms', [n('MS')], C_MUSICA),
    orden('mb_melodia', 'tocar melodía %1', [lista('M', LISTA_MELODIAS)], C_MUSICA),

    orden('mb_escribir_pin', 'poner el pin %1 en %2', [lista('P', PINES), lista('V', [['encendido (1)', '1'], ['apagado (0)', '0']])], C_PINES, 'Enciende o apaga lo que esté conectado a ese pin (por ejemplo, un LED).'),
    valor('mb_leer_pin', 'leer el pin %1', [lista('P', PINES)], 'Number', C_PINES, 'Da 1 si el pin está conectado o tocado, 0 si no.'),
    orden('mb_escribir', 'escribir en la consola %1', [{ type: 'input_value', name: 'TXT' }], C_PINES, 'Manda un dato a la computadora para verlo en la consola.'),

    orden('mb_repetir', 'repetir %1 veces %2 %3', [n('NUM'), { type: 'input_dummy' }, { type: 'input_statement', name: 'DO' }], C_BUCLES),
    orden('mb_mientras', 'mientras %1 %2 %3', [{ type: 'input_value', name: 'COND', check: 'Boolean' }, { type: 'input_dummy' }, { type: 'input_statement', name: 'DO' }], C_BUCLES),
    valor('mb_mapear', 'convertir %1 de %2 – %3 a %4 – %5', [n('V'), n('A'), n('B'), n('C'), n('D')], 'Number', C_MATE, 'Pasa un valor de una escala a otra. Ejemplo: la aceleración (-1023 a 1023) a una columna (0 a 4).'),
  ])
}

export function crearTemaMicrobit(Blockly: any) {
  return Blockly.Theme.defineTheme('microbit', {
    base: Blockly.Themes.Classic,
    categoryStyles: {},
    componentStyles: { workspaceBackgroundColour: '#f8fafc', toolboxBackgroundColour: '#ffffff', flyoutBackgroundColour: '#eef2f7' },
  })
}

const patronDe = (b: any) => { let p = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) p += b.getFieldValue(`L${y}${x}`) === 'TRUE' ? '1' : '0'; return p }

// ───────────────────────── JavaScript (simulador) ─────────────────────────
export function crearGeneradorJS(jsMod: any) {
  const { JavascriptGenerator, javascriptGenerator, Order } = jsMod
  const g: any = new JavascriptGenerator('MicrobitJS')
  Object.assign(g.forBlock, javascriptGenerator.forBlock)
  g.addReservedWords('api')

  const val = (b: any, nombre: string, d: string) => g.valueToCode(b, nombre, Order.NONE) || d
  const campo = (b: any, nombre: string) => JSON.stringify(b.getFieldValue(nombre))
  const dentro = (b: any) => g.statementToCode(b, 'DO')
  const O = (tipo: string, f: (b: any) => string) => { g.forBlock[tipo] = (b: any) => f(b) + '\n' }
  const R = (tipo: string, f: (b: any) => string) => { g.forBlock[tipo] = (b: any) => [f(b), Order.FUNCTION_CALL] }

  O('mb_al_iniciar', b => `api.alIniciar(async () => {\n${dentro(b)}});`)
  O('mb_por_siempre', b => `api.porSiempre(async () => {\n${dentro(b)}});`)
  O('mb_al_boton', b => `api.alBoton(${campo(b, 'B')}, async () => {\n${dentro(b)}});`)
  O('mb_al_gesto', b => `api.alGesto(${campo(b, 'G')}, async () => {\n${dentro(b)}});`)
  O('mb_al_pin', b => `api.alPin(${b.getFieldValue('P')}, async () => {\n${dentro(b)}});`)
  O('mb_al_logo', b => `api.alLogo(async () => {\n${dentro(b)}});`)
  O('mb_al_sonido', b => `api.alSonido(async () => {\n${dentro(b)}});`)

  O('mb_mostrar_numero', b => `await api.mostrarNumero(${val(b, 'NUM', '0')});`)
  O('mb_mostrar_texto', b => `await api.mostrarTexto(${val(b, 'TXT', '""')});`)
  O('mb_mostrar_icono', b => `await api.mostrarIcono(${campo(b, 'I')});`)
  O('mb_mostrar_leds', b => `await api.mostrarLeds("${patronDe(b)}");`)
  O('mb_mostrar_flecha', b => `await api.mostrarFlecha(${campo(b, 'D')});`)
  O('mb_borrar', () => 'api.borrar();')
  O('mb_pausa', b => `await api.pausa(${val(b, 'MS', '100')});`)
  O('mb_punto', b => `api.punto(${val(b, 'X', '0')}, ${val(b, 'Y', '0')});`)
  O('mb_apagar', b => `api.apagar(${val(b, 'X', '0')}, ${val(b, 'Y', '0')});`)
  O('mb_alternar', b => `api.alternar(${val(b, 'X', '0')}, ${val(b, 'Y', '0')});`)
  O('mb_barras', b => `api.barras(${val(b, 'V', '0')}, ${val(b, 'MAX', '255')});`)
  O('mb_brillo', b => `api.fijarBrillo(${val(b, 'V', '255')});`)
  O('mb_tono', b => `await api.tono(${b.getFieldValue('N')}, ${val(b, 'MS', '500')});`)
  O('mb_silencio', b => `await api.silencio(${val(b, 'MS', '500')});`)
  O('mb_melodia', b => `await api.melodia(${campo(b, 'M')});`)
  O('mb_escribir_pin', b => `api.escribirPin(${b.getFieldValue('P')}, ${b.getFieldValue('V')});`)
  O('mb_escribir', b => `api.escribir(${val(b, 'TXT', '""')});`)
  O('mb_repetir', b => `for (let _i = 0; _i < (${val(b, 'NUM', '4')}) && api.vivo(); _i++) {\n${dentro(b)}  await api.tick();\n}`)
  O('mb_mientras', b => `while (api.vivo() && (${val(b, 'COND', 'false')})) {\n${dentro(b)}  await api.tick();\n}`)

  R('mb_encendido', b => `api.encendido(${val(b, 'X', '0')}, ${val(b, 'Y', '0')})`)
  R('mb_boton', b => `api.boton(${campo(b, 'B')})`)
  R('mb_logo_tocado', () => 'api.logoTocado()')
  R('mb_pin_tocado', b => `api.pinTocado(${b.getFieldValue('P')})`)
  R('mb_gesto_es', b => `api.gestoEs(${campo(b, 'G')})`)
  R('mb_temperatura', () => 'api.temperatura()')
  R('mb_luz', () => 'api.luz()')
  R('mb_brujula', () => 'api.brujula()')
  R('mb_sonido', () => 'api.sonido()')
  R('mb_aceleracion', b => `api.aceleracion(${campo(b, 'E')})`)
  R('mb_tiempo', () => 'api.tiempo()')
  R('mb_leer_pin', b => `api.leerPin(${b.getFieldValue('P')})`)
  R('mb_mapear', b => `api.mapear(${val(b, 'V', '0')}, ${val(b, 'A', '0')}, ${val(b, 'B', '1023')}, ${val(b, 'C', '0')}, ${val(b, 'D', '4')})`)
  return g
}

/** Programa del simulador: solo los bloques que cuelgan de un evento. */
export function compilarJS(g: any, ws: any): string {
  g.init(ws)
  let codigo = ''
  for (const b of ws.getTopBlocks(true)) if (EVENTOS.includes(b.type) && b.isEnabled()) codigo += g.blockToCode(sinPaso(b))
  return codigo.trim() ? g.finish(codigo) : ''
}

// ───────────────────────── MicroPython (placa real) ─────────────────────────
const IMAGEN: Record<string, string> = {
  corazon: 'HEART', corazon_chico: 'HEART_SMALL', feliz: 'HAPPY', triste: 'SAD', sorprendido: 'SURPRISED', dormido: 'ASLEEP', enojado: 'ANGRY',
  si: 'YES', no: 'NO', cuadrado: 'SQUARE', cuadrado_chico: 'SQUARE_SMALL', tijeras: 'SCISSORS', diamante: 'DIAMOND', casa: 'HOUSE', pato: 'DUCK',
  fantasma: 'GHOST', nota: 'MUSIC_QUAVER', paraguas: 'UMBRELLA',
}
const GESTO_PY: Record<string, string> = { agitar: 'shake', izquierda: 'left', derecha: 'right', logo_arriba: 'up', logo_abajo: 'down', pantalla_arriba: 'face up', pantalla_abajo: 'face down' }
const imagenPy = (dibujo: string) => `Image("${dibujo.split('/').map(f => f.replace(/#/g, '9').replace(/\./g, '0')).join(':')}")`
const boton = (b: string, verbo: string) => b === 'AB' ? '(button_a.is_pressed() and button_b.is_pressed())' : `button_${b.toLowerCase()}.${verbo}()`

export function crearGeneradorPython(pyMod: any) {
  const { PythonGenerator, pythonGenerator, Order } = pyMod
  const g: any = new PythonGenerator('MicrobitPY')
  Object.assign(g.forBlock, pythonGenerator.forBlock)
  const val = (b: any, nombre: string, d: string) => g.valueToCode(b, nombre, Order.NONE) || d
  const O = (tipo: string, f: (b: any) => string) => { g.forBlock[tipo] = (b: any) => f(b) + '\n' }
  const R = (tipo: string, f: (b: any) => string, orden = Order.FUNCTION_CALL) => { g.forBlock[tipo] = (b: any) => [f(b), orden] }
  const musica = () => { g.definitions_['import_music'] = 'import music' }

  // Igual que en el simulador: una sola letra o cifra se queda quieta; un texto largo pasa.
  const mostrar = () => { g.definitions_['mostrar'] = 'def mostrar(valor):\n  texto = str(valor)\n  if len(texto) == 1:\n    display.show(texto)\n    sleep(400)\n  else:\n    display.scroll(texto)' }
  O('mb_mostrar_numero', b => { mostrar(); return `mostrar(${val(b, 'NUM', '0')})` })
  O('mb_mostrar_texto', b => { mostrar(); return `mostrar(${val(b, 'TXT', "''")})` })
  O('mb_mostrar_icono', b => { const id = b.getFieldValue('I'); return `display.show(${IMAGEN[id] ? 'Image.' + IMAGEN[id] : imagenPy(dibujoDeIcono(id))})
sleep(400)` })
  O('mb_mostrar_leds', b => `display.show(Image("${patronDe(b).replace(/1/g, '9').match(/.{5}/g)!.join(':')}"))
sleep(400)`)
  O('mb_mostrar_flecha', b => `display.show(Image.ARROW_${({ norte: 'N', sur: 'S', este: 'E', oeste: 'W' } as Record<string, string>)[b.getFieldValue('D')] || 'N'})
sleep(400)`)
  O('mb_borrar', () => 'display.clear()')
  O('mb_pausa', b => `sleep(${val(b, 'MS', '100')})`)
  O('mb_punto', b => `display.set_pixel(${val(b, 'X', '0')}, ${val(b, 'Y', '0')}, 9)`)
  O('mb_apagar', b => `display.set_pixel(${val(b, 'X', '0')}, ${val(b, 'Y', '0')}, 0)`)
  O('mb_alternar', b => { const x = val(b, 'X', '0'), y = val(b, 'Y', '0'); return `display.set_pixel(${x}, ${y}, 0 if display.get_pixel(${x}, ${y}) else 9)` })
  O('mb_barras', b => {
    g.definitions_['barras'] = 'def barras(valor, maximo):\n  n = round(valor * 25 / maximo)\n  for i in range(25):\n    display.set_pixel(i % 5, 4 - i // 5, 9 if i < n else 0)'
    return `barras(${val(b, 'V', '0')}, ${val(b, 'MAX', '255')})`
  })
  O('mb_brillo', b => `# el brillo (${val(b, 'V', '255')}) se elige en cada LED: display.set_pixel(x, y, 0 a 9)`)
  O('mb_tono', b => { musica(); return `music.pitch(${b.getFieldValue('N')}, ${val(b, 'MS', '500')})` })
  O('mb_silencio', b => `sleep(${val(b, 'MS', '500')})`)
  O('mb_melodia', b => { musica(); return (MELODIAS[b.getFieldValue('M')] || []).map(([f, ms]) => `music.pitch(${f}, ${ms})`).join('\n') })
  O('mb_escribir_pin', b => `pin${b.getFieldValue('P')}.write_digital(${b.getFieldValue('V')})`)
  O('mb_escribir', b => `print(${val(b, 'TXT', "''")})`)
  g.forBlock['mb_repetir'] = (b: any) => `for _ in range(${val(b, 'NUM', '4')}):\n${g.statementToCode(b, 'DO') || g.INDENT + 'pass\n'}`
  g.forBlock['mb_mientras'] = (b: any) => `while ${val(b, 'COND', 'False')}:\n${g.statementToCode(b, 'DO') || g.INDENT + 'pass\n'}`
  g.forBlock['math_change'] = (b: any) => `${g.getVariableName(b.getFieldValue('VAR'))} += ${g.valueToCode(b, 'DELTA', Order.ADDITIVE) || '0'}\n`
  g.forBlock['math_random_int'] = (b: any) => { g.definitions_['import_random'] = 'import random'; return [`random.randint(${val(b, 'FROM', '0')}, ${val(b, 'TO', '0')})`, Order.FUNCTION_CALL] }

  R('mb_encendido', b => `display.get_pixel(${val(b, 'X', '0')}, ${val(b, 'Y', '0')}) > 0`, Order.RELATIONAL)
  R('mb_boton', b => boton(b.getFieldValue('B'), 'is_pressed'))
  R('mb_logo_tocado', () => 'pin_logo.is_touched()')
  R('mb_pin_tocado', b => `pin${b.getFieldValue('P')}.is_touched()`)
  R('mb_gesto_es', b => `accelerometer.current_gesture() == '${GESTO_PY[b.getFieldValue('G')]}'`, Order.RELATIONAL)
  R('mb_temperatura', () => 'temperature()')
  R('mb_luz', () => 'display.read_light_level()')
  R('mb_brujula', () => 'compass.heading()')
  R('mb_sonido', () => 'microphone.sound_level()')
  R('mb_aceleracion', b => ({ x: 'accelerometer.get_x()', y: 'accelerometer.get_y()', z: 'accelerometer.get_z()', fuerza: 'accelerometer.get_strength()' } as Record<string, string>)[b.getFieldValue('E')])
  R('mb_tiempo', () => 'running_time()')
  R('mb_leer_pin', b => `pin${b.getFieldValue('P')}.read_digital()`)
  R('mb_mapear', b => {
    g.definitions_['convertir'] = 'def convertir(valor, de_min, de_max, a_min, a_max):\n  valor = max(min(de_min, de_max), min(max(de_min, de_max), valor))\n  return round(a_min + (valor - de_min) * (a_max - a_min) / (de_max - de_min))'
    return `convertir(${val(b, 'V', '0')}, ${val(b, 'A', '0')}, ${val(b, 'B', '1023')}, ${val(b, 'C', '0')}, ${val(b, 'D', '4')})`
  })
  return g
}

/**
 * El mismo programa en MicroPython. La placa real no tiene «eventos»: se escribe un
 * `while True` que pregunta en cada vuelta si se presionó un botón, si se agitó, etc.
 */
export function compilarPython(g: any, ws: any): string {
  g.init(ws)
  g.definitions_['import_microbit'] = 'from microbit import *'
  if (g.definitions_['variables']) g.definitions_['variables'] = String(g.definitions_['variables']).replace(/= None/g, '= 0')
  const I = g.INDENT as string
  const sinSangria = (c: string) => c.split('\n').map(l => (l.startsWith(I) ? l.slice(I.length) : l)).join('\n')
  const condicion = (b: any): string => {
    switch (b.type) {
      case 'mb_al_boton': return boton(b.getFieldValue('B'), 'was_pressed')
      case 'mb_al_gesto': return `accelerometer.was_gesture('${GESTO_PY[b.getFieldValue('G')]}')`
      case 'mb_al_pin': return `pin${b.getFieldValue('P')}.is_touched()`
      case 'mb_al_logo': return 'pin_logo.is_touched()'
      default: return 'microphone.was_event(SoundEvent.LOUD)'
    }
  }
  let inicio = '', bucle = ''
  for (const b of ws.getTopBlocks(true)) {
    if (!EVENTOS.includes(b.type) || !b.isEnabled()) continue
    const cuerpo = g.statementToCode(b, 'DO') as string
    if (b.type === 'mb_al_iniciar') inicio += sinSangria(cuerpo)
    else if (b.type === 'mb_por_siempre') bucle += cuerpo
    else bucle += `${I}if ${condicion(b)}:\n${g.prefixLines(cuerpo || I + 'pass\n', I)}`
  }
  if (!inicio.trim() && !bucle.trim()) return ''
  return g.finish(inicio + (bucle.trim() ? 'while True:\n' + bucle : '')).replace(/\n{3,}/g, '\n\n').trim() + '\n'
}

// ───────────────────────── Caja de herramientas ─────────────────────────
const num = (v: number) => ({ shadow: { type: 'math_number', fields: { NUM: v } } })
const txt = (s: string) => ({ shadow: { type: 'text', fields: { TEXT: s } } })
const b = (type: string, inputs?: Record<string, unknown>) => ({ kind: 'block', type, ...(inputs ? { inputs } : {}) })

export const TOOLBOX_MICROBIT = {
  kind: 'categoryToolbox',
  contents: [
    { kind: 'category', name: 'Básico', colour: C_BASICO, contents: [
      b('mb_al_iniciar'), b('mb_por_siempre'), b('mb_mostrar_icono'), b('mb_mostrar_leds'), b('mb_mostrar_texto', { TXT: txt('Hola') }),
      b('mb_mostrar_numero', { NUM: num(0) }), b('mb_mostrar_flecha'), b('mb_borrar'), b('mb_pausa', { MS: num(500) }),
    ] },
    { kind: 'category', name: 'Entrada', colour: C_ENTRADA, contents: [
      b('mb_al_boton'), b('mb_al_gesto'), b('mb_al_logo'), b('mb_al_pin'), b('mb_al_sonido'),
      b('mb_boton'), b('mb_logo_tocado'), b('mb_pin_tocado'), b('mb_gesto_es'),
      b('mb_temperatura'), b('mb_luz'), b('mb_sonido'), b('mb_brujula'), b('mb_aceleracion'), b('mb_tiempo'),
    ] },
    { kind: 'category', name: 'LED', colour: C_LED, contents: [
      b('mb_punto', { X: num(2), Y: num(2) }), b('mb_apagar', { X: num(2), Y: num(2) }), b('mb_alternar', { X: num(2), Y: num(2) }),
      b('mb_encendido', { X: num(2), Y: num(2) }), b('mb_barras', { V: num(0), MAX: num(255) }), b('mb_brillo', { V: num(255) }),
    ] },
    { kind: 'category', name: 'Música', colour: C_MUSICA, contents: [b('mb_tono', { MS: num(500) }), b('mb_silencio', { MS: num(500) }), b('mb_melodia')] },
    { kind: 'category', name: 'Pines', colour: C_PINES, contents: [b('mb_escribir_pin'), b('mb_leer_pin'), b('mb_escribir', { TXT: txt('dato') })] },
    { kind: 'category', name: 'Bucles', colour: C_BUCLES, contents: [
      b('mb_repetir', { NUM: num(4) }), b('mb_mientras'),
      { kind: 'block', type: 'controls_for', inputs: { FROM: num(0), TO: num(4), BY: num(1) } },
    ] },
    { kind: 'category', name: 'Lógica', colour: C_LOGICA, contents: [
      b('controls_if'), { kind: 'block', type: 'controls_if', extraState: { hasElse: true } },
      b('logic_compare'), b('logic_operation'), b('logic_negate'), b('logic_boolean'),
    ] },
    { kind: 'category', name: 'Variables', colour: C_VARIABLES, custom: 'VARIABLE' },
    { kind: 'category', name: 'Matemática', colour: C_MATE, contents: [
      { kind: 'block', type: 'math_number', fields: { NUM: 0 } }, b('math_arithmetic', { A: num(1), B: num(1) }),
      b('math_random_int', { FROM: num(1), TO: num(6) }), b('math_modulo', { DIVIDEND: num(10), DIVISOR: num(3) }),
      b('mb_mapear', { V: num(0), A: num(-1023), B: num(1023), C: num(0), D: num(4) }),
    ] },
    { kind: 'category', name: 'Texto', colour: C_TEXTO, contents: [b('text'), b('text_join')] },
  ],
}

/** Los bucles propios de Blockly no ceden el control: se les agrega una pausa mínima para no congelar la página. */
export function cederEnBucles(g: any, jsMod: any) {
  for (const tipo of ['controls_repeat_ext', 'controls_whileUntil', 'controls_for', 'controls_forEach']) {
    const original = jsMod.javascriptGenerator.forBlock[tipo]
    g.forBlock[tipo] = (bloque: any, gen: any) => String(original(bloque, gen)).replace(/((?:for|while) \([^\n]*\) \{\n)/, '$1  if (!api.vivo()) break;\n  await api.tick();\n')
  }
}

export { FLECHAS }
