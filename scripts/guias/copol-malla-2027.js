/**
 * COPOL — malla 2027 del colegio (documentos «copia de los utiles Chaski.xlsx» e
 * «Informatica_Robotica_4to_EGB_PEP.docx»).
 *
 * Cada grado se ordena en los cuatro parciales del colegio. Las clases de la malla van como
 * prácticas (en orden), el proyecto integrador como principal y los proyectos ChaskiBots que
 * ya estaban cargados pasan a «adicionales» (no se borran).
 *
 * La respuesta correcta de cada pregunta se escribe primera; scripts/copol-malla.js la reparte.
 */
const P = (pregunta, opciones, explicacion) => ({ pregunta, opciones, correcta: 0, explicacion })
const paso = ([titulo, texto, consejo]) => ({ titulo, texto, ...(consejo ? { consejo } : {}) })
const falla = ([problema, revisa]) => ({ problema, revisa })

/** Una clase: los textos van en forma corta y aquí se arma la guía de 6 etapas. */
function clase(slug, titulo, descripcion, objetivos, d) {
  return {
    slug, titulo, descripcion, objetivos,
    guia: {
      reto: { texto: d.reto, paraQue: d.paraQue, duracion: d.duracion || '40 minutos' },
      piezas: d.piezas,
      pasos: d.pasos.map(paso),
      codigo: (d.codigo || []).map(([t, x, fragmento]) => ({ titulo: t, texto: x, ...(fragmento ? { fragmento } : {}) })),
      prueba: { queDebePasar: d.debePasar, siNoFunciona: d.fallas.map(falla) },
      demuestra: { reto: d.demuestra, preguntas: d.preguntas.map(q => P(...q)) },
    },
  }
}

// ───────────────────────── piezas y avisos que se repiten ─────────────────────────
const COMPU = { nombre: 'Computadora con internet', paraQue: 'Aquí se trabaja toda la clase.', cuidado: 'Guarda tu trabajo antes de cerrar.' }
const PLATAFORMA = { nombre: 'Tu cuenta de ChaskiBots', paraQue: 'Entras con tu código de estudiante. En el menú «Simuladores» están todos los simuladores.' }
const PILAS6 = { nombre: 'Portabaterías con 4 pilas AAA (6 V)', paraQue: 'Da la energía del circuito. Cable rojo: positivo (+). Cable negro: negativo (–).', cuidado: 'Nunca juntes el rojo con el negro directamente: las pilas se calientan.' }
const PROTO = { nombre: 'Protoboard', paraQue: 'Base para armar circuitos sin soldar. Las líneas largas de los bordes reparten el positivo (roja) y el negativo (azul).', cuidado: 'Los agujeros de una misma fila corta están unidos por dentro.' }
const R220 = { nombre: 'Resistencia de 220 Ω', paraQue: 'Frena la corriente para proteger a las otras piezas.', cuidado: 'Franjas rojo, rojo, café. No tiene lado.' }
const SEMAFORO = { nombre: 'Módulo de semáforo de tres LED', paraQue: 'Trae una luz roja, una amarilla y una verde en una sola plaquita.', cuidado: 'Tiene 4 patas: R, Y, G (una por color) y GND, que va al negativo.' }
const BOTON = { nombre: 'Botonera de 12 mm', paraQue: 'Deja pasar la corriente solo mientras la presionas.', cuidado: 'Se coloca a caballo sobre el canal central de la protoboard.' }
const BUZZER = { nombre: 'Buzzer', paraQue: 'Suena cuando recibe corriente.', cuidado: 'La pata larga (o la marca +) va hacia el positivo.' }
const POT = { nombre: 'Potenciómetro de 500 kΩ', paraQue: 'Resistencia que cambia al girar la perilla.', cuidado: 'Tiene tres patas: la del centro es la que cambia.' }
const TRANSISTOR = { nombre: 'Transistor 2N2222A', paraQue: 'Es un interruptor que se maneja con una corriente muy pequeña.', cuidado: 'Con la cara plana hacia ti, las patas son: emisor, base, colector. Si el tuyo es de lata metálica, pregunta a tu docente el orden.' }
const LDR = { nombre: 'LDR de 12 mm (sensor de luz)', paraQue: 'Con mucha luz deja pasar la corriente; a oscuras casi no.', cuidado: 'No tiene lado.' }
const DIODO = { nombre: 'Diodo', paraQue: 'Protege al transistor del golpe eléctrico que da el motor al apagarse.', cuidado: 'La franja del diodo va hacia el positivo.' }
const MOTOR = { nombre: 'Motor DC con caja reductora amarilla', paraQue: 'Hace girar la llanta.', cuidado: 'No frenes la llanta con la mano mientras gira.' }
const JUMPERS = { nombre: 'Cables jumper', paraQue: 'Unen las piezas en la protoboard.' }
const LINTERNA = { nombre: 'Linterna', paraQue: 'Es la luz que el circuito va a detectar.' }

const AL_FINAL = ['Conecta las pilas al final', 'Rojo a la línea roja (+) y negro a la línea azul (–). Mientras armas, deja las pilas desconectadas.']
const F_PILAS = ['Nada funciona', 'Revisa que las 4 pilas estén en el sentido correcto y que los cables del portabaterías lleguen a las líneas roja y azul.']
const F_CALIENTE = ['Algo se calienta', 'Desconecta las pilas de inmediato y avisa a tu docente. Casi siempre es un cable que une el positivo con el negativo.']
const F_FILA = ['Una pieza parece no estar conectada', 'Dos patas se unen solo si están en la misma fila corta. Revisa fila por fila con el dedo.']
const F_GUARDAR = ['No encuentro mi trabajo', 'Búscalo por su nombre en la carpeta donde lo guardaste. Por eso el nombre debe decir qué es.']
const F_CUENTA = ['No puedo entrar a la plataforma', 'Revisa tu código de estudiante con tu docente.']

// ═════════════════════════════════ 4.º EGB ═════════════════════════════════
const CUARTO = {
  nombre: 'Electrónica, micro:bit y robot seguidor de luz',
  proyectoPrincipal: 'Robot seguidor de luz',
  descripcion: 'Kit 4to EGB — COPOL, malla 2027. Primer quimestre: ofimática y fundamentos de electrónica y programación. Segundo quimestre: programación con micro:bit (en el simulador de ChaskiBots) y robot seguidor de luz. Además, los proyectos ChaskiBots: farola inteligente y robot tragamonedas.',
  parciales: [
    ['Parcial 1 · Ofimática', [
      clase('copol4-windows-y-carpetas', 'Windows: mis carpetas en orden',
        'Se crea una carpeta para la materia, se guardan archivos con buen nombre y se aprende a encontrarlos.',
        ['Crear carpetas y guardar archivos con nombres claros.', 'Usar copiar, pegar y la búsqueda de Windows.'],
        {
          reto: 'Vas a crear tu carpeta «Robótica 4to» con una carpeta dentro para cada parcial. Todo lo que hagas este año se guarda ahí.',
          paraQue: 'Un ingeniero pierde más tiempo buscando archivos que haciéndolos. Con carpetas ordenadas, eso no te pasa.',
          piezas: [COMPU],
          pasos: [
            ['Abre el Explorador de archivos', 'Es el icono de la carpeta amarilla. Entra a «Documentos».'],
            ['Crea tu carpeta', 'Clic derecho → Nuevo → Carpeta. Nómbrala «Robótica 4to» y tu nombre.'],
            ['Crea las cuatro carpetas de adentro', 'Dentro de ella crea «Parcial 1», «Parcial 2», «Parcial 3» y «Parcial 4».'],
            ['Guarda tu primer archivo', 'Abre el Bloc de notas, escribe tu nombre y lo que quieres inventar este año. Guárdalo en «Parcial 1» con el nombre «mi-idea».', 'Un buen nombre dice qué hay dentro. «documento1» no dice nada.'],
            ['Copia y pega', 'Copia «mi-idea» (Ctrl + C) y pégalo (Ctrl + V) en «Parcial 2». Luego borra esa copia.'],
            ['Búscalo', 'Cierra todo. Escribe «mi-idea» en la búsqueda de Windows y ábrelo desde ahí.'],
          ],
          debePasar: ['Tu carpeta tiene cuatro carpetas dentro.', 'El archivo «mi-idea» se abre desde la búsqueda.'],
          fallas: [F_GUARDAR, ['La carpeta quedó con otro nombre', 'Clic derecho sobre ella → Cambiar nombre.']],
          demuestra: 'Explica a un compañero, sin tocar el ratón, el camino para llegar a tu archivo: qué carpeta se abre primero y cuál después.',
          preguntas: [
            ['¿Para qué sirve una carpeta?', ['Para agrupar archivos del mismo tema', 'Para que la computadora sea más rápida', 'Para apagar la pantalla'], 'Las carpetas ordenan: cada tema en su lugar.'],
            ['¿Cuál es el mejor nombre para un archivo?', ['afiche-seguidor-de-luz', 'nuevo', 'aaaa'], 'El nombre debe decir qué contiene.'],
            ['¿Qué hace Ctrl + C y luego Ctrl + V?', ['Copia y pega', 'Borra el archivo', 'Apaga la computadora'], 'C de copiar; V pega la copia donde estés.'],
          ],
        }),
      clase('copol4-word-ficha-de-inventor', 'Word: mi ficha de inventor',
        'Se escribe en Word una ficha con título, texto, una imagen y una lista, y se guarda en la carpeta del parcial.',
        ['Dar formato a un texto: título, tamaño, negrita y color.', 'Insertar una imagen y una lista con viñetas.'],
        {
          reto: 'Vas a hacer una ficha de una página: quién eres, qué robot quieres construir y qué piezas crees que necesita.',
          paraQue: 'Todo proyecto de robótica se acompaña de un documento que lo explica. Este es el primero tuyo.',
          piezas: [COMPU, { nombre: 'Microsoft Word', paraQue: 'Programa para escribir documentos.' }],
          pasos: [
            ['Escribe el título', 'Abre Word y escribe «Ficha de inventor». Selecciónalo y ponlo grande, en negrita y centrado.'],
            ['Escribe quién eres', 'Dos o tres líneas: tu nombre, tu curso y qué te gusta de la tecnología.'],
            ['Describe tu robot', 'Un párrafo: qué hace y a quién ayuda.'],
            ['Haz la lista de piezas', 'Usa el botón de viñetas y escribe al menos cuatro piezas que crees que necesita.'],
            ['Inserta una imagen', 'Insertar → Imágenes. Elige un dibujo o una foto de un robot.', 'Arrastra una esquina para cambiar el tamaño sin deformarla.'],
            ['Guarda', 'Archivo → Guardar como → carpeta «Parcial 1», con el nombre «ficha-de-inventor».'],
          ],
          debePasar: ['La ficha cabe en una página.', 'Tiene título, texto, lista con viñetas e imagen.', 'Está guardada en «Parcial 1».'],
          fallas: [F_GUARDAR, ['La imagen movió todo el texto', 'Haz clic en la imagen → Opciones de diseño → «En línea con el texto».']],
          demuestra: 'Cambia el color del título y agrega un pie de página con la fecha. Lee tu ficha a un compañero en un minuto.',
          preguntas: [
            ['¿Qué hay que hacer antes de cambiar el tamaño de un texto?', ['Seleccionarlo', 'Guardar el archivo', 'Cerrar Word'], 'Word cambia solo lo que está seleccionado.'],
            ['¿Para qué sirven las viñetas?', ['Para hacer listas claras', 'Para dibujar', 'Para imprimir más rápido'], 'Una lista se lee mejor que un párrafo largo.'],
            ['¿Qué hace «Guardar como»?', ['Deja elegir el nombre y la carpeta', 'Borra el documento', 'Lo envía por correo'], 'Así decides dónde queda y cómo se llama.'],
          ],
        }),
      clase('copol4-excel-inventario-del-kit', 'Excel: el inventario de mi kit',
        'Se arma en Excel la tabla de piezas del kit con cantidades y se suman con una fórmula.',
        ['Escribir datos en filas y columnas.', 'Usar la fórmula SUMA.'],
        {
          reto: 'Vas a contar las piezas de tu kit y a anotarlas en una tabla de Excel. La hoja sumará sola cuántas piezas tienes.',
          paraQue: 'Antes de armar un robot se revisa que no falte nada. Esa lista se llama inventario.',
          piezas: [COMPU, { nombre: 'Microsoft Excel', paraQue: 'Programa de tablas y cálculos.' }, { nombre: 'Tu kit de 4to', paraQue: 'Para contar las piezas de verdad.', cuidado: 'Cuenta sobre la mesa y vuelve a guardar todo en la caja.' }],
          pasos: [
            ['Escribe los encabezados', 'En A1 escribe «Pieza» y en B1 «Cantidad». Ponlos en negrita.'],
            ['Anota las piezas', 'Desde A2 hacia abajo: semáforo, resistencias, botoneras, transistores, buzzer, potenciómetros, LDR, motores… En la columna B, cuántas contaste.'],
            ['Suma', 'Debajo de la última cantidad escribe =SUMA(B2:B20) y presiona Enter.', 'Cambia el 20 por el número de tu última fila.'],
            ['Dale forma', 'Selecciona la tabla y ponle bordes. Pinta la fila de encabezados.'],
            ['Compara con la lista del colegio', 'Tu docente lee la lista oficial. Marca con color la fila de cualquier pieza que te falte.'],
            ['Guarda', 'En «Parcial 1» con el nombre «inventario-kit».'],
          ],
          debePasar: ['La celda de la suma muestra el total de piezas.', 'Si cambias una cantidad, el total cambia solo.'],
          fallas: [['La celda muestra el texto =SUMA…', 'Falta el signo = al inicio o la celda está en formato texto. Bórrala y vuelve a escribirla.'], ['El total sale mal', 'Revisa que el rango (B2:B20) cubra todas tus cantidades y ninguna más.'], F_GUARDAR],
          demuestra: 'Agrega una columna «Para qué sirve» y complétala con tus palabras. La completarás mejor al terminar el Parcial 2.',
          preguntas: [
            ['¿Con qué signo empieza una fórmula en Excel?', ['Con =', 'Con #', 'Con una letra'], 'Sin el = Excel cree que es texto.'],
            ['¿Qué significa B2:B20?', ['Las celdas de B2 hasta B20', 'Solo las celdas B2 y B20', 'La fila 2 completa'], 'Los dos puntos quieren decir «hasta».'],
            ['¿Qué es un inventario?', ['La lista de lo que tienes y cuánto', 'Un programa', 'Un tipo de robot'], 'Sirve para saber si falta algo antes de empezar.'],
          ],
        }),
      clase('copol4-canva-y-correo', 'Canva y correo: el afiche de mi proyecto',
        'Se diseña un afiche en Canva y se envía por correo al docente con asunto, saludo y archivo adjunto.',
        ['Diseñar un afiche con título, imagen y poco texto.', 'Enviar un correo bien escrito con un archivo adjunto.'],
        {
          reto: 'Vas a anunciar el robot seguidor de luz que construirás a fin de año con un afiche, y a enviarlo por correo a tu docente.',
          paraQue: 'En las ferias de robótica cada equipo presenta su proyecto con un afiche. Y los trabajos se entregan por correo, como lo hacen los profesionales.',
          piezas: [COMPU, { nombre: 'Canva', paraQue: 'Herramienta para diseñar afiches.' }, { nombre: 'Correo electrónico (Outlook)', paraQue: 'Para enviar tu trabajo.', cuidado: 'Usa solo la cuenta que te dio el colegio o tu representante.' }],
          pasos: [
            ['Elige una plantilla', 'En Canva busca «afiche» y elige una plantilla sencilla.'],
            ['Pon el título', 'Escribe «Robot seguidor de luz» con letra grande.'],
            ['Agrega una imagen y tres ideas', 'Una imagen de un robot y tres frases cortas: qué hace, qué sensor usa y quién lo construye.', 'Un afiche se lee de lejos: pocas palabras y letra grande.'],
            ['Descárgalo', 'Compartir → Descargar → PNG. Guárdalo en «Parcial 1» como «afiche-seguidor».'],
            ['Escribe el correo', 'Para: el correo de tu docente. Asunto: «Afiche – tu nombre – 4to». Saluda, di en una línea qué envías y despídete.'],
            ['Adjunta y envía', 'Con el clip adjunta el afiche. Revisa todo y envía.'],
          ],
          debePasar: ['El afiche se entiende en cinco segundos.', 'El docente recibe el correo con asunto, saludo y el archivo adjunto.'],
          fallas: [['El correo se fue sin el archivo', 'Envía otro correo corto con el adjunto y una disculpa. Revisa siempre que aparezca el nombre del archivo antes de enviar.'], ['El texto no se lee', 'Usa letra oscura sobre fondo claro (o al revés) y agranda el tamaño.']],
          demuestra: 'Responde el correo de un compañero diciéndole una cosa que te gustó de su afiche y una que mejorarías.',
          preguntas: [
            ['¿Para qué sirve el asunto de un correo?', ['Para saber de qué trata sin abrirlo', 'Para poner la contraseña', 'Para adjuntar archivos'], 'Un buen asunto ayuda a quien lo recibe.'],
            ['¿Qué hace que un afiche sea bueno?', ['Poco texto, letra grande y una imagen clara', 'Mucho texto pequeño', 'Muchos colores a la vez'], 'Un afiche se lee de lejos y en poco tiempo.'],
            ['¿Qué significa «adjuntar»?', ['Enviar un archivo junto con el correo', 'Borrar el correo', 'Escribir más rápido'], 'El clip sirve para adjuntar.'],
          ],
        }),
    ]],
    ['Parcial 2 · Electrónica y programación', [
      clase('copol4-semaforo-a-mano', 'El semáforo a mano',
        'Se enciende cada luz del módulo de semáforo llevando un cable de una pata a otra.',
        ['Armar un circuito cerrado en la protoboard.', 'Reconocer positivo, negativo y el papel de la resistencia.'],
        {
          reto: 'Vas a encender la luz roja, la amarilla y la verde de tu semáforo, una por una, moviendo un solo cable.',
          paraQue: 'Todo circuito necesita un camino cerrado: sale del positivo, pasa por la pieza y vuelve al negativo. Es la idea más importante de la electrónica.',
          duracion: '35 minutos',
          piezas: [SEMAFORO, R220, PILAS6, PROTO, JUMPERS],
          pasos: [
            ['Coloca el semáforo', 'Pon el módulo en la protoboard con cada pata en una fila distinta.'],
            ['Conecta el negativo', 'Une la pata GND del módulo con la línea azul (–).'],
            ['Coloca la resistencia', 'Una pata en la línea roja (+) y la otra en una fila libre.', 'La resistencia se queda siempre: protege la luz aunque tu módulo no traiga las suyas.'],
            ['Pon el cable viajero', 'Un extremo en la fila de la resistencia. El otro extremo, por ahora, en la fila de la pata R (rojo).'],
            AL_FINAL,
            ['Cambia de luz', 'Lleva el extremo libre del cable viajero a la pata Y y luego a la pata G.'],
          ],
          debePasar: ['Se enciende la luz de la pata donde está el cable viajero.', 'Si sacas el cable, todas se apagan.'],
          fallas: [['Ninguna luz enciende', 'Revisa que GND esté en la línea azul y que la resistencia salga de la línea roja.'], F_FILA, F_PILAS, F_CALIENTE],
          demuestra: 'Haz de semáforo humano: tu compañero dice «rojo», «amarillo» o «verde» y tú mueves el cable. Luego explica por dónde viaja la corriente.',
          preguntas: [
            ['¿Qué necesita un circuito para funcionar?', ['Un camino cerrado del positivo al negativo', 'Solo una pila', 'Muchos cables'], 'Si el camino se abre, la corriente no pasa.'],
            ['¿Para qué sirve la resistencia?', ['Para frenar la corriente y proteger la luz', 'Para dar más energía', 'Para cambiar el color'], 'Sin ella puede pasar demasiada corriente.'],
            ['¿A dónde va la pata GND?', ['Al negativo', 'Al positivo', 'A ninguna parte'], 'GND es otro nombre del negativo.'],
          ],
        }),
      clase('copol4-boton-y-timbre', 'Botón, luz y timbre',
        'Con una botonera se enciende la luz verde y suena el buzzer solo mientras se presiona.',
        ['Usar una botonera como entrada.', 'Conectar dos salidas en paralelo.'],
        {
          reto: 'Vas a armar un timbre: al presionar el botón suena el buzzer y se enciende la luz verde.',
          paraQue: 'El botón es una entrada (tú das la orden) y la luz y el sonido son salidas (el circuito responde). Así funcionan el timbre de tu casa y el botón del ascensor.',
          piezas: [BOTON, BUZZER, SEMAFORO, R220, PILAS6, PROTO, JUMPERS],
          pasos: [
            ['Coloca la botonera', 'A caballo sobre el canal central. Une una de sus patas con la línea roja (+).'],
            ['Saca la corriente del botón', 'De la pata de enfrente (la que cruza en diagonal) lleva un cable a una fila libre. Esa será la «fila de la orden».', 'Si usas dos patas del mismo lado puede quedar siempre encendido: usa la diagonal.'],
            ['Conecta la luz', 'Resistencia de la fila de la orden a la pata G del semáforo. La pata GND, a la línea azul.'],
            ['Conecta el buzzer', 'La pata larga a la fila de la orden; la corta a la línea azul.'],
            AL_FINAL,
            ['Presiona', 'Mantén el botón presionado y suéltalo varias veces.'],
          ],
          debePasar: ['Al presionar, suena el buzzer y se enciende la luz verde.', 'Al soltar, las dos se apagan.'],
          fallas: [['Suena todo el tiempo', 'Gira la botonera un cuarto de vuelta o usa las patas en diagonal.'], ['La luz enciende pero el buzzer no suena', 'Gira el buzzer: la pata larga va hacia el botón.'], F_FILA, F_CALIENTE],
          demuestra: 'Inventa un código de timbres con tu compañero: un toque corto y uno largo significan algo distinto. Envíale un mensaje.',
          preguntas: [
            ['¿Qué es una entrada?', ['La pieza con la que das una orden al circuito', 'La pila', 'El cable negro'], 'El botón es una entrada.'],
            ['¿Cuáles son las salidas de este circuito?', ['La luz y el buzzer', 'El botón', 'La protoboard'], 'Las salidas son lo que el circuito hace.'],
            ['¿Qué pasa al soltar el botón?', ['El camino se abre y todo se apaga', 'La pila se carga', 'La luz cambia de color'], 'La botonera solo cierra el camino mientras la presionas.'],
          ],
        }),
      clase('copol4-transistor-interruptor', 'El transistor: un interruptor que obedece',
        'Un transistor enciende la luz roja cuando recibe una corriente muy pequeña en su pata del centro.',
        ['Reconocer las tres patas del transistor.', 'Usar el transistor como interruptor.'],
        {
          reto: 'Vas a encender la luz roja sin tocar su cable: un botón envía una corriente pequeñita al transistor y él cierra el camino.',
          paraQue: 'Dentro de un celular hay miles de millones de transistores. Tu robot seguidor de luz usará este mismo truco para mover sus motores.',
          duracion: '45 minutos',
          piezas: [TRANSISTOR, BOTON, SEMAFORO, { ...R220, nombre: '2 resistencias de 220 Ω' }, PILAS6, PROTO, JUMPERS],
          pasos: [
            ['Coloca el transistor', 'Con la cara plana hacia ti y cada pata en una fila distinta: emisor, base, colector.'],
            ['Emisor al negativo', 'Une la fila del emisor con la línea azul (–).'],
            ['La luz, por arriba', 'Resistencia de la línea roja a la pata R del semáforo. La pata GND del semáforo va a la fila del colector (no a la línea azul).', 'Ahora el camino de la luz pasa por dentro del transistor.'],
            ['El botón da la orden', 'Botonera con una pata en la línea roja. De su pata diagonal, otra resistencia hasta la fila de la base.'],
            AL_FINAL,
            ['Prueba', 'Presiona el botón y mira la luz roja.'],
          ],
          debePasar: ['Sin presionar, la luz está apagada.', 'Al presionar, la luz roja se enciende.'],
          fallas: [['La luz nunca enciende', 'El transistor puede estar al revés: revisa la cara plana y el orden de las patas.'], ['La luz está siempre encendida', 'La pata GND del semáforo quedó en la línea azul: debe ir a la fila del colector.'], F_FILA, F_CALIENTE],
          demuestra: 'Quita el botón y toca con un dedo la línea roja y con otro la resistencia de la base. ¿Se enciende un poco? Explica por qué basta tan poca corriente.',
          preguntas: [
            ['¿Cuál es la pata que da la orden al transistor?', ['La base', 'El emisor', 'El colector'], 'Una corriente pequeña en la base abre el paso entre colector y emisor.'],
            ['¿A qué se parece un transistor?', ['A un interruptor que se maneja con electricidad', 'A una pila', 'A un parlante'], 'En vez de un dedo, lo activa una corriente pequeña.'],
            ['¿Por dónde vuelve la corriente de la luz al negativo?', ['Por dentro del transistor', 'Por el botón', 'Por la resistencia de la base'], 'Entra por el colector y sale por el emisor.'],
          ],
        }),
      clase('copol4-perilla-de-brillo', 'La perilla de brillo',
        'Un potenciómetro decide cuánta corriente llega a la base del transistor, y con eso el brillo de la luz.',
        ['Usar un potenciómetro como entrada que cambia poco a poco.', 'Relacionar la corriente de la base con el brillo.'],
        {
          reto: 'Vas a cambiar el botón por una perilla: al girarla, la luz amarilla sube y baja de brillo.',
          paraQue: 'Un botón solo dice sí o no. Una perilla dice «un poco», «más», «mucho». El volumen de un parlante funciona así, y con esta perilla calibrarás tu robot.',
          piezas: [POT, TRANSISTOR, SEMAFORO, { ...R220, nombre: '2 resistencias de 220 Ω' }, PILAS6, PROTO, JUMPERS],
          pasos: [
            ['Parte de la clase anterior', 'Deja el transistor, la resistencia de la luz y la resistencia de la base. Quita la botonera.'],
            ['Cambia de color', 'Pasa el cable de la pata R a la pata Y del semáforo.'],
            ['Coloca el potenciómetro', 'Cada pata en una fila. Una orilla a la línea roja (+) y la otra orilla a la línea azul (–).'],
            ['Conecta el centro', 'La pata del centro va a la resistencia de la base.'],
            AL_FINAL,
            ['Gira despacio', 'De un tope al otro, mirando la luz.'],
          ],
          debePasar: ['En un tope la luz está apagada.', 'Al girar hacia el otro tope, la luz se enciende y brilla cada vez más.'],
          fallas: [['El brillo no cambia', 'La pata del centro no está en la resistencia de la base, o las dos orillas quedaron en la misma línea.'], ['Solo cambia al final del giro', 'Es normal con una perilla de 500 kΩ: gira muy despacio cerca de ese tope.'], F_FILA, F_CALIENTE],
          demuestra: 'Marca con lápiz la posición donde la luz apenas se ve. Ese punto se llama umbral. ¿Para qué puede servirle un umbral a un robot?',
          preguntas: [
            ['¿Qué cambia cuando giras el potenciómetro?', ['Su resistencia', 'El color de la luz', 'El tamaño de la pila'], 'Es una resistencia variable.'],
            ['¿Por qué brilla más la luz?', ['Porque llega más corriente a la base', 'Porque la pila se carga', 'Porque el cable es más corto'], 'Más corriente en la base deja pasar más corriente por la luz.'],
            ['¿En qué se diferencia una perilla de un botón?', ['La perilla tiene muchos valores; el botón solo dos', 'En nada', 'El botón gasta más pila'], 'A eso se le llama entrada analógica y entrada digital.'],
          ],
        }),
      clase('copol4-entrada-proceso-salida', 'Entrada, proceso y salida: mi primer programa',
        'En el simulador ChaskiBlocks IA se programa un personaje que responde al teclado: una entrada, una decisión y una salida.',
        ['Reconocer entrada, proceso y salida en un programa.', 'Programar con eventos, repeticiones y condiciones.'],
        {
          reto: 'Vas a programar un juego en el simulador ChaskiBlocks IA: un personaje que se mueve con las flechas y suma puntos al tocar una estrella.',
          paraQue: 'Tu timbre tenía entrada (botón) y salida (sonido). Un programa agrega algo en medio: el proceso, donde la máquina decide. Eso es lo que hace inteligente a un robot.',
          duracion: '45 minutos',
          piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador ChaskiBlocks IA', paraQue: 'Se programa uniendo bloques, sin escribir código.' }],
          pasos: [
            ['Abre el simulador', 'Entra a la plataforma → Simuladores → ChaskiBlocks IA.'],
            ['Haz la actividad «Hola, Chaski»', 'Botón «Actividades» → «Hola, Chaski» → «Empezar paso a paso». Sigue la guía y presiona «Iniciar».'],
            ['Abre «Atrapa la estrella»', 'Sigue sus pasos: las flechas del teclado mueven a Chaski.'],
            ['Encuentra las tres partes', 'Señala en tu programa el bloque de entrada (tecla presionada), el de proceso (si… entonces) y el de salida (moverse, sonar, sumar puntos).', 'Anótalas en tu cuaderno con tres colores.'],
            ['Cambia algo tuyo', 'Cambia la velocidad del personaje o el sonido al atrapar la estrella.'],
            ['Guarda', 'Archivo → Guardar. Ponle tu nombre al proyecto.'],
          ],
          debePasar: ['Chaski se mueve con las flechas.', 'Al tocar la estrella suman los puntos y la estrella cambia de lugar.'],
          fallas: [['El personaje no se mueve', 'Presiona «Iniciar» y haz un clic sobre el escenario antes de usar las flechas.'], ['Los bloques no encajan', 'Cada bloque tiene una forma: los redondos van en huecos redondos y los de punta en huecos de punta.'], F_CUENTA],
          demuestra: 'Agrega un segundo personaje que quite un punto al tocarlo. Explica cuál es ahora la entrada, el proceso y la salida.',
          preguntas: [
            ['En el juego, ¿cuál es la entrada?', ['Las teclas que presionas', 'Los puntos', 'El fondo'], 'La entrada es lo que llega desde afuera.'],
            ['¿Qué bloque es el proceso?', ['«si… entonces»', '«mover 10 pasos»', '«tocar sonido»'], 'En el proceso el programa decide.'],
            ['¿Qué hace «por siempre»?', ['Repite lo de adentro sin parar', 'Apaga el programa', 'Guarda el proyecto'], 'Un robot revisa sus sensores una y otra vez.'],
          ],
        }),
    ]],
    ['Parcial 3 · Programación con micro:bit', [
      clase('copol4-microbit-pantalla', 'micro:bit: la pantalla de luces',
        'Primeras clases del simulador micro:bit: dibujos, texto y animaciones en la pantalla de 25 LED.',
        ['Programar secuencias de instrucciones.', 'Usar pausas y repeticiones para animar.'],
        {
          reto: 'Vas a programar una micro:bit en el simulador: primero un corazón, después tu nombre y al final un corazón que late.',
          paraQue: 'La micro:bit es una computadora del tamaño de una tarjeta. Lo que aprendes en el simulador funciona igual en una placa de verdad.',
          piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador micro:bit', paraQue: 'Una micro:bit en la pantalla: se programa con bloques y responde como la real.' }],
          pasos: [
            ['Abre el simulador', 'Plataforma → Simuladores → micro:bit. Elige el «Curso 1 · La pantalla de LEDs».'],
            ['Clase «Mi primer corazón»', 'Sigue las instrucciones y presiona el botón de ejecutar. La clase se marca sola cuando lo logras.'],
            ['Clase «Mi nombre en luces»', 'Haz que tu nombre pase por la pantalla.'],
            ['Clase «Corazón que late»', 'Dos dibujos y una pausa, repetidos por siempre.', 'Si la pausa es muy corta, el ojo no alcanza a ver el cambio.'],
            ['Clase «Mi propio dibujo»', 'Dibuja el logo de tu equipo de robótica.'],
            ['Mira el código', 'Abre la pestaña de código: los mismos bloques, escritos en Python.'],
          ],
          debePasar: ['Las cuatro clases quedan marcadas como completadas.', 'El corazón late sin detenerse.'],
          fallas: [['La pantalla no cambia', 'Vuelve a presionar ejecutar después de cada cambio en los bloques.'], ['El corazón no late, se queda fijo', 'Falta la pausa entre los dos dibujos o falta el «por siempre».'], F_CUENTA],
          demuestra: 'Haz la clase «Cuenta regresiva» y cambia el final: en lugar del dibujo que propone, muestra tu propio dibujo.',
          preguntas: [
            ['¿Cuántos LED tiene la pantalla de la micro:bit?', ['25', '10', '100'], 'Son 5 filas de 5.'],
            ['¿Qué pasa si quitas la pausa en una animación?', ['Cambia tan rápido que no se ve', 'Se apaga la placa', 'Late más bonito'], 'La pausa da tiempo a verla.'],
            ['¿En qué orden ejecuta la micro:bit los bloques?', ['De arriba hacia abajo', 'Al azar', 'De abajo hacia arriba'], 'Eso es una secuencia.'],
          ],
        }),
      clase('copol4-microbit-botones-y-gestos', 'micro:bit: botones y gestos',
        'Se programan los botones A y B y el gesto de agitar: caritas, un dado y un marcador de puntos.',
        ['Programar eventos: «al presionar» y «al agitar».', 'Usar una variable y un número al azar.'],
        {
          reto: 'Vas a hacer tres inventos: caritas que cambian con los botones, un dado que se lanza al agitar y un contador de puntos.',
          paraQue: 'Los botones y el sensor de movimiento son las entradas de la micro:bit, igual que la botonera de tu protoboard.',
          piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador micro:bit', paraQue: 'En el simulador los botones A y B se presionan con el ratón, y hay un botón para agitar.' }],
          pasos: [
            ['Abre el «Curso 2 · Botones y gestos»', 'En el simulador micro:bit.'],
            ['Clase «Botones con caritas»', 'Un dibujo para el botón A y otro para el B.'],
            ['Clase «Dado electrónico»', 'Al agitar aparece un número al azar entre 1 y 6.', 'Lánzalo diez veces y anota los números: ¿sale alguno más que otro?'],
            ['Clase «Contador de puntos»', 'Una variable guarda los puntos: A suma, B resta.'],
            ['Juega', 'Usa tu contador para llevar el marcador de un juego rápido con tu compañero.'],
          ],
          debePasar: ['Cada botón muestra su carita.', 'El dado da números entre 1 y 6.', 'El contador sube y baja sin perder la cuenta.'],
          fallas: [['El dado siempre da el mismo número', 'El bloque de número al azar debe estar dentro de «al agitar», no afuera.'], ['El contador vuelve a cero', 'El bloque «fijar a 0» debe estar solo al inicio, no dentro de los botones.'], F_CUENTA],
          demuestra: 'Haz la clase «Piedra, papel o tijera» y juega tres rondas contra tu compañero, cada uno con su micro:bit.',
          preguntas: [
            ['¿Qué es una variable?', ['Una caja con nombre que guarda un dato', 'Un botón', 'Un tipo de LED'], 'El contador guarda los puntos en una variable.'],
            ['¿Qué es un evento?', ['Algo que pasa y dispara una parte del programa', 'Un error', 'Una pausa'], '«Al presionar A» es un evento.'],
            ['¿Para qué sirve el número al azar?', ['Para que el resultado no se pueda adivinar', 'Para contar puntos', 'Para apagar la pantalla'], 'Así funciona un dado.'],
          ],
        }),
      clase('copol4-microbit-sensores', 'micro:bit: los sensores',
        'La micro:bit mide temperatura, luz e inclinación y decide qué mostrar con «si… entonces».',
        ['Leer un sensor y comparar su valor.', 'Usar condiciones para decidir.'],
        {
          reto: 'Vas a programar un termómetro, una luz de noche que se enciende sola y un nivel de burbuja.',
          paraQue: 'La «Luz de noche automática» hace con un programa lo mismo que tu robot seguidor hará con un sensor de luz y un transistor: decidir según cuánta luz hay.',
          piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador micro:bit', paraQue: 'Tiene controles para cambiar la temperatura, la luz y la inclinación de la placa.' }],
          pasos: [
            ['Abre el «Curso 3 · Sensores»', 'En el simulador micro:bit.'],
            ['Clase «Termómetro»', 'Muestra la temperatura. Mueve el control del simulador y mira cómo cambia.'],
            ['Clase «Luz de noche automática»', 'Si el nivel de luz es bajo, se enciende la pantalla.', 'El número con el que comparas se llama umbral: pruébalo con varios valores.'],
            ['Clase «Nivel de burbuja»', 'El punto encendido se mueve según la inclinación.'],
            ['Anota los umbrales', 'Escribe en tu cuaderno con qué número te funcionó mejor la luz de noche y por qué.'],
          ],
          debePasar: ['El termómetro cambia al mover el control.', 'La luz de noche se enciende sola al bajar la luz y se apaga al subirla.'],
          fallas: [['La luz de noche nunca se enciende', 'El umbral es muy bajo: usa un número más alto en la comparación.'], ['Se enciende al revés', 'Cambia el signo de la comparación: menor que (<) en lugar de mayor que (>).'], F_CUENTA],
          demuestra: 'Haz la clase «Aplausómetro» o «Brújula» y explica qué sensor usa y qué decide el programa.',
          preguntas: [
            ['¿Qué es un sensor?', ['Una pieza que mide algo del mundo', 'Una pila', 'Un tipo de cable'], 'Los sensores son los sentidos de una máquina.'],
            ['¿Qué es el umbral?', ['El valor con el que se compara para decidir', 'El botón de encendido', 'El nombre del programa'], 'Por encima hace una cosa; por debajo, otra.'],
            ['¿Qué bloque usa el programa para decidir?', ['«si… entonces»', '«mostrar texto»', '«pausa»'], 'Es la condición.'],
          ],
        }),
      clase('copol4-microbit-proyecto', 'micro:bit: mi proyecto',
        'Proyecto de cierre del parcial: una alarma o un semáforo programado, y un invento propio en modo libre.',
        ['Combinar entradas, variables y condiciones en un proyecto.', 'Explicar un programa a otra persona.'],
        {
          reto: 'Vas a programar el semáforo que antes manejaste a mano y una alarma antirrobo. Después inventarás tu propio proyecto.',
          paraQue: 'En el Parcial 2 cambiabas las luces moviendo un cable. Ahora lo hace un programa: esa es la diferencia entre un circuito y un sistema automático.',
          duracion: '80 minutos (dos clases)',
          piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador micro:bit', paraQue: 'El «Curso 4» usa los pines: las patas doradas donde se conectan luces y sensores.' }],
          pasos: [
            ['Abre el «Curso 4 · Música, pines y proyectos»', 'En el simulador micro:bit.'],
            ['Clase «Semáforo con los pines»', 'Tres pines encienden rojo, amarillo y verde en orden.', 'Compara los tiempos con un semáforo real de tu barrio.'],
            ['Clase «Alarma antirrobo»', 'Si la placa se mueve, suena la alarma.'],
            ['Pasa al «Modo libre»', 'Inventa tu proyecto. Debe tener al menos una entrada, una condición y una salida.'],
            ['Preséntalo', 'En un minuto: qué hace, cuál es la entrada, cuál es la salida y qué fue lo más difícil.'],
          ],
          debePasar: ['El semáforo cambia solo, en orden.', 'La alarma suena solo cuando la placa se mueve.', 'Tu proyecto propio funciona y lo puedes explicar.'],
          fallas: [['El semáforo enciende varias luces a la vez', 'Antes de encender una luz, apaga la anterior.'], ['La alarma suena siempre', 'Revisa la condición: debe sonar solo si hay movimiento.'], F_CUENTA],
          demuestra: 'Haz la clase «Semáforo con botón de peatón» del Curso 5: el semáforo cambia a rojo cuando alguien presiona el botón.',
          preguntas: [
            ['¿Para qué sirven los pines de la micro:bit?', ['Para conectar luces, sensores y motores', 'Para cargar la batería', 'Para sujetarla'], 'Por los pines la placa controla cosas de afuera.'],
            ['¿Qué ganamos al programar el semáforo?', ['Cambia solo, sin que nadie mueva cables', 'Gasta menos pila', 'Tiene más colores'], 'Eso es automatizar.'],
            ['¿Qué debe tener todo proyecto?', ['Entrada, proceso y salida', 'Solo luces', 'Solo sonido'], 'Es la idea que une la electrónica con la programación.'],
          ],
        }),
    ]],
    ['Parcial 4 · Robot seguidor de luz', [
      clase('copol4-sensor-de-luz', 'El sensor de luz y la linterna',
        'Se conoce la LDR: puesta en fila con la luz verde, esta brilla al alumbrar el sensor con la linterna.',
        ['Comprobar que la resistencia de la LDR cambia con la luz.', 'Armar un circuito en serie.'],
        {
          reto: 'Vas a hacer que la luz verde obedezca a tu linterna: brilla cuando alumbras el sensor y se apaga cuando lo tapas.',
          paraQue: 'La LDR es el «ojo» de tu robot. El brillo automático del celular y las luces de la calle usan un sensor como este.',
          duracion: '35 minutos',
          piezas: [LDR, LINTERNA, SEMAFORO, R220, PILAS6, PROTO, JUMPERS],
          pasos: [
            ['Coloca la resistencia', 'De la línea roja (+) a una fila libre.'],
            ['Coloca la LDR', 'Una pata en la fila de la resistencia y la otra en una fila nueva.'],
            ['Conecta la luz', 'De esa fila nueva, un cable a la pata G del semáforo. La pata GND, a la línea azul (–).'],
            AL_FINAL,
            ['Alumbra y tapa', 'Apunta la linterna a la LDR. Luego tápala con el dedo.', 'Prueba a distintas distancias: ¿hasta dónde «ve» tu sensor?'],
          ],
          debePasar: ['Con la linterna, la luz verde brilla.', 'Al tapar la LDR, la luz verde se apaga o casi.'],
          fallas: [['No cambia con la luz', 'La LDR debe estar en fila con la luz, no al lado. Sigue el camino con el dedo: resistencia → LDR → luz → negativo.'], ['Brilla muy poco aun con la linterna', 'Acerca más la linterna o prueba con otra de tus LDR.'], F_FILA, F_CALIENTE],
          demuestra: 'Mide con una regla la distancia máxima a la que la linterna enciende la luz. Anótala: la usarás para tu robot.',
          preguntas: [
            ['¿Qué hace la LDR con mucha luz?', ['Deja pasar más corriente', 'Se apaga', 'Hace ruido'], 'Su resistencia baja con la luz.'],
            ['¿Por qué se apaga la luz verde al tapar la LDR?', ['Porque la LDR frena casi toda la corriente', 'Porque se gasta la pila', 'Porque el cable se desconecta'], 'A oscuras su resistencia es muy alta.'],
            ['¿Qué sentido del robot será la LDR?', ['La vista', 'El oído', 'El tacto'], 'Detecta de dónde viene la luz.'],
          ],
        }),
      clase('copol4-motor-con-transistores', 'El motor con dos transistores',
        'Un botón enciende un motor a través de dos transistores unidos (par Darlington), con un diodo de protección.',
        ['Explicar por qué un motor necesita una etapa de potencia.', 'Armar un par Darlington con diodo de protección.'],
        {
          reto: 'Vas a encender un motor con un botón, pero la corriente del motor no pasará por el botón: la manejarán dos transistores en equipo.',
          paraQue: 'Un sensor de luz entrega una corriente muy pequeña y un motor necesita mucha. Dos transistores, uno detrás de otro, multiplican esa corriente. Es el «músculo» de tu robot.',
          duracion: '50 minutos',
          piezas: [{ ...TRANSISTOR, nombre: '2 transistores 2N2222A' }, MOTOR, DIODO, BOTON, R220, PILAS6, PROTO, JUMPERS],
          pasos: [
            ['Coloca los dos transistores', 'Uno al lado del otro, con la cara plana hacia ti. Llámalos T1 (izquierda) y T2 (derecha).'],
            ['Únelos en equipo', 'Emisor de T1 → base de T2. Colector de T1 → colector de T2. Emisor de T2 → línea azul (–).', 'Este equipo se llama par Darlington.'],
            ['Conecta el motor', 'Un cable del motor a la línea roja (+) y el otro a la fila de los colectores.'],
            ['Coloca el diodo', 'En paralelo con el motor: entre la línea roja y la fila de los colectores, con la franja hacia la línea roja.', 'Sin el diodo, el motor puede dañar los transistores al apagarse.'],
            ['El botón da la orden', 'Botonera con una pata en la línea roja; de su diagonal, la resistencia hasta la base de T1.'],
            AL_FINAL,
            ['Prueba', 'Presiona el botón. Pon la hélice o una cinta en el eje para ver el giro.'],
          ],
          debePasar: ['Al presionar, el motor gira.', 'Al soltar, el motor se detiene.', 'Los transistores no se calientan.'],
          fallas: [['El motor no gira', 'Revisa el orden de las patas de los dos transistores y que el emisor de T2 llegue a la línea azul.'], ['El motor gira siempre', 'Un cable une la línea roja con una base sin pasar por el botón.'], ['Algo se calienta', 'Desconecta las pilas. Revisa que la franja del diodo mire hacia la línea roja: al revés hace un corto.'], F_FILA],
          demuestra: 'Quita el botón y toca con un dedo la línea roja y con otro la resistencia. Si el motor se mueve, ¡tu piel está dando la orden! Explica por qué alcanza.',
          preguntas: [
            ['¿Por qué se usan dos transistores?', ['Porque juntos multiplican mucho más la corriente', 'Porque uno es de repuesto', 'Para que el motor gire al revés'], 'El primero ayuda al segundo.'],
            ['¿Para qué sirve el diodo junto al motor?', ['Para proteger a los transistores cuando el motor se apaga', 'Para que gire más rápido', 'Para encender una luz'], 'El motor devuelve un golpe de electricidad al detenerse.'],
            ['¿Hacia dónde va la franja del diodo?', ['Hacia el positivo', 'Hacia el negativo', 'No importa'], 'Así solo conduce el golpe del motor y no la corriente normal.'],
          ],
        }),
      clase('copol4-medio-seguidor', 'Medio robot: un ojo y una rueda',
        'La LDR reemplaza al botón: el motor gira cuando la linterna alumbra el sensor, y la perilla ajusta la sensibilidad.',
        ['Unir sensor, etapa de potencia y motor.', 'Calibrar un umbral con el potenciómetro.'],
        {
          reto: 'Vas a armar la mitad de tu robot: un sensor de luz que enciende un motor. Con la perilla decidirás cuánta luz hace falta.',
          paraQue: 'Aquí se juntan todas las clases: sensor (entrada), transistores (proceso) y motor (salida). El robot completo son dos mitades como esta.',
          duracion: '50 minutos',
          piezas: [LDR, POT, { ...TRANSISTOR, nombre: '2 transistores 2N2222A' }, MOTOR, DIODO, R220, LINTERNA, PILAS6, PROTO, JUMPERS],
          pasos: [
            ['Parte de la clase anterior', 'Deja los dos transistores, el motor y el diodo. Quita la botonera.'],
            ['Coloca la LDR', 'Una pata en la línea roja (+) y la otra en la fila donde empieza la resistencia que va a la base de T1.'],
            ['Coloca la perilla', 'Pata del centro del potenciómetro a la base de T1. Una pata de la orilla a la línea azul (–). La otra orilla queda libre.', 'La perilla «roba» parte de la corriente del sensor: así eliges el umbral.'],
            AL_FINAL,
            ['Calibra', 'Con la luz normal del aula, gira la perilla hasta que el motor apenas se detenga.'],
            ['Prueba con la linterna', 'Alumbra la LDR: el motor debe girar. Aleja la linterna: debe parar.'],
          ],
          debePasar: ['Con la luz del aula, el motor está detenido.', 'Al alumbrar la LDR con la linterna, el motor gira.'],
          fallas: [['El motor gira siempre', 'Gira la perilla hacia el otro lado. Si sigue, hay mucha luz: haz sombra sobre la LDR con un tubito de cartulina negra.'], ['El motor nunca gira', 'Gira la perilla al otro tope y acerca la linterna. Revisa que la LDR salga de la línea roja.'], F_FILA, F_CALIENTE],
          demuestra: 'Pon un tubito de cartulina negra alrededor de la LDR, como una visera. ¿Desde qué ángulos responde ahora? Explica por qué eso ayuda al robot a saber de dónde viene la luz.',
          preguntas: [
            ['¿Qué pieza reemplazó al botón?', ['La LDR', 'El diodo', 'El motor'], 'Ahora la orden la da la luz.'],
            ['¿Para qué sirve la perilla?', ['Para elegir cuánta luz hace falta para arrancar', 'Para cambiar el sentido del motor', 'Para cargar las pilas'], 'A eso se le llama calibrar.'],
            ['¿Cuál es el proceso en este circuito?', ['Los transistores', 'La linterna', 'La llanta'], 'Deciden si el motor recibe corriente.'],
          ],
        }),
      clase('copol4-chasis-del-robot', 'El chasis del robot',
        'Se construye la base del robot con cartón, los dos motores con sus llantas y un tercer apoyo, y se le dan nombre y cara.',
        ['Construir un chasis firme y equilibrado.', 'Ubicar motores, pilas y protoboard pensando en el peso.'],
        {
          reto: 'Vas a construir el cuerpo de tu robot: dos ruedas con motor atrás, un apoyo que resbala adelante y espacio para la protoboard y las pilas.',
          paraQue: 'Un buen circuito sobre un mal chasis no avanza. Los ingenieros llaman a esto diseño mecánico.',
          duracion: '60 minutos',
          piezas: [{ ...MOTOR, nombre: '2 motores DC con caja reductora amarilla' }, { nombre: '2 llantas', paraQue: 'Van a presión en el eje de cada motor.' }, { nombre: 'Cartón grueso o cartón pluma (15 × 10 cm)', paraQue: 'Es la base del robot.', cuidado: 'El corte lo hace o lo supervisa el docente.' }, { nombre: 'Cinta doble faz o silicona', paraQue: 'Para fijar motores, pilas y protoboard.', cuidado: 'La silicona caliente la aplica el docente.' }, { nombre: 'Tapa de botella o canica', paraQue: 'Tercer apoyo: resbala sobre el piso.' }, PILAS6, PROTO],
          pasos: [
            ['Marca la base', 'Dibuja en el cartón un rectángulo de 15 × 10 cm y márcale «adelante» y «atrás».'],
            ['Fija los motores', 'Uno a cada lado, atrás y por debajo, con los ejes hacia afuera y bien alineados.', 'Si un motor queda torcido, el robot no irá recto.'],
            ['Coloca las llantas', 'A presión en cada eje.'],
            ['Pon el tercer apoyo', 'Pega la tapa de botella adelante y por debajo, con la parte lisa hacia el piso.'],
            ['Ubica pilas y protoboard', 'Las pilas sobre las ruedas (dan agarre) y la protoboard al centro. Fíjalas con cinta doble faz.'],
            ['Prueba el equilibrio', 'Empújalo con la mano: debe rodar recto y sin levantar las ruedas.'],
          ],
          debePasar: ['El robot se apoya en tres puntos y no cojea.', 'Rueda recto al empujarlo.', 'Los cables de los motores llegan a la protoboard.'],
          fallas: [['Se va hacia un lado al empujarlo', 'Un motor está torcido o una llanta roza el cartón.'], ['El frente se clava en el piso', 'Mueve las pilas un poco más atrás.'], ['Las llantas patinan', 'Falta peso sobre las ruedas: acerca las pilas a ellas.']],
          demuestra: 'Ponle nombre y cara a tu robot. Dibuja en tu cuaderno su vista desde arriba con cada pieza rotulada.',
          preguntas: [
            ['¿Por qué tres puntos de apoyo?', ['Porque así nunca cojea', 'Porque es más barato', 'Porque gira más rápido'], 'Tres puntos siempre tocan el piso a la vez.'],
            ['¿Dónde conviene poner el peso?', ['Sobre las ruedas con motor', 'Lo más adelante posible', 'Colgando por fuera'], 'El peso da agarre a las ruedas.'],
            ['¿Qué pasa si un motor queda torcido?', ['El robot se desvía', 'Gasta menos pila', 'Nada'], 'Las dos ruedas deben apuntar al mismo lado.'],
          ],
        }),
    ]],
  ],
  principal: clase('copol4-robot-seguidor-de-luz', 'Robot seguidor de luz',
    'El robot completo: dos sensores de luz, dos pares de transistores y dos motores. Persigue la luz de la linterna.',
    ['Integrar sensores, etapa de potencia y motores en un robot que funciona solo.', 'Calibrar y mejorar un prototipo con pruebas.'],
    {
      reto: 'Vas a terminar tu robot seguidor de luz: cuando lo alumbres con la linterna, avanzará hacia ella y girará para seguirla.',
      paraQue: 'Es un robot de verdad, sin computadora: siente (LDR), decide (transistores) y actúa (motores). Los girasoles y los paneles solares que siguen al sol hacen lo mismo.',
      duracion: '2 clases de 45 minutos',
      piezas: [{ ...LDR, nombre: '2 LDR de 12 mm' }, { ...POT, nombre: '2 potenciómetros de 500 kΩ' }, { ...TRANSISTOR, nombre: '4 transistores 2N2222A' }, { ...DIODO, nombre: '2 diodos' }, { ...R220, nombre: '2 resistencias de 220 Ω' }, { nombre: 'Chasis con 2 motores y llantas', paraQue: 'El cuerpo que armaste en la clase anterior.' }, LINTERNA, PILAS6, PROTO, JUMPERS],
      pasos: [
        ['Arma la primera mitad', 'Sobre la protoboard del robot, repite el circuito «Medio robot»: LDR, resistencia, perilla, dos transistores, diodo y un motor.'],
        ['Arma la segunda mitad', 'Igual, al otro lado de la protoboard, para el segundo motor.'],
        ['Cruza los ojos', 'Dobla las LDR hacia adelante, separadas y un poco abiertas hacia los lados. La LDR de la izquierda debe manejar el motor de la DERECHA, y la de la derecha el motor de la IZQUIERDA.', 'Si le llega más luz por la izquierda, se acelera la rueda derecha y el robot gira hacia la luz.'],
        ['Ponles visera', 'Un tubito de cartulina negra en cada LDR, para que solo vean hacia adelante.'],
        ['Revisa el sentido de las ruedas', 'Conecta las pilas y alumbra los dos sensores: las dos ruedas deben girar hacia adelante. Si una gira hacia atrás, intercambia los dos cables de ese motor.'],
        ['Calibra', 'Con la luz del aula, gira cada perilla hasta que su motor apenas se detenga.'],
        ['Suéltalo', 'En el piso, alumbra desde adelante a unos 30 cm y camina con la linterna.'],
      ],
      debePasar: ['Sin linterna, el robot está quieto.', 'Con la linterna al frente, avanza.', 'Si mueves la linterna a un lado, el robot gira hacia ese lado.'],
      fallas: [
        ['Huye de la luz en lugar de seguirla', 'Los sensores no están cruzados: intercambia los cables de las dos LDR.'],
        ['Avanza aunque no lo alumbre', 'Hay mucha luz en el aula: recalibra las perillas o alarga las viseras.'],
        ['Solo gira una rueda', 'Revisa esa mitad contra la que sí funciona, pieza por pieza.'],
        ['Va muy lento', 'Pon pilas nuevas y revisa que nada roce las llantas.'],
        ['Algo se calienta', 'Desconecta las pilas y avisa a tu docente. Revisa la franja de los diodos.'],
      ],
      demuestra: 'Carrera de luz: marca una pista de 2 metros con una curva y guía a tu robot con la linterna. Mide el tiempo, cambia una sola cosa (viseras, calibración o peso) y vuelve a medir. Después, abre en la plataforma el Laboratorio de robótica y prueba el robot seguidor de línea: usa otro sensor, pero la misma idea.',
      preguntas: [
        ['¿Por qué se cruzan los sensores?', ['Para que el robot gire hacia la luz', 'Para ahorrar cables', 'Para que vaya más lento'], 'La rueda del lado contrario a la luz es la que empuja el giro.'],
        ['¿Qué parte del robot «decide»?', ['Los transistores', 'Las llantas', 'El cartón'], 'Dejan pasar corriente al motor según lo que entrega el sensor.'],
        ['El robot avanza sin linterna. ¿Qué haces primero?', ['Recalibrar las perillas', 'Cambiar los motores', 'Quitar los diodos'], 'El umbral quedó muy bajo para la luz del aula.'],
        ['¿Qué tienen en común este robot y la «Luz de noche» de la micro:bit?', ['Los dos deciden según la luz que miden', 'Los dos usan pantalla', 'Nada'], 'Uno decide con transistores y el otro con un programa.'],
      ],
    }),
  // Proyectos ChaskiBots que ya estaban: se conservan como adicionales, en este orden.
  nuestros: ['copol-farola-enciende-led', 'copol-farola-luz-que-obedece', 'copol-farola-un-transistor', 'copol-farola-divisor-con-ldr', 'copol-farola-inteligente',
    'copol-tragamonedas-piezas-y-plano', 'copol-tragamonedas-arma-la-caja', 'copol-tragamonedas-el-mecanismo', 'copol-el-tragamonedas'],
}

module.exports = { MALLA: { 'kit-copol-cuarto-egb': CUARTO } }
