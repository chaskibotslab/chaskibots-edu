/**
 * Clases del simulador WeDo 2.0, agrupadas en cursos. Cada actividad trae su modelo y su
 * mundo, pistas, la condición de logro y un programa de solución que funciona
 * (se comprueba con `probarWeDo.ts`).
 */
import { PASO, ALTURA_GRUA, LIMITE_MONO, type ModeloId, type MundoWeDo, type WeDoMotor } from './engineWeDo'
import {
  type Programa, programaW, motorPor, motorOn, motorOff, potencia, sentido, luz, luzNum, sonido, nota, mostrar,
  esperar, porSiempre, repetir, esperarHasta, cerca, distancia, inclinado, tiempo, si, no, operar, variable, fijar,
} from './programasWeDo'

export interface ModeloWeDo {
  id: ModeloId
  nombre: string
  emoji: string
  descripcion: string
  /** Qué piezas electrónicas lleva. */
  equipo: string
  sensores: ('movimiento' | 'inclinacion')[]
  motor: boolean
}

export const MODELOS: ModeloWeDo[] = [
  { id: 'milo', nombre: 'Milo, el explorador', emoji: '🚙', descripcion: 'Un vehículo que explora lugares a los que las personas no pueden llegar. El motor mueve sus dos ruedas con un par de engranajes.',
    equipo: 'Smart Hub, motor mediano, engranajes, sensor de movimiento arriba y sensor de inclinación en la mano, como control', sensores: ['movimiento', 'inclinacion'], motor: true },
  { id: 'ventilador', nombre: 'Ventilador', emoji: '🌀', descripcion: 'El motor, en lo alto de una torre, hace girar las aspas. Con el sensor de movimiento se enciende solo cuando alguien se acerca.',
    equipo: 'Smart Hub, motor mediano y sensor de movimiento', sensores: ['movimiento'], motor: true },
  { id: 'compuerta', nombre: 'Compuerta', emoji: '🚧', descripcion: 'La barrera de un canal: el motor la abre y la cierra con un tornillo sin fin para dejar pasar los barcos.',
    equipo: 'Smart Hub, motor mediano, tornillo sin fin, engranaje y sensor de movimiento', sensores: ['movimiento'], motor: true },
  { id: 'alarma', nombre: 'Alarma', emoji: '🚨', descripcion: 'El hub vigila con el sensor de movimiento: avisa con luz y sonido cuando alguien se acerca.',
    equipo: 'Smart Hub y sensor de movimiento (sin motor)', sensores: ['movimiento'], motor: false },
  { id: 'bolido', nombre: 'Bólido de carreras', emoji: '🏎️', descripcion: 'El chasis de Milo con otro par de engranajes: el de 40 dientes del motor mueve al de 8 de las ruedas. Corre cinco veces más rápido que Milo.',
    equipo: 'Smart Hub, motor mediano, engranaje de 40 dientes, engranaje de 8 dientes y sensor de movimiento', sensores: ['movimiento'], motor: true },
  { id: 'condor', nombre: 'Cóndor andino', emoji: '🦅', descripcion: 'Un cóndor que planea en círculos: el tornillo sin fin mueve despacio el brazo que lo lleva. El motor da 24 vueltas por cada vuelta del cóndor.',
    equipo: 'Smart Hub, motor mediano, tornillo sin fin, engranaje de 24 dientes y sensor de movimiento', sensores: ['movimiento'], motor: true },
  { id: 'grua', nombre: 'Grúa con torno', emoji: '🏗️', descripcion: 'El eje del motor enrolla un hilo: girando hacia un lado la carga sube y hacia el otro baja.',
    equipo: 'Smart Hub, motor mediano, eje con dos bujes (el torno), hilo y sensor de movimiento', sensores: ['movimiento'], motor: true },
  { id: 'mono', nombre: 'Mono tamborilero', emoji: '🥁', descripcion: 'Un mono que toca dos tambores: el motor balancea sus brazos como un subibaja y cada punta golpea un tambor. El ritmo lo pone tu programa.',
    equipo: 'Smart Hub, motor mediano, eje, placa redonda con agujero en cruz y sensor de movimiento', sensores: ['movimiento'], motor: true },
]

export interface MisionW {
  id: string
  curso: string
  emoji: string
  titulo: string
  nivel: 'Fácil' | 'Medio' | 'Reto'
  objetivo: string
  pista: string[]
  mundo: MundoWeDo
  /** Segundos que dura lo que pasa en el mundo (visitas): el programa debe seguir vivo hasta entonces. */
  duracion?: number
  logro: (m: WeDoMotor) => boolean
  solucion?: Programa
}

export const CURSOS_W = [
  { id: 'milo', nombre: '1 · Milo se mueve', emoji: '🚙' },
  { id: 'movimiento', nombre: '2 · Sensor de movimiento', emoji: '👋' },
  { id: 'inclinacion', nombre: '3 · Sensor de inclinación', emoji: '📐' },
  { id: 'ventilador', nombre: '4 · Ventilador', emoji: '🌀' },
  { id: 'compuerta', nombre: '5 · Compuerta del canal', emoji: '🚧' },
  { id: 'alarma', nombre: '6 · Alarma', emoji: '🚨' },
  { id: 'bolido', nombre: '7 · Bólido de carreras', emoji: '🏎️' },
  { id: 'condor', nombre: '8 · Cóndor andino', emoji: '🦅' },
  { id: 'grua', nombre: '9 · Grúa con torno', emoji: '🏗️' },
  { id: 'mono', nombre: '10 · Mono tamborilero', emoji: '🥁' },
  { id: 'libre', nombre: 'Modo libre', emoji: '🎨' },
]

const pista = (extra: Partial<MundoWeDo> = {}): MundoWeDo => ({ modelo: 'milo', largo: 120, ...extra })
const PLANTA = 70
/** Milo quedó frenado frente a la planta, sin tocarla. */
const frenteAPlanta = (m: WeDoMotor) => m.quieto() && m.golpes === 0 && m.cmDelante() >= 0.5 && m.cmDelante() <= 9
const nunca = () => false
/** Suma en la memoria de la actividad cuántos pasos lleva y en cuántos acertó; devuelve la proporción de aciertos. */
const proporcion = (m: WeDoMotor, cuenta: boolean, bien: boolean) => {
  if (cuenta) { m.memo.n = (m.memo.n || 0) + 1; if (bien) m.memo.ok = (m.memo.ok || 0) + 1 }
  return m.memo.n ? (m.memo.ok || 0) / m.memo.n : 0
}
/** Hay una mano (o un hub real) dando la distancia, no un visitante de la escena. */
const hayMano = (m: WeDoMotor) => m.mano !== null || m.real.distancia !== null

/** Lleva la cuenta de cuánto tiempo el motor estuvo como debía (encendido solo con alguien cerca). */
const acierto = (m: WeDoMotor) => {
  const debe = m.visitaActual() !== null
  m.memo.total = (m.memo.total || 0) + PASO
  if (debe === m.encendido) m.memo.bien = (m.memo.bien || 0) + PASO
  return (m.memo.bien || 0) / m.memo.total
}

export const MISIONES_W: MisionW[] = [
  // ───────────────────────────── 1 · Milo se mueve
  {
    id: 'milo-avanza', curso: 'milo', emoji: '🚙', titulo: 'Milo avanza', nivel: 'Fácil',
    objetivo: 'Lleva a Milo hasta el círculo verde y detenlo ahí.',
    pista: ['Usa «encender motor por … segundos».', 'A potencia 10 Milo avanza 15 cm cada segundo. La meta está a 30 cm.'],
    mundo: pista({ meta: { x: 30, r: 6 } }),
    logro: m => m.enMeta() && m.quieto(),
    solucion: programaW([motorPor(2)]),
  },
  {
    id: 'milo-despacio', curso: 'milo', emoji: '🐢', titulo: 'Despacito', nivel: 'Fácil',
    objetivo: 'Llega a la meta (a 45 cm) con potencia 5 o menos.',
    pista: ['Pon primero «potencia del motor 5».', 'Con la mitad de potencia va a la mitad de velocidad: necesita el doble de tiempo.'],
    mundo: pista({ meta: { x: 45, r: 6 } }),
    logro: m => m.enMeta() && m.quieto() && Array.from(m.potenciasUsadas).every(p => p <= 5),
    solucion: programaW([potencia(5), motorPor(6)]),
  },
  {
    id: 'milo-ida-vuelta', curso: 'milo', emoji: '↔️', titulo: 'Ida y vuelta', nivel: 'Medio',
    objetivo: 'Avanza al menos 40 cm y regresa al punto de partida.',
    pista: ['Para retroceder cambia el «sentido del motor» antes de encenderlo.', 'Si vas y vuelves el mismo tiempo, llegas al mismo lugar.'],
    mundo: pista({ meta: { x: 0, r: 5 } }),
    logro: m => m.maxX >= 40 && Math.abs(m.x) <= 5 && m.quieto(),
    solucion: programaW([motorPor(3), sentido('otro'), motorPor(3)]),
  },
  {
    id: 'milo-semaforo', curso: 'milo', emoji: '🚦', titulo: 'Semáforo de salida', nivel: 'Medio',
    objetivo: 'Antes de salir, la luz del hub pasa por rojo, amarillo y verde. Con el verde, Milo avanza hasta la meta.',
    pista: ['Usa «luz del hub» y «esperar 1 segundos» entre cada color.', 'Rojo es el 9, amarillo el 7 y verde el 6.'],
    mundo: pista({ meta: { x: 30, r: 6 } }),
    logro: m => m.enMeta() && m.quieto() && [9, 7, 6].every(c => m.lucesUsadas.has(c)) && m.luz === 6,
    solucion: programaW([luz(9), esperar(1), luz(7), esperar(1), luz(6), motorPor(2)]),
  },
  {
    id: 'milo-raya', curso: 'milo', emoji: '🎯', titulo: 'Frena en la raya', nivel: 'Medio',
    objetivo: 'La meta ahora es pequeña y está a 60 cm. Calcula el tiempo exacto para que Milo frene justo encima.',
    pista: ['A potencia 10, Milo avanza 15 cm cada segundo.', '60 dividido para 15 te da los segundos que necesitas.'],
    mundo: pista({ meta: { x: 60, r: 3 } }),
    logro: m => m.enMeta() && m.quieto(),
    solucion: programaW([motorPor(4)]),
  },
  {
    id: 'milo-acelera', curso: 'milo', emoji: '🚀', titulo: 'Acelera poco a poco', nivel: 'Medio',
    objetivo: 'Milo arranca despacio y va cada vez más rápido: usa al menos tres potencias distintas y pasa de los 50 cm.',
    pista: ['Cambia la «potencia del motor» antes de cada «encender motor por».', 'Prueba 3, luego 6 y al final 10, dos segundos cada una.'],
    mundo: pista({ meta: { x: 57, r: 8 } }),
    logro: m => m.potenciasUsadas.size >= 3 && m.x >= 50 && m.quieto(),
    solucion: programaW([potencia(3), motorPor(2), potencia(6), motorPor(2), potencia(10), motorPor(2)]),
  },
  {
    id: 'milo-baile', curso: 'milo', emoji: '💃', titulo: 'El baile de Milo', nivel: 'Medio',
    objetivo: 'Milo baila: adelante, atrás, adelante, atrás. Usa «repetir» para no escribir lo mismo cuatro veces.',
    pista: ['Dentro de «repetir 4 veces»: «encender motor por 1 segundos» y «sentido del motor: cambiar al contrario».'],
    mundo: pista(),
    logro: m => m.cambiosSentido >= 3 && m.tiempoMotor >= 3 && m.quieto(),
    solucion: programaW([repetir(4, motorPor(1), sentido('invertir'))]),
  },
  {
    id: 'milo-arcoiris', curso: 'milo', emoji: '🌈', titulo: 'Arcoíris', nivel: 'Reto',
    objetivo: 'La luz del hub pasa por seis colores distintos, uno tras otro. Hazlo con una variable, no con seis bloques de luz.',
    pista: ['Crea la variable «color» y ponla en 1.', 'Repite 6 veces: «luz del hub número (color)», esperar medio segundo y sumarle 1 a «color».'],
    mundo: pista(),
    logro: m => m.lucesUsadas.size >= 6,
    solucion: programaW([fijar('color', 1), repetir(6, luzNum(variable('color')), esperar(0.5), fijar('color', operar(variable('color'), 'ADD', 1)))], ['color']),
  },
  {
    id: 'milo-melodia', curso: 'milo', emoji: '🎵', titulo: 'La melodía de Milo', nivel: 'Fácil',
    objetivo: 'Milo canta antes de salir: toca al menos cuatro notas seguidas y luego avanza hasta la meta.',
    pista: ['Usa «tocar nota … por … segundos», una debajo de otra: do, re, mi, fa.', 'Al final, «encender motor por 2 segundos».'],
    mundo: pista({ meta: { x: 30, r: 6 } }),
    logro: m => m.sonidos >= 4 && m.enMeta() && m.quieto(),
    solucion: programaW([nota('do', 0.4), nota('re', 0.4), nota('mi', 0.4), nota('fa', 0.4), motorPor(2)]),
  },

  // ───────────────────────────── 2 · Sensor de movimiento
  {
    id: 'mov-planta', curso: 'movimiento', emoji: '🌱', titulo: 'Milo encuentra la planta', nivel: 'Fácil',
    objetivo: 'Avanza hasta la planta y frena antes de tocarla. No sabes a qué distancia está: usa el sensor.',
    pista: ['Enciende el motor y luego «esperar hasta» que haya algo a menos de 3 del sensor.', 'Después de la espera, apaga el motor.'],
    mundo: pista({ objetos: [{ x: PLANTA, tipo: 'planta' }] }),
    logro: frenteAPlanta,
    solucion: programaW([motorOn(), esperarHasta(cerca(3)), motorOff()]),
  },
  {
    id: 'mov-aviso', curso: 'movimiento', emoji: '📣', titulo: 'Aviso de hallazgo', nivel: 'Medio',
    objetivo: 'Cuando Milo encuentre la planta, que frene, ponga la luz verde y toque un sonido.',
    pista: ['Es el programa anterior con dos bloques más al final.', 'La luz verde es la número 6.'],
    mundo: pista({ objetos: [{ x: 85, tipo: 'planta' }] }),
    logro: m => frenteAPlanta(m) && m.luz === 6 && m.sonidos >= 1,
    solucion: programaW([motorOn(), esperarHasta(cerca(3)), motorOff(), luz(6), sonido('acierto')]),
  },
  {
    id: 'mov-regreso', curso: 'movimiento', emoji: '🔁', titulo: 'Muestra y regreso', nivel: 'Reto',
    objetivo: 'Milo va hasta la planta, toca un sonido y regresa a la base. Debe volver justo al punto de partida.',
    pista: ['Guarda en una variable los «segundos desde el inicio» en el momento de frenar.', 'Para volver, cambia el sentido y enciende el motor por ese mismo tiempo.'],
    mundo: pista({ objetos: [{ x: PLANTA, tipo: 'planta' }], meta: { x: 0, r: 5 } }),
    logro: m => m.maxX >= PLANTA - 20 && m.golpes === 0 && Math.abs(m.x) <= 5 && m.quieto() && m.sonidos >= 1,
    solucion: programaW([
      motorOn(), esperarHasta(cerca(3)), motorOff(), fijar('t', tiempo()),
      sonido('acierto'), sentido('otro'), motorPor(variable('t')),
    ], ['t']),
  },
  {
    id: 'mov-freno-suave', curso: 'movimiento', emoji: '🪶', titulo: 'Frenado suave', nivel: 'Reto',
    objetivo: 'Milo va rápido, pero cuando la planta ya está cerca baja la velocidad y se detiene con cuidado, sin tocarla.',
    pista: ['Enciende el motor y espera hasta que haya algo a menos de 6.', 'Ahí baja la potencia a 4, espera hasta que esté a menos de 2 y apaga el motor.'],
    mundo: pista({ objetos: [{ x: 80, tipo: 'planta' }] }),
    logro: m => frenteAPlanta(m) && m.potenciasUsadas.size >= 2 && Array.from(m.potenciasUsadas).some(p => p <= 5),
    solucion: programaW([motorOn(), esperarHasta(cerca(6)), potencia(4), esperarHasta(cerca(2)), motorOff()]),
  },
  {
    id: 'mov-medidor', curso: 'movimiento', emoji: '📏', titulo: 'Medidor de distancia', nivel: 'Medio',
    objetivo: 'Muestra en la pantalla, todo el tiempo, el número que da el sensor. Luego mueve el control «Mano» y mira cómo cambia: debe mostrar al menos tres números distintos.',
    pista: ['Dentro de «por siempre»: «mostrar en pantalla» con el bloque redondo «sensor de movimiento (0 a 10)».', 'Después de pulsar Ejecutar, mueve el control «Mano frente al sensor».'],
    mundo: { modelo: 'alarma', guion: [{ t: 1, mano: 8 }, { t: 3, mano: 3 }, { t: 5, mano: null }] },
    logro: m => {
      const d = String(m.distancia())
      const vistos: string[] = m.memo.vistos || (m.memo.vistos = [])
      if (m.pantalla === d && !vistos.includes(d)) vistos.push(d)
      return vistos.length >= 3
    },
    solucion: programaW([porSiempre(mostrar(distancia()))]),
  },

  // ───────────────────────────── 3 · Sensor de inclinación
  {
    id: 'inc-control', curso: 'inclinacion', emoji: '🎮', titulo: 'Control remoto', nivel: 'Medio',
    objetivo: 'Maneja a Milo con el sensor de inclinación: hacia arriba avanza, hacia abajo retrocede y sin inclinar se detiene. Llévalo a la meta.',
    pista: ['Dentro de «por siempre» pon un «si … si no».', 'Inclina el sensor con los botones de flechas que están bajo la escena: mantenlos presionados.'],
    mundo: pista({ meta: { x: 60, r: 6 }, guion: [{ t: 0.5, inclinacion: 'arriba' }, { t: 4.5, inclinacion: 'ninguna' }] }),
    logro: m => m.enMeta() && m.quieto() && m.tiempo > 1,
    solucion: programaW([porSiempre(si([
      [inclinado('arriba'), [sentido('uno'), motorOn()]],
      [inclinado('abajo'), [sentido('otro'), motorOn()]],
    ], [motorOff()]))]),
  },
  {
    id: 'inc-saludo', curso: 'inclinacion', emoji: '👋', titulo: 'Sacude para saludar', nivel: 'Fácil',
    objetivo: 'Cuando sacudas el sensor, el hub saluda: cambia la luz y toca un sonido. Antes de eso debe estar en silencio.',
    pista: ['«esperar hasta» que el sensor esté «sacudido».', 'Sacude con el botón «Sacudir» bajo la escena.'],
    mundo: pista({ guion: [{ t: 2, inclinacion: 'sacudir' }, { t: 3, inclinacion: 'ninguna' }] }),
    logro: m => {
      if (m.inclinacion() === 'sacudir' && m.memo.antes === undefined) m.memo.antes = m.sonidos
      return m.memo.antes === 0 && m.sonidos >= 1
    },
    solucion: programaW([esperarHasta(inclinado('sacudir')), luz(1), sonido('robot')]),
  },
  {
    id: 'inc-colores', curso: 'inclinacion', emoji: '🎨', titulo: 'Colores con la mano', nivel: 'Medio',
    objetivo: 'Cada inclinación enciende un color: arriba verde, abajo rojo, izquierda morado y derecha amarillo. Prueba las cuatro.',
    pista: ['Dentro de «por siempre», un «si» con cuatro casos (pulsa el engranaje del bloque «si» para agregar «si no, si»).', 'Verde es 6, rojo 9, morado 2 y amarillo 7.'],
    mundo: pista({ guion: [{ t: 1, inclinacion: 'arriba' }, { t: 2.5, inclinacion: 'abajo' }, { t: 4, inclinacion: 'izquierda' }, { t: 5.5, inclinacion: 'derecha' }, { t: 7, inclinacion: 'ninguna' }] }),
    logro: m => {
      const mapa: Record<string, number> = { arriba: 6, abajo: 9, izquierda: 2, derecha: 7 }
      const lado = m.inclinacion()
      if (mapa[lado] === m.luz) m.memo[lado] = true
      return !!(m.memo.arriba && m.memo.abajo && m.memo.izquierda && m.memo.derecha)
    },
    solucion: programaW([porSiempre(si([
      [inclinado('arriba'), [luz(6)]], [inclinado('abajo'), [luz(9)]], [inclinado('izquierda'), [luz(2)]], [inclinado('derecha'), [luz(7)]],
    ]))]),
  },
  {
    id: 'inc-cuenta', curso: 'inclinacion', emoji: '🔢', titulo: 'Cuenta las sacudidas', nivel: 'Reto',
    objetivo: 'Sacude el sensor tres veces. El programa debe contarlas y mostrar el número en la pantalla.',
    pista: ['Variable «veces» en 0.', 'Repite 3 veces: esperar hasta «sacudido», sumar 1, mostrar, y esperar hasta que ya NO esté sacudido.'],
    mundo: pista({ guion: [{ t: 1, inclinacion: 'sacudir' }, { t: 1.6, inclinacion: 'ninguna' }, { t: 3, inclinacion: 'sacudir' }, { t: 3.6, inclinacion: 'ninguna' }, { t: 5, inclinacion: 'sacudir' }, { t: 5.6, inclinacion: 'ninguna' }] }),
    logro: m => {
      const ahora = m.inclinacion() === 'sacudir'
      if (ahora && !m.memo.antes) m.memo.sacudidas = (m.memo.sacudidas || 0) + 1
      m.memo.antes = ahora
      return m.memo.sacudidas >= 3 && m.pantalla === '3'
    },
    solucion: programaW([
      fijar('veces', 0), mostrar(variable('veces')),
      repetir(3, esperarHasta(inclinado('sacudir')), fijar('veces', operar(variable('veces'), 'ADD', 1)), mostrar(variable('veces')), esperarHasta(no(inclinado('sacudir')))),
      esperar(1),
    ], ['veces']),
  },

  // ───────────────────────────── 4 · Ventilador
  {
    id: 'ven-enciende', curso: 'ventilador', emoji: '🌀', titulo: 'Enciende el ventilador', nivel: 'Fácil',
    objetivo: 'Haz girar las aspas 3 segundos y que se detengan solas.',
    pista: ['Un solo bloque: «encender motor por 3 segundos».'],
    mundo: { modelo: 'ventilador' },
    logro: m => m.tiempoMotor >= 2.9 && m.quieto(),
    solucion: programaW([motorPor(3)]),
  },
  {
    id: 'ven-velocidades', curso: 'ventilador', emoji: '🎚️', titulo: 'Tres velocidades', nivel: 'Medio',
    objetivo: 'El ventilador gira en tres velocidades distintas, una tras otra, y luego se apaga.',
    pista: ['Cambia la «potencia del motor» antes de cada «encender motor por».', 'Prueba con 3, 6 y 10.'],
    mundo: { modelo: 'ventilador' },
    logro: m => m.potenciasUsadas.size >= 3 && m.tiempoMotor >= 3 && m.quieto(),
    solucion: programaW([potencia(3), motorPor(2), potencia(6), motorPor(2), potencia(10), motorPor(2)]),
  },
  {
    id: 'ven-automatico', curso: 'ventilador', emoji: '🙋', titulo: 'Ventilador automático', nivel: 'Reto',
    objetivo: 'El ventilador se enciende solo cuando alguien se acerca y se apaga cuando se va. Van a pasar dos personas: espera a las dos.',
    pista: ['Dentro de «por siempre»: si hay algo a menos de 5 del sensor, enciende el motor; si no, apágalo.'],
    mundo: { modelo: 'ventilador', visitas: [{ llega: 3, sale: 7 }, { llega: 11, sale: 15 }] },
    duracion: 17,
    logro: m => { const p = acierto(m); return m.tiempo >= 17 && p >= 0.85 },
    solucion: programaW([porSiempre(si([[cerca(5), [motorOn()]]], [motorOff()]))]),
  },
  {
    id: 'ven-oscila', curso: 'ventilador', emoji: '🔃', titulo: 'Gira para los dos lados', nivel: 'Medio',
    objetivo: 'Las aspas giran un segundo hacia un lado y un segundo hacia el otro, cuatro veces en total.',
    pista: ['«repetir 4 veces»: encender el motor por 1 segundo y cambiar el sentido al contrario.'],
    mundo: { modelo: 'ventilador' },
    logro: m => m.cambiosSentido >= 3 && m.tiempoMotor >= 3 && m.quieto(),
    solucion: programaW([repetir(4, motorPor(1), sentido('invertir'))]),
  },
  {
    id: 'ven-temporizador', curso: 'ventilador', emoji: '⏲️', titulo: 'Ventilador con temporizador', nivel: 'Medio',
    objetivo: 'Cuando alguien se acerca, el ventilador se enciende 5 segundos y se apaga solo, aunque la persona ya se haya ido. Antes de eso debe estar apagado.',
    pista: ['«esperar hasta» que haya algo a menos de 5 del sensor.', 'Luego un solo bloque: «encender motor por 5 segundos».'],
    mundo: { modelo: 'ventilador', visitas: [{ llega: 3, sale: 5 }] },
    duracion: 9.2,
    logro: m => {
      if (m.encendido && m.memo.inicio === undefined) m.memo.inicio = m.tiempo
      return m.tiempo >= 9 && m.memo.inicio >= 2.5 && m.tiempoMotor >= 4.7 && m.tiempoMotor <= 5.4 && m.quieto()
    },
    solucion: programaW([esperarHasta(cerca(5)), motorPor(5)]),
  },
  {
    id: 'ven-distancia', curso: 'ventilador', emoji: '🌬️', titulo: 'Más cerca, más viento', nivel: 'Reto',
    objetivo: 'El ventilador gira más rápido cuanto más cerca está la mano: la potencia debe ser 10 menos lo que mide el sensor. Mueve el control «Mano» a tres distancias distintas.',
    pista: ['Dentro de «por siempre»: «potencia del motor» con una resta (10 − sensor de movimiento) y luego «encender motor».', 'Tras pulsar Ejecutar, deja la mano un par de segundos en cada distancia.'],
    mundo: { modelo: 'ventilador', guion: [{ t: 1, mano: 8 }, { t: 3, mano: 5 }, { t: 5, mano: 2 }, { t: 7, mano: null }] },
    logro: m => {
      const p = proporcion(m, hayMano(m), m.potencia === 10 - m.distancia())
      return m.tiempo >= 8 && m.potenciasUsadas.size >= 3 && p >= 0.8
    },
    solucion: programaW([porSiempre(potencia(operar(10, 'MINUS', distancia())), motorOn())]),
  },

  // ───────────────────────────── 5 · Compuerta
  {
    id: 'com-abre', curso: 'compuerta', emoji: '🚧', titulo: 'Abre y cierra', nivel: 'Fácil',
    objetivo: 'Abre la barrera del todo, espera un segundo y ciérrala por completo.',
    pista: ['La barrera tarda poco más de 2 segundos en abrirse a potencia 10: el tornillo sin fin la mueve despacio.', 'Para cerrarla, cambia el sentido del motor.'],
    mundo: { modelo: 'compuerta' },
    logro: m => m.maxApertura >= 95 && m.apertura <= 5 && m.quieto(),
    solucion: programaW([motorPor(2.5), esperar(1), sentido('otro'), motorPor(2.5)]),
  },
  {
    id: 'com-automatica', curso: 'compuerta', emoji: '⛵', titulo: 'Compuerta automática', nivel: 'Reto',
    objetivo: 'Vienen dos barcos. La barrera debe abrirse cuando el sensor ve llegar un barco y cerrarse cuando ya pasó. Si el barco la encuentra cerrada, se queda frenado y no pasa.',
    pista: ['«esperar hasta» que haya algo cerca → abrir. «esperar hasta» que NO haya nada cerca → cerrar.', 'Repite todo 2 veces, una por cada barco.'],
    mundo: { modelo: 'compuerta', visitas: [{ llega: 4, sale: 9 }, { llega: 14, sale: 19 }] },
    duracion: 22.5,
    logro: m => {
      const v = m.visitaActual()
      // el barco cruza bajo la compuerta desde 3 s después de llegar hasta 1 s antes de irse
      if (v && m.tiempo >= v.llega + 3 && m.tiempo <= v.sale - 1 && m.apertura < 80) m.memo.choque = true
      if (m.tiempo > 9.5 && m.tiempo < 13.5 && m.apertura <= 10) m.memo.cerroEntre = true
      return m.tiempo >= 22.5 && !m.memo.choque && !!m.memo.cerroEntre && m.apertura <= 10
    },
    solucion: programaW([repetir(2,
      esperarHasta(cerca(5)), sentido('uno'), motorPor(2.5),
      esperarHasta(no(cerca(5))), sentido('otro'), motorPor(2.5),
    )]),
  },
  {
    id: 'com-mitad', curso: 'compuerta', emoji: '↗️', titulo: 'Solo hasta la mitad', nivel: 'Medio',
    objetivo: 'Abre la barrera solo hasta la mitad y déjala ahí. Si te pasas, reinicia y prueba con menos tiempo.',
    pista: ['Abrirla del todo toma unos 2,2 segundos a potencia 10.', 'Puedes escribir decimales: 1.1 segundos.'],
    mundo: { modelo: 'compuerta' },
    logro: m => m.quieto() && m.tiempoMotor > 0.5 && m.apertura >= 42 && m.apertura <= 58 && m.maxApertura <= 60,
    solucion: programaW([motorPor(1.1)]),
  },
  {
    id: 'com-aviso', curso: 'compuerta', emoji: '🔔', titulo: 'Barrera con aviso', nivel: 'Medio',
    objetivo: 'Antes de moverse, la barrera avisa: suena una campana y la luz se pone roja. Se abre del todo y, ya abierta, la luz pasa a verde.',
    pista: ['El orden importa: sonido, luz roja (9), abrir, luz verde (6).'],
    mundo: { modelo: 'compuerta' },
    logro: m => m.maxApertura >= 95 && m.sonidos >= 1 && m.lucesUsadas.has(9) && m.luz === 6 && m.quieto(),
    solucion: programaW([sonido('campana'), luz(9), motorPor(2.5), luz(6)]),
  },
  {
    id: 'com-tres', curso: 'compuerta', emoji: '🚢', titulo: 'Día de mucho tráfico', nivel: 'Reto',
    objetivo: 'Hoy pasan tres barcos. La barrera se abre para cada uno y se cierra cuando ya pasó; la luz está verde con la barrera abierta y roja con la barrera cerrada.',
    pista: ['Es la compuerta automática, repetida 3 veces, con un bloque de luz después de abrir y otro después de cerrar.'],
    mundo: { modelo: 'compuerta', visitas: [{ llega: 4, sale: 9 }, { llega: 14, sale: 19 }, { llega: 24, sale: 29 }] },
    duracion: 32.5,
    logro: m => {
      const v = m.visitaActual()
      if (v && m.tiempo >= v.llega + 3 && m.tiempo <= v.sale - 1) { if (m.apertura < 80) m.memo.choque = true; if (m.luz === 6) m.memo.verde = true }
      for (const [i, t] of [[0, 9.5], [1, 19.5]]) if (m.tiempo > t && m.tiempo < t + 4 && m.apertura <= 10) { m.memo['cerro' + i] = true; if (m.luz === 9) m.memo.rojo = true }
      return m.tiempo >= 32.5 && !m.memo.choque && !!m.memo.cerro0 && !!m.memo.cerro1 && !!m.memo.verde && !!m.memo.rojo && m.apertura <= 10
    },
    solucion: programaW([luz(9), repetir(3,
      esperarHasta(cerca(5)), sentido('uno'), motorPor(2.5), luz(6),
      esperarHasta(no(cerca(5))), sentido('otro'), motorPor(2.5), luz(9),
    )]),
  },

  // ───────────────────────────── 6 · Alarma
  {
    id: 'ala-alarma', curso: 'alarma', emoji: '🚨', titulo: 'Alarma', nivel: 'Medio',
    objetivo: 'Mientras nadie se acerca, luz verde. Cuando alguien se acerca: luz roja y sirena. Van a venir dos visitantes.',
    pista: ['Dentro de «por siempre» un «si … si no» con el sensor de movimiento.', 'Rojo es el 9 y verde el 6.'],
    mundo: { modelo: 'alarma', visitas: [{ llega: 3, sale: 6 }, { llega: 10, sale: 13 }] },
    duracion: 14.5,
    logro: m => {
      const n = (m.mundo.visitas || []).findIndex(v => m.tiempo >= v.llega && m.tiempo < v.sale)
      if (m.sonidos > (m.memo.oidos || 0)) {
        m.memo.oidos = m.sonidos
        if (m.cmVisita() >= 29) m.memo.falsa = true
        else if (n >= 0) m.memo['v' + n] = true
      }
      if (n >= 0 && m.luz === 9) m.memo['r' + n] = true
      return m.tiempo >= 14.5 && !m.memo.falsa && m.memo.v0 && m.memo.v1 && m.memo.r0 && m.memo.r1 && m.luz === 6
    },
    solucion: programaW([porSiempre(si([[cerca(5), [luz(9), sonido('sirena')]]], [luz(6)]))]),
  },
  {
    id: 'ala-contador', curso: 'alarma', emoji: '🔢', titulo: 'Contador de visitas', nivel: 'Reto',
    objetivo: 'Cuenta cuántas personas pasan frente al sensor y muéstralo en la pantalla. Van a pasar 3.',
    pista: ['Crea una variable «visitas» que empiece en 0.', 'Suma 1 cuando alguien llega y espera a que se vaya antes de contar otra vez.'],
    mundo: { modelo: 'alarma', visitas: [{ llega: 2, sale: 4 }, { llega: 6, sale: 8 }, { llega: 10, sale: 12 }] },
    duracion: 13,
    logro: m => m.tiempo >= 13 && m.pantalla === '3',
    solucion: programaW([
      fijar('visitas', 0), mostrar(variable('visitas')),
      repetir(3,
        esperarHasta(cerca(5)), fijar('visitas', operar(variable('visitas'), 'ADD', 1)), mostrar(variable('visitas')), sonido('pitido'),
        esperarHasta(no(cerca(5))),
      ),
      esperar(2),
    ], ['visitas']),
  },
  {
    id: 'ala-semaforo', curso: 'alarma', emoji: '🚦', titulo: 'Semáforo', nivel: 'Fácil',
    objetivo: 'Convierte el hub en un semáforo: verde, amarillo, rojo… y otra vez verde, amarillo, rojo.',
    pista: ['«repetir 2 veces»: luz verde (6) y esperar, luz amarilla (7) y esperar, luz roja (9) y esperar.'],
    mundo: { modelo: 'alarma' },
    logro: m => {
      const orden: number[] = m.memo.orden || (m.memo.orden = [])
      if (orden[orden.length - 1] !== m.luz) orden.push(m.luz)
      return orden.join(',').includes('6,7,9,6,7,9')
    },
    solucion: programaW([repetir(2, luz(6), esperar(2), luz(7), esperar(1), luz(9), esperar(2))]),
  },
  {
    id: 'ala-distancia', curso: 'alarma', emoji: '📡', titulo: 'Alarma de tres niveles', nivel: 'Reto',
    objetivo: 'La luz avisa qué tan cerca está la mano: verde si está lejos (más de 6), amarilla si está a media distancia y roja si está muy cerca (2 o menos). Mueve el control «Mano» para probar los tres niveles.',
    pista: ['Un «si» con dos casos y un «si no»: primero pregunta por lo más cerca (menos de 2), luego por menos de 6.', 'Tras pulsar Ejecutar, deja la mano un par de segundos en cada nivel.'],
    mundo: { modelo: 'alarma', guion: [{ t: 1, mano: 9 }, { t: 3, mano: 5 }, { t: 5, mano: 1 }, { t: 7, mano: null }] },
    logro: m => {
      const d = m.distancia()
      const debe = d <= 2 ? 9 : d <= 6 ? 7 : 6
      if (m.luz === debe) m.memo['c' + debe] = true
      const p = proporcion(m, m.tiempo > 0.5, m.luz === debe)
      return m.tiempo >= 8 && p >= 0.85 && !!m.memo.c9 && !!m.memo.c7 && !!m.memo.c6
    },
    solucion: programaW([porSiempre(si([[cerca(2), [luz(9)]], [cerca(6), [luz(7)]]], [luz(6)]))]),
  },

  // ───────────────────────────── 7 · Bólido de carreras
  {
    id: 'bol-arranca', curso: 'bolido', emoji: '🏁', titulo: 'A toda velocidad', nivel: 'Fácil',
    objetivo: 'Lleva el bólido hasta el círculo verde, a 150 cm, y detenlo ahí.',
    pista: ['Sus ruedas giran 5 veces por cada vuelta del motor: a potencia 10 corre 75 cm cada segundo (Milo solo 15).', 'Usa «encender motor por … segundos»: 150 ÷ 75 = 2.'],
    mundo: { modelo: 'bolido', largo: 320, meta: { x: 150, r: 8 } },
    logro: m => m.enMeta() && m.quieto(),
    solucion: programaW([motorPor(2)]),
  },
  {
    id: 'bol-despacio', curso: 'bolido', emoji: '🐢', titulo: 'Con cuidado', nivel: 'Medio',
    objetivo: 'La meta está cerca, a 60 cm. Llega despacio, con potencia 3 o menos, y detente dentro del círculo.',
    pista: ['Pon primero «potencia del motor 2»: así corre 15 cm por segundo.', '60 ÷ 15 = 4 segundos.'],
    mundo: { modelo: 'bolido', largo: 320, meta: { x: 60, r: 6 } },
    logro: m => m.enMeta() && m.quieto() && m.potenciasUsadas.size > 0 && [...m.potenciasUsadas].every(p => p <= 3),
    solucion: programaW([potencia(2), motorPor(4)]),
  },
  {
    id: 'bol-frena', curso: 'bolido', emoji: '🧱', titulo: 'Frena antes del muro', nivel: 'Medio',
    objetivo: 'Hay un muro a 2 metros. Avanza y frena solo, sin tocarlo, a menos de 9 cm.',
    pista: ['Enciende el motor (sin tiempo) y «espera hasta» que haya algo a menos de 5 del sensor.', 'Luego apaga el motor. Con potencia 6 tendrás tiempo de frenar.'],
    mundo: { modelo: 'bolido', largo: 320, objetos: [{ x: 200, tipo: 'muro' }] },
    logro: frenteAPlanta,
    solucion: programaW([potencia(6), motorOn(), esperarHasta(cerca(5)), motorOff()]),
  },
  {
    id: 'bol-ida-vuelta', curso: 'bolido', emoji: '🔁', titulo: 'Ida y vuelta', nivel: 'Reto',
    objetivo: 'Corre hasta la marca de 150 cm y regresa al punto de partida.',
    pista: ['Avanza 2 segundos, cambia el sentido del motor «al contrario» y avanza otros 2 segundos.'],
    mundo: { modelo: 'bolido', largo: 320, meta: { x: 0, r: 8 } },
    logro: m => m.maxX >= 142 && m.enMeta() && m.quieto(),
    solucion: programaW([motorPor(2), sentido('invertir'), motorPor(2)]),
  },

  // ───────────────────────────── 8 · Cóndor andino
  {
    id: 'con-media', curso: 'condor', emoji: '🦅', titulo: 'Media vuelta', nivel: 'Fácil',
    objetivo: 'Haz que el cóndor planee media vuelta (180°) y se detenga.',
    pista: ['El tornillo sin fin lo hace lento: a potencia 10 el cóndor tarda 9,6 segundos en dar una vuelta entera.', 'Media vuelta es la mitad de ese tiempo.'],
    mundo: { modelo: 'condor' },
    logro: m => m.quieto() && Math.abs(Math.abs(m.gradosBrazo()) - 180) <= 12,
    solucion: programaW([motorPor(4.8)]),
  },
  {
    id: 'con-vuelta', curso: 'condor', emoji: '⭕', titulo: 'Una vuelta completa', nivel: 'Medio',
    objetivo: 'El cóndor da una vuelta completa y se posa justo donde empezó.',
    pista: ['El motor da 24 vueltas por cada vuelta del cóndor.', 'A potencia 10 son 9,6 segundos.'],
    mundo: { modelo: 'condor' },
    logro: m => m.quieto() && Math.abs(Math.abs(m.gradosBrazo()) - 360) <= 12,
    solucion: programaW([motorPor(9.6)]),
  },
  {
    id: 'con-vaiven', curso: 'condor', emoji: '↔️', titulo: 'Va y regresa', nivel: 'Medio',
    objetivo: 'El cóndor planea un cuarto de vuelta hacia un lado y regresa a su sitio.',
    pista: ['Un cuarto de vuelta son 2,4 segundos a potencia 10.', 'Cambia el sentido del motor «al contrario» para volver.'],
    mundo: { modelo: 'condor' },
    logro: m => {
      m.memo.max = Math.max(m.memo.max || 0, Math.abs(m.gradosBrazo()))
      return m.quieto() && m.memo.max >= 80 && Math.abs(m.gradosBrazo()) <= 10
    },
    solucion: programaW([motorPor(2.4), sentido('invertir'), motorPor(2.4)]),
  },
  {
    id: 'con-nido', curso: 'condor', emoji: '🥚', titulo: 'Guardián del nido', nivel: 'Reto',
    objetivo: 'El cóndor vuela solo mientras alguien está cerca del nido y se posa cuando se va. Van a pasar dos personas: espera a las dos.',
    pista: ['Dentro de «por siempre»: si hay algo a menos de 5 del sensor, enciende el motor; si no, apágalo.'],
    mundo: { modelo: 'condor', visitas: [{ llega: 3, sale: 7 }, { llega: 11, sale: 15 }] },
    duracion: 17,
    logro: m => { const p = acierto(m); return m.tiempo >= 17 && p >= 0.85 },
    solucion: programaW([porSiempre(si([[cerca(5), [motorOn()]]], [motorOff()]))]),
  },

  // ───────────────────────────── 9 · Grúa con torno
  {
    id: 'gru-sube', curso: 'grua', emoji: '⬆️', titulo: 'Sube la carga', nivel: 'Fácil',
    objetivo: 'Enrolla el hilo hasta que la carga llegue arriba y apaga el motor.',
    pista: ['Baja la potencia a 5 para que suba despacio.', 'Con potencia 5 tarda 2 segundos en llegar arriba.'],
    mundo: { modelo: 'grua' },
    logro: m => m.quieto() && m.altura >= ALTURA_GRUA - 0.3,
    solucion: programaW([potencia(5), motorPor(2)]),
  },
  {
    id: 'gru-sube-baja', curso: 'grua', emoji: '↕️', titulo: 'Sube, espera y baja', nivel: 'Medio',
    objetivo: 'Sube la carga hasta arriba, espera 2 segundos y bájala de nuevo hasta el piso.',
    pista: ['Para bajar, cambia el sentido del motor «al contrario»: el hilo se desenrolla.'],
    mundo: { modelo: 'grua' },
    logro: m => m.quieto() && m.maxAltura >= ALTURA_GRUA - 0.3 && m.altura <= 0.2 && m.cambiosSentido >= 1,
    solucion: programaW([potencia(5), motorPor(2), esperar(2), sentido('invertir'), motorPor(2)]),
  },
  {
    id: 'gru-media', curso: 'grua', emoji: '🎯', titulo: 'A media altura', nivel: 'Medio',
    objetivo: 'Deja la carga colgando a media altura: ni en el piso ni arriba del todo.',
    pista: ['Con potencia 2 sube poco más de 1 cm por segundo.', 'Prueba con distintos tiempos hasta dejarla en el medio.'],
    mundo: { modelo: 'grua' },
    logro: m => m.quieto() && m.tiempoMotor > 0.5 && m.altura >= ALTURA_GRUA * 0.4 && m.altura <= ALTURA_GRUA * 0.6,
    solucion: programaW([potencia(2), motorPor(2.4)]),
  },
  {
    id: 'gru-entrega', curso: 'grua', emoji: '📦', titulo: 'Entrega automática', nivel: 'Reto',
    objetivo: 'Sube la carga y déjala arriba. Cuando alguien llegue a recogerla, bájala sola hasta el piso.',
    pista: ['Primero súbela (potencia 5, 2 segundos).', '«Espera hasta» que haya algo a menos de 5 del sensor, cambia el sentido y bájala.'],
    mundo: { modelo: 'grua', visitas: [{ llega: 5, sale: 11 }] },
    duracion: 12,
    logro: m => {
      if (m.tiempo < 3.9 && m.altura >= ALTURA_GRUA - 0.3 && m.quieto()) m.memo.arriba = true
      if (m.tiempo < 3.9 && m.memo.arriba && m.altura < ALTURA_GRUA - 0.3) m.memo.arriba = false
      return !!m.memo.arriba && m.visitaActual() !== null && m.altura <= 0.2 && m.quieto()
    },
    solucion: programaW([potencia(5), motorPor(2), esperarHasta(cerca(5)), sentido('invertir'), motorPor(2)]),
  },

  // ───────────────────────────── 10 · Mono tamborilero
  {
    id: 'mono-golpe', curso: 'mono', emoji: '🥁', titulo: 'El primer golpe', nivel: 'Fácil',
    objetivo: 'Haz que el mono baje un brazo y golpee un tambor.',
    pista: ['Los brazos van directo en el eje del motor: basta encenderlo un instante.', 'Prueba «encender motor por 0.3 segundos».'],
    mundo: { modelo: 'mono' },
    logro: m => m.quieto() && m.golpes >= 1,
    solucion: programaW([motorPor(0.3)]),
  },
  {
    id: 'mono-dos', curso: 'mono', emoji: '↔️', titulo: 'Los dos tambores', nivel: 'Fácil',
    objetivo: 'Toca un tambor y después el otro.',
    pista: ['El motor gira hacia un lado y baja un brazo. Para bajar el otro tiene que girar al revés.', 'Usa «sentido del motor: cambiar al contrario» entre los dos golpes.'],
    mundo: { modelo: 'mono' },
    logro: m => m.quieto() && m.golpesLado[0] >= 1 && m.golpesLado[1] >= 1,
    solucion: programaW([motorPor(0.3), esperar(0.3), sentido('invertir'), motorPor(0.3)]),
  },
  {
    id: 'mono-ritmo', curso: 'mono', emoji: '🔁', titulo: 'Ritmo de ocho golpes', nivel: 'Medio',
    objetivo: 'El mono da ocho golpes seguidos, alternando un tambor y el otro.',
    pista: ['Un golpe es: encender el motor un instante y cambiar el sentido.', 'Mete esos dos bloques dentro de «repetir 8 veces».'],
    mundo: { modelo: 'mono' },
    logro: m => m.quieto() && m.golpes >= 8 && m.golpesLado[0] >= 4 && m.golpesLado[1] >= 4,
    solucion: programaW([repetir(8, motorPor(0.3), sentido('invertir'))]),
  },
  {
    id: 'mono-tempo', curso: 'mono', emoji: '⏱', titulo: 'Lento y después rápido', nivel: 'Medio',
    objetivo: 'Primero cuatro golpes lentos (casi un segundo entre cada uno) y después cuatro rápidos (menos de medio segundo).',
    pista: ['La velocidad del ritmo la pone la espera entre golpe y golpe, no la potencia.', 'Usa dos «repetir»: uno con «esperar 0.8 segundos» y otro con «esperar 0.1 segundos».'],
    mundo: { modelo: 'mono' },
    logro: m => {
      const pausas = m.tiemposGolpe.slice(1).map((t, i) => t - m.tiemposGolpe[i])
      return m.quieto() && pausas.filter(p => p >= 0.75).length >= 3 && pausas.filter(p => p <= 0.6).length >= 3
    },
    solucion: programaW([repetir(4, motorPor(0.3), sentido('invertir'), esperar(0.8)), repetir(5, motorPor(0.3), sentido('invertir'), esperar(0.1))]),
  },
  {
    id: 'mono-luces', curso: 'mono', emoji: '💡', titulo: 'Luz al compás', nivel: 'Medio',
    objetivo: 'Da al menos seis golpes y cambia el color de la luz del hub con el ritmo: usa tres colores distintos.',
    pista: ['Antes de cada golpe pon un bloque «luz del hub» con otro color.', 'Rojo, verde y amarillo dentro de un «repetir 2 veces» son seis golpes.'],
    mundo: { modelo: 'mono' },
    logro: m => m.quieto() && m.golpes >= 6 && m.lucesUsadas.size >= 3,
    solucion: programaW([repetir(2, luz(9), motorPor(0.3), sentido('invertir'), esperar(0.2), luz(6), motorPor(0.3), sentido('invertir'), esperar(0.2), luz(7), motorPor(0.3), sentido('invertir'), esperar(0.2))]),
  },
  {
    id: 'mono-publico', curso: 'mono', emoji: '👋', titulo: 'Toca para el público', nivel: 'Reto',
    objetivo: 'El mono toca solo mientras alguien lo mira de cerca y descansa cuando se va. Van a pasar dos personas: espera a las dos.',
    pista: ['Dentro de «por siempre»: si hay algo a menos de 5 del sensor, da un golpe; si no, apaga el motor.', 'Un golpe: encender el motor 0.3 segundos, cambiar el sentido y esperar un poco.'],
    mundo: { modelo: 'mono', visitas: [{ llega: 3, sale: 8 }, { llega: 12, sale: 17 }] },
    duracion: 19,
    logro: m => {
      const nuevos = m.golpes - (m.memo.vistos || 0)
      if (nuevos > 0) {
        // se cuenta como «con público» también el segundo en que la persona llega o se va
        const hay = (m.mundo.visitas || []).some(v => m.tiempo >= v.llega - 1 && m.tiempo <= v.sale + 1)
        if (hay) m.memo.con = (m.memo.con || 0) + nuevos; else m.memo.sin = (m.memo.sin || 0) + nuevos
        m.memo.vistos = m.golpes
      }
      return m.tiempo >= 19 && (m.memo.con || 0) >= 10 && !(m.memo.sin || 0)
    },
    solucion: programaW([porSiempre(si([[cerca(5), [motorPor(0.3), sentido('invertir'), esperar(0.2)]]], [motorOff()]))]),
  },
  {
    id: 'mono-concierto', curso: 'mono', emoji: '🏆', titulo: 'El gran concierto', nivel: 'Reto',
    objetivo: 'Un concierto completo: al menos doce golpes, dos sonidos del hub y dos colores de luz. Termina con el motor apagado.',
    pista: ['Arma el concierto por partes: una entrada con sonido, un ritmo lento, un ritmo rápido y un final.', 'Cada parte puede tener su color de luz.'],
    mundo: { modelo: 'mono' },
    logro: m => m.quieto() && m.golpes >= 12 && m.sonidos >= 2 && m.lucesUsadas.size >= 2 && Math.abs(m.balanceo) === LIMITE_MONO,
    solucion: programaW([sonido('campana'), luz(9), repetir(4, motorPor(0.3), sentido('invertir'), esperar(0.5)), luz(6), repetir(8, motorPor(0.3), sentido('invertir'), esperar(0.1)), sonido('acierto')]),
  },

  // ───────────────────────────── Modo libre
  { id: 'libre-milo', curso: 'libre', emoji: '🚙', titulo: 'Libre: Milo', nivel: 'Fácil', objetivo: 'Programa a Milo como quieras. Hay una planta al final de la pista.',
    pista: ['Mueve la mano frente al sensor con el control «Mano» y prueba el sensor de inclinación con las flechas.'], mundo: pista({ objetos: [{ x: 100, tipo: 'planta' }] }), logro: nunca },
  { id: 'libre-ventilador', curso: 'libre', emoji: '🌀', titulo: 'Libre: ventilador', nivel: 'Fácil', objetivo: 'Inventa tu propio ventilador: velocidades, luces, sonidos…',
    pista: ['Acerca la mano al sensor con el control «Mano».'], mundo: { modelo: 'ventilador' }, logro: nunca },
  { id: 'libre-compuerta', curso: 'libre', emoji: '🚧', titulo: 'Libre: compuerta', nivel: 'Fácil', objetivo: 'Controla la barrera del canal a tu manera.',
    pista: ['Acerca la mano al sensor con el control «Mano».'], mundo: { modelo: 'compuerta' }, logro: nunca },
  { id: 'libre-alarma', curso: 'libre', emoji: '🚨', titulo: 'Libre: hub y sensores', nivel: 'Fácil', objetivo: 'Solo el hub y sus sensores: luces, sonidos, contador…',
    pista: ['Ideal para probar con un hub real conectado por Bluetooth.'], mundo: { modelo: 'alarma' }, logro: nunca },
  { id: 'libre-bolido', curso: 'libre', emoji: '🏎️', titulo: 'Libre: bólido', nivel: 'Fácil', objetivo: 'Una pista larga para el bólido, con un muro al final.',
    pista: ['Compara: ¿cuánto tarda Milo en recorrer lo mismo?'], mundo: { modelo: 'bolido', largo: 320, objetos: [{ x: 300, tipo: 'muro' }] }, logro: nunca },
  { id: 'libre-condor', curso: 'libre', emoji: '🦅', titulo: 'Libre: cóndor', nivel: 'Fácil', objetivo: 'Haz planear al cóndor a tu manera: vueltas, luces, sonidos…',
    pista: ['Acerca la mano al sensor con el control «Mano».'], mundo: { modelo: 'condor' }, logro: nunca },
  { id: 'libre-grua', curso: 'libre', emoji: '🏗️', titulo: 'Libre: grúa', nivel: 'Fácil', objetivo: 'Sube y baja la carga como quieras.',
    pista: ['Acerca la mano al sensor con el control «Mano».'], mundo: { modelo: 'grua' }, logro: nunca },
  { id: 'libre-mono', curso: 'libre', emoji: '🥁', titulo: 'Libre: mono tamborilero', nivel: 'Fácil', objetivo: 'Inventa tus propios ritmos, con luces y sonidos.',
    pista: ['Acerca la mano al sensor con el control «Mano».'], mundo: { modelo: 'mono' }, logro: nunca },
]
