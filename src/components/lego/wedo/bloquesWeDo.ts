/**
 * Bloques Blockly de LEGO WeDo 2.0: los mismos que trae el programa oficial
 * (motor, potencia, sentido, luz, sonido, pantalla, esperar, repetir, sensores),
 * escritos en español. El generador produce llamadas `api.*` (ver apiWeDo.ts).
 */
import { LUCES } from './engineWeDo'
import { SONIDOS } from './apiWeDo'

const C_MOTOR = '#2FAE5E'    // verde, como los bloques de motor de WeDo
const C_LUZ = '#E0457B'      // luz, sonido y pantalla
const C_CONTROL = '#F0A500'
const C_SENSOR = '#F2762E'   // naranja, como las entradas de WeDo
const C_OP = '#59C059'

const OPC_LUZ: [string, string][] = LUCES.map((l, i) => [`${i} · ${l.nombre}`, String(i)])
const OPC_SONIDO: [string, string][] = Object.entries(SONIDOS).map(([id, s]) => [s.nombre, id])
const OPC_NOTA: [string, string][] = [['do', 'do'], ['re', 're'], ['mi', 'mi'], ['fa', 'fa'], ['sol', 'sol'], ['la', 'la'], ['si', 'si'], ['do agudo', 'do2']]
export const OPC_INCLINACION: [string, string][] = [
  ['hacia arriba', 'arriba'], ['hacia abajo', 'abajo'], ['hacia la izquierda', 'izquierda'], ['hacia la derecha', 'derecha'],
  ['sacudido', 'sacudir'], ['sin inclinar', 'ninguna'],
]

export function definirBloquesWeDo(Blockly: any) {
  Blockly.defineBlocksWithJsonArray([
    { type: 'wedo_inicio', message0: '▶ al empezar', nextStatement: null, colour: C_CONTROL, tooltip: 'Tu programa empieza aquí' },

    // ---- motor ----
    { type: 'wedo_motor_por', message0: '⚙️ encender motor por %1 segundos',
      args0: [{ type: 'input_value', name: 'NUM', check: 'Number' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_MOTOR,
      tooltip: 'Enciende el motor, espera ese tiempo y lo apaga.' },
    { type: 'wedo_motor_on', message0: '⚙️ encender motor', previousStatement: null, nextStatement: null, colour: C_MOTOR,
      tooltip: 'Enciende el motor y sigue con el siguiente bloque. Queda encendido hasta «apagar motor».' },
    { type: 'wedo_motor_off', message0: '✋ apagar motor', previousStatement: null, nextStatement: null, colour: C_MOTOR },
    { type: 'wedo_potencia', message0: '💪 potencia del motor %1',
      args0: [{ type: 'input_value', name: 'NUM', check: 'Number' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_MOTOR,
      tooltip: 'De 0 (parado) a 10 (lo más rápido).' },
    { type: 'wedo_sentido', message0: '🔄 sentido del motor %1',
      args0: [{ type: 'field_dropdown', name: 'S', options: [['hacia un lado ↻', 'uno'], ['hacia el otro ↺', 'otro'], ['cambiar al contrario', 'invertir']] }],
      previousStatement: null, nextStatement: null, colour: C_MOTOR,
      tooltip: 'En Milo: «hacia un lado» avanza y «hacia el otro» retrocede.' },

    // ---- luz, sonido, pantalla ----
    { type: 'wedo_luz', message0: '💡 luz del hub %1', args0: [{ type: 'field_dropdown', name: 'C', options: OPC_LUZ }],
      previousStatement: null, nextStatement: null, colour: C_LUZ },
    { type: 'wedo_luz_num', message0: '💡 luz del hub número %1', args0: [{ type: 'input_value', name: 'NUM', check: 'Number' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_LUZ, tooltip: 'Del 0 (apagada) al 10 (blanco).' },
    { type: 'wedo_sonido', message0: '🔊 tocar sonido %1', args0: [{ type: 'field_dropdown', name: 'S', options: OPC_SONIDO }],
      previousStatement: null, nextStatement: null, colour: C_LUZ },
    { type: 'wedo_nota', message0: '🎵 tocar nota %1 por %2 segundos',
      args0: [{ type: 'field_dropdown', name: 'N', options: OPC_NOTA }, { type: 'input_value', name: 'NUM', check: 'Number' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_LUZ },
    { type: 'wedo_mostrar', message0: '🖥️ mostrar en pantalla %1', args0: [{ type: 'input_value', name: 'TXT' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_LUZ },

    // ---- control ----
    { type: 'wedo_esperar', message0: '⏱️ esperar %1 segundos', args0: [{ type: 'input_value', name: 'NUM', check: 'Number' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_CONTROL },
    { type: 'wedo_por_siempre', message0: '🔁 por siempre %1 %2',
      args0: [{ type: 'input_dummy' }, { type: 'input_statement', name: 'DO' }], previousStatement: null, colour: C_CONTROL },
    { type: 'wedo_repetir', message0: '🔁 repetir %1 veces %2 %3',
      args0: [{ type: 'input_value', name: 'NUM', check: 'Number' }, { type: 'input_dummy' }, { type: 'input_statement', name: 'DO' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_CONTROL },
    { type: 'wedo_repetir_hasta', message0: '🔁 repetir hasta que %1 %2 %3',
      args0: [{ type: 'input_value', name: 'COND', check: 'Boolean' }, { type: 'input_dummy' }, { type: 'input_statement', name: 'DO' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_CONTROL },
    { type: 'wedo_esperar_hasta', message0: '⏳ esperar hasta %1', args0: [{ type: 'input_value', name: 'COND', check: 'Boolean' }],
      previousStatement: null, nextStatement: null, inputsInline: true, colour: C_CONTROL },

    // ---- sensores ----
    { type: 'wedo_cerca', message0: '👋 ¿hay algo a menos de %1 del sensor?', args0: [{ type: 'input_value', name: 'NUM', check: 'Number' }],
      output: 'Boolean', inputsInline: true, colour: C_SENSOR, tooltip: 'El sensor de movimiento da de 0 (pegado) a 10 (nada cerca).' },
    { type: 'wedo_distancia', message0: '👋 sensor de movimiento (0 a 10)', output: 'Number', colour: C_SENSOR },
    { type: 'wedo_inclinado', message0: '📐 ¿sensor de inclinación %1 ?', args0: [{ type: 'field_dropdown', name: 'L', options: OPC_INCLINACION }],
      output: 'Boolean', colour: C_SENSOR },
    { type: 'wedo_tiempo', message0: '⏱️ segundos desde el inicio', output: 'Number', colour: C_SENSOR },
  ])
}

export function crearTemaWeDo(Blockly: any) {
  return Blockly.Theme.defineTheme('wedo', {
    base: Blockly.Themes.Classic,
    componentStyles: { workspaceBackgroundColour: '#f8fafc', toolboxBackgroundColour: '#ffffff', flyoutBackgroundColour: '#eef6f1' },
  })
}

export function crearGeneradorWeDo(jsMod: any) {
  const { JavascriptGenerator, javascriptGenerator, Order } = jsMod
  const g: any = new JavascriptGenerator('WEDOJS')
  Object.assign(g.forBlock, javascriptGenerator.forBlock)
  g.addReservedWords('api')

  const val = (b: any, n: string, d: string) => g.valueToCode(b, n, Order.NONE) || d
  const campo = (b: any, n: string) => JSON.stringify(b.getFieldValue(n))
  const dentro = (b: any, n: string) => g.statementToCode(b, n)
  const O = (tipo: string, f: (b: any) => string) => { g.forBlock[tipo] = (b: any) => f(b) + '\n' }
  const R = (tipo: string, f: (b: any) => string) => { g.forBlock[tipo] = (b: any) => [f(b), Order.FUNCTION_CALL] }

  g.forBlock['wedo_inicio'] = () => ''
  O('wedo_motor_por', b => `await api.motorPor(${val(b, 'NUM', '1')});`)
  O('wedo_motor_on', () => 'api.motorEncender();')
  O('wedo_motor_off', () => 'api.motorApagar();')
  O('wedo_potencia', b => `api.potencia(${val(b, 'NUM', '10')});`)
  O('wedo_sentido', b => `api.sentido(${campo(b, 'S')});`)
  O('wedo_luz', b => `api.luz(${b.getFieldValue('C')});`)
  O('wedo_luz_num', b => `api.luz(${val(b, 'NUM', '0')});`)
  O('wedo_sonido', b => `await api.sonido(${campo(b, 'S')});`)
  O('wedo_nota', b => `await api.nota(${campo(b, 'N')}, ${val(b, 'NUM', '0.5')});`)
  O('wedo_mostrar', b => `api.mostrar(${val(b, 'TXT', '""')});`)
  O('wedo_esperar', b => `await api.esperar(${val(b, 'NUM', '1')});`)
  O('wedo_por_siempre', b => `while (api.vivo()) {\n${dentro(b, 'DO')}await api.tick();\n}`)
  O('wedo_repetir', b => `for (let _i = 0; _i < (${val(b, 'NUM', '4')}) && api.vivo(); _i++) {\n${dentro(b, 'DO')}await api.tick();\n}`)
  O('wedo_repetir_hasta', b => `while (api.vivo() && !(${val(b, 'COND', 'false')})) {\n${dentro(b, 'DO')}await api.tick();\n}`)
  O('wedo_esperar_hasta', b => `await api.hasta(() => (${val(b, 'COND', 'false')}));`)
  R('wedo_cerca', b => `api.cerca(${val(b, 'NUM', '5')})`)
  R('wedo_distancia', () => 'api.distancia()')
  R('wedo_inclinado', b => `api.inclinado(${campo(b, 'L')})`)
  R('wedo_tiempo', () => 'api.tiempo()')
  return g
}

const num = (n: number) => ({ shadow: { type: 'math_number', fields: { NUM: n } } })
const txt = (s: string) => ({ shadow: { type: 'text', fields: { TEXT: s } } })

export const TOOLBOX_WEDO = {
  kind: 'categoryToolbox',
  contents: [
    { kind: 'category', name: 'Motor', colour: C_MOTOR, contents: [
      { kind: 'block', type: 'wedo_motor_por', inputs: { NUM: num(2) } },
      { kind: 'block', type: 'wedo_motor_on' },
      { kind: 'block', type: 'wedo_motor_off' },
      { kind: 'block', type: 'wedo_potencia', inputs: { NUM: num(5) } },
      { kind: 'block', type: 'wedo_sentido' },
    ] },
    { kind: 'category', name: 'Luz y sonido', colour: C_LUZ, contents: [
      { kind: 'block', type: 'wedo_luz', fields: { C: '6' } },
      { kind: 'block', type: 'wedo_luz_num', inputs: { NUM: num(9) } },
      { kind: 'block', type: 'wedo_sonido' },
      { kind: 'block', type: 'wedo_nota', inputs: { NUM: num(0.5) } },
      { kind: 'block', type: 'wedo_mostrar', inputs: { TXT: txt('¡Hola!') } },
      { kind: 'block', type: 'text' },
    ] },
    { kind: 'category', name: 'Control', colour: C_CONTROL, contents: [
      { kind: 'block', type: 'wedo_esperar', inputs: { NUM: num(1) } },
      { kind: 'block', type: 'wedo_por_siempre' },
      { kind: 'block', type: 'wedo_repetir', inputs: { NUM: num(3) } },
      { kind: 'block', type: 'wedo_repetir_hasta' },
      { kind: 'block', type: 'wedo_esperar_hasta' },
      { kind: 'block', type: 'controls_if' },
      { kind: 'block', type: 'controls_if', extraState: { hasElse: true } },
    ] },
    { kind: 'category', name: 'Sensores', colour: C_SENSOR, contents: [
      { kind: 'block', type: 'wedo_cerca', inputs: { NUM: num(5) } },
      { kind: 'block', type: 'wedo_distancia' },
      { kind: 'block', type: 'wedo_inclinado' },
      { kind: 'block', type: 'wedo_tiempo' },
    ] },
    { kind: 'category', name: 'Operadores', colour: C_OP, contents: [
      { kind: 'block', type: 'logic_compare' },
      { kind: 'block', type: 'logic_operation' },
      { kind: 'block', type: 'logic_negate' },
      { kind: 'block', type: 'math_number', fields: { NUM: 0 } },
      { kind: 'block', type: 'math_arithmetic', inputs: { A: num(1), B: num(1) } },
    ] },
    { kind: 'category', name: 'Variables', colour: '#FF8C1A', custom: 'VARIABLE' },
  ],
}
