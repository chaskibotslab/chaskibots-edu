/**
 * Clases del simulador de micro:bit, por cursos. Cada actividad trae su objetivo, pistas,
 * una solución que funciona, cómo se sabe que se logró (`logro`) y un guion que hace de
 * alumno (botones, gestos, sensores) para probarla automáticamente.
 */
import type { MicrobitMotor } from './motor'
import * as P from './programas'

export interface Curso { id: string; nombre: string; emoji: string }
export interface Mision {
  id: string; curso: string; titulo: string; emoji: string; nivel: 'Fácil' | 'Medio' | 'Reto'
  objetivo: string
  /** Qué tiene que hacer el alumno sobre la placa para comprobarlo. */
  prueba: string
  pista: string[]
  solucion?: P.Programa
  logro: (m: MicrobitMotor) => boolean
  /** Hace de alumno en la prueba automática. `esperar` deja pasar tiempo simulado. */
  guion?: (m: MicrobitMotor, esperar: (ms: number) => Promise<void>) => Promise<void>
}

export const CURSOS: Curso[] = [
  { id: 'pantalla', nombre: 'Curso 1 · La pantalla de LEDs', emoji: '💡' },
  { id: 'botones', nombre: 'Curso 2 · Botones y gestos', emoji: '🔘' },
  { id: 'sensores', nombre: 'Curso 3 · Sensores', emoji: '🌡' },
  { id: 'proyectos', nombre: 'Curso 4 · Música, pines y proyectos', emoji: '🎵' },
  { id: 'libre', nombre: 'Modo libre', emoji: '✨' },
]

const ultimo = (m: MicrobitMotor, prefijo: string) => { for (let i = m.historial.length - 1; i >= 0; i--) if (m.historial[i].startsWith(prefijo)) return m.historial[i].slice(prefijo.length); return '' }
const pulsar = async (m: MicrobitMotor, b: 'A' | 'B' | 'AB', esperar: (ms: number) => Promise<void>, despues = 900) => { m.presionar(b); await esperar(120); m.soltar(b); await esperar(despues) }
const RUMBO = (g: number) => (g >= 315 || g < 45 ? 'N' : g < 135 ? 'E' : g < 225 ? 'S' : 'O')

export const MISIONES: Mision[] = [
  // ───────── Curso 1 ─────────
  {
    id: 'corazon', curso: 'pantalla', titulo: 'Mi primer corazón', emoji: '❤️', nivel: 'Fácil',
    objetivo: 'Haz que la micro:bit muestre un corazón apenas se enciende.',
    prueba: 'Pulsa ▶ Ejecutar y mira la pantalla de la placa.',
    pista: ['En «Básico» está el bloque «▶ al iniciar»: lo que pongas dentro se hace una vez.', 'Mete dentro el bloque «mostrar ícono ❤ corazón».'],
    solucion: P.programa([P.alIniciar(P.icono('corazon'))]),
    logro: m => m.historial.includes('icono:corazon'),
    guion: async (_m, esperar) => { await esperar(800) },
  },
  {
    id: 'nombre', curso: 'pantalla', titulo: 'Mi nombre en luces', emoji: '🔤', nivel: 'Fácil',
    objetivo: 'Haz que tu nombre pase por la pantalla letra por letra.',
    prueba: 'Ejecuta y lee tu nombre pasando de derecha a izquierda.',
    pista: ['Usa «mostrar texto» dentro de «al iniciar».', 'Haz clic en la palabra «Hola» y escribe tu nombre.', 'La pantalla solo tiene 5×5 LED: por eso el texto largo va pasando.'],
    solucion: P.programa([P.alIniciar(P.texto('CHASKI'))]),
    logro: m => m.historial.some(h => h.startsWith('texto:') && h.length >= 8 && h !== 'texto:Hola'),
    guion: async (_m, esperar) => { await esperar(6000) },
  },
  {
    id: 'latido', curso: 'pantalla', titulo: 'Corazón que late', emoji: '💓', nivel: 'Fácil',
    objetivo: 'Haz latir el corazón: grande, pequeño, grande, pequeño… sin parar.',
    prueba: 'Ejecuta y cuenta al menos dos latidos.',
    pista: ['«🔁 por siempre» repite lo de adentro una y otra vez.', 'Pon «mostrar ícono ❤ corazón» y debajo «mostrar ícono ♥ corazón pequeño».', 'Si quieres que lata más lento, agrega «pausa 500 ms» entre los dos.'],
    solucion: P.programa([P.porSiempre(P.icono('corazon'), P.icono('corazon_chico'))]),
    logro: m => m.enOrden('icono:corazon', 'icono:corazon_chico', 'icono:corazon', 'icono:corazon_chico'),
    guion: async (_m, esperar) => { await esperar(3000) },
  },
  {
    id: 'dibujo', curso: 'pantalla', titulo: 'Mi propio dibujo', emoji: '🎨', nivel: 'Fácil',
    objetivo: 'Dibuja tu propia figura encendiendo al menos 5 LED y haz que parpadee.',
    prueba: 'Ejecuta: tu dibujo debe aparecer y desaparecer.',
    pista: ['El bloque «mostrar LEDs» tiene 25 casillas: marca las que quieras encender.', 'Para que parpadee: dentro de «por siempre» pon tu dibujo, luego «borrar la pantalla» y una «pausa».'],
    solucion: P.programa([P.porSiempre(P.leds('..#../.###./#####/.###./..#..'), P.borrar(), P.pausa(400))]),
    logro: m => m.historial.some(h => h.startsWith('leds:') && (h.match(/1/g) || []).length >= 5) && m.enOrden(/^leds:/, 'borrar', /^leds:/),
    guion: async (_m, esperar) => { await esperar(3000) },
  },
  {
    id: 'cuenta', curso: 'pantalla', titulo: 'Cuenta regresiva', emoji: '🚀', nivel: 'Medio',
    objetivo: 'Muestra 3, 2, 1 y al final un ícono de despegue (el que tú elijas).',
    prueba: 'Ejecuta y mira la cuenta completa.',
    pista: ['Usa tres bloques «mostrar número», uno debajo de otro.', 'Agrega «pausa 500 ms» entre cada número para que dé tiempo de leerlo.', 'Termina con «mostrar ícono».'],
    solucion: P.programa([P.alIniciar(P.numero(3), P.pausa(500), P.numero(2), P.pausa(500), P.numero(1), P.pausa(500), P.icono('rayo'))]),
    logro: m => m.enOrden('texto:3', 'texto:2', 'texto:1', /^(icono|leds|flecha):/),
    guion: async (_m, esperar) => { await esperar(5000) },
  },

  // ───────── Curso 2 ─────────
  {
    id: 'caritas', curso: 'botones', titulo: 'Botones con caritas', emoji: '🙂', nivel: 'Fácil',
    objetivo: 'Con el botón A la placa se pone feliz; con el botón B, triste.',
    prueba: 'Ejecuta y presiona el botón A y luego el B en la placa.',
    pista: ['En «Entrada» está «🔘 al presionar el botón A».', 'Saca dos de esos bloques: en el segundo cambia la A por la B.', 'Dentro de cada uno pon su «mostrar ícono».'],
    solucion: P.programa([P.alBoton('A', P.icono('feliz')), P.alBoton('B', P.icono('triste'))]),
    logro: m => m.enOrden('evento:boton:A', 'icono:feliz') && m.enOrden('evento:boton:B', 'icono:triste'),
    guion: async (m, esperar) => { await pulsar(m, 'A', esperar); await pulsar(m, 'B', esperar) },
  },
  {
    id: 'dado', curso: 'botones', titulo: 'Dado electrónico', emoji: '🎲', nivel: 'Medio',
    objetivo: 'Al agitar la placa, muestra un número al azar del 1 al 6.',
    prueba: 'Ejecuta y pulsa «Agitar» varias veces.',
    pista: ['Usa «🤸 al agitar» de «Entrada».', 'En «Matemática» está «entero aleatorio entre 1 y 6».', 'Encaja ese bloque dentro de «mostrar número».'],
    solucion: P.programa([P.alGesto('agitar', P.numero(P.azar(1, 6)))]),
    logro: m => m.enOrden('evento:gesto:agitar', /^texto:[1-6]$/) && m.cuenta('evento:gesto:agitar') >= 2,
    guion: async (m, esperar) => { for (let i = 0; i < 3; i++) { m.hacerGesto('agitar'); await esperar(900) } },
  },
  {
    id: 'contador', curso: 'botones', titulo: 'Contador de puntos', emoji: '🔢', nivel: 'Medio',
    objetivo: 'Cada vez que presiones A, suma 1 punto y muéstralo. Con B vuelve a cero.',
    prueba: 'Ejecuta y presiona A tres veces: debes ver 1, 2 y 3.',
    pista: ['En «Variables» crea una variable llamada «puntos».', 'Al presionar A: «cambiar puntos en 1» y luego «mostrar número puntos».', 'Al presionar B: «fijar puntos a 0» y muéstralo.'],
    solucion: P.programa([
      P.alIniciar(P.fijar('puntos', 0), P.numero(P.variable('puntos'))),
      P.alBoton('A', P.cambiar('puntos', 1), P.numero(P.variable('puntos'))),
      P.alBoton('B', P.fijar('puntos', 0), P.numero(P.variable('puntos'))),
    ], ['puntos']),
    logro: m => m.enOrden('evento:boton:A', 'texto:1', 'evento:boton:A', 'texto:2', 'evento:boton:A', 'texto:3'),
    guion: async (m, esperar) => { await esperar(600); for (let i = 0; i < 3; i++) await pulsar(m, 'A', esperar) },
  },
  {
    id: 'ppt', curso: 'botones', titulo: 'Piedra, papel o tijera', emoji: '✂️', nivel: 'Reto',
    objetivo: 'Al agitar, la placa elige al azar: piedra (cuadrado pequeño), papel (cuadrado) o tijeras.',
    prueba: 'Ejecuta y agita hasta ver por lo menos dos figuras distintas.',
    pista: ['Guarda en una variable «mano» un entero aleatorio entre 1 y 3.', 'Con «si … si no, si … si no» (engranaje del bloque «si») decide qué ícono mostrar.', 'Si mano = 1 → piedra; si mano = 2 → papel; si no → tijeras.'],
    solucion: P.programa([
      P.alGesto('agitar', P.fijar('mano', P.azar(1, 3)), P.si([
        [P.comparar(P.variable('mano'), 'EQ', 1), [P.icono('cuadrado_chico')]],
        [P.comparar(P.variable('mano'), 'EQ', 2), [P.icono('cuadrado')]],
      ], [P.icono('tijeras')])),
    ], ['mano']),
    logro: m => new Set(m.historial.filter(h => ['icono:cuadrado_chico', 'icono:cuadrado', 'icono:tijeras'].includes(h))).size >= 2 && m.cuenta('evento:gesto:agitar') >= 2,
    guion: async (m, esperar) => { for (let i = 0; i < 14; i++) { m.hacerGesto('agitar'); await esperar(700) } },
  },

  // ───────── Curso 3 ─────────
  {
    id: 'termometro', curso: 'sensores', titulo: 'Termómetro', emoji: '🌡', nivel: 'Fácil',
    objetivo: 'Al presionar A, muestra la temperatura que mide la placa.',
    prueba: 'Ejecuta, mueve el deslizador de temperatura y presiona A: debe salir ese número.',
    pista: ['El bloque «🌡 temperatura (°C)» está en «Entrada».', 'Encájalo dentro de «mostrar número», dentro de «al presionar el botón A».'],
    solucion: P.programa([P.alBoton('A', P.numero(P.temperatura()))]),
    logro: m => m.enOrden('evento:boton:A', 'texto:' + m.sensores.temperatura),
    guion: async (m, esperar) => { m.sensores.temperatura = 31; await pulsar(m, 'A', esperar, 2500) },
  },
  {
    id: 'nocturna', curso: 'sensores', titulo: 'Luz de noche automática', emoji: '🌙', nivel: 'Medio',
    objetivo: 'Cuando está oscuro (luz menor que 50) se enciende la pantalla; con luz, se apaga sola.',
    prueba: 'Ejecuta, baja el deslizador de luz hasta casi cero y vuelve a subirlo.',
    pista: ['Dentro de «por siempre» pon un «si … si no».', 'La condición: «💡 nivel de luz» < 50 (bloque de comparar en «Lógica»).', 'Si se cumple: «mostrar ícono ☀ sol». Si no: «borrar la pantalla».'],
    solucion: P.programa([P.porSiempre(P.si([[P.comparar(P.luz(), 'LT', 50), [P.icono('sol')]]], [P.borrar(), P.pausa(100)]))]),
    logro: m => {
      if (m.sensores.luz < 50 && m.encendidos() >= 5) m.memoria.oscuro = true
      if (m.memoria.oscuro && m.sensores.luz >= 50 && m.encendidos() === 0) m.memoria.claro = true
      return !!m.memoria.claro
    },
    guion: async (m, esperar) => { await esperar(500); m.sensores.luz = 10; await esperar(1500); m.sensores.luz = 200; await esperar(1500) },
  },
  {
    id: 'nivel', curso: 'sensores', titulo: 'Nivel de burbuja', emoji: '📐', nivel: 'Reto',
    objetivo: 'Un solo LED de la fila del centro se mueve hacia donde inclinas la placa.',
    prueba: 'Ejecuta e inclina la placa a la izquierda y a la derecha.',
    pista: ['Dentro de «por siempre»: «borrar la pantalla» y luego «encender LED x … y 2».', 'La x sale de «convertir aceleración x de -1023 – 1023 a 0 – 4» (está en «Matemática»).', 'Termina con una «pausa 50 ms».'],
    solucion: P.programa([P.porSiempre(P.borrar(), P.punto(P.mapear(P.aceleracion('x'), -1023, 1023, 0, 4), 2), P.pausa(50))]),
    logro: m => {
      const col = m.encendidos() === 1 ? m.leds.findIndex(v => v > 0) % 5 : -1
      if (m.sensores.ax < -600 && col >= 0 && col <= 1) m.memoria.izq = true
      if (m.sensores.ax > 600 && col >= 3) m.memoria.der = true
      return !!m.memoria.izq && !!m.memoria.der
    },
    guion: async (m, esperar) => { await esperar(300); m.inclinar(-900, 0); await esperar(600); m.inclinar(900, 0); await esperar(600) },
  },
  {
    id: 'aplausos', curso: 'sensores', titulo: 'Aplausómetro', emoji: '👏', nivel: 'Medio',
    objetivo: 'Mientras más fuerte el sonido, más LED se encienden (gráfico de barras).',
    prueba: 'Ejecuta y sube el deslizador de sonido al máximo; luego bájalo.',
    pista: ['En «LED» está «📊 gráfico de barras de … hasta …».', 'El valor es «🎤 nivel de sonido» y el máximo, 255.', 'Ponlo dentro de «por siempre».'],
    solucion: P.programa([P.porSiempre(P.barras(P.sonido(), 255), P.pausa(50))]),
    logro: m => {
      if (m.cuenta('barras:') === 0) return false
      if (m.sensores.sonido > 200 && m.encendidos() >= 18) m.memoria.alto = true
      if (m.memoria.alto && m.sensores.sonido < 40 && m.encendidos() <= 4) m.memoria.bajo = true
      return !!m.memoria.bajo
    },
    guion: async (m, esperar) => { await esperar(300); m.fijarSonido(250); await esperar(500); m.fijarSonido(5); await esperar(500) },
  },
  {
    id: 'brujula', curso: 'sensores', titulo: 'Brújula', emoji: '🧭', nivel: 'Reto',
    objetivo: 'Muestra N, E, S u O según hacia dónde apunta la placa.',
    prueba: 'Ejecuta y gira la brújula: prueba el norte (0°) y el sur (180°).',
    pista: ['Guarda el «rumbo de la brújula» en una variable para leerlo una sola vez por vuelta.', 'Norte: rumbo menor que 45 O mayor o igual que 315. Este: menor que 135. Sur: menor que 225. Si no, Oeste.', 'Usa un «si» con varios «si no, si» y «mostrar texto».'],
    solucion: P.programa([P.porSiempre(
      P.fijar('rumbo', P.brujula()),
      P.si([
        [P.o(P.comparar(P.variable('rumbo'), 'LT', 45), P.comparar(P.variable('rumbo'), 'GTE', 315)), [P.texto('N')]],
        [P.comparar(P.variable('rumbo'), 'LT', 135), [P.texto('E')]],
        [P.comparar(P.variable('rumbo'), 'LT', 225), [P.texto('S')]],
      ], [P.texto('O')]),
    )], ['rumbo']),
    logro: m => {
      const letra = ultimo(m, 'texto:').toUpperCase(), rumbo = RUMBO(m.sensores.brujula)
      if (letra === rumbo) m.memoria[rumbo] = true
      return !!m.memoria.N && !!m.memoria.S
    },
    guion: async (m, esperar) => { await esperar(900); m.sensores.brujula = 180; await esperar(1200); m.sensores.brujula = 90; await esperar(1200) },
  },

  // ───────── Curso 4 ─────────
  {
    id: 'piano', curso: 'proyectos', titulo: 'Piano de dos teclas', emoji: '🎹', nivel: 'Fácil',
    objetivo: 'El botón A toca la nota Do y el botón B toca la nota Mi.',
    prueba: 'Ejecuta, sube el volumen y presiona A y B.',
    pista: ['En «Música» está «🎵 tocar nota Do por 500 ms».', 'Pon una nota dentro de cada «al presionar el botón».', 'Reto extra: que A+B toque Sol.'],
    solucion: P.programa([P.alBoton('A', P.tono(262, 400)), P.alBoton('B', P.tono(330, 400)), P.alBoton('AB', P.tono(392, 400))]),
    logro: m => m.enOrden('evento:boton:A', 'tono:262') && m.enOrden('evento:boton:B', 'tono:330'),
    guion: async (m, esperar) => { await pulsar(m, 'A', esperar); await pulsar(m, 'B', esperar) },
  },
  {
    id: 'alarma', curso: 'proyectos', titulo: 'Alarma antirrobo', emoji: '🚨', nivel: 'Medio',
    objetivo: 'Si alguien mueve la placa (agitar), suena la alarma y aparece la cara enojada. Con A se apaga.',
    prueba: 'Ejecuta, pulsa «Agitar» y luego el botón A.',
    pista: ['«al agitar»: «mostrar ícono 😠 enojado» y «tocar melodía alarma».', '«al presionar el botón A»: «borrar la pantalla».'],
    solucion: P.programa([P.alGesto('agitar', P.icono('enojado'), P.melodia('alarma')), P.alBoton('A', P.borrar())]),
    logro: m => m.enOrden('evento:gesto:agitar', 'melodia:alarma') && m.historial.includes('icono:enojado') && m.enOrden('melodia:alarma', 'evento:boton:A', 'borrar'),
    guion: async (m, esperar) => { m.hacerGesto('agitar'); await esperar(2500); await pulsar(m, 'A', esperar) },
  },
  {
    id: 'semaforo', curso: 'proyectos', titulo: 'Semáforo con los pines', emoji: '🚦', nivel: 'Medio',
    objetivo: 'Conecta tres LED a los pines: P0 rojo, P1 amarillo y P2 verde. Enciéndelos en orden, uno a la vez.',
    prueba: 'Ejecuta y mira los LED de colores bajo la placa.',
    pista: ['En «Pines»: «poner el pin P0 en encendido (1)».', 'Secuencia: enciende P0, pausa, apaga P0; enciende P1, pausa, apaga P1; enciende P2, pausa, apaga P2.', 'Ponlo todo dentro de «por siempre».'],
    solucion: P.programa([P.porSiempre(
      P.escribirPin(0, 1), P.pausa(800), P.escribirPin(0, 0),
      P.escribirPin(1, 1), P.pausa(400), P.escribirPin(1, 0),
      P.escribirPin(2, 1), P.pausa(800), P.escribirPin(2, 0),
    )]),
    logro: m => m.enOrden('pin:0:1', 'pin:0:0', 'pin:1:1', 'pin:1:0', 'pin:2:1', 'pin:2:0'),
    guion: async (_m, esperar) => { await esperar(3000) },
  },
  {
    id: 'pasos', curso: 'proyectos', titulo: 'Cuentapasos', emoji: '👟', nivel: 'Medio',
    objetivo: 'Cada sacudida es un paso: cuéntalos y muestra el total.',
    prueba: 'Ejecuta y pulsa «Agitar» tres veces: debe llegar a 3.',
    pista: ['Crea la variable «pasos» y ponla en 0 «al iniciar».', '«al agitar»: «cambiar pasos en 1» y «mostrar número pasos».'],
    solucion: P.programa([P.alIniciar(P.fijar('pasos', 0)), P.alGesto('agitar', P.cambiar('pasos', 1), P.numero(P.variable('pasos')))], ['pasos']),
    logro: m => m.enOrden('texto:1', 'texto:2', 'texto:3') && m.cuenta('evento:gesto:agitar') >= 3,
    guion: async (m, esperar) => { await esperar(200); for (let i = 0; i < 3; i++) { m.hacerGesto('agitar'); await esperar(900) } },
  },
  {
    id: 'mascota', curso: 'proyectos', titulo: 'Mascota virtual', emoji: '🐣', nivel: 'Reto',
    objetivo: 'Tu mascota empieza dormida. Si tocas el logo se pone feliz; si la agitas se enoja; con A vuelve a dormir.',
    prueba: 'Ejecuta, toca el logo dorado, pulsa «Agitar» y luego el botón A.',
    pista: ['«al iniciar»: ícono 😴 dormido.', '«al tocar el logo»: ícono 🙂 feliz y una melodía alegre.', '«al agitar»: ícono 😠 enojado. «al presionar A»: ícono dormido.'],
    solucion: P.programa([
      P.alIniciar(P.icono('dormido')), P.alLogo(P.icono('feliz'), P.melodia('alegre')),
      P.alGesto('agitar', P.icono('enojado')), P.alBoton('A', P.icono('dormido')),
    ]),
    logro: m => m.historial[0] === 'icono:dormido' && m.enOrden('evento:logo', 'icono:feliz') && m.enOrden('evento:gesto:agitar', 'icono:enojado') && m.enOrden('evento:boton:A', 'icono:dormido'),
    guion: async (m, esperar) => {
      await esperar(600); m.tocarLogo(true); await esperar(120); m.tocarLogo(false); await esperar(2500)
      m.hacerGesto('agitar'); await esperar(900); await pulsar(m, 'A', esperar)
    },
  },

  // ───────── Libre ─────────
  {
    id: 'libre', curso: 'libre', titulo: 'Modo libre', emoji: '✨', nivel: 'Fácil',
    objetivo: 'Inventa tu propio programa: un juego, un instrumento, una estación del clima… lo que imagines.',
    prueba: 'Usa los botones, los gestos y los deslizadores para probar tu invento.',
    pista: ['Empieza con un evento: «al iniciar», «por siempre» o «al presionar el botón».', 'Mira la pestaña «Python» para ver tu programa escrito como en una micro:bit real.'],
    logro: () => false,
  },
]
