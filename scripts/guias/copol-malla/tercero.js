/** COPOL · 3.º EGB · malla 2027: computadora y programación, luces con 9 V, motores y el carrito de dos motores. */
const { COMPU, PLATAFORMA, F_CUENTA, F_GUARDAR, clase } = require('./comun.js')

const BAT = { nombre: 'Batería de 9 V con broche', paraQue: 'Da la energía. Cable rojo: positivo (+). Cable negro: negativo (–).', cuidado: 'Conéctala al final. Nunca juntes el rojo con el negro.' }
const PROTO = { nombre: 'Protoboard', paraQue: 'Tablero para armar sin soldar. Línea roja para el + y línea azul o negra para el –.', cuidado: 'Los agujeros de una misma fila corta están unidos por dentro.' }
const R470 = n => ({ nombre: n > 1 ? `${n} resistencias de 470 Ω` : 'Resistencia de 470 Ω', paraQue: 'Frena la corriente para cuidar al LED. Con 9 V es obligatoria.', cuidado: 'Franjas amarillo, violeta, café.' })
const LED = c => ({ nombre: `LED ${c}`, paraQue: 'Da luz cuando la corriente pasa en el sentido correcto.', cuidado: 'Pata larga hacia el +. Con 9 V, siempre con su resistencia.' })
const PULSADOR = { nombre: 'Pulsador', paraQue: 'Cierra el camino solo mientras lo presionas.', cuidado: 'Va a caballo sobre el canal central. Usa dos patas en diagonal.' }
const INTERRUPTOR = { nombre: 'Interruptor', paraQue: 'Abre o cierra el camino y se queda en esa posición.' }
const MOTOR = n => ({ nombre: n > 1 ? '2 motores amarillos con rueda' : 'Motor amarillo con rueda', paraQue: 'Gira despacio y con fuerza gracias a sus engranajes.', cuidado: 'No frenes la rueda con la mano.' })
const JUMPERS = { nombre: 'Cables jumper', paraQue: 'Unen las piezas en la protoboard.' }
const CAJA = { nombre: 'Caja de cartón y cinta adhesiva', paraQue: 'El chasis (cuerpo) del carrito.', cuidado: 'Los cortes los hace tu docente.' }
const AL_FINAL = ['Conecta la batería', 'Revisa con tu docente y recién entonces une el broche a la batería.', 'La batería siempre va al final.']
const F_BAT = ['No pasa nada', 'Revisa el broche de la batería y que el rojo esté en la línea roja.']
const F_LED = ['El LED no enciende', 'Dale la vuelta: la pata larga va hacia el lado de la línea roja.']
const F_FILA = ['Sigue sin funcionar', 'Revisa que las patas que deben tocarse estén en la misma fila corta.']
const F_CALOR = ['Algo se calienta', 'Desconecta la batería y avisa a tu docente.']
const IA = { nombre: 'Simulador ChaskiBlocks IA', paraQue: 'Programas uniendo bloques de colores.' }

const COMPUTADORA = [
  clase('copol3-teclado-y-carpetas', 'Teclado, carpetas y mi cuenta',
    'Se practica el teclado, se crea una carpeta personal y se guarda un primer archivo.',
    ['Escribir un texto corto con mayúsculas y tildes.', 'Crear una carpeta y guardar un archivo en ella.'],
    {
      reto: 'Vas a crear tu carpeta del año y a guardar en ella tu primer trabajo.',
      paraQue: 'Si guardas con orden, siempre encuentras lo que hiciste.',
      piezas: [COMPU, PLATAFORMA],
      pasos: [
        ['Crea tu carpeta', 'En Documentos: clic derecho → Nuevo → Carpeta. Ponle tu nombre y «3ro».'],
        ['Abre el Bloc de notas o Word', 'Con ayuda de tu docente.'],
        ['Escribe tres líneas', 'Tu nombre, tu curso y qué quieres construir este año.', 'Mayúscula con la tecla Shift; la tilde se presiona antes de la vocal.'],
        ['Guarda', 'Archivo → Guardar como → tu carpeta → nombre «mi-presentacion».'],
        ['Entra a ChaskiBots', 'Con tu código de estudiante, y ubica el menú «Simuladores».'],
      ],
      debePasar: ['Tu carpeta existe y adentro está tu archivo.', 'Entras a la plataforma con tu código.'],
      fallas: [F_GUARDAR, F_CUENTA],
      demuestra: 'Cierra todo y vuelve a encontrar tu archivo sin ayuda.',
      preguntas: [
        ['¿Para qué sirve una carpeta?', ['Para guardar archivos con orden', 'Para apagar', 'Para dibujar'], 'Como un cajón con nombre.'],
        ['¿Qué tecla escribe mayúsculas?', ['Shift', 'Espacio', 'Enter'], 'Se mantiene presionada.'],
        ['¿Qué pasa si no guardas?', ['Se pierde el trabajo', 'Se imprime', 'Nada'], 'Guardar lo deja en el disco.'],
      ],
    }),
  clase('copol3-mi-animacion', 'ChaskiBlocks IA: mi animación',
    'En el modo libre de ChaskiBlocks IA se programa una animación corta: el personaje camina, habla y repite.',
    ['Usar eventos, movimiento y repetición.', 'Corregir un programa que no hace lo esperado.'],
    {
      reto: 'Vas a crear una animación de diez segundos con un personaje que camina y habla.',
      paraQue: 'Los dibujos animados y los videojuegos se construyen con las mismas ideas: orden, repetición y eventos.',
      piezas: [COMPU, PLATAFORMA, IA],
      pasos: [
        ['Abre el simulador', 'Simuladores → ChaskiBlocks IA. Si es tu primera vez, haz antes la actividad «Hola, Chaski».'],
        ['Empieza con un evento', 'Bloque «al presionar la bandera».'],
        ['Haz que camine', 'Dentro de un bloque «repetir 10»: «mover 10 pasos» y «esperar».'],
        ['Haz que hable', 'Agrega «decir» con una frase tuya.'],
        ['Prueba y corrige', 'Presiona la bandera. Si algo sale distinto, revisa el orden de los bloques.'],
      ],
      debePasar: ['El personaje camina y luego habla.', 'El programa usa un bloque de repetir.'],
      fallas: [['El personaje se sale de la pantalla', 'Baja el número de repeticiones o de pasos.'], ['No empieza', 'Falta el bloque de la bandera arriba de todo.'], F_CUENTA],
      demuestra: 'Agrega una segunda escena: al presionar una tecla, el personaje vuelve al inicio.',
      preguntas: [
        ['¿Para qué sirve «repetir»?', ['Para no poner el mismo bloque muchas veces', 'Para borrar', 'Para hablar'], 'Ahorra bloques.'],
        ['¿Qué es un evento?', ['Algo que da inicio a los bloques', 'Un color', 'Un error'], 'Como presionar la bandera.'],
        ['Si el programa falla, ¿qué haces?', ['Reviso el orden de los bloques', 'Cierro todo', 'Nada'], 'Corregir es parte de programar.'],
      ],
    }),
  clase('copol3-muestrame-los-dedos', 'ChaskiBlocks IA: la cámara cuenta mis dedos',
    'Con la actividad «Muéstrame los dedos», la cámara reconoce cuántos dedos se levantan y el personaje responde.',
    ['Usar la cámara como entrada de un programa.', 'Entender que la inteligencia artificial reconoce patrones.'],
    {
      reto: 'Vas a hacer que la computadora cuente los dedos que le muestras.',
      paraQue: 'Así funcionan los filtros de las cámaras y los juegos que se manejan con el cuerpo.',
      piezas: [COMPU, PLATAFORMA, IA, { nombre: 'Cámara de la computadora', paraQue: 'Los ojos del programa.', cuidado: 'La imagen no se guarda ni se envía: solo se usa en tu pantalla.' }],
      pasos: [
        ['Abre la actividad', 'Simuladores → ChaskiBlocks IA → «Muéstrame los dedos».'],
        ['Permite la cámara', 'Con tu docente, acepta el permiso de la cámara.'],
        ['Muestra tu mano', 'Levanta uno, dos y tres dedos frente a la cámara, con buena luz.'],
        ['Sigue las pistas', 'Arma los bloques que pide la actividad para que el personaje diga el número.'],
        ['Juega', 'Un compañero dice un número y tú lo muestras con los dedos.'],
      ],
      debePasar: ['El programa muestra cuántos dedos levantas.', 'El personaje responde al número.'],
      fallas: [['No reconoce la mano', 'Busca más luz, aléjate un poco y muestra la palma completa.'], ['La cámara no enciende', 'Revisa el permiso del navegador con tu docente.'], F_CUENTA],
      demuestra: 'Haz que el personaje diga «¡Cinco!» solo cuando muestres toda la mano.',
      preguntas: [
        ['¿Qué usa el programa para ver tu mano?', ['La cámara', 'El teclado', 'El parlante'], 'Es su entrada.'],
        ['¿Qué ayuda a que te reconozca mejor?', ['Buena luz', 'Gritar', 'Cerrar los ojos'], 'La cámara necesita ver bien.'],
        ['¿La computadora «ve» como tú?', ['No: reconoce formas con un modelo entrenado', 'Sí, igual', 'No ve nada'], 'Eso es inteligencia artificial.'],
      ],
    }),
]

const LUCES = [
  clase('copol3-luz-con-pulsador', 'Una luz con pulsador',
    'Un pulsador, una resistencia y un LED en el mismo camino: la luz enciende solo mientras se presiona.',
    ['Armar un circuito con una entrada (pulsador).', 'Explicar qué es abrir y cerrar un circuito.'],
    {
      reto: 'Vas a encender una luz con un botón, como un timbre.',
      paraQue: 'Cada tecla y cada botón que usas a diario abre o cierra un circuito.',
      dibujo: 'malla-3ro-led-con-pulsador',
      piezas: [BAT, PROTO, PULSADOR, R470(1), LED('rojo'), JUMPERS],
      pasos: [
        ['Coloca el pulsador', 'A caballo sobre el canal central. Un cable de la línea roja a una de sus patas.'],
        ['Coloca la resistencia', 'Desde la pata diagonal del pulsador hasta una fila libre.'],
        ['Coloca el LED', 'Pata larga en la fila de la resistencia; pata corta a la línea negra.'],
        AL_FINAL,
        ['Presiona y suelta', 'Mira qué pasa con la luz.'],
      ],
      debePasar: ['El LED enciende solo mientras presionas.', 'Al soltar, se apaga.'],
      fallas: [['El LED está siempre encendido', 'Usa dos patas del pulsador que estén en diagonal.'], F_LED, F_BAT, F_FILA],
      demuestra: 'Envía un mensaje con luces a un compañero: un destello corto es «sí» y dos son «no».',
      preguntas: [
        ['¿Cuándo enciende el LED?', ['Mientras presiono el pulsador', 'Siempre', 'Nunca'], 'El pulsador cierra el camino.'],
        ['¿Por qué lleva resistencia?', ['Porque 9 V son demasiado para el LED', 'Para que suene', 'Por adorno'], 'Sin ella se quema.'],
        ['Soltar el pulsador es…', ['Abrir el circuito', 'Cerrarlo', 'Romperlo'], 'La corriente deja de pasar.'],
      ],
    }),
  clase('copol3-semaforo-de-tres-luces', 'Semáforo de tres luces',
    'Tres LED, cada uno con su resistencia y su propio camino. Se cambia de luz moviendo un cable.',
    ['Armar tres caminos en paralelo.', 'Seguir una secuencia: verde, amarillo, rojo.'],
    {
      reto: 'Vas a construir un semáforo y a manejarlo tú mismo.',
      paraQue: 'Los semáforos ordenan el tránsito con una secuencia que siempre se repite.',
      dibujo: 'malla-3ro-semaforo',
      piezas: [BAT, PROTO, R470(3), LED('rojo'), LED('amarillo'), LED('verde'), JUMPERS],
      pasos: [
        ['Arma el rojo', 'Resistencia desde una fila libre; LED rojo con la pata larga en esa fila y la corta en la línea negra.'],
        ['Arma el amarillo y el verde', 'Igual, cada uno con su resistencia, más abajo.'],
        ['Prepara un cable', 'Un extremo en la línea roja; el otro queda libre: es tu «mando».'],
        AL_FINAL,
        ['Maneja el semáforo', 'Toca con el cable libre la resistencia del verde, luego la del amarillo y luego la del rojo.'],
      ],
      debePasar: ['Cada LED enciende cuando su resistencia toca el cable de la línea roja.', 'Puedes hacer la secuencia verde, amarillo, rojo.'],
      fallas: [F_LED, ['Encienden dos a la vez', 'Dos resistencias comparten fila: sepáralas.'], F_BAT, F_CALOR],
      demuestra: 'Con un compañero: uno maneja el semáforo y el otro mueve un carrito de juguete obedeciendo las luces.',
      preguntas: [
        ['¿Cuántos caminos tiene tu semáforo?', ['Tres', 'Uno', 'Seis'], 'Uno por cada luz.'],
        ['¿Qué luz va después del verde?', ['Amarillo', 'Rojo', 'Azul'], 'Avisa que hay que frenar.'],
        ['¿Cada LED necesita su resistencia?', ['Sí', 'No', 'Solo el rojo'], 'Cada camino se protege por separado.'],
      ],
    }),
  clase('copol3-luz-multicolor', 'Luz multicolor con interruptor',
    'Un LED multicolor cambia solo de color. El interruptor lo deja encendido sin tener que mantenerlo presionado.',
    ['Diferenciar un pulsador de un interruptor.', 'Usar un LED multicolor.'],
    {
      reto: 'Vas a armar una lámpara que cambia de color sola.',
      paraQue: 'Las luces de fiesta y de adorno usan LED como este, con un pequeño chip adentro.',
      dibujo: 'malla-3ro-multicolor',
      piezas: [BAT, PROTO, INTERRUPTOR, R470(1), LED('multicolor'), JUMPERS],
      pasos: [
        ['Coloca el interruptor', 'Un cable de la línea roja a una pata del interruptor.'],
        ['Coloca la resistencia', 'De la otra pata del interruptor a una fila libre.'],
        ['Coloca el LED multicolor', 'Pata larga en la fila de la resistencia; pata corta a la línea negra.'],
        AL_FINAL,
        ['Enciende', 'Mueve el interruptor y suelta: la luz sigue encendida y cambia de color.'],
      ],
      debePasar: ['La luz se queda encendida sin sostener el interruptor.', 'Cambia de color sola.'],
      fallas: [F_LED, ['No cambia de color', 'Espera unos segundos; si no, prueba con el otro LED multicolor.'], F_BAT, F_FILA],
      demuestra: 'Cubre el LED con un vaso de papel blanco y úsalo como lámpara. Anota qué colores aparecen.',
      preguntas: [
        ['¿En qué se diferencia el interruptor del pulsador?', ['Se queda en su posición', 'Es más caro', 'No funciona'], 'El pulsador vuelve solo.'],
        ['¿Por qué cambia de color el LED?', ['Tiene un chip adentro', 'Por magia', 'Por la batería'], 'El chip enciende los colores por turnos.'],
        ['¿Cuál usarías para la luz de tu cuarto?', ['Un interruptor', 'Un pulsador', 'Ninguno'], 'Para no tener que sostenerlo.'],
      ],
    }),
]

const MOTORES = [
  clase('copol3-un-motor-con-interruptor', 'Un motor con interruptor',
    'El motor amarillo con su rueda se enciende con el interruptor. Al cambiar los cables, gira al revés.',
    ['Hacer funcionar un motor con caja reductora.', 'Cambiar el sentido de giro.'],
    {
      reto: 'Vas a hacer girar una rueda y a decidir hacia dónde gira.',
      paraQue: 'Las ruedas de tu carrito se moverán con motores como este.',
      dibujo: 'malla-3ro-motor-con-interruptor',
      piezas: [BAT, PROTO, INTERRUPTOR, MOTOR(1), JUMPERS],
      pasos: [
        ['Coloca el interruptor', 'Un cable de la línea roja a una pata del interruptor.'],
        ['Conecta el motor', 'Un cable del motor a la otra pata del interruptor; el otro cable a la línea negra.'],
        AL_FINAL,
        ['Enciende', 'Sostén el motor en el aire y mueve el interruptor. Mira hacia dónde gira la rueda.'],
        ['Cambia los cables', 'Apaga, intercambia los dos cables del motor y enciende otra vez.'],
      ],
      debePasar: ['La rueda gira al encender el interruptor.', 'Con los cables cambiados, gira al revés.'],
      fallas: [['La rueda no gira', 'Revisa que los cables del motor estén firmes y la batería sea nueva.'], F_BAT, F_FILA, F_CALOR],
      demuestra: 'Marca la rueda con cinta y cuenta cuántas vueltas da en diez segundos.',
      preguntas: [
        ['¿Cómo cambias el sentido de giro?', ['Intercambio los cables del motor', 'Lo agito', 'Cambio la rueda'], 'La corriente entra por el otro lado.'],
        ['¿Para qué son los engranajes del motor amarillo?', ['Para girar más despacio y con más fuerza', 'Para hacer ruido', 'Para dar luz'], 'Así puede mover un carrito.'],
        ['¿Qué pieza enciende y apaga el motor?', ['El interruptor', 'La rueda', 'El cable negro'], 'Abre y cierra el camino.'],
      ],
    }),
  clase('copol3-dos-motores-a-la-vez', 'Dos motores a la vez',
    'Los dos motores se conectan en paralelo. Se descubre qué pasa cuando uno gira al revés que el otro.',
    ['Conectar dos motores en paralelo.', 'Predecir el movimiento según el giro de cada rueda.'],
    {
      dibujo: 'malla-3ro-dos-motores',
      reto: 'Vas a encender dos ruedas a la vez y a descubrir cómo hacer que un carrito vaya recto.',
      paraQue: 'Un carrito de dos motores avanza, retrocede o gira según hacia dónde gire cada rueda.',
      piezas: [BAT, PROTO, INTERRUPTOR, MOTOR(2), JUMPERS],
      pasos: [
        ['Deja el primer motor', 'Como en la clase anterior.'],
        ['Agrega el segundo', 'Sus dos cables en las mismas filas que los cables del primero.'],
        AL_FINAL,
        ['Enciende', 'Con los motores uno frente al otro, como en un carrito, mira hacia dónde gira cada rueda.'],
        ['Corrige', 'Si giran en sentidos contrarios, intercambia los cables de un solo motor.'],
      ],
      debePasar: ['Las dos ruedas giran a la vez.', 'Puedes lograr que las dos empujen hacia adelante.'],
      fallas: [['Giran muy lento', 'Dos motores gastan más: usa una batería nueva.'], ['Solo gira uno', 'Revisa que los cables del segundo estén en las mismas filas que el primero.'], F_CALOR],
      demuestra: 'Dibuja tres carritos vistos desde arriba y marca con flechas cómo giran las ruedas para avanzar, retroceder y girar.',
      preguntas: [
        ['Si una rueda va adelante y la otra atrás, el carrito…', ['Gira sobre su lugar', 'Va recto', 'Vuela'], 'Así giran los robots.'],
        ['¿Cómo están conectados los dos motores?', ['En paralelo', 'En fila', 'Sin conexión'], 'Cada uno recibe toda la energía.'],
        ['¿Qué gasta más batería?', ['Dos motores', 'Un motor', 'Igual'], 'Más motores, más consumo.'],
      ],
    }),
  clase('copol3-simulador-maneja-un-robot', 'Simulador: maneja un robot en 3D',
    'En el Laboratorio de robótica 3D de ChaskiBots se maneja un robot de dos ruedas y se observa cómo gira.',
    ['Relacionar el giro de las ruedas con el movimiento del robot.', 'Usar un simulador para probar antes de construir.'],
    {
      reto: 'Vas a manejar un robot en una pista virtual, antes de construir tu carrito.',
      paraQue: 'En el simulador puedes chocar y volver a empezar sin romper nada.',
      piezas: [COMPU, PLATAFORMA, { nombre: 'Laboratorio de robótica 3D', paraQue: 'Robots y pistas en tres dimensiones.' }],
      pasos: [
        ['Abre el laboratorio', 'Simuladores → Laboratorio de robótica 3D.'],
        ['Elige un robot', 'En la galería, busca la categoría «Radiocontrol (RC)» y abre uno.'],
        ['Maneja', 'Con las teclas o el mando en pantalla: adelante, atrás y giros.'],
        ['Observa las ruedas', 'Al girar, mira cuál rueda va más rápido.'],
        ['Reto de pista', 'Da una vuelta completa sin chocar.'],
      ],
      debePasar: ['Logras avanzar, retroceder y girar.', 'Puedes decir qué hacen las ruedas cuando el robot gira.'],
      fallas: [['El robot no responde', 'Haz clic sobre la pista y presiona iniciar.'], ['Va muy lento', 'Cierra otras pestañas del navegador.'], F_CUENTA],
      demuestra: 'Explica a un compañero cómo girará tu carrito real, usando lo que viste.',
      preguntas: [
        ['Para girar, las dos ruedas…', ['Giran a distinta velocidad', 'Se apagan', 'Giran igual'], 'Una empuja más que la otra.'],
        ['¿Por qué probar en el simulador?', ['Para aprender sin romper nada', 'Para no aprender', 'Porque es obligatorio'], 'Equivocarse ahí no cuesta.'],
        ['¿Cuántas ruedas con motor tiene tu carrito?', ['Dos', 'Diez', 'Ninguna'], 'Y una rueda loca de apoyo.'],
      ],
    }),
]

const CARRITO = [
  clase('copol3-arma-el-chasis', 'Arma el chasis del carrito',
    'Sobre la caja se fijan los dos motores con sus ruedas, la rueda loca y la batería.',
    ['Construir una estructura estable.', 'Alinear las ruedas para que el carrito avance recto.'],
    {
      reto: 'Vas a construir el cuerpo de tu carrito.',
      paraQue: 'Un buen chasis mantiene las ruedas derechas: de eso depende que el carrito vaya recto.',
      piezas: [CAJA, MOTOR(2), { nombre: 'Rueda loca', paraQue: 'Tercer apoyo: gira hacia cualquier lado.' }, BAT],
      pasos: [
        ['Marca el lugar de los motores', 'Atrás, uno a cada lado, a la misma distancia del borde.'],
        ['Pega los motores', 'Con cinta fuerte, con las ruedas hacia afuera y los cables hacia adentro.'],
        ['Pon la rueda loca', 'Adelante y al centro.'],
        ['Ubica la batería', 'Al centro, sobre la caja, sujeta con cinta.'],
        ['Prueba rodando', 'Empuja el carrito con la mano: debe rodar derecho.'],
      ],
      debePasar: ['El carrito se apoya en tres puntos y no cojea.', 'Al empujarlo, rueda derecho.'],
      fallas: [['Se va hacia un lado', 'Un motor quedó torcido: despégalo y alinéalo.'], ['La rueda loca no toca el piso', 'Súbela con un pedazo de cartón debajo.']],
      demuestra: 'Mide cuánto rueda tu carrito con un solo empujón y compáralo con el de un compañero.',
      preguntas: [
        ['¿Para qué sirve la rueda loca?', ['Para apoyar y dejar girar', 'Para dar energía', 'Para frenar'], 'No tiene motor.'],
        ['¿Por qué alinear los motores?', ['Para que el carrito vaya recto', 'Para que brille', 'Para que pese más'], 'Ruedas torcidas, carrito torcido.'],
        ['¿Dónde conviene la batería?', ['Al centro', 'Colgando', 'En una rueda'], 'Así el peso queda parejo.'],
      ],
    }),
  clase('copol3-faros-y-luz-de-fiesta', 'Faros y luz de fiesta',
    'Se instalan en el carrito un faro amarillo y una luz multicolor, cada uno con su resistencia.',
    ['Agregar luces a un proyecto con motores.', 'Usar cinta de cobre o cables para llevar la energía.'],
    {
      dibujo: 'malla-3ro-faros',
      reto: 'Vas a ponerle faros a tu carrito.',
      paraQue: 'Los autos reales tienen un circuito para los motores y otro para las luces, alimentados por la misma batería.',
      piezas: [CAJA, LED('amarillo'), LED('multicolor'), R470(2), { nombre: 'Cinta de cobre o cables jumper', paraQue: 'Llevan la energía hasta las luces.' }, PROTO],
      pasos: [
        ['Pega la protoboard', 'Sobre la caja, junto a la batería.'],
        ['Arma el faro', 'Resistencia y LED amarillo en la protoboard, como en el Parcial 2.'],
        ['Arma la luz de fiesta', 'Otra resistencia y el LED multicolor, en otro camino.'],
        ['Lleva las luces al frente', 'Si quieres, alarga las patas con cinta de cobre hasta el frente del carrito.'],
        ['Prueba', 'Conecta la batería un momento: deben encender las dos luces.'],
      ],
      debePasar: ['El faro amarillo y la luz multicolor encienden.', 'Cada uno tiene su propia resistencia.'],
      fallas: [F_LED, F_BAT, F_CALOR],
      demuestra: 'Decide dónde va cada luz y explica por qué.',
      preguntas: [
        ['¿Cuántas resistencias necesitan dos LED?', ['Dos', 'Una', 'Ninguna'], 'Una por cada camino.'],
        ['¿De dónde sale la energía de las luces?', ['De la misma batería', 'Del motor', 'De la rueda'], 'Todo comparte la batería.'],
        ['¿Qué material conduce la electricidad?', ['El cobre', 'El cartón', 'La cinta adhesiva'], 'Por eso se usa en los cables.'],
      ],
    }),
]

const PRINCIPAL = clase('copol3-carrito-de-dos-motores', 'Carrito de dos motores',
  'Un carrito con chasis de caja, dos motores, rueda loca, faro y un interruptor que lo enciende todo.',
  ['Integrar motores, luces e interruptor en un vehículo.', 'Probar, medir y mejorar un proyecto.'],
  {
    reto: 'Vas a terminar tu carrito y a hacerlo correr en línea recta.',
    paraQue: 'Reúne todo lo del año: circuitos, motores y construcción. Así empiezan los robots móviles.',
    duracion: '2 clases de 40 minutos',
    dibujo: 'malla-3ro-carrito',
    piezas: [CAJA, MOTOR(2), { nombre: 'Rueda loca', paraQue: 'Tercer apoyo.' }, INTERRUPTOR, PROTO, R470(1), LED('amarillo'), BAT, JUMPERS],
    pasos: [
      ['Coloca el interruptor', 'En la protoboard: un cable de la línea roja a una pata. De la otra pata sale la «línea encendida».'],
      ['Conecta los motores', 'Un cable de cada motor a la línea encendida y el otro a la línea negra.'],
      ['Conecta el faro', 'Resistencia desde la línea encendida, LED amarillo y de ahí a la línea negra.'],
      AL_FINAL,
      ['Prueba en el aire', 'Levanta el carrito y enciende. Las dos ruedas deben empujar hacia adelante.', 'Si una gira al revés, intercambia los cables de ese motor.'],
      ['A la pista', 'Ponlo en el piso y enciéndelo.'],
      ['Mejora', 'Si se desvía, revisa la alineación de los motores y el peso.'],
    ],
    debePasar: ['Al encender el interruptor, el carrito avanza y el faro se enciende.', 'Al apagarlo, se detiene todo.', 'Recorre al menos un metro sin chocar con los lados.'],
    fallas: [
      ['Gira en círculos', 'Un motor gira al revés: intercambia sus dos cables.'],
      ['Avanza muy lento', 'Usa una batería nueva y revisa que las ruedas no rocen la caja.'],
      ['Se desvía poco a poco', 'Alinea los motores y centra la batería.'],
      F_CALOR,
    ],
    demuestra: 'Carrera de precisión: gana el carrito que llegue más cerca de una línea marcada a dos metros, no el más rápido.',
    preguntas: [
      ['¿Qué hace el interruptor en el carrito?', ['Enciende y apaga todo', 'Cambia el color', 'Mide la velocidad'], 'Corta la línea roja.'],
      ['Si el carrito gira en círculos, ¿qué cambias?', ['Los cables de un motor', 'La batería', 'El faro'], 'Las dos ruedas deben empujar hacia adelante.'],
      ['¿Cuántos puntos de apoyo tiene?', ['Tres', 'Uno', 'Ocho'], 'Dos ruedas con motor y la rueda loca.'],
    ],
  })

module.exports = {
  nombre: 'Luces, motores y mi carrito',
  proyectoPrincipal: 'Carrito de dos motores',
  alimentacion: 'Batería de 9 V con broche',
  notas: 'Con 9 V todo LED lleva su resistencia de 470 Ω. La batería se conecta siempre al final y se desconecta al guardar.',
  descripcion: 'Kit 3ro EGB — COPOL, malla 2027. Computadora y programación en ChaskiBlocks IA, luces con pulsador e interruptor, motores y el carrito de dos motores. Además, los proyectos ChaskiBots: casa iluminada (con el dímmer de perilla) y el kit de madera del robot carretilla.',
  parciales: [
    ['Parcial 1 · Computadora y programación', COMPUTADORA],
    ['Parcial 2 · Luces con 9 V', LUCES],
    ['Parcial 3 · Motores', MOTORES],
    ['Parcial 4 · Mi carrito', CARRITO],
  ],
  principal: PRINCIPAL,
  nuestros: ['copol-casa-enciende-led', 'copol-casa-serie-y-paralelo', 'copol-casa-cuatro-luces', 'copol-casa-dimmer', 'copol-casa-iluminada',
    'copol-carretilla-piezas-y-plano', 'copol-carretilla-arma-el-robot', 'copol-carretilla-piernas-y-carreta', 'copol-el-robot-carretilla'],
}
