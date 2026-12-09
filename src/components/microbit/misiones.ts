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
  { id: 'retos', nombre: 'Curso 5 · Retos avanzados', emoji: '🏆' },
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

  // ───────── Curso 5 ─────────
  {
    id: 'metronomo', curso: 'retos', titulo: 'Metrónomo', emoji: '🥁', nivel: 'Medio',
    objetivo: 'Marca cuatro tiempos con la nota La y, al terminar, toca la melodía de victoria.',
    prueba: 'Ejecuta, sube el volumen y cuenta los cuatro tics antes de la melodía.',
    pista: ['En «Bucles» está «🔁 repetir 4 veces»: lo de adentro se hace cuatro veces.', 'Dentro pon «tocar nota La por 100 ms» y una «pausa 400 ms».', 'Debajo del «repetir» (afuera) pon «tocar melodía victoria».'],
    solucion: P.programa([P.alIniciar(P.repetir(4, P.tono(440, 100), P.pausa(400)), P.melodia('victoria'))]),
    logro: m => m.historial.filter(h => h === 'tono:440').length >= 4 && m.enOrden('tono:440', 'tono:440', 'tono:440', 'tono:440', 'melodia:victoria'),
    guion: async (_m, esperar) => { await esperar(6000) },
  },
  {
    id: 'barra_carga', curso: 'retos', titulo: 'Barra de carga', emoji: '🔋', nivel: 'Medio',
    objetivo: 'Enciende de izquierda a derecha los cinco LED de la fila del centro, uno por uno, como una barra que se va llenando.',
    prueba: 'Ejecuta y mira cómo se llena la fila del centro.',
    pista: ['Crea la variable «x» y ponla en 0 «al iniciar».', 'Con «repetir 5 veces»: «encender LED x (variable x) y 2», luego «cambiar x en 1» y una pausa.', 'La variable hace que cada vuelta encienda el LED siguiente.'],
    solucion: P.programa([P.alIniciar(P.fijar('x', 0), P.repetir(5, P.punto(P.variable('x'), 2), P.cambiar('x', 1), P.pausa(300)))], ['x']),
    logro: m => m.enOrden('punto:0,2', 'punto:1,2', 'punto:2,2', 'punto:3,2', 'punto:4,2'),
    guion: async (_m, esperar) => { await esperar(3000) },
  },
  {
    id: 'aplauso_luz', curso: 'retos', titulo: 'Lámpara con aplausos', emoji: '💡', nivel: 'Medio',
    objetivo: 'Con un aplauso (sonido fuerte) la lámpara se enciende; con otro aplauso, se apaga.',
    prueba: 'Ejecuta y sube el deslizador de sonido al máximo, bájalo y vuelve a subirlo.',
    pista: ['Usa «🎤 al oír un sonido fuerte» de «Entrada».', 'Una variable «encendida» recuerda cómo está la lámpara: 0 apagada, 1 encendida.', 'Si encendida = 0: muestra el sol y fíjala en 1. Si no: borra la pantalla y fíjala en 0.'],
    solucion: P.programa([
      P.alIniciar(P.fijar('encendida', 0)),
      P.alSonido(P.si([[P.comparar(P.variable('encendida'), 'EQ', 0), [P.icono('sol'), P.fijar('encendida', 1)]]], [P.borrar(), P.fijar('encendida', 0)])),
    ], ['encendida']),
    logro: m => m.enOrden('evento:sonido', 'icono:sol', 'evento:sonido', 'borrar'),
    guion: async (m, esperar) => { await esperar(300); m.fijarSonido(220); await esperar(900); m.fijarSonido(0); await esperar(300); m.fijarSonido(220); await esperar(900) },
  },
  {
    id: 'piano_frutas', curso: 'retos', titulo: 'Piano de frutas', emoji: '🍌', nivel: 'Medio',
    objetivo: 'Cada pin es una tecla: P0 toca Do, P1 toca Mi y P2 toca Sol. En la placa real puedes conectar frutas a los pines.',
    prueba: 'Ejecuta y toca los pines 0, 1 y 2 de la placa.',
    pista: ['En «Entrada» está «👆 al tocar el pin».', 'Saca tres: uno para cada pin (0, 1 y 2).', 'Dentro de cada uno pon su «tocar nota».'],
    solucion: P.programa([P.alPin(0, P.tono(262, 300)), P.alPin(1, P.tono(330, 300)), P.alPin(2, P.tono(392, 300))]),
    logro: m => m.enOrden('evento:pin:0', 'tono:262') && m.enOrden('evento:pin:1', 'tono:330') && m.enOrden('evento:pin:2', 'tono:392'),
    guion: async (m, esperar) => { for (const n of [0, 1, 2]) { m.tocarPin(n, true); await esperar(120); m.tocarPin(n, false); await esperar(800) } },
  },
  {
    id: 'par_impar', curso: 'retos', titulo: '¿Par o impar?', emoji: '🧮', nivel: 'Reto',
    objetivo: 'Al presionar A sale un número al azar del 1 al 9 y luego la placa responde: cara feliz si es par, cara triste si es impar.',
    prueba: 'Ejecuta y presiona A al menos tres veces: revisa que la cara corresponda al número.',
    pista: ['Guarda el número en una variable «n» para poder usarlo dos veces.', 'Un número es par cuando el resto de dividirlo entre 2 es 0: busca «resto de … ÷ …» en «Matemática».', '«si resto de n ÷ 2 = 0» → feliz; «si no» → triste.'],
    solucion: P.programa([P.alBoton('A', P.fijar('n', P.azar(1, 9)), P.numero(P.variable('n')), P.si([[P.comparar(P.resto(P.variable('n'), 2), 'EQ', 0), [P.icono('feliz')]]], [P.icono('triste')]))], ['n']),
    logro: m => {
      let bien = 0
      const h = m.historial
      for (let i = 0; i < h.length; i++) {
        const t = /^texto:(\d+)$/.exec(h[i])
        if (!t) continue
        const sig = h.slice(i + 1).find(x => x.startsWith('icono:') || x.startsWith('texto:'))
        if (!sig || sig.startsWith('texto:')) continue
        if (sig !== (Number(t[1]) % 2 === 0 ? 'icono:feliz' : 'icono:triste')) return false
        bien++
      }
      return bien >= 3
    },
    guion: async (m, esperar) => { for (let i = 0; i < 4; i++) await pulsar(m, 'A', esperar, 2500) },
  },
  {
    id: 'cronometro', curso: 'retos', titulo: 'Cronómetro', emoji: '⏱', nivel: 'Reto',
    objetivo: 'El botón A arranca el cronómetro y el botón B muestra cuántos segundos pasaron.',
    prueba: 'Ejecuta, presiona A, espera unos segundos y presiona B.',
    pista: ['«⏱ tiempo encendida (ms)» dice cuántos milisegundos lleva prendida la placa.', 'Al presionar A guarda ese tiempo en la variable «inicio».', 'Al presionar B muestra (tiempo − inicio) ÷ 1000: la resta da los milisegundos y la división los pasa a segundos.'],
    solucion: P.programa([
      P.alBoton('A', P.fijar('inicio', P.tiempo()), P.punto(2, 2)),
      P.alBoton('B', P.numero(P.aritmetica(P.aritmetica(P.tiempo(), 'MINUS', P.variable('inicio')), 'DIVIDE', 1000))),
    ], ['inicio']),
    logro: m => {
      const a = m.historial.indexOf('evento:boton:A'), b = m.historial.lastIndexOf('evento:boton:B')
      if (a < 0 || b < a) return false
      const t = m.historial.slice(b + 1).find(h => h.startsWith('texto:'))
      const seg = t ? Number(t.slice(6)) : NaN
      return Number.isFinite(seg) && seg > 0.5 && seg < 600
    },
    guion: async (m, esperar) => { await esperar(700); await pulsar(m, 'A', esperar, 2000); await pulsar(m, 'B', esperar, 3000) },
  },
  {
    id: 'cruce', curso: 'retos', titulo: 'Semáforo con botón de peatón', emoji: '🚸', nivel: 'Reto',
    objetivo: 'El semáforo está en verde (P2). Cuando el peatón presiona A: pasa a amarillo (P1), luego a rojo (P0) para que cruce, y vuelve a verde.',
    prueba: 'Ejecuta, mira el LED verde encendido y presiona A.',
    pista: ['«al iniciar»: enciende el pin P2 (verde).', '«al presionar A»: apaga P2; enciende P1, pausa y apágalo; enciende P0, pausa más larga y apágalo.', 'Termina encendiendo otra vez P2.'],
    solucion: P.programa([
      P.alIniciar(P.escribirPin(2, 1)),
      P.alBoton('A', P.escribirPin(2, 0), P.escribirPin(1, 1), P.pausa(600), P.escribirPin(1, 0), P.escribirPin(0, 1), P.pausa(1500), P.escribirPin(0, 0), P.escribirPin(2, 1)),
    ]),
    logro: m => m.enOrden('pin:2:1', 'evento:boton:A', 'pin:2:0', 'pin:1:1', 'pin:1:0', 'pin:0:1', 'pin:0:0', 'pin:2:1'),
    guion: async (m, esperar) => { await esperar(500); await pulsar(m, 'A', esperar, 3500) },
  },
  {
    id: 'adivina', curso: 'retos', titulo: 'Adivina el número', emoji: '🎯', nivel: 'Reto',
    objetivo: 'La placa piensa un número secreto del 1 al 5. Con A eliges tu número (sube de uno en uno) y con B compruebas: si acertaste, cara feliz y melodía de victoria; si no, cara triste.',
    prueba: 'Ejecuta y prueba números con A y B hasta acertar.',
    pista: ['«al iniciar»: fija «secreto» a un entero aleatorio entre 1 y 5 y «intento» a 0.', '«al presionar A»: cambia «intento» en 1 y muéstralo.', '«al presionar B»: si intento = secreto → feliz y melodía victoria; si no → triste.'],
    solucion: P.programa([
      P.alIniciar(P.fijar('secreto', P.azar(1, 5)), P.fijar('intento', 0)),
      P.alBoton('A', P.cambiar('intento', 1), P.numero(P.variable('intento'))),
      P.alBoton('B', P.si([[P.comparar(P.variable('intento'), 'EQ', P.variable('secreto')), [P.icono('feliz'), P.melodia('victoria')]]], [P.icono('triste')])),
    ], ['secreto', 'intento']),
    logro: m => m.enOrden('evento:boton:A', /^texto:\d+$/, 'evento:boton:B', 'icono:feliz', 'melodia:victoria'),
    guion: async (m, esperar) => { await esperar(400); for (let i = 0; i < 5; i++) { await pulsar(m, 'A', esperar, 1500); await pulsar(m, 'B', esperar, 4500) } },
  },
  {
    id: 'estacion', curso: 'retos', titulo: 'Estación del clima con alarma', emoji: '🌦', nivel: 'Reto',
    objetivo: 'El botón A muestra la temperatura y el B, el nivel de luz. Además, si la temperatura pasa de 35 °C suena sola una alarma (nota Sol alto).',
    prueba: 'Ejecuta, presiona A y B, y luego sube la temperatura por encima de 35.',
    pista: ['Dos eventos de botón: uno muestra «temperatura» y el otro «nivel de luz».', 'La alarma va aparte, dentro de «por siempre»: «si temperatura > 35» toca la nota «Sol alto».', 'Pon una pausa corta dentro del «por siempre» para que no suene pegado.'],
    solucion: P.programa([
      P.alBoton('A', P.numero(P.temperatura())),
      P.alBoton('B', P.numero(P.luz())),
      P.porSiempre(P.si([[P.comparar(P.temperatura(), 'GT', 35), [P.tono(784, 200)]]]), P.pausa(200)),
    ]),
    logro: m => {
      if (m.enOrden('evento:boton:A', 'texto:' + m.sensores.temperatura)) m.memoria.vioTemp = true
      if (m.enOrden('evento:boton:B', 'texto:' + m.sensores.luz)) m.memoria.vioLuz = true
      if (m.sensores.temperatura <= 35) { m.memoria.marca = m.historial.length; if (m.historial.includes('tono:784')) m.memoria.falsa = true }
      else if (m.historial.slice(Number(m.memoria.marca ?? 0)).includes('tono:784')) m.memoria.alarma = true
      return !!m.memoria.vioTemp && !!m.memoria.vioLuz && !!m.memoria.alarma && !m.memoria.falsa
    },
    guion: async (m, esperar) => { await esperar(400); await pulsar(m, 'A', esperar, 2500); await pulsar(m, 'B', esperar, 3500); m.sensores.temperatura = 40; await esperar(1500) },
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
