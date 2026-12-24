/**
 * ChaskiBlocks IA: actividades guiadas.
 * Cada actividad trae sus personajes, los pasos para construirla y el proyecto terminado.
 */
import type { Proyecto, SpriteDef } from './motor'

// ------------------------------------------------- ayudas para escribir proyectos
const n = (v: number) => ({ shadow: { type: 'math_number', fields: { NUM: v } } })
const t = (s: string) => ({ shadow: { type: 'text', fields: { TEXT: s } } })
const B = (type: string, extra: any = {}) => ({ type, ...extra })
const pila = (...bs: any[]) => { for (let i = bs.length - 2; i >= 0; i--) bs[i] = { ...bs[i], next: { block: bs[i + 1] } }; return bs[0] }
const guion = (x: number, y: number, ...bs: any[]) => ({ ...pila(...bs), x, y })
const bloques = (...guiones: any[]) => ({ languageVersion: 0, blocks: guiones })
const con = (bloque: any, sombra: any = {}) => ({ ...sombra, block: bloque })

const bandera = () => B('ev_bandera')
const decir = (texto: string, seg: number) => B('ap_decir_seg', { inputs: { T: t(texto), S: n(seg) } })
const decirFijo = (texto: string) => B('ap_decir', { inputs: { T: t(texto) } })
const hablar = (texto: string) => B('sn_hablar', { inputs: { T: t(texto) } })
const sonido = (s: string) => B('sn_sonido', { fields: { S: s } })
const esperar = (s: number) => B('ctl_esperar', { inputs: { S: n(s) } })
const irXY = (x: number, y: number) => B('mv_ir_xy', { inputs: { X: n(x), Y: n(y) } })
const sumarX = (v: number) => B('mv_cambiar_x', { inputs: { N: n(v) } })
const sumarY = (v: number) => B('mv_cambiar_y', { inputs: { N: n(v) } })
const disfraz = (v: number) => B('ap_disfraz_num', { inputs: { N: n(v) } })
const fondo = (f: string) => B('ap_fondo', { fields: { F: f } })
const video = (si: boolean) => B('ia_video', { fields: { E: si ? 'si' : 'no' } })
const siempre = (...hacer: any[]) => B('ctl_por_siempre', { inputs: { DO: { block: pila(...hacer) } } })
const repetir = (veces: number, ...hacer: any[]) => B('ctl_repetir', { inputs: { N: n(veces), DO: { block: pila(...hacer) } } })
const si = (cond: any, ...hacer: any[]) => B('ctl_si', { inputs: { C: { block: cond }, DO: { block: pila(...hacer) } } })
const siSino = (cond: any, hacer: any[], sino: any[]) => B('ctl_si_sino', { inputs: { C: { block: cond }, DO: { block: pila(...hacer) }, ELSE: { block: pila(...sino) } } })
const tecla = (k: string) => B('se_tecla', { fields: { K: k } })
const tocando = (o: string) => B('se_tocando', { fields: { O: o } })
const iaVe = (c: string) => B('ia_ve', { fields: { C: c } })
const cuandoVea = (c: string) => B('ia_cuando_ve', { fields: { C: c } })
const oyo = (p: string) => B('ia_oyo', { fields: { P: p } })
const detecta = (o: string) => B('ia_obj_hay', { fields: { O: o } })
const enviar = (m: string) => B('ev_enviar', { fields: { M: m } })
const alRecibir = (m: string) => B('ev_recibir', { fields: { M: m } })
const leer = (v: string) => B('variables_get', { fields: { VAR: { id: v } } })
const fijar = (v: string, entrada: any) => B('variables_set', { fields: { VAR: { id: v } }, inputs: { VALUE: entrada } })
const sumar = (v: string, cuanto: number) => B('math_change', { fields: { VAR: { id: v } }, inputs: { DELTA: n(cuanto) } })
const comparar = (a: any, op: 'EQ' | 'GT' | 'LT', b: any) => B('logic_compare', { fields: { OP: op }, inputs: { A: a, B: b } })
const resta = (a: any, b: any) => B('math_arithmetic', { fields: { OP: 'MINUS' }, inputs: { A: a, B: b } })
const suma = (a: any, b: any) => B('math_arithmetic', { fields: { OP: 'ADD' }, inputs: { A: a, B: b } })
const unir = (a: any, b: any) => B('op_unir', { inputs: { A: a, B: b } })
const variables = (...nombres: string[]) => nombres.map(v => ({ name: v, id: v }))

// Ayudas de las actividades avanzadas
const v = (bloque: any, defecto = 0) => con(bloque, n(defecto))
const mover = (pasos: any) => B('mv_mover', { inputs: { N: pasos } })
const apuntar = (grados: any) => B('mv_apuntar', { inputs: { N: grados } })
const azar = (desde: number, hasta: number) => B('math_random_int', { inputs: { FROM: n(desde), TO: n(hasta) } })
const dividir = (a: any, b: any) => B('math_arithmetic', { fields: { OP: 'DIVIDE' }, inputs: { A: a, B: b } })
const y = (a: any, b: any) => B('logic_operation', { fields: { OP: 'AND' }, inputs: { A: { block: a }, B: { block: b } } })
const o = (a: any, b: any) => B('logic_operation', { fields: { OP: 'OR' }, inputs: { A: { block: a }, B: { block: b } } })
const esperarHasta = (cond: any) => B('ctl_esperar_hasta', { inputs: { C: { block: cond } } })
const parteY = (parte: string) => B('ia_parte_y', { fields: { P: parte } })
const haceGesto = (g: string) => B('ia_gesto', { fields: { G: g } })
const cara = (e: string) => B('ia_cara', { fields: { E: e } })
const cuenta = (objeto: string) => B('ia_obj_cuenta', { fields: { O: objeto } })
/** Una pregunta de trivia: suma 10 puntos si la respuesta contiene la clave; si no, quita una vida. */
const pregunta = (texto: string, clave: string, explicacion: string) => [
  B('se_preguntar', { inputs: { T: t(texto) } }),
  siSino(B('op_contiene', { inputs: { A: con(B('se_respuesta'), t('')), B: t(clave) } }),
    [sumar('puntos', 10), sonido('moneda'), decir('¡Correcto!', 1)],
    [sumar('vidas', -1), sonido('láser'), decir(explicacion, 2)]),
]

function personaje(id: string, nombre: string, disfraces: string[], x: number, y: number, bl: any, extra: Partial<SpriteDef> = {}): SpriteDef {
  return { id, nombre, disfraces, disfraz: 0, x, y, dir: 90, tam: 100, visible: true, rot: 'lr', bloques: bl, ...extra }
}

function proyecto(nombre: string, fondoInicial: string, sprites: SpriteDef[], extra: Partial<Proyecto> = {}): Proyecto {
  return { formato: 'chaskiblocks-ia', version: 1, nombre, fondo: fondoInicial, sprites, variables: [], clases: ['Clase 1', 'Clase 2'], ...extra }
}

export function proyectoNuevo(): Proyecto {
  return proyecto('Mi proyecto', 'cielo', [
    personaje('s1', 'Chaski', ['🤖', '😀'], 0, 0, bloques(guion(40, 40, bandera(), decir('¡Hola! Soy Chaski', 2)))),
  ])
}

// ------------------------------------------------------------------ actividades
export interface Actividad {
  id: string
  emoji: string
  titulo: string
  nivel: 'Inicial' | 'Intermedio' | 'Avanzado'
  tipo: 'Programación' | 'IA · Imagen' | 'IA · Objetos' | 'IA · Cuerpo' | 'IA · Voz'
  minutos: number
  resumen: string
  /** La idea de inteligencia artificial que se aprende, en palabras de niño. */
  idea: string
  necesita: string
  /** La IA no reconoce nada hasta que el alumno graba sus ejemplos. */
  entrenas?: boolean
  pasos: string[]
  reto: string
  solucion: () => Proyecto
}

export const ACTIVIDADES: Actividad[] = [
  {
    id: 'hola', emoji: '👋', titulo: 'Hola, Chaski', nivel: 'Inicial', tipo: 'Programación', minutos: 10,
    resumen: 'Tu primer programa: Chaski saluda, se desliza y hace un sonido.',
    idea: 'Un programa es una lista de órdenes. La computadora las cumple una por una, de arriba hacia abajo.',
    necesita: 'Solo la computadora.',
    pasos: [
      'En Eventos, toma el bloque «al presionar Iniciar». Todo programa empieza con un evento.',
      'En Movimiento, encaja debajo «ir a x: y:» y escribe x: -150, y: 0. Así Chaski empieza a la izquierda.',
      'En Apariencia, agrega «decir ¡Hola! durante 2 segundos» y cambia el texto por tu saludo.',
      'En Movimiento, agrega «deslizar en 1 seg a x: 100 y: 0».',
      'En Sonido, agrega «tocar el sonido salto». Presiona Iniciar y mira qué pasa.',
    ],
    reto: 'Haz que Chaski cambie de disfraz al llegar y que el fondo cambie a «Noche».',
    solucion: () => proyecto('Hola, Chaski', 'pradera', [
      personaje('s1', 'Chaski', ['🤖', '😀'], -150, 0, bloques(guion(40, 40, bandera(), irXY(-150, 0), decir('¡Hola! Soy Chaski', 2),
        B('mv_deslizar', { inputs: { S: n(1), X: n(100), Y: n(0) } }), sonido('salto'), decir('¡Vamos a programar!', 2)))),
    ]),
  },
  {
    id: 'lapiz', emoji: '✏️', titulo: 'Dibuja con el lápiz', nivel: 'Inicial', tipo: 'Programación', minutos: 15,
    resumen: 'Usa repeticiones para dibujar un cuadrado y luego inventa tus figuras.',
    idea: 'Repetir es un superpoder: en vez de escribir 4 veces lo mismo, le dices a la computadora «repite 4 veces».',
    necesita: 'Solo la computadora.',
    pasos: [
      'Empieza con «al presionar Iniciar». Agrega «borrar todo lo dibujado» (Lápiz) e «ir a x: -60 y: -60».',
      'Agrega «apuntar en dirección 90» y «bajar el lápiz». Desde ahora, al moverse deja una línea.',
      'En Control, toma «repetir 10 veces» y cambia el 10 por 4: un cuadrado tiene 4 lados.',
      'Dentro del repetir pon «mover 120 pasos», «girar ↺ 90 grados» y «esperar 0.3 segundos».',
      'Presiona Iniciar. ¿Salió el cuadrado? Prueba otro color con «usar el color».',
    ],
    reto: 'Dibuja un triángulo (3 lados, giros de 120) y una estrella (5 lados, giros de 144).',
    solucion: () => proyecto('Dibuja con el lápiz', 'cuadricula', [
      personaje('s1', 'Lápiz', ['✏️', '🖍️'], -60, -60, bloques(guion(40, 40, bandera(), B('lz_borrar'), irXY(-60, -60), B('mv_apuntar', { inputs: { N: n(90) } }),
        B('lz_color', { fields: { C: 'azul' } }), B('lz_grosor', { inputs: { N: n(4) } }), B('lz_bajar'),
        repetir(4, B('mv_mover', { inputs: { N: n(120) } }), B('mv_girar_izq', { inputs: { N: n(90) } }), esperar(0.3)), B('lz_subir'))), { rot: 'no', tam: 70 }),
    ]),
  },
  {
    id: 'estrella', emoji: '⭐', titulo: 'Atrapa la estrella', nivel: 'Intermedio', tipo: 'Programación', minutos: 25,
    resumen: 'Un videojuego: mueve a Chaski con las flechas y suma puntos al tocar la estrella.',
    idea: 'Los juegos usan condiciones: «si pasa esto, entonces haz aquello». También guardan datos en variables, como los puntos.',
    necesita: 'El teclado.',
    pasos: [
      'Con Chaski seleccionado: «al presionar Iniciar» y debajo un «por siempre» (Control).',
      'Dentro del por siempre pon un «si … entonces». En el hueco encaja «¿tecla flecha derecha presionada?» (Sensores) y adentro «sumar a x 8».',
      'Repite para las otras flechas: izquierda (sumar a x -8), arriba (sumar a y 8) y abajo (sumar a y -8).',
      'En Variables, crea una variable llamada «puntos». Al inicio del programa de Chaski pon «fijar puntos a 0».',
      'Haz clic en la Estrella, abajo del escenario. Cada personaje tiene sus propios bloques.',
      'Estrella: «al presionar Iniciar», «por siempre», «si ¿tocando Chaski? entonces»: «cambiar puntos por 1», «tocar el sonido moneda» e «ir a una posición al azar».',
    ],
    reto: 'Agrega un enemigo 👻 que rebote por la pantalla. Si toca a Chaski, los puntos vuelven a 0.',
    solucion: () => proyecto('Atrapa la estrella', 'espacio', [
      personaje('s1', 'Chaski', ['🤖'], -120, 0, bloques(guion(40, 40, bandera(), fijar('puntos', n(0)), siempre(
        si(tecla('ArrowRight'), sumarX(8)), si(tecla('ArrowLeft'), sumarX(-8)), si(tecla('ArrowUp'), sumarY(8)), si(tecla('ArrowDown'), sumarY(-8)))))),
      personaje('s2', 'Estrella', ['⭐', '🌟'], 120, 60, bloques(guion(40, 40, bandera(), siempre(
        si(tocando('Chaski'), sumar('puntos', 1), sonido('moneda'), B('ap_disfraz_sig'), B('mv_ir_a', { fields: { A: 'azar' } }))))), { tam: 80 }),
    ], { variables: variables('puntos') }),
  },
  {
    entrenas: true,
    id: 'semaforo', emoji: '🚦', titulo: 'Semáforo inteligente', nivel: 'Inicial', tipo: 'IA · Imagen', minutos: 25,
    resumen: 'Entrena a la IA para reconocer verde y rojo. El carro avanza solo cuando ve verde.',
    idea: 'La IA aprende con ejemplos. Tú le muestras muchas fotos de «verde» y de «rojo», y ella encuentra sola en qué se parecen. Así aprenden a ver los carros autónomos.',
    necesita: 'Cámara y dos objetos: uno verde y uno rojo (papel, tapa, cuaderno).',
    pasos: [
      'Presiona «Entrenar modelo». Ya hay dos clases: «Verde» y «Rojo». Enciende la cámara.',
      'Muestra el objeto verde y mantén presionado «Grabar ejemplos» de la clase Verde hasta tener unos 20. Muévelo un poco mientras grabas.',
      'Haz lo mismo con el objeto rojo en la clase Rojo. Mira las barras: ¿la IA acierta? Cierra el panel.',
      'Con el Carro seleccionado: «al presionar Iniciar», «por siempre» y dentro «si ¿la IA ve Verde? entonces» (IA · Imagen): «mover 4 pasos».',
      'Para que el carro dé la vuelta: dentro del mismo «si», agrega otro «si posición en x > 220 entonces»: «dar a x el valor -220».',
      'Selecciona el Semáforo. Usa dos bloques «cuando la IA vea»: con Rojo, «cambiar al disfraz número 1»; con Verde, «cambiar al disfraz número 2».',
    ],
    reto: 'Agrega la clase «Amarillo». Con amarillo, el carro avanza despacio (mover 1 paso).',
    solucion: () => proyecto('Semáforo inteligente', 'pista', [
      personaje('s1', 'Carro', ['🚗', '🚕'], -200, -80, bloques(guion(40, 40, bandera(), irXY(-200, -80), siempre(
        si(iaVe('Verde'), B('mv_mover', { inputs: { N: n(4) } }), si(comparar(con(B('mv_x'), n(0)), 'GT', n(220)), B('mv_fijar_x', { inputs: { N: n(-220) } })))))), { tam: 130 }),
      personaje('s2', 'Semáforo', ['🔴', '🟢'], 170, 90, bloques(
        guion(40, 40, cuandoVea('Rojo'), disfraz(1), sonido('campana')),
        guion(40, 220, cuandoVea('Verde'), disfraz(2), sonido('pop'))), { tam: 130 }),
    ], { clases: ['Verde', 'Rojo'] }),
  },
  {
    id: 'piedra-papel', emoji: '✌️', titulo: 'Piedra, papel o tijera', nivel: 'Avanzado', tipo: 'IA · Cuerpo', minutos: 35,
    resumen: 'Juega contra Chaski con tu mano de verdad. La IA ya sabe reconocer los tres gestos.',
    idea: 'La IA encuentra 21 puntos en tu mano (las articulaciones) y con ellos sabe qué dedos están estirados. Se entrenó con miles de fotos de manos de muchas personas, por eso reconoce la tuya sin que grabes nada.',
    necesita: 'Cámara y tu mano, a unos 50 cm y con buena luz.',
    pasos: [
      'Crea tres variables: «yo», «robot» y «puntos». Enciende el video para verte en el escenario.',
      'Chaski cuenta: «decir Piedra, papel o… durante 1.5 segundos» y «decir ¡tijera! durante 1 segundo».',
      'Guarda tu jugada como número con «¿mi mano hace…?» (IA · Cuerpo): puño fija «yo» a 1; mano abierta, a 2; paz (dos dedos), a 3.',
      'Chaski elige al azar: «fijar robot a número al azar entre 1 y 3» y «cambiar al disfraz número (robot + 1)» para mostrar su mano.',
      'Decide quién gana: si yo = robot es empate. Ganas si (yo − robot) es 1 o es −2. Si ganas, suma 1 a puntos.',
      'Si «yo» es 0, la IA no vio ningún gesto: que Chaski lo diga y no cuente la ronda.',
      'Mete todo dentro de un «por siempre» para jugar muchas rondas.',
    ],
    reto: 'Agrega una variable «puntos robot» y termina el juego cuando alguien llegue a 5.',
    solucion: () => proyecto('Piedra, papel o tijera', 'cielo', [
      personaje('s1', 'Chaski', ['🤖', '✊', '✋', '✌️'], 0, -20, bloques(guion(40, 40, bandera(), fijar('puntos', n(0)), video(true), siempre(
        disfraz(1), decir('Piedra, papel o…', 1.5), decir('¡tijera!', 1),
        fijar('yo', n(0)),
        si(haceGesto('puno'), fijar('yo', n(1))), si(haceGesto('abierta'), fijar('yo', n(2))), si(haceGesto('paz'), fijar('yo', n(3))),
        siSino(comparar(con(leer('yo'), n(0)), 'EQ', n(0)), [decir('No vi tu mano. Otra vez.', 1.5)], [
        fijar('robot', con(B('math_random_int', { inputs: { FROM: n(1), TO: n(3) } }), n(1))),
        B('ap_disfraz_num', { inputs: { N: con(suma(con(leer('robot'), n(1)), n(1)), n(1)) } }),
        siSino(comparar(con(leer('yo'), n(0)), 'EQ', con(leer('robot'), n(0))),
          [decir('¡Empate!', 2)],
          [siSino(B('logic_operation', { fields: { OP: 'OR' }, inputs: {
            A: { block: comparar(con(resta(con(leer('yo'), n(0)), con(leer('robot'), n(0))), n(0)), 'EQ', n(1)) },
            B: { block: comparar(con(resta(con(leer('yo'), n(0)), con(leer('robot'), n(0))), n(0)), 'EQ', n(-2)) } } }),
            [sumar('puntos', 1), sonido('moneda'), decir('¡Ganaste!', 2)],
            [sonido('láser'), decir('¡Gané yo!', 2)])])])))), { tam: 120 }),
    ], { variables: variables('yo', 'robot', 'puntos') }),
  },
  {
    id: 'reciclaje', emoji: '♻️', titulo: 'Robot reciclador', nivel: 'Intermedio', tipo: 'IA · Imagen', minutos: 35,
    resumen: 'Muestra un residuo a la cámara y Chaski te dice en qué tacho va. Ya viene entrenado con fotos reales.',
    idea: 'Las plantas de reciclaje usan cámaras con IA para separar residuos. Este modelo aprendió con más de 2.000 fotos reales de TrashNet, un conjunto de datos libre de la Universidad de Stanford. Aun así se equivoca: con vidrio y plástico transparentes, incluso las personas dudan.',
    necesita: 'Cámara, un fondo claro (una hoja o la mesa) y residuos limpios: botella de plástico, papel o cartón, frasco de vidrio, lata.',
    pasos: [
      'Pon el residuo delante de un fondo claro, que ocupe casi toda la imagen, y mira en «IA en vivo» qué clase reconoce y con cuánta seguridad.',
      'Con Chaski: «cuando la IA vea Plástico» → «enviar el mensaje plastico» y «decir en voz alta Plástico: va al tacho azul».',
      'Haz lo mismo con Papel o cartón (tacho gris), Vidrio (tacho blanco) y Metal (tacho azul, con los reciclables).',
      'Selecciona el Tacho. «al recibir el mensaje plastico» → «cambiar al disfraz número 2» (azul).',
      'Agrega «al recibir papel» → disfraz 3 (gris), «al recibir vidrio» → disfraz 4 (blanco) y «al recibir metal» → disfraz 2 (azul).',
      'Prueba diez residuos y anota cuántos acierta. Si uno falla siempre, abre «Entrenar modelo» y graba unos 15 ejemplos en su clase.',
    ],
    reto: 'Usa «seguridad de la IA»: si es menor que 70, que Chaski diga «No estoy seguro, revísalo tú». Así trabajan las plantas reales.',
    solucion: () => proyecto('Robot reciclador', 'pradera', [
      personaje('s1', 'Chaski', ['🤖'], -110, -40, bloques(
        guion(40, 40, bandera(), video(true), decir('Muéstrame un residuo', 3)),
        guion(40, 240, cuandoVea('Plástico'), enviar('plastico'), hablar('Plástico: va al tacho azul')),
        guion(40, 420, cuandoVea('Papel o cartón'), enviar('papel'), hablar('Papel o cartón: va al tacho gris')),
        guion(40, 600, cuandoVea('Vidrio'), enviar('vidrio'), hablar('Vidrio: va al tacho blanco')),
        guion(40, 780, cuandoVea('Metal'), enviar('metal'), hablar('Metal: va al tacho azul, con los reciclables'))), { tam: 110 }),
      personaje('s2', 'Tacho', ['🗑️', '🟦', '🩶', '⬜'], 150, -90, bloques(
        guion(40, 40, bandera(), disfraz(1)),
        guion(40, 170, alRecibir('plastico'), disfraz(2), sonido('pop')),
        guion(40, 330, alRecibir('papel'), disfraz(3), sonido('pop')),
        guion(40, 490, alRecibir('vidrio'), disfraz(4), sonido('pop')),
        guion(40, 650, alRecibir('metal'), disfraz(2), sonido('pop'))), { tam: 130 }),
    ], { clases: ['Plástico', 'Papel o cartón', 'Vidrio', 'Metal'], modelo: '/modelos-ia/reciclaje.json' }),
  },
  {
    id: 'payaso', emoji: '🤡', titulo: 'Nariz de payaso', nivel: 'Inicial', tipo: 'IA · Cuerpo', minutos: 15,
    resumen: 'Un filtro como los de las redes sociales: una nariz roja y un sombrero que siguen tu cara.',
    idea: 'La IA encuentra puntos de tu cuerpo en la imagen: nariz, ojos, hombros, manos. A eso se le llama estimación de pose. Con esos puntos funcionan los filtros de video.',
    necesita: 'Cámara. Ponte a un metro de la pantalla, con buena luz.',
    pasos: [
      'Con la Nariz seleccionada: «al presionar Iniciar» y «encender el video en el escenario» (IA · Imagen). Te verás en el escenario.',
      'Agrega «fijar la transparencia del video al 0 %» para verte bien.',
      'Agrega un «por siempre» y dentro «ir a mi nariz» (IA · Cuerpo). Presiona Iniciar y mueve la cabeza.',
      'Selecciona el Sombrero. Programa: «al presionar Iniciar», «por siempre», «ir a x: (x de mi nariz) y: (y de mi nariz + 90)».',
    ],
    reto: 'Agrega unas gafas 🕶️ que sigan tus ojos y un personaje que siga tu mano derecha.',
    solucion: () => proyecto('Nariz de payaso', 'blanco', [
      personaje('s1', 'Nariz', ['🔴', '🐽'], 0, 0, bloques(guion(40, 40, bandera(), video(true), B('ia_video_transp', { inputs: { N: n(0) } }),
        siempre(B('ia_ir_a_parte', { fields: { P: 'nose' } })))), { tam: 70 }),
      personaje('s2', 'Sombrero', ['🎩', '👑', '🧢'], 0, 90, bloques(guion(40, 40, bandera(), siempre(
        B('mv_ir_xy', { inputs: { X: con(B('ia_parte_x', { fields: { P: 'nose' } }), n(0)), Y: con(suma(con(B('ia_parte_y', { fields: { P: 'nose' } }), n(0)), n(90)), n(0)) } })))), { tam: 170 }),
    ]),
  },
  {
    id: 'globos', emoji: '🎈', titulo: 'Revienta globos con la mano', nivel: 'Intermedio', tipo: 'IA · Cuerpo', minutos: 30,
    resumen: 'Un juego que se controla con el cuerpo: revienta todos los globos que puedas en 30 segundos.',
    idea: 'La cámara puede ser un control de juego. La IA sigue tu muñeca muchas veces por segundo y el programa usa su posición como si fuera un ratón.',
    necesita: 'Cámara y espacio para mover los brazos.',
    pasos: [
      'Con la Mano seleccionada: «al presionar Iniciar», «encender el video en el escenario», «por siempre», «ir a mi mano derecha».',
      'Crea la variable «globos». Selecciona el Globo.',
      'Globo: «al presionar Iniciar», «fijar globos a 0» y «reiniciar cronómetro» (Sensores).',
      'Agrega «repetir hasta que cronómetro > 30» (usa el bloque > de Operadores).',
      'Dentro: «si ¿tocando Mano? entonces»: «cambiar globos por 1», «tocar el sonido pop» e «ir a una posición al azar».',
      'Después del repetir, agrega «decir (unir ¡Tiempo! Globos: con globos)».',
    ],
    reto: 'Agrega un segundo globo de otro color que valga 3 puntos y se mueva solo.',
    solucion: () => proyecto('Revienta globos', 'cielo', [
      personaje('s1', 'Mano', ['🖐️', '🥊'], -100, 0, bloques(guion(40, 40, bandera(), video(true), siempre(B('ia_ir_a_parte', { fields: { P: 'right_wrist' } })))), { tam: 110, rot: 'no' }),
      personaje('s2', 'Globo', ['🎈', '🟣', '🟡'], 100, 60, bloques(guion(40, 40, bandera(), fijar('globos', n(0)), B('se_reiniciar_crono'),
        B('ctl_repetir_hasta', { inputs: { C: { block: comparar(con(B('se_cronometro'), n(0)), 'GT', n(30)) }, DO: { block: pila(
          si(tocando('Mano'), sumar('globos', 1), sonido('pop'), B('ap_disfraz_sig'), B('mv_ir_a', { fields: { A: 'azar' } }))) } } }),
        B('ap_decir', { inputs: { T: con(unir(t('¡Tiempo! Globos: '), con(leer('globos'), t(''))), t('')) } }), sonido('campana'))), { tam: 120 }),
    ], { variables: variables('globos') }),
  },
  {
    id: 'guardian', emoji: '🕵️', titulo: 'Guardián de objetos', nivel: 'Intermedio', tipo: 'IA · Objetos', minutos: 25,
    resumen: 'Chaski vigila con la cámara: cuenta personas y suena la alarma si ve un celular.',
    idea: 'Detectar objetos es encontrar qué hay en la imagen y dónde está. Este modelo ya viene entrenado con miles de fotos y reconoce unas 80 cosas: personas, celulares, botellas, tazas, mochilas…',
    necesita: 'Cámara y un celular (o una botella, una taza, un libro).',
    pasos: [
      '«al presionar Iniciar» y «encender el video en el escenario». Verás recuadros sobre lo que la IA reconoce.',
      'Agrega un «por siempre» y dentro un «si … entonces / si no».',
      'En el hueco pon «¿la IA detecta celular?» (IA · Objetos). Adentro: «cambiar al disfraz número 3», «decir ¡Guarda el celular!» y «tocar el sonido alarma».',
      'En el «si no», pon otro «si … entonces / si no» con «¿la IA detecta persona?».',
      'Si hay persona: disfraz 2 y «decir (unir Personas que veo: con cantidad de persona)». Si no: disfraz 1 y «decir No veo a nadie…».',
    ],
    reto: 'Cambia el celular por otro objeto del menú y haz que Chaski se mueva hacia donde está (usa «x de…»).',
    solucion: () => proyecto('Guardián de objetos', 'blanco', [
      personaje('s1', 'Chaski', ['🤖', '😀', '😠'], -170, -110, bloques(guion(40, 40, bandera(), video(true), siempre(
        siSino(detecta('cell phone'),
          [disfraz(3), decirFijo('¡Guarda el celular!'), sonido('alarma')],
          [siSino(detecta('person'),
            [disfraz(2), B('ap_decir', { inputs: { T: con(unir(t('Personas que veo: '), con(B('ia_obj_cuenta', { fields: { O: 'person' } }), t(''))), t('')) } })],
            [disfraz(1), decirFijo('No veo a nadie…')])])))), { tam: 130 }),
    ]),
  },
  {
    id: 'voz', emoji: '🎤', titulo: 'Asistente de voz', nivel: 'Intermedio', tipo: 'IA · Voz', minutos: 30,
    resumen: 'Crea tu propio asistente: Chaski escucha tus órdenes y responde hablando.',
    idea: 'El reconocimiento de voz convierte el sonido en texto. Luego el programa busca palabras clave en ese texto. Así funcionan los asistentes de los celulares y los parlantes inteligentes.',
    necesita: 'Micrófono y el navegador Chrome o Edge.',
    pasos: [
      '«al presionar Iniciar» y «decir en voz alta Hola, dime una orden».',
      'Agrega un «por siempre» y dentro «escuchar y esperar» (IA · Voz). El programa se detiene hasta que hables.',
      'Agrega «si ¿escuché hola? entonces» → «decir en voz alta Hola, qué gusto escucharte».',
      'Agrega más órdenes: «noche» → cambiar el fondo a Noche; «día» → cambiar el fondo a Cielo.',
      'Agrega «salta»: tocar el sonido salto, sumar a y 60, esperar 0.2 segundos, sumar a y -60.',
      'Prueba hablando claro y cerca del micrófono. El bloque «lo que escuché» te muestra qué entendió la IA.',
    ],
    reto: 'Haz que Chaski pregunte tu nombre con la voz y luego te salude usando «lo que escuché».',
    solucion: () => proyecto('Asistente de voz', 'cielo', [
      personaje('s1', 'Chaski', ['🤖', '😀'], 0, -30, bloques(guion(40, 40, bandera(), hablar('Hola, dime una orden'), siempre(
        B('ia_escuchar'),
        B('ap_decir', { inputs: { T: con(B('ia_lo_oido'), t('')) } }),
        si(oyo('hola'), hablar('Hola, qué gusto escucharte')),
        si(oyo('noche'), fondo('noche')),
        si(oyo('día'), fondo('cielo')),
        si(oyo('salta'), sonido('salto'), sumarY(60), esperar(0.2), sumarY(-60)),
        si(oyo('baila'), repetir(4, sumarX(20), esperar(0.1), sumarX(-20), esperar(0.1))),
        si(oyo('adiós'), hablar('Hasta luego'), B('ctl_detener', { fields: { Q: 'todo' } }))))), { tam: 160 }),
    ]),
  },
  // ------------------------------------------------------------ casos del mundo real
  {
    id: 'sueno', emoji: '😴', titulo: 'Detector de sueño al volante', nivel: 'Intermedio', tipo: 'IA · Cuerpo', minutos: 35,
    resumen: 'La cámara vigila tus ojos y suena una alarma si los cierras más de un segundo.',
    idea: 'Muchos camiones y autos modernos llevan esta misma cámara. La clave no es detectar un ojo cerrado, porque parpadeamos unas 15 veces por minuto, sino medir cuánto tiempo sigue cerrado.',
    necesita: 'Cámara a la altura de la cara y buena luz. Con lentes oscuros no funciona.',
    pasos: [
      'Crea la variable «cerrados». Al iniciar, fíjala a 0 y enciende el video.',
      'Dentro de un «por siempre» usa «si … si no» con «ojos cerrados en mi cara > 50» (IA · Cuerpo).',
      'Si están cerrados, «sumar 1 a cerrados». Si no, «fijar cerrados a 0» y «cambiar al disfraz número 1».',
      'Agrega «esperar 0.2 segundos» para medir cinco veces por segundo.',
      'Si «cerrados > 5» (más de un segundo), cambia al disfraz 2, haz sonar la alarma y di «¡Despierta!».',
      'Prueba parpadeando normal: la alarma no debe sonar. Después cierra los ojos dos segundos.',
    ],
    reto: 'Los bostezos también avisan del cansancio: cuenta cuántas veces «boca abierta» pasa de 60 y recomienda descansar al tercero.',
    solucion: () => proyecto('Detector de sueño', 'noche', [
      personaje('s1', 'Copiloto', ['😀', '😠'], 150, -90, bloques(guion(40, 40, bandera(), fijar('cerrados', n(0)), video(true), siempre(
        siSino(comparar(con(cara('ojos_cerrados'), n(0)), 'GT', n(50)), [sumar('cerrados', 1)], [fijar('cerrados', n(0)), disfraz(1)]),
        esperar(0.2),
        si(comparar(con(leer('cerrados'), n(0)), 'GT', n(5)), disfraz(2), sonido('alarma'), decir('¡Despierta! Detente a descansar.', 1))))), { tam: 110 }),
    ], { variables: variables('cerrados') }),
  },
  {
    id: 'sin-tocar', emoji: '💡', titulo: 'Interruptor sin tocar', nivel: 'Inicial', tipo: 'IA · Cuerpo', minutos: 20,
    resumen: 'Enciende y apaga la luz con un gesto, como en los hospitales, donde se evita tocar botones.',
    idea: 'Un gesto se vuelve una orden. En un quirófano el médico cambia de imagen sin tocar nada, para no ensuciarse las manos. La IA reconoce la forma de la mano y tu programa decide qué hacer.',
    necesita: 'Cámara y tu mano, a unos 50 cm.',
    pasos: [
      'El Foco tiene dos disfraces: apagado y encendido. Al iniciar, usa el disfraz 1 y enciende el video.',
      'Dentro de un «por siempre»: «si ¿mi mano hace mano abierta? entonces» cambia al disfraz 2.',
      'Agrega otro «si»: con puño, vuelve al disfraz 1.',
      'Prueba con cada mano, de cerca y de lejos. ¿Hasta qué distancia funciona?',
    ],
    reto: 'Agrega un ventilador: que encienda con «pulgar arriba» y se apague con «pulgar abajo».',
    solucion: () => proyecto('Interruptor sin tocar', 'noche', [
      personaje('s1', 'Foco', ['🌙', '💡'], 150, 70, bloques(guion(40, 40, bandera(), disfraz(1), video(true), siempre(
        si(haceGesto('abierta'), disfraz(2)), si(haceGesto('puno'), disfraz(1))))), { tam: 130 }),
    ]),
  },
  {
    id: 'puerta', emoji: '🏠', titulo: 'Puerta automática', nivel: 'Inicial', tipo: 'IA · Objetos', minutos: 20,
    resumen: 'La puerta se abre cuando la IA ve a una persona, y se cierra cuando ya no hay nadie.',
    idea: 'Una puerta con sensor de movimiento también se abre si pasa un perro. Con IA, la puerta sabe qué está viendo: aquí solo se abre para personas.',
    necesita: 'Cámara.',
    pasos: [
      'La Puerta tiene dos disfraces: cerrada (rojo) y abierta (verde). Al iniciar, usa el 1 y enciende el video.',
      'Dentro de un «por siempre» usa «si … si no» con «¿la IA detecta persona?» (IA · Objetos).',
      'Si hay una persona, cambia al disfraz 2. Si no, espera 1 segundo y vuelve al disfraz 1.',
      'Sal de la imagen y vuelve a entrar. Prueba también con un peluche: ¿se abre?',
    ],
    reto: 'Haz un control de acceso: que solo abra si ve una persona y además hace el gesto «paz».',
    solucion: () => proyecto('Puerta automática', 'blanco', [
      personaje('s1', 'Puerta', ['🔴', '🟢'], 170, -80, bloques(guion(40, 40, bandera(), disfraz(1), video(true), siempre(
        siSino(detecta('person'), [disfraz(2)], [esperar(1), disfraz(1)]), esperar(0.2)))), { tam: 130 }),
    ]),
  },
  {
    id: 'postura', emoji: '🧒', titulo: 'Entrenador de postura', nivel: 'Intermedio', tipo: 'IA · Cuerpo', minutos: 35,
    resumen: 'Te avisa cuando te encorvas frente a la computadora, comparando tu postura con la que tenías al empezar.',
    idea: 'El programa no sabe cuál es una buena postura para ti: primero la mide y la guarda. Eso se llama calibrar, y lo hacen casi todos los aparatos que miden el cuerpo.',
    necesita: 'Cámara que vea tu cabeza y tus dos hombros.',
    pasos: [
      'Crea las variables «buena» y «ahora». Enciende el video, usa «esperar hasta que ¿la IA ve mi nariz?» y di «Siéntate derecho» durante 4 segundos.',
      'Calibra: «fijar buena a (y de mi nariz − y de mi hombro derecho)». Es la altura de tu cabeza sobre el hombro.',
      'Dentro de un «por siempre», mide lo mismo en «ahora».',
      'Si «ahora» es menor que «buena − 15», te encorvaste: cambia al disfraz 2 y avisa. Si no, usa el disfraz 1.',
      'Espera 1 segundo entre medidas. Prueba acercando la cabeza a la pantalla.',
    ],
    reto: 'Agrega un contador de avisos y, al llegar a 5, recomienda levantarte y estirar.',
    solucion: () => {
      const altura = () => resta(con(parteY('nose'), n(0)), con(parteY('right_shoulder'), n(0)))
      return proyecto('Entrenador de postura', 'cielo', [
        personaje('s1', 'Entrenador', ['😀', '😠'], 170, -100, bloques(guion(40, 40, bandera(), video(true), esperarHasta(B('ia_parte_visible', { fields: { P: 'nose' } })), decir('Siéntate derecho', 4), fijar('buena', v(altura())), sonido('campana'), siempre(
          fijar('ahora', v(altura())),
          siSino(comparar(con(leer('ahora'), n(0)), 'LT', v(resta(con(leer('buena'), n(0)), n(15)))), [disfraz(2), decir('Endereza la espalda', 1.5)], [disfraz(1)]),
          esperar(1)))), { tam: 100 }),
      ], { variables: variables('buena', 'ahora') })
    },
  },

  // ------------------------------------------------------------ nivel avanzado
  {
    id: 'pong', emoji: '⚽', titulo: 'Pong contra la computadora', nivel: 'Avanzado', tipo: 'Programación', minutos: 45,
    resumen: 'Un juego completo: pelota que rebota, tu paleta con las flechas, un rival automático y marcador.',
    idea: 'Un rival automático no es magia: es una regla. La paleta rival copia la altura de la pelota usando una variable que comparten los dos personajes.',
    necesita: 'Teclado.',
    pasos: [
      'Crea las variables «puntos» y «altura».',
      'Jugador: «al presionar Iniciar», «ir a x: -190 y: 0» y un «por siempre» con dos «si»: tecla flecha arriba suma 8 a y; flecha abajo suma -8.',
      'Pelota: «fijar puntos a 0», «ir a x: 0 y: 0», «usar estilo de giro no girar» y «apuntar en dirección 60».',
      'Dentro de un «por siempre»: «mover 7 pasos», «fijar altura a (posición en y)» y «si toca un borde, rebotar».',
      'Rebote en la paleta: «si ¿tocando Jugador?»: «apuntar en dirección (0 − dirección)», «sumar a x 12», sumar 1 a puntos y un sonido.',
      'Rival: «por siempre», «dar a y el valor (altura)». Así nunca falla. La pelota rebota en él igual que en ti, pero con «sumar a x -12».',
      'Fin del juego: antes del rebote en el borde, «si (posición en x) < -212»: decir los puntos y «detener todo».',
    ],
    reto: 'Haz que el rival pueda fallar: en vez de copiar la altura, que se acerque de 5 en 5 pasos. Sube la velocidad de la pelota cada 5 puntos.',
    solucion: () => proyecto('Pong', 'noche', [
      personaje('s1', 'Pelota', ['⚽'], 0, 0, bloques(guion(40, 40, bandera(), fijar('puntos', n(0)), irXY(0, 0), B('mv_rotacion', { fields: { R: 'no' } }), apuntar(n(60)), siempre(
        mover(n(7)),
        fijar('altura', v(B('mv_y'))),
        si(comparar(v(B('mv_x')), 'LT', n(-212)), sonido('alarma'), B('ap_decir', { inputs: { T: con(unir(t('Fin del juego. Puntos: '), con(leer('puntos'), t(''))), t('')) } }), B('ctl_detener', { fields: { Q: 'todo' } })),
        B('mv_rebotar'),
        si(tocando('Jugador'), apuntar(v(resta(n(0), v(B('mv_dir'))))), sumarX(12), sumar('puntos', 1), sonido('pop')),
        si(tocando('Rival'), apuntar(v(resta(n(0), v(B('mv_dir'))))), sumarX(-12), sonido('tambor'))))), { tam: 55, rot: 'no' }),
      personaje('s2', 'Jugador', ['🏓'], -190, 0, bloques(guion(40, 40, bandera(), irXY(-190, 0), siempre(
        si(tecla('ArrowUp'), sumarY(8)), si(tecla('ArrowDown'), sumarY(-8))))), { tam: 90, rot: 'no' }),
      personaje('s3', 'Rival', ['🥅'], 200, 0, bloques(guion(40, 40, bandera(), irXY(200, 0), siempre(
        B('mv_fijar_y', { inputs: { N: v(leer('altura')) } })))), { tam: 90, rot: 'no' }),
    ], { variables: variables('puntos', 'altura') }),
  },
  {
    id: 'espiral', emoji: '🌟', titulo: 'Arte matemático: espirales', nivel: 'Avanzado', tipo: 'Programación', minutos: 30,
    resumen: 'Dibuja figuras que parecen hechas a mano con solo cuatro bloques y una variable que crece.',
    idea: 'Un patrón aparece cuando repites una regla sencilla y cambias un solo número en cada vuelta. Así se generan muchas imágenes por computadora.',
    necesita: 'Nada más que la computadora.',
    pasos: [
      'Crea la variable «paso».',
      '«al presionar Iniciar», «borrar todo lo dibujado», «ir a x: 0 y: 0», «fijar paso a 2» y «bajar el lápiz».',
      'Agrega «repetir 110 veces».',
      'Dentro: «mover (paso) pasos», «girar ↻ 89 grados» y «cambiar paso por 2».',
      'Para cambiar de color a mitad del dibujo: «si paso > 110 entonces usar el color morado».',
      'Prueba otros ángulos: 91, 120, 144, 61. Cada número da una figura distinta.',
    ],
    reto: 'Pregunta el ángulo al usuario con «preguntar … y esperar» y úsalo en el giro. ¿Con qué ángulo sale una estrella?',
    solucion: () => proyecto('Espirales', 'blanco', [
      personaje('s1', 'Lápiz', ['✏️'], 0, 0, bloques(guion(40, 40, bandera(), B('lz_borrar'), irXY(0, 0), apuntar(n(90)), fijar('paso', n(2)),
        B('lz_color', { fields: { C: 'azul' } }), B('lz_grosor', { inputs: { N: n(2) } }), B('lz_bajar'),
        repetir(110, mover(v(leer('paso'))), B('mv_girar_der', { inputs: { N: n(89) } }), sumar('paso', 2),
          si(comparar(v(leer('paso')), 'GT', n(110)), B('lz_color', { fields: { C: 'morado' } }))),
        B('lz_subir'))), { tam: 60, rot: 'todo' }),
    ], { variables: variables('paso') }),
  },
  {
    id: 'trivia', emoji: '❓', titulo: 'Trivia de robótica con vidas', nivel: 'Avanzado', tipo: 'Programación', minutos: 35,
    resumen: 'Un concurso de preguntas con puntaje, tres vidas y un final distinto según cómo te vaya.',
    idea: 'El programa compara lo que escribes con una palabra clave. Buscar si la respuesta «contiene» la clave acepta mayúsculas, frases largas y pequeños errores.',
    necesita: 'Teclado.',
    pasos: [
      'Crea las variables «puntos» y «vidas». Al iniciar: puntos a 0 y vidas a 3.',
      'Primera pregunta: «preguntar ¿Qué sensor mide distancia con sonido? y esperar».',
      'Agrega un «si … entonces / si no» con «¿(respuesta) contiene ultras?».',
      'Si acierta: suma 10 a puntos y un sonido. Si no: resta 1 a vidas y explica la respuesta correcta.',
      'Repite el mismo grupo de bloques para dos preguntas más (clic derecho, «Duplicar»).',
      'Al final: «si puntos > 15» felicita; si no, invita a jugar otra vez. Muestra el puntaje con «unir».',
    ],
    reto: 'Termina el juego apenas las vidas lleguen a 0 y agrega dos preguntas tuyas sobre tu kit.',
    solucion: () => proyecto('Trivia de robótica', 'cuadricula', [
      personaje('s1', 'Chaski', ['🤖', '😀', '😠'], 0, -40, bloques(guion(40, 40, bandera(), fijar('puntos', n(0)), fijar('vidas', n(3)), disfraz(1),
        ...pregunta('¿Qué sensor mide distancia con sonido?', 'ultras', 'Era el sensor ultrasónico.'),
        ...pregunta('¿Qué pieza hace girar las ruedas de un robot?', 'motor', 'Eran los motores.'),
        ...pregunta('¿Cómo se llama repetir órdenes muchas veces: bucle o variable?', 'bucle', 'Se llama bucle.'),
        siSino(comparar(v(leer('puntos')), 'GT', n(15)),
          [disfraz(2), sonido('campana'), B('ap_decir', { inputs: { T: con(unir(t('¡Experto en robótica! Puntos: '), con(leer('puntos'), t(''))), t('')) } })],
          [disfraz(1), B('ap_decir', { inputs: { T: con(unir(t('Sigue practicando. Puntos: '), con(leer('puntos'), t(''))), t('')) } })]))), { tam: 150 }),
    ], { variables: variables('puntos', 'vidas') }),
  },
  {
    entrenas: true,
    id: 'calidad', emoji: '✅', titulo: 'Control de calidad con IA', nivel: 'Avanzado', tipo: 'IA · Imagen', minutos: 45,
    resumen: 'Como en una fábrica: la IA revisa piezas, cuenta buenas y defectuosas, y solo decide cuando está segura.',
    idea: 'Un modelo siempre responde algo, aunque dude. Por eso se usa un umbral: si la seguridad es menor al 80 %, el sistema no decide. Además cuenta cada pieza una sola vez esperando a que la mesa quede vacía.',
    necesita: 'Cámara y dos tipos de objetos (por ejemplo, tapas enteras y tapas rotas, o papeles lisos y arrugados).',
    pasos: [
      'En «Entrenar modelo» crea tres clases: Buena, Defectuosa y Vacío (la mesa sin nada). Graba unos 30 ejemplos de cada una.',
      'Crea las variables «buenas» y «defectuosas» y ponlas en 0 al iniciar.',
      'Dentro de un «por siempre» pon un «si … entonces / si no» con «seguridad de la IA (%) < 80». Si duda: «decir No estoy segura. Acerca la pieza…».',
      'En el «si no»: «si ¿la IA ve Buena?»: suma 1 a buenas, sonido y mensaje.',
      'Para no contar la misma pieza muchas veces, termina ese «si» con «esperar hasta que ¿la IA ve Vacío?».',
      'Haz lo mismo para Defectuosa. Cuando ve Vacío, muestra el total con «unir».',
    ],
    reto: 'Calcula el porcentaje de piezas defectuosas y haz sonar la alarma si pasa del 30 %.',
    solucion: () => proyecto('Control de calidad', 'blanco', [
      personaje('s1', 'Chaski', ['🤖', '😀', '😠'], -160, -100, bloques(guion(40, 40, bandera(), fijar('buenas', n(0)), fijar('defectuosas', n(0)), siempre(
        siSino(comparar(v(B('ia_seguridad')), 'LT', n(80)),
          [disfraz(1), decirFijo('No estoy segura. Acerca la pieza…')],
          [si(iaVe('Buena'), disfraz(2), sumar('buenas', 1), sonido('moneda'), decirFijo('Pieza buena'), esperarHasta(iaVe('Vacío'))),
            si(iaVe('Defectuosa'), disfraz(3), sumar('defectuosas', 1), sonido('alarma'), decirFijo('Pieza con defecto'), esperarHasta(iaVe('Vacío'))),
            si(iaVe('Vacío'), disfraz(1), B('ap_decir', { inputs: { T: con(unir(con(unir(t('Buenas: '), con(leer('buenas'), t(''))), t('')), con(unir(t(' · Defectuosas: '), con(leer('defectuosas'), t(''))), t(''))), t('')) } }))])))), { tam: 130 }),
    ], { clases: ['Buena', 'Defectuosa', 'Vacío'], variables: variables('buenas', 'defectuosas') }),
  },
  {
    id: 'aforo', emoji: '🏠', titulo: 'Aforo inteligente', nivel: 'Avanzado', tipo: 'IA · Objetos', minutos: 35,
    resumen: 'Un sistema que cuenta personas, recuerda el máximo que vio y avisa cuando se supera el límite.',
    idea: 'Contar objetos en una imagen sirve para tomar decisiones: cuántas personas hay en una sala, cuántos autos en un parqueadero. Guardar el valor más alto es llevar una estadística.',
    necesita: 'Cámara y dos o tres personas (o fotos de personas en el celular).',
    pasos: [
      'Crea las variables «límite» y «máximo». Al iniciar: límite a 2, máximo a 0 y «encender el video en el escenario».',
      'Dentro de un «por siempre»: «si (cantidad de persona) > (máximo)» entonces «fijar máximo a (cantidad de persona)».',
      'Agrega un «si … entonces / si no» con «(cantidad de persona) > (límite)».',
      'Si se supera: disfraz enojado, «decir Aforo superado», sonido de alarma y «esperar 1 segundos».',
      'Si no: «decir (unir Personas: con cantidad de persona)».',
      'Añade un segundo programa: «al presionar la tecla espacio», «decir (unir Máximo visto: con máximo) durante 3 segundos».',
    ],
    reto: 'Cambia el límite con las flechas arriba y abajo mientras el programa corre.',
    solucion: () => proyecto('Aforo inteligente', 'blanco', [
      personaje('s1', 'Chaski', ['🤖', '😀', '😠'], -170, -110, bloques(
        guion(40, 40, bandera(), video(true), fijar('límite', n(2)), fijar('máximo', n(0)), siempre(
          si(comparar(v(cuenta('person')), 'GT', v(leer('máximo'))), fijar('máximo', v(cuenta('person')))),
          siSino(comparar(v(cuenta('person')), 'GT', v(leer('límite'))),
            [disfraz(3), decirFijo('Aforo superado'), sonido('alarma'), esperar(1)],
            [disfraz(2), B('ap_decir', { inputs: { T: con(unir(t('Personas: '), con(cuenta('person'), t(''))), t('')) } })]))),
        guion(420, 40, B('ev_tecla', { fields: { K: 'espacio' } }), B('ap_decir_seg', { inputs: { T: con(unir(t('Máximo visto: '), con(leer('máximo'), t(''))), t('')), S: n(3) } }))), { tam: 130 }),
    ], { variables: variables('límite', 'máximo') }),
  },
  {
    id: 'seguidor', emoji: '📡', titulo: 'Robot que sigue un objeto', nivel: 'Avanzado', tipo: 'IA · Objetos', minutos: 40,
    resumen: 'Chaski persigue una botella por la pantalla con el mismo método que usan los robots reales.',
    idea: 'Se llama control proporcional: el robot calcula el error (qué tan lejos está del objetivo) y se mueve una parte de esa distancia. Lejos avanza rápido; cerca, despacio y sin pasarse.',
    necesita: 'Cámara y una botella (o una taza: cambia el objeto en el menú).',
    pasos: [
      'Crea la variable «error». Al iniciar: «encender el video en el escenario».',
      'Dentro de un «por siempre» pon «si ¿la IA detecta botella? entonces / si no».',
      'Calcula el error: «fijar error a ((x de botella) − (posición en x))».',
      'Muévete una parte del error: «sumar a x ((error) ÷ 8)».',
      'Haz lo mismo en vertical con «y de botella» y «posición en y».',
      'En el «si no»: «decir Muéstrame una botella».',
    ],
    reto: 'Cambia el 8 por 2 y por 30. ¿Qué pasa con el movimiento? Ese número se llama ganancia.',
    solucion: () => proyecto('Robot seguidor', 'blanco', [
      personaje('s1', 'Chaski', ['🤖', '😀'], 0, -100, bloques(guion(40, 40, bandera(), video(true), siempre(
        siSino(detecta('bottle'),
          [disfraz(2), fijar('error', v(resta(v(B('ia_obj_x', { fields: { O: 'bottle' } })), v(B('mv_x'))))),
            B('mv_cambiar_x', { inputs: { N: v(dividir(v(leer('error')), n(8))) } }),
            B('mv_cambiar_y', { inputs: { N: v(dividir(v(resta(v(B('ia_obj_y', { fields: { O: 'bottle' } })), v(B('mv_y')))), n(8))) } }),
            B('ap_decir', { inputs: { T: con(unir(t('Error: '), con(B('op_redondear', { inputs: { N: v(leer('error')) } }), t(''))), t('')) } })],
          [disfraz(1), decirFijo('Muéstrame una botella')])))), { tam: 90, rot: 'no' }),
    ], { variables: variables('error') }),
  },
  {
    id: 'volante', emoji: '🚗', titulo: 'Carrera con volante de manos', nivel: 'Avanzado', tipo: 'IA · Cuerpo', minutos: 45,
    resumen: 'Conduce con las manos en el aire, como si sujetaras un volante, y esquiva las cajas.',
    idea: 'La IA entrega la posición de cada mano como números. Restando la altura de una mano y la otra se obtiene cuánto está girado tu «volante».',
    necesita: 'Cámara y espacio para mover los brazos.',
    pasos: [
      'Crea las variables «puntos» y «vidas».',
      'Auto: al iniciar, «encender el video en el escenario», vidas a 3 y puntos a 0.',
      'Dentro de un «por siempre»: «sumar a x (((y de mi mano izquierda) − (y de mi mano derecha)) ÷ 6)».',
      'Caja: «ir a x: 0 y: 170» y «repetir hasta que (vidas) < 1».',
      'Dentro: «sumar a y -6». «si (posición en y) < -170»: suma 1 a puntos y vuelve arriba en una x al azar entre -200 y 200.',
      'También dentro: «si ¿tocando Auto?»: resta 1 a vidas, sonido de alarma y vuelve arriba.',
      'Al terminar el repetir: decir cuántas cajas esquivaste y «detener todo».',
    ],
    reto: 'Haz que las cajas caigan más rápido según los puntos: en vez de -6, usa (-6 − puntos ÷ 3).',
    solucion: () => proyecto('Carrera con volante', 'pista', [
      personaje('s1', 'Auto', ['🚗', '🚕'], 0, -130, bloques(guion(40, 40, bandera(), video(true), B('ia_video_transp', { inputs: { N: n(70) } }), fijar('vidas', n(3)), fijar('puntos', n(0)), irXY(0, -130), siempre(
        B('mv_cambiar_x', { inputs: { N: v(dividir(v(resta(v(parteY('left_wrist')), v(parteY('right_wrist')))), n(6))) } })))), { tam: 110, rot: 'no' }),
      personaje('s2', 'Caja', ['📦'], 0, 170, bloques(guion(40, 40, bandera(), irXY(0, 170), esperar(2),
        B('ctl_repetir_hasta', { inputs: { C: { block: comparar(v(leer('vidas')), 'LT', n(1)) }, DO: { block: pila(
          sumarY(-6),
          si(comparar(v(B('mv_y')), 'LT', n(-170)), sumar('puntos', 1), B('mv_ir_xy', { inputs: { X: v(azar(-200, 200)), Y: n(170) } })),
          si(tocando('Auto'), sumar('vidas', -1), sonido('alarma'), B('mv_ir_xy', { inputs: { X: v(azar(-200, 200)), Y: n(170) } }))) } } }),
        B('ap_decir', { inputs: { T: con(unir(t('Fin. Cajas esquivadas: '), con(leer('puntos'), t(''))), t('')) } }), B('ctl_detener', { fields: { Q: 'todo' } }))), { tam: 90, rot: 'no' }),
    ], { variables: variables('puntos', 'vidas') }),
  },
  {
    id: 'simon', emoji: '✋', titulo: 'Simón dice con el cuerpo', nivel: 'Avanzado', tipo: 'IA · Cuerpo', minutos: 45,
    resumen: 'Chaski da órdenes al azar y comprueba con la cámara si las cumples a tiempo.',
    idea: 'Para saber si levantaste una mano, el programa mira un número: la altura (y) de tu muñeca. Combinar condiciones con «y» y «o» permite revisar varias órdenes distintas.',
    necesita: 'Cámara y espacio para verte de la cintura para arriba.',
    pasos: [
      'Crea las variables «orden» y «puntos». Al iniciar: video encendido y puntos a 0.',
      'Agrega «repetir 8 veces». Dentro: «fijar orden a número al azar entre 1 y 2».',
      'Si orden = 1: «decir ¡Mano derecha arriba!»; si no: «decir ¡Mano izquierda arriba!».',
      '«reiniciar cronómetro» y luego «esperar hasta que»: (orden = 1 y la y de mi mano derecha > 60) o (orden = 2 y la y de mi mano izquierda > 60) o (cronómetro > 4).',
      'Después: «si cronómetro < 4» suma 1 a puntos y toca un sonido; si no, otro sonido: se acabó el tiempo.',
      '«decir Baja las manos» y «esperar 1.5 segundos» antes de la siguiente orden.',
      'Al final, muestra el puntaje con «unir».',
    ],
    reto: 'Agrega una tercera orden: las dos manos arriba. Reduce el tiempo a 2.5 segundos.',
    solucion: () => proyecto('Simón dice', 'cielo', [
      personaje('s1', 'Chaski', ['🤖', '😀', '😠'], -160, -100, bloques(guion(40, 40, bandera(), video(true), fijar('puntos', n(0)), disfraz(1), decir('Haz lo que te diga. ¡Atento!', 2),
        repetir(8,
          fijar('orden', v(azar(1, 2))),
          siSino(comparar(v(leer('orden')), 'EQ', n(1)), [decirFijo('¡Mano derecha arriba!')], [decirFijo('¡Mano izquierda arriba!')]),
          B('se_reiniciar_crono'),
          esperarHasta(o(
            y(comparar(v(leer('orden')), 'EQ', n(1)), comparar(v(parteY('right_wrist')), 'GT', n(60))),
            o(y(comparar(v(leer('orden')), 'EQ', n(2)), comparar(v(parteY('left_wrist')), 'GT', n(60))),
              comparar(v(B('se_cronometro')), 'GT', n(4))))),
          siSino(comparar(v(B('se_cronometro')), 'LT', n(4)), [disfraz(2), sumar('puntos', 1), sonido('moneda')], [disfraz(3), sonido('láser')]),
          decirFijo('Baja las manos'), esperar(1.5)),
        B('ap_decir', { inputs: { T: con(unir(t('Puntaje: '), con(unir(con(leer('puntos'), t('')), t(' de 8')), t(''))), t('')) } }))), { tam: 130 }),
    ], { variables: variables('orden', 'puntos') }),
  },
  {
    id: 'pizarra', emoji: '✏️', titulo: 'Pizarra en el aire', nivel: 'Avanzado', tipo: 'IA · Cuerpo', minutos: 35,
    resumen: 'Dibuja moviendo la mano frente a la cámara: una mano pinta y la otra levanta el lápiz.',
    idea: 'Dos partes del cuerpo pueden tener trabajos distintos: una entrega la posición y la otra funciona como un botón. Así se crean controles sin tocar nada.',
    necesita: 'Cámara y espacio para mover los brazos.',
    pasos: [
      'Al iniciar: «encender el video en el escenario», «fijar la transparencia del video al 60 %», «borrar todo lo dibujado» y «fijar el grosor del lápiz a 4».',
      'Dentro de un «por siempre»: «ir a mi mano derecha».',
      'Agrega «si (y de mi mano izquierda) > 60 entonces subir el lápiz, si no bajar el lápiz». Levantar la izquierda deja de pintar.',
      'Añade «si ¿tecla espacio presionada?» con «borrar todo lo dibujado».',
      'Añade teclas para colores: r para rojo, a para azul, v para verde.',
    ],
    reto: 'Cambia el grosor según la distancia entre tus manos: manos separadas, trazo grueso.',
    solucion: () => proyecto('Pizarra en el aire', 'blanco', [
      personaje('s1', 'Lápiz', ['✏️'], 0, 0, bloques(guion(40, 40, bandera(), video(true), B('ia_video_transp', { inputs: { N: n(60) } }), B('lz_borrar'), B('lz_grosor', { inputs: { N: n(4) } }), B('lz_color', { fields: { C: 'azul' } }), siempre(
        B('ia_ir_a_parte', { fields: { P: 'right_wrist' } }),
        siSino(comparar(v(parteY('left_wrist')), 'GT', n(60)), [B('lz_subir')], [B('lz_bajar')]),
        si(tecla('espacio'), B('lz_borrar')),
        si(tecla('r'), B('lz_color', { fields: { C: 'rojo' } })),
        si(tecla('a'), B('lz_color', { fields: { C: 'azul' } })),
        si(tecla('v'), B('lz_color', { fields: { C: 'verde' } }))))), { tam: 60, rot: 'no' }),
    ]),
  },
  {
    id: 'robot-voz', emoji: '🤖', titulo: 'Robot dibujante por voz', nivel: 'Avanzado', tipo: 'IA · Voz', minutos: 40,
    resumen: 'Dale órdenes habladas a un robot que dibuja: adelante, derecha, izquierda, rojo, borra.',
    idea: 'Una interfaz de voz convierte lo que dices en texto y busca palabras clave. Con pocas palabras bien elegidas se puede manejar una máquina completa.',
    necesita: 'Micrófono y navegador Chrome o Edge.',
    pasos: [
      'Al iniciar: «borrar todo lo dibujado», «ir a x: 0 y: 0», «apuntar en dirección 90» y «bajar el lápiz».',
      'Dentro de un «por siempre», lo primero es «escuchar y esperar».',
      'Agrega «si ¿escuché adelante?» con «mover 60 pasos».',
      'Agrega «si ¿escuché derecha?» con «girar ↻ 90 grados» y lo mismo para izquierda.',
      'Agrega órdenes de color (rojo, azul) y «borra» para limpiar.',
      'Con «alto», el robot se despide y usa «detener todo».',
    ],
    reto: 'Agrega la orden «cuadrado»: que el robot dibuje un cuadrado completo con un «repetir 4 veces».',
    solucion: () => proyecto('Robot dibujante por voz', 'cuadricula', [
      personaje('s1', 'Chaski', ['🤖'], 0, 0, bloques(guion(40, 40, bandera(), B('lz_borrar'), irXY(0, 0), apuntar(n(90)), B('lz_grosor', { inputs: { N: n(3) } }), B('lz_bajar'),
        decir('Dime: adelante, derecha, izquierda, rojo, azul, borra o alto', 3),
        siempre(
          B('ia_escuchar'),
          si(oyo('adelante'), mover(n(60))),
          si(oyo('derecha'), B('mv_girar_der', { inputs: { N: n(90) } })),
          si(oyo('izquierda'), B('mv_girar_izq', { inputs: { N: n(90) } })),
          si(oyo('rojo'), B('lz_color', { fields: { C: 'rojo' } })),
          si(oyo('azul'), B('lz_color', { fields: { C: 'azul' } })),
          si(oyo('borra'), B('lz_borrar')),
          si(oyo('alto'), decir('Hasta luego', 1.5), B('ctl_detener', { fields: { Q: 'todo' } }))))), { tam: 70, rot: 'todo' }),
    ]),
  },
  // ------------------------------------------------ clones, listas y gestos
  {
    id: 'meteoritos', emoji: '🚀', titulo: 'Lluvia de meteoritos', nivel: 'Avanzado', tipo: 'Programación', minutos: 50,
    resumen: 'Un juego de verdad: decenas de meteoritos caen a la vez y tu nave los esquiva. Todos salen de un solo personaje.',
    idea: 'Un clon es una copia de un personaje que nace mientras el programa corre. Programas uno solo y cada copia sigue las mismas órdenes por su cuenta: así se hacen las lluvias, los disparos y los enemigos de los videojuegos.',
    necesita: 'Teclado.',
    pasos: [
      'Crea las variables «puntos» y «vidas».',
      'Nave: al iniciar, puntos a 0 y vidas a 3. Luego «repetir hasta que (vidas) < 1» con las flechas izquierda y derecha sumando -8 y 8 a x.',
      'Después de ese repetir: decir los puntos y «detener todo».',
      'Meteorito: al iniciar, «esconder» (el original no juega) y «repetir hasta que (vidas) < 1»: «crear un clon de mí» y «esperar 0.6 segundos».',
      'Meteorito, segundo programa: «al comenzar como clon», «ir a x: (número al azar entre -220 y 220) y: 170» y «mostrar».',
      'Debajo: «repetir hasta que (posición en y) < -170»: «sumar a y -5». Si toca la Nave: resta 1 a vidas, sonido y «eliminar este clon».',
      'Al salir del repetir, el meteorito llegó al suelo: suma 1 a puntos y «eliminar este clon».',
    ],
    reto: 'Haz que caigan más rápido según los puntos, y agrega estrellas (otro personaje con clones) que den 5 puntos al tocarlas.',
    solucion: () => proyecto('Lluvia de meteoritos', 'espacio', [
      personaje('s1', 'Nave', ['🚀'], 0, -140, bloques(guion(40, 40, bandera(), fijar('puntos', n(0)), fijar('vidas', n(3)), irXY(0, -140),
        B('ctl_repetir_hasta', { inputs: { C: { block: comparar(v(leer('vidas')), 'LT', n(1)) }, DO: { block: pila(
          si(tecla('ArrowLeft'), sumarX(-8)), si(tecla('ArrowRight'), sumarX(8))) } } }),
        sonido('alarma'), B('ap_decir', { inputs: { T: con(unir(t('Fin del juego. Puntos: '), con(leer('puntos'), t(''))), t('')) } }), B('ctl_detener', { fields: { Q: 'todo' } }))), { tam: 90, rot: 'no' }),
      personaje('s2', 'Meteorito', ['🔥'], 0, 170, bloques(
        guion(40, 40, bandera(), B('ap_esconder'), esperar(0.5),
          B('ctl_repetir_hasta', { inputs: { C: { block: comparar(v(leer('vidas')), 'LT', n(1)) }, DO: { block: pila(B('ctl_clonar'), esperar(0.6)) } } })),
        guion(40, 320, B('ctl_al_clonar'), B('mv_ir_xy', { inputs: { X: v(azar(-220, 220)), Y: n(170) } }), B('ap_mostrar'),
          B('ctl_repetir_hasta', { inputs: { C: { block: comparar(v(B('mv_y')), 'LT', n(-170)) }, DO: { block: pila(
            sumarY(-5),
            si(tocando('Nave'), sumar('vidas', -1), sonido('láser'), B('ctl_borrar_clon'))) } } }),
          sumar('puntos', 1), B('ctl_borrar_clon'))), { tam: 70, rot: 'no' }),
    ], { variables: variables('puntos', 'vidas') }),
  },
  {
    id: 'compras', emoji: '📦', titulo: 'Lista de compras con memoria', nivel: 'Avanzado', tipo: 'Programación', minutos: 40,
    resumen: 'Chaski anota todo lo que le dictas, sin límite, y después te lo lee numerado.',
    idea: 'Una variable guarda un solo dato. Una lista guarda muchos con un solo nombre, y cada uno tiene su número de posición. Con un contador se recorre la lista de principio a fin.',
    necesita: 'Teclado.',
    pasos: [
      'Crea las variables «listo» e «i». Al iniciar: «vaciar la lista compras» y «fijar listo a 0».',
      'Agrega «repetir hasta que (listo) = 1». Dentro: «preguntar ¿Qué falta comprar? (escribe fin para terminar) y esperar».',
      'Con un «si … entonces / si no»: si (respuesta) = fin, «fijar listo a 1»; si no, «añadir (respuesta) a la lista compras».',
      'Para leerla: «fijar i a 1» y «repetir (largo de la lista compras) veces».',
      'Dentro: «decir (unir (i) con (unir . con (elemento (i) de la lista compras))) durante 1.5 segundos» y «cambiar i por 1».',
      'Al final: «decir (unir Total: con (largo de la lista compras))».',
    ],
    reto: 'No anotes un producto repetido: usa «¿la lista compras contiene …?» antes de añadir.',
    solucion: () => proyecto('Lista de compras', 'cuadricula', [
      personaje('s1', 'Chaski', ['🤖', '😀'], 0, -40, bloques(guion(40, 40, bandera(), B('ls_vaciar', { fields: { L: 'compras' } }), fijar('listo', n(0)),
        B('ctl_repetir_hasta', { inputs: { C: { block: comparar(v(leer('listo')), 'EQ', n(1)) }, DO: { block: pila(
          B('se_preguntar', { inputs: { T: t('¿Qué falta comprar? (escribe fin para terminar)') } }),
          siSino(comparar(con(B('se_respuesta'), t('')), 'EQ', t('fin')),
            [fijar('listo', n(1))],
            [B('ls_agregar', { fields: { L: 'compras' }, inputs: { V: con(B('se_respuesta'), t('')) } }), sonido('pop')])) } } }),
        disfraz(2), fijar('i', n(1)),
        B('ctl_repetir', { inputs: { N: v(B('ls_largo', { fields: { L: 'compras' } }), 1), DO: { block: pila(
          B('ap_decir_seg', { inputs: { T: con(unir(con(leer('i'), t('')), con(unir(t('. '), con(B('ls_elemento', { fields: { L: 'compras' }, inputs: { N: v(leer('i'), 1) } }), t(''))), t(''))), t('')), S: n(1.5) } }),
          sumar('i', 1)) } } }),
        B('ap_decir', { inputs: { T: con(unir(t('Total de productos: '), con(B('ls_largo', { fields: { L: 'compras' } }), t(''))), t('')) } }))), { tam: 150 }),
    ], { variables: variables('listo', 'i') }),
  },
  {
    id: 'dedos', emoji: '✋', titulo: 'Muéstrame los dedos', nivel: 'Avanzado', tipo: 'IA · Cuerpo', minutos: 35,
    resumen: 'Chaski pide un número y tú respondes mostrando esa cantidad de dedos a la cámara.',
    idea: 'La IA encuentra 21 puntos en tu mano. Comparando la punta de cada dedo con su nudillo sabe cuáles están estirados: con eso una computadora puede leer números y gestos sin teclado.',
    necesita: 'Cámara y tu mano bien iluminada, a unos 50 cm.',
    pasos: [
      'Crea las variables «meta» y «puntos». Al iniciar: «encender el video en el escenario» y puntos a 0.',
      'Agrega «repetir 5 veces». Dentro: «fijar meta a número al azar entre 1 y 5».',
      '«decir (unir Muéstrame con (unir (meta) con dedos))».',
      '«esperar hasta que (dedos levantados) = (meta)».',
      'Cuando acierta: suma 1 a puntos, un sonido y «esperar 1 segundos».',
      'Al final: «decir ¡Lo lograste!». Prueba también el bloque «¿mi mano hace puño?».',
    ],
    reto: 'Mide el tiempo con el cronómetro y guarda el mejor en una variable «récord».',
    solucion: () => proyecto('Muéstrame los dedos', 'cielo', [
      personaje('s1', 'Chaski', ['🤖', '😀'], -160, -100, bloques(guion(40, 40, bandera(), video(true), fijar('puntos', n(0)), disfraz(1), decir('Responde con tu mano', 2),
        repetir(5,
          fijar('meta', v(azar(1, 5))),
          B('ap_decir', { inputs: { T: con(unir(t('Muéstrame '), con(unir(con(leer('meta'), t('')), t(' dedos')), t(''))), t('')) } }),
          esperarHasta(comparar(v(B('ia_dedos')), 'EQ', v(leer('meta')))),
          disfraz(2), sumar('puntos', 1), sonido('moneda'), esperar(1), disfraz(1)),
        sonido('campana'), decirFijo('¡Lo lograste!'))), { tam: 130 }),
    ], { variables: variables('meta', 'puntos') }),
  },
  {
    id: 'sentadillas', emoji: '🧒', titulo: 'Contador de sentadillas', nivel: 'Avanzado', tipo: 'IA · Cuerpo', minutos: 45,
    resumen: 'Un entrenador que cuenta tus sentadillas mirando cómo sube y baja tu cadera.',
    idea: 'Para contar repeticiones no basta mirar una posición: hay que recordar el estado. El programa anota «estoy abajo» y solo suma cuando vuelves a subir. Así funcionan las aplicaciones de ejercicio.',
    necesita: 'Cámara y espacio para que se te vea de la cabeza a las rodillas.',
    pasos: [
      'Crea las variables «base», «abajo» y «cuenta». Al iniciar: video encendido, cuenta a 0 y abajo a 0.',
      'Calibra: «decir Párate derecho durante 3 segundos» y luego «fijar base a (y de mi cadera derecha)».',
      'Dentro de un «por siempre»: «si (y de mi cadera derecha) < ((base) − 40) y (abajo) = 0»: «fijar abajo a 1».',
      'Otro «si»: «(y de mi cadera derecha) > ((base) − 15) y (abajo) = 1»: «fijar abajo a 0», suma 1 a cuenta y un sonido.',
      'Al final del «por siempre»: «decir (unir Sentadillas: con (cuenta))».',
    ],
    reto: 'Termina al llegar a 10 y di cuánto tiempo tardaste. Cambia la cadera por la muñeca para contar saltos de brazos.',
    solucion: () => proyecto('Contador de sentadillas', 'blanco', [
      personaje('s1', 'Chaski', ['🤖', '😀'], -170, -110, bloques(guion(40, 40, bandera(), video(true), fijar('cuenta', n(0)), fijar('abajo', n(0)),
        decir('Párate derecho, que te vea completo', 3), fijar('base', v(parteY('right_hip'))), sonido('campana'),
        siempre(
          si(y(comparar(v(parteY('right_hip')), 'LT', v(resta(v(leer('base')), n(40)))), comparar(v(leer('abajo')), 'EQ', n(0))), fijar('abajo', n(1)), disfraz(2)),
          si(y(comparar(v(parteY('right_hip')), 'GT', v(resta(v(leer('base')), n(15)))), comparar(v(leer('abajo')), 'EQ', n(1))), fijar('abajo', n(0)), sumar('cuenta', 1), sonido('pop'), disfraz(1)),
          B('ap_decir', { inputs: { T: con(unir(t('Sentadillas: '), con(leer('cuenta'), t(''))), t('')) } })))), { tam: 130 }),
    ], { variables: variables('base', 'abajo', 'cuenta') }),
  },
]

/** Proyecto para empezar una actividad paso a paso: los personajes listos y los bloques por armar. */
export function proyectoInicial(a: Actividad): Proyecto {
  const p = a.solucion()
  p.sprites = p.sprites.map((s, i) => ({ ...s, bloques: bloques(...(i === 0 ? [guion(40, 40, bandera())] : [])) }))
  p.variables = []
  return p
}
