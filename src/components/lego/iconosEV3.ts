/**
 * Bloques por íconos de LEGO EV3. Se convierten al mismo código `api.*` que generan los bloques
 * con texto (ver apiEV3.ts). La potencia se fija con su propio bloque y vale para los siguientes.
 */
import { Hourglass, Repeat, CornerDownLeft, ArrowUp, ArrowDown, CornerUpLeft, CornerUpRight, Gauge, Power, Square, MessageSquare, Radar, Palette, Fingerprint, Play, Cog } from 'lucide-react'
import { COLORES_EV3 } from './bloquesEV3'
import { FIN, REPETIR, convertir, crearIcono, generar, numero, numeroDe, textoDe, type Icono, type KitIconos } from './iconos/nucleo'

const CSS_COLOR: Record<string, string> = { negro: '#0f172a', blanco: '#f8fafc', rojo: '#ef4444', azul: '#2563eb', verde: '#22c55e', amarillo: '#facc15' }
const POTENCIA_INICIAL = 50

export const KIT_EV3: KitIconos = {
  pestanaInicial: 'motor',
  pestanas: [
    { id: 'flujo', nombre: 'Flujo', dibujo: Play, color: ['#2f9be6', '#1f7cc0'] },
    { id: 'motor', nombre: 'Motores', dibujo: Cog, color: ['#10a56b', '#0b8254'] },
    { id: 'pantalla', nombre: 'Pantalla', dibujo: MessageSquare, color: ['#e0457b', '#b83261'] },
    { id: 'sensores', nombre: 'Sensores', dibujo: Radar, color: ['#f2762e', '#cc5b1b'] },
  ],
  defs: [
    { tipo: 'esperar', grupo: 'flujo', nombre: 'Esperar', ayuda: 'Espera unos segundos antes de seguir', inicial: 1, dibujo: Hourglass, editor: { tipo: 'numero', min: 0.1, max: 60, paso: 0.5, unidad: 's' } },
    { tipo: REPETIR, grupo: 'flujo', nombre: 'Repetir', ayuda: 'Repite los bloques que siguen, hasta «Fin». Con ∞ repite por siempre', inicial: 4, dibujo: Repeat, editor: { tipo: 'numero', min: 0, max: 50, paso: 1, unidad: 'veces' } },
    { tipo: FIN, grupo: 'flujo', nombre: 'Fin de repetir', ayuda: 'Hasta aquí llega lo que se repite', inicial: 0, dibujo: CornerDownLeft, editor: null },
    { tipo: 'avanzar', grupo: 'motor', nombre: 'Avanzar', ayuda: 'Avanza derecho estas vueltas de rueda (una vuelta ≈ 17 cm)', inicial: 2, dibujo: ArrowUp, editor: { tipo: 'numero', min: 0.05, max: 50, paso: 0.5, unidad: 'vueltas' } },
    { tipo: 'retroceder', grupo: 'motor', nombre: 'Retroceder', ayuda: 'Va hacia atrás estas vueltas de rueda', inicial: 2, dibujo: ArrowDown, editor: { tipo: 'numero', min: 0.05, max: 50, paso: 0.5, unidad: 'vueltas' } },
    { tipo: 'girar_der', grupo: 'motor', nombre: 'Girar a la derecha', ayuda: 'Gira en su lugar hacia la derecha, en grados', inicial: 90, dibujo: CornerUpRight, editor: { tipo: 'numero', min: 1, max: 720, paso: 15, unidad: '°' } },
    { tipo: 'girar_izq', grupo: 'motor', nombre: 'Girar a la izquierda', ayuda: 'Gira en su lugar hacia la izquierda, en grados', inicial: 90, dibujo: CornerUpLeft, editor: { tipo: 'numero', min: 1, max: 720, paso: 15, unidad: '°' } },
    { tipo: 'potencia', grupo: 'motor', nombre: 'Potencia', ayuda: 'Qué tan rápido van los motores desde aquí: de 5 a 100', inicial: 50, dibujo: Gauge, editor: { tipo: 'numero', min: 5, max: 100, paso: 5, unidad: '' } },
    { tipo: 'encender', grupo: 'motor', nombre: 'Encender', ayuda: 'Enciende los dos motores y sigue con el próximo bloque (úsalo antes de un «Esperar…»)', inicial: 0, dibujo: Power, editor: null },
    { tipo: 'parar', grupo: 'motor', nombre: 'Parar', ayuda: 'Apaga los motores', inicial: 0, dibujo: Square, editor: null },
    { tipo: 'decir', grupo: 'pantalla', nombre: 'Decir', ayuda: 'Muestra un mensaje en la pantalla del ladrillo por 2 segundos', inicial: '¡Hola!', dibujo: MessageSquare, editor: { tipo: 'texto' } },
    { tipo: 'espera_cerca', grupo: 'sensores', nombre: 'Esperar objeto', ayuda: 'Espera hasta que haya algo a esta distancia (o menos), en centímetros', inicial: 15, dibujo: Radar, editor: { tipo: 'numero', min: 1, max: 100, paso: 5, unidad: 'cm' } },
    { tipo: 'espera_color', grupo: 'sensores', nombre: 'Esperar color', ayuda: 'Espera hasta que el sensor de color vea este color en el piso', inicial: 'negro', dibujo: Palette, editor: { tipo: 'opciones', opciones: COLORES_EV3.map(([texto, valor]) => ({ valor, texto })) } },
    { tipo: 'espera_toque', grupo: 'sensores', nombre: 'Esperar toque', ayuda: 'Espera hasta que el sensor táctil se presione', inicial: 0, dibujo: Fingerprint, editor: null },
  ],
  muestra: i => (i.tipo === 'espera_color' ? CSS_COLOR[String(i.valor)] ?? null : null),
}

/** Código que ejecuta el simulador. */
export function codigoIconosEV3(programa: Icono[], pasos = false): string {
  if (!programa.length) return ''
  const cuerpo = generar(programa, i => {
    switch (i.tipo) {
      case 'avanzar': return `await api.avanzar(_pot, "rot", ${numero(i.valor, 2)});`
      case 'retroceder': return `await api.retroceder(_pot, "rot", ${numero(i.valor, 2)});`
      case 'girar_der': return `await api.girar(${Math.abs(numero(i.valor, 90))});`
      case 'girar_izq': return `await api.girar(${-Math.abs(numero(i.valor, 90))});`
      case 'potencia': return `_pot = ${numero(i.valor, POTENCIA_INICIAL)};`
      case 'encender': return 'api.encender(_pot, _pot);'
      case 'parar': return 'api.parar();'
      case 'esperar': return `await api.esperar(${numero(i.valor, 1)});`
      case 'decir': return `await api.decir(${JSON.stringify(String(i.valor))}, 2);`
      case 'espera_cerca': return `await api.hasta(() => api.cerca(${numero(i.valor, 15)}));`
      case 'espera_color': return `await api.hasta(() => api.esColor(${JSON.stringify(String(i.valor))}));`
      case 'espera_toque': return 'await api.hasta(() => api.tactil());'
      default: return null
    }
  }, pasos)
  return `let _pot = ${POTENCIA_INICIAL};\n${cuerpo}`
}

/**
 * De bloques con texto (soluciones de las clases) a íconos. null si usa algo sin equivalente:
 * «si», variables, motores a distinta potencia (tanque), segundos o grados de motor.
 */
const potenciaValida = (p: number) => Number.isInteger(p) && p >= 1 && p <= 100

export function desdeBloquesEV3(programa: unknown): Icono[] | null {
  let pot = POTENCIA_INICIAL
  const conPotencia = (salida: Icono[], p: number) => { if (p !== pot) { salida.push(crearIcono('potencia', p)); pot = p } }
  return convertir(programa, 'ev3_inicio', (b, salida, cadena) => {
    const e = b.inputs || {}, f = b.fields || {}
    const pon = (tipo: string, valor: number | string = 0) => { salida.push(crearIcono(tipo, valor)); return true }
    switch (b.type) {
      case 'ev3_avanzar': case 'ev3_retroceder': {
        const p = numeroDe(e.POT), v = numeroDe(e.VAL)
        if (p === null || v === null || f.MODO !== 'rot' || !potenciaValida(p)) return false
        conPotencia(salida, p)
        return pon(b.type === 'ev3_avanzar' ? 'avanzar' : 'retroceder', v)
      }
      case 'ev3_girar': { const g = numeroDe(e.NUM); return g === null ? false : pon(f.DIR === 'izq' ? 'girar_izq' : 'girar_der', g) }
      case 'ev3_encender': {
        const i = numeroDe(e.POTI), d = numeroDe(e.POTD)
        if (i === null || i !== d || !potenciaValida(i)) return false
        conPotencia(salida, i)
        return pon('encender')
      }
      case 'ev3_parar': return pon('parar')
      case 'ev3_esperar': { const v = numeroDe(e.NUM); return v === null ? false : pon('esperar', v) }
      case 'ev3_decir': { const t = textoDe(e.TXT); return t === null || numeroDe(e.NUM) !== 2 ? false : pon('decir', t) }
      case 'ev3_por_siempre': case 'ev3_repetir': {
        const veces = b.type === 'ev3_por_siempre' ? 0 : numeroDe(e.NUM)
        if (veces === null) return false
        // dentro del grupo la potencia se vuelve a fijar en el primer bloque de motor: así todas las vueltas son iguales
        pot = NaN
        pon(REPETIR, veces); const ok = cadena(e.DO?.block); pon(FIN)
        return ok
      }
      case 'ev3_esperar_hasta': {
        const c = e.COND?.block
        if (c?.type === 'ev3_cerca') { const v = numeroDe(c.inputs?.NUM); return v === null ? false : pon('espera_cerca', v) }
        if (c?.type === 'ev3_es_color') return pon('espera_color', String(c.fields?.C ?? 'negro'))
        if (c?.type === 'ev3_tactil') return pon('espera_toque')
        return false
      }
      default: return false
    }
  })
}
