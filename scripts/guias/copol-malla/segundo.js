/** COPOL · 2.º EGB · malla 2027: computadora y primeros programas, luces con pilas, cobre y movimiento, y el robot de caja. */
const { COMPU, PLATAFORMA, F_CUENTA, clase } = require('./comun.js')

const PORTA = { nombre: 'Portapilas con 2 pilas AA e interruptor (3 V)', paraQue: 'Da la energía. Cable rojo: positivo (+). Cable negro: negativo (–).', cuidado: 'Apaga el interruptor mientras armas. Nunca juntes el rojo con el negro.' }
const PROTO = { nombre: 'Protoboard', paraQue: 'Tablero con agujeros para armar sin pegar nada. Línea roja para el + y línea azul o negra para el –.', cuidado: 'Los agujeros de una misma fila corta están unidos por dentro.' }
const R100 = { nombre: 'Resistencia de 100 Ω', paraQue: 'Frena un poco la corriente para cuidar al LED.', cuidado: 'Franjas café, negro, café. No tiene lado.' }
const LED = c => ({ nombre: `LED ${c}`, paraQue: 'Da luz cuando la corriente pasa en el sentido correcto.', cuidado: 'La pata larga es el positivo (+).' })
const MOTOR = { nombre: 'Motor DC', paraQue: 'Gira cuando recibe energía.', cuidado: 'No toques el eje mientras gira.' }
const COBRE = { nombre: 'Cinta de cobre', paraQue: 'Es un cable plano que se pega: la corriente camina por él.', cuidado: 'El borde puede cortar: pégala despacio y alísala con el dedo.' }
const PINZA = { nombre: 'Pinza', paraQue: 'Aprieta y sujeta: une dos caminos de cobre o sostiene un cable.' }
const CAJA = { nombre: 'Caja de cartón y cinta adhesiva', paraQue: 'El cuerpo de tu robot.', cuidado: 'Los cortes los hace tu docente.' }
const AL_FINAL = ['Enciende el interruptor', 'Revisa con tu docente y pasa el interruptor del portapilas a ON.', 'Siempre se enciende al final, cuando todo está en su lugar.']
const F_PILAS = ['No pasa nada', 'Mira que el interruptor esté en ON y que las pilas estén bien puestas (+ con +).']
const F_LED = ['El LED no enciende', 'Dale la vuelta: la pata larga va hacia la línea roja.']
const F_FILA = ['Sigue sin funcionar', 'Revisa que las patas que se deben tocar estén en la misma fila corta.']
const F_CALOR = ['Algo se calienta', 'Apaga el interruptor y avisa a tu docente.']

const COMPUTADORA = [
  clase('copol2-conozco-la-computadora', 'Conozco la computadora y entro a ChaskiBots',
    'Se reconocen las partes de la computadora, se practica el ratón y se entra a la plataforma con el código de estudiante.',
    ['Nombrar las partes de la computadora.', 'Entrar a la plataforma con su código.'],
    {
      reto: 'Vas a encender la computadora y a entrar tú solo a ChaskiBots.',
      paraQue: 'Aquí están tus clases y los simuladores que usarás todo el año.',
      duracion: '35 minutos',
      piezas: [COMPU, PLATAFORMA],
      pasos: [
        ['Señala las partes', 'Pantalla, teclado, ratón y el botón de encender.'],
        ['Practica el ratón', 'Mueve la flecha, haz un clic y luego doble clic sobre un icono.'],
        ['Abre el navegador', 'Con ayuda de tu docente, entra a la página de ChaskiBots.'],
        ['Escribe tu código', 'Teclea despacio tu código de estudiante y presiona Entrar.'],
        ['Encuentra «Simuladores»', 'Búscalo en el menú y ábrelo. Luego vuelve al inicio.'],
      ],
      debePasar: ['Entras a tu cuenta sin ayuda.', 'Sabes dónde está el menú «Simuladores».'],
      fallas: [F_CUENTA, ['La flecha no se mueve', 'Revisa que el ratón esté sobre la mesa y conectado.']],
      demuestra: 'Enséñale a un compañero cómo entrar con su código.',
      preguntas: [
        ['¿Con qué se mueve la flecha?', ['Con el ratón', 'Con la pantalla', 'Con el parlante'], 'El ratón mueve la flecha.'],
        ['¿Tu código de estudiante es…?', ['Solo tuyo', 'De todos', 'Del vecino'], 'Es como tu llave.'],
        ['¿Dónde se ven las imágenes?', ['En la pantalla', 'En el teclado', 'En el cable'], 'La pantalla muestra todo.'],
      ],
    }),
  clase('copol2-hola-chaski', 'Mi primer programa: «Hola, Chaski»',
    'En ChaskiBlocks IA se unen bloques para que el personaje salude y se mueva.',
    ['Unir bloques en orden.', 'Ejecutar un programa con la bandera verde.'],
    {
      reto: 'Vas a hacer que Chaski salude cuando tú se lo ordenes.',
      paraQue: 'Un programa es una lista de órdenes en orden, como una receta.',
      piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador ChaskiBlocks IA', paraQue: 'Programas uniendo bloques de colores.' }],
      pasos: [
        ['Abre el simulador', 'Simuladores → ChaskiBlocks IA → actividad «Hola, Chaski».'],
        ['Pon el primer bloque', 'Arrastra «al presionar la bandera».'],
        ['Agrega un saludo', 'Debajo, encaja el bloque «decir Hola».'],
        ['Agrega un movimiento', 'Encaja «mover 10 pasos».'],
        ['Pruébalo', 'Presiona la bandera verde y mira al personaje.'],
      ],
      debePasar: ['Al presionar la bandera, Chaski saluda.', 'Después se mueve.'],
      fallas: [['No pasa nada', 'Los bloques deben estar pegados uno debajo del otro.'], F_CUENTA],
      demuestra: 'Cambia el saludo por tu nombre.',
      preguntas: [
        ['¿Qué bloque va primero?', ['Al presionar la bandera', 'Mover', 'Decir'], 'Es el que da la orden de empezar.'],
        ['¿Los bloques se leen…?', ['De arriba hacia abajo', 'De abajo hacia arriba', 'Al azar'], 'Como una lista.'],
        ['¿Con qué empieza el programa?', ['Con la bandera verde', 'Con el teclado', 'Solo'], 'La bandera lo pone en marcha.'],
      ],
    }),
  clase('copol2-atrapa-la-estrella', 'Mi primer juego: «Atrapa la estrella»',
    'En ChaskiBlocks IA se programa un juego corto: el personaje se mueve con las flechas y atrapa una estrella.',
    ['Usar las teclas para mover un personaje.', 'Repetir una acción.'],
    {
      reto: 'Vas a armar un juego y a jugarlo con un compañero.',
      paraQue: 'Los videojuegos también son programas hechos con órdenes.',
      piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador ChaskiBlocks IA', paraQue: 'Programas uniendo bloques de colores.' }],
      pasos: [
        ['Abre la actividad', 'Simuladores → ChaskiBlocks IA → «Atrapa la estrella».'],
        ['Mira el ejemplo', 'Presiona la bandera y prueba las flechas del teclado.'],
        ['Sigue las pistas', 'Arma los bloques que te pide la actividad, uno por uno.'],
        ['Juega', 'Atrapa la estrella tres veces.'],
        ['Cambia algo', 'Haz que el personaje se mueva más rápido.'],
      ],
      debePasar: ['El personaje se mueve con las flechas.', 'Al tocar la estrella, pasa algo: suma un punto o cambia de lugar.'],
      fallas: [['El personaje no se mueve', 'Haz clic una vez sobre el escenario y vuelve a probar las flechas.'], F_CUENTA],
      demuestra: 'Invita a un compañero a jugar tu juego.',
      preguntas: [
        ['¿Con qué mueves al personaje?', ['Con las flechas del teclado', 'Con la voz', 'Con la pantalla'], 'Cada flecha es una orden.'],
        ['¿Quién hizo que el juego funcione?', ['Tú, con los bloques', 'Nadie', 'El ratón'], 'Tú lo programaste.'],
        ['Si algo no funciona, ¿qué haces?', ['Reviso los bloques', 'Apago todo', 'Me rindo'], 'Programar es probar y corregir.'],
      ],
    }),
]

const LUCES = [
  clase('copol2-enciende-una-luz', 'Enciende una luz',
    'Con el portapilas, la resistencia y un LED rojo se arma el primer circuito en la protoboard.',
    ['Armar un circuito cerrado.', 'Reconocer la pata larga del LED.'],
    {
      reto: 'Vas a encender tu primera luz.',
      paraQue: 'Todas las luces, desde una linterna hasta un semáforo, funcionan con un circuito cerrado.',
      duracion: '35 minutos',
      dibujo: 'malla-2do-led-rojo',
      piezas: [PORTA, PROTO, R100, LED('rojo')],
      pasos: [
        ['Conecta el portapilas', 'Cable rojo a la línea roja. Cable negro a la línea azul o negra.', 'El interruptor en OFF.'],
        ['Pon la resistencia', 'Una pata en la línea roja y la otra en una fila libre.'],
        ['Pon el LED', 'Pata larga en la fila de la resistencia. Pata corta en la línea negra.'],
        AL_FINAL,
      ],
      debePasar: ['El LED rojo enciende.', 'Al apagar el interruptor, se apaga.'],
      fallas: [F_LED, F_PILAS, F_FILA],
      demuestra: 'Sigue con el dedo el camino de la corriente: del + al –.',
      preguntas: [
        ['¿Cuál es la pata positiva del LED?', ['La larga', 'La corta', 'Las dos'], 'La larga va hacia el +.'],
        ['¿Para qué sirve la resistencia?', ['Cuida al LED', 'Da luz', 'Hace ruido'], 'Frena la corriente.'],
        ['¿Qué necesita la corriente?', ['Un camino cerrado', 'Un camino cortado', 'Nada'], 'Tiene que poder volver a las pilas.'],
      ],
    }),
  clase('copol2-luces-de-colores', 'Luces de colores',
    'Se prueban los LED rojo, verde y azul: cada uno en su propio camino.',
    ['Comparar LED de distintos colores.', 'Armar caminos en paralelo, de uno en uno.'],
    {
      reto: 'Vas a encender luces de tres colores.',
      paraQue: 'Con rojo, verde y azul se forman todos los colores de una pantalla.',
      dibujo: 'malla-2do-colores',
      piezas: [PORTA, PROTO, R100, LED('rojo'), LED('verde'), LED('azul')],
      pasos: [
        ['LED rojo', 'Ármalo como la clase anterior, con la resistencia. Enciende y apaga.'],
        ['LED verde', 'Cambia el rojo por el verde, en el mismo lugar. Enciende y apaga.'],
        ['LED azul', 'El azul va sin resistencia: pata larga a la línea roja y corta a la negra.', 'El azul necesita casi toda la fuerza de las dos pilas.'],
        ['Compara', 'Dibuja en tu cuaderno cuál brilla más.'],
      ],
      debePasar: ['Cada LED enciende con su color.', 'Sabes cuál va con resistencia y cuál sin ella.'],
      fallas: [F_LED, ['El azul brilla muy poco', 'Las pilas están gastadas: pide pilas nuevas.'], F_FILA, F_CALOR],
      demuestra: 'Cuenta a tu familia qué tres colores usa una pantalla.',
      preguntas: [
        ['¿Qué LED va sin resistencia con 3 V?', ['El azul', 'El rojo', 'Ninguno'], 'El azul necesita más fuerza.'],
        ['¿Qué pasa si pones el LED al revés?', ['No enciende', 'Brilla más', 'Cambia de color'], 'Solo conduce en un sentido.'],
        ['¿Cuántas pilas usa tu portapilas?', ['Dos', 'Diez', 'Ninguna'], 'Dos pilas AA: 3 voltios.'],
      ],
    }),
  clase('copol2-dos-luces-a-la-vez', 'Dos luces a la vez',
    'Dos LED blancos se conectan cada uno en su propio camino: si se quita uno, el otro sigue encendido.',
    ['Armar dos caminos en paralelo.', 'Predecir qué pasa al quitar una luz.'],
    {
      reto: 'Vas a encender dos luces blancas al mismo tiempo.',
      paraQue: 'En tu casa, cada foco tiene su propio camino: por eso puedes apagar uno sin apagar los demás.',
      dibujo: 'malla-2do-dos-blancas',
      piezas: [PORTA, PROTO, { ...LED('blanco'), nombre: '2 LED blancos' }],
      pasos: [
        ['Primer LED blanco', 'Pata larga en la línea roja y pata corta en la línea negra.'],
        ['Segundo LED blanco', 'Igual que el primero, unos agujeros más allá.'],
        AL_FINAL,
        ['Quita uno', 'Saca un LED y mira al otro.'],
      ],
      debePasar: ['Los dos LED encienden.', 'Al quitar uno, el otro sigue encendido.'],
      fallas: [F_LED, F_PILAS, F_CALOR],
      demuestra: 'Explica con tus palabras por qué el segundo LED no se apagó.',
      preguntas: [
        ['Si quitas un LED, el otro…', ['Sigue encendido', 'Se apaga', 'Explota'], 'Cada uno tiene su camino.'],
        ['¿Cuántos caminos armaste?', ['Dos', 'Uno', 'Ninguno'], 'Uno por cada LED.'],
        ['¿Dónde va la pata larga?', ['En la línea roja', 'En la línea negra', 'En el aire'], 'Hacia el positivo.'],
      ],
    }),
]

const COBRE_Y_MOTOR = [
  clase('copol2-camino-de-cobre', 'Un camino de cobre',
    'Sobre una cartulina se pegan dos caminos de cinta de cobre que llevan la energía del portapilas hasta un LED.',
    ['Construir un circuito sobre papel.', 'Entender que el cobre conduce la electricidad.'],
    {
      dibujo: 'malla-2do-camino-de-cobre',
      reto: 'Vas a dibujar un circuito con cinta de cobre, sin protoboard.',
      paraQue: 'Dentro de los aparatos, la electricidad viaja por caminos de cobre como estos.',
      piezas: [PORTA, COBRE, LED('rojo'), R100, PINZA, { nombre: 'Cartulina', paraQue: 'La base de tu circuito.' }],
      pasos: [
        ['Dibuja dos caminos', 'Con lápiz, dos líneas que no se toquen: una para el + y otra para el –.'],
        ['Pega el cobre', 'Sobre cada línea, sin cortarlo en las curvas: dóblalo.'],
        ['Pon el LED', 'Abre sus patas: la larga sobre el camino + y la corta sobre el –. Pégalas con cinta.'],
        ['Conecta las pilas', 'Cable rojo, con la resistencia, al camino +. Cable negro al camino –. Sujétalos con la pinza o con cinta.'],
        AL_FINAL,
      ],
      debePasar: ['El LED enciende sobre la cartulina.', 'Los dos caminos de cobre no se tocan entre sí.'],
      fallas: [F_LED, ['Enciende y se apaga', 'Aprieta las patas del LED contra el cobre con más cinta.'], F_PILAS],
      demuestra: 'Decora tu cartulina: que la luz sea la nariz de un animal o una estrella.',
      preguntas: [
        ['¿Por dónde viaja la corriente?', ['Por el cobre', 'Por la cartulina', 'Por el aire'], 'El cobre es un metal conductor.'],
        ['¿Qué pasa si los dos caminos se tocan?', ['El LED no enciende y las pilas se gastan', 'Brilla más', 'Nada'], 'Se llama cortocircuito.'],
        ['¿La cartulina conduce electricidad?', ['No', 'Sí', 'A veces'], 'El papel es aislante.'],
      ],
    }),
  clase('copol2-el-motor-gira', 'El motor gira',
    'El motor se conecta a las pilas: gira hacia un lado y, al cambiar los cables, hacia el otro.',
    ['Hacer funcionar un motor.', 'Descubrir cómo cambiar el sentido de giro.'],
    {
      reto: 'Vas a hacer girar un motor y a cambiar su dirección.',
      paraQue: 'Los ventiladores, los carritos y las licuadoras tienen un motor adentro.',
      dibujo: 'malla-2do-motor',
      piezas: [PORTA, PROTO, MOTOR, { nombre: 'Un pedacito de cinta de color', paraQue: 'Pegado al eje, deja ver hacia dónde gira.' }],
      pasos: [
        ['Pega la cinta al eje', 'Como una banderita.'],
        ['Conecta el motor', 'Un cable a la línea roja y el otro a la línea negra.'],
        AL_FINAL,
        ['Mira el giro', 'Anota hacia dónde gira la banderita. Apaga.'],
        ['Cambia los cables', 'Intercambia los dos cables del motor y enciende otra vez.'],
      ],
      debePasar: ['El motor gira.', 'Al intercambiar los cables, gira hacia el otro lado.'],
      fallas: [['El motor no arranca', 'Dale un empujoncito al eje. Si no, revisa las pilas.'], F_PILAS, F_FILA],
      demuestra: 'Pega al eje un círculo de cartulina con colores y mira cómo se mezclan al girar.',
      preguntas: [
        ['¿Cómo cambias el sentido del motor?', ['Intercambio sus cables', 'Lo sacudo', 'Le hablo'], 'La corriente entra por el otro lado.'],
        ['¿Qué convierte el motor?', ['Electricidad en movimiento', 'Luz en sonido', 'Agua en aire'], 'Por eso mueve cosas.'],
        ['¿Qué aparato de tu casa tiene motor?', ['El ventilador', 'El foco', 'El espejo'], 'Todo lo que gira con electricidad.'],
      ],
    }),
  clase('copol2-simulador-construye-y-mueve', 'Simulador: construye y mueve un modelo',
    'En el simulador LEGO WeDo 2.0 de ChaskiBots se arma un ventilador y se programa su motor con bloques.',
    ['Programar un motor en un simulador.', 'Relacionar el motor real con el del simulador.'],
    {
      reto: 'Vas a programar un ventilador en la computadora, igual al motor que usaste en clase.',
      paraQue: 'En el simulador puedes probar ideas sin gastar pilas.',
      piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador LEGO WeDo 2.0', paraQue: 'Armas modelos y los programas con bloques.' }],
      pasos: [
        ['Abre el simulador', 'Simuladores → LEGO WeDo 2.0.'],
        ['Elige el ventilador', 'Ábrelo y mira sus piezas en 3D.'],
        ['Enciende el motor', 'Une el bloque de inicio con el bloque que enciende el motor.'],
        ['Cambia la velocidad', 'Prueba un número pequeño y uno grande.'],
        ['Cambia el sentido', 'Usa el bloque que hace girar al otro lado.'],
      ],
      debePasar: ['El ventilador gira en la pantalla.', 'Cambia de velocidad y de sentido cuando tú lo ordenas.'],
      fallas: [['El motor no gira', 'Revisa que los bloques estén unidos al bloque de inicio.'], F_CUENTA],
      demuestra: 'Haz que el ventilador gire tres segundos y se detenga solo.',
      preguntas: [
        ['¿Qué ventaja tiene el simulador?', ['Pruebo sin gastar pilas', 'Hace frío', 'Ninguna'], 'Y nada se rompe.'],
        ['En el simulador, ¿cómo cambias el sentido?', ['Con un bloque', 'Con los cables', 'Soplando'], 'El programa da la orden.'],
        ['¿En qué se parece al motor real?', ['También gira hacia dos lados', 'En nada', 'En el color'], 'Hace lo mismo que el tuyo.'],
      ],
    }),
]

const ROBOT = [
  clase('copol2-disena-tu-robot', 'Diseña tu robot de caja',
    'Se dibuja el robot y se decide dónde irán los ojos de luz, la hélice y las pilas.',
    ['Planificar antes de construir.', 'Ubicar las piezas en un dibujo.'],
    {
      reto: 'Vas a dibujar el robot que construirás con tu caja.',
      paraQue: 'Los inventores dibujan primero: así no desperdician material.',
      duracion: '35 minutos',
      piezas: [{ nombre: 'Hoja, lápiz y colores', paraQue: 'Para tu diseño.' }, CAJA],
      pasos: [
        ['Mira tu caja', 'Decide cuál lado será la cara.'],
        ['Dibuja el robot', 'Con dos ojos y un lugar para la hélice.'],
        ['Marca las piezas', 'Escribe dónde van los 2 LED blancos, el motor y el portapilas.'],
        ['Ponle nombre', 'Y escribe qué sabe hacer tu robot.'],
      ],
      debePasar: ['Tu dibujo muestra dos ojos, la hélice y las pilas.', 'El robot tiene nombre.'],
      fallas: [['No sé dónde poner las pilas', 'Atrás o adentro, donde alcances el interruptor.'], ['La hélice choca con la cara', 'Ponla arriba, como un gorro, o atrás.']],
      demuestra: 'Presenta tu diseño a la clase en medio minuto.',
      preguntas: [
        ['¿Por qué dibujar antes de armar?', ['Para no desperdiciar material', 'Para tardar más', 'Porque sí'], 'Pensar primero ahorra trabajo.'],
        ['¿Qué serán los ojos del robot?', ['Dos LED blancos', 'Dos motores', 'Dos pilas'], 'Luces blancas.'],
        ['¿Qué moverá la hélice?', ['El motor', 'El LED', 'La cinta'], 'El motor gira.'],
      ],
    }),
  clase('copol2-ojos-de-luz', 'Los ojos de luz',
    'Se instalan en la caja los dos LED blancos con caminos de cobre y se prueban con las pilas.',
    ['Llevar un circuito de la protoboard a un objeto real.', 'Trabajar con orden: un camino + y un camino –.'],
    {
      dibujo: 'malla-2do-ojos-de-luz',
      reto: 'Vas a ponerle ojos que brillan a tu robot.',
      paraQue: 'Pasar de la protoboard a un objeto real es lo que hacen los fabricantes de juguetes.',
      piezas: [CAJA, { ...LED('blanco'), nombre: '2 LED blancos' }, COBRE, PORTA],
      pasos: [
        ['Haz los agujeros', 'Tu docente abre dos agujeros pequeños para los ojos.'],
        ['Pon los LED', 'Desde afuera, con las patas hacia adentro. La pata larga de los dos hacia arriba.'],
        ['Camino +', 'Por dentro, pega cobre que una las dos patas largas.'],
        ['Camino –', 'Otra tira de cobre que una las dos patas cortas, sin tocar la primera.'],
        ['Prueba', 'Toca el camino + con el cable rojo y el camino – con el negro. Enciende el interruptor.'],
      ],
      debePasar: ['Los dos ojos encienden.', 'Los dos caminos de cobre no se tocan.'],
      fallas: [['Solo enciende un ojo', 'El otro LED está al revés o su pata no toca el cobre.'], F_PILAS, F_CALOR],
      demuestra: 'Tapa un ojo con el dedo: ¿el otro sigue encendido? Explica por qué.',
      preguntas: [
        ['¿Qué une las dos patas largas?', ['El camino +', 'El camino –', 'La caja'], 'Las largas son positivas.'],
        ['¿Los dos caminos pueden tocarse?', ['No', 'Sí', 'Solo de noche'], 'Se haría un cortocircuito.'],
        ['¿Cómo están conectados los ojos?', ['En paralelo', 'En fila', 'Sin conexión'], 'Cada uno con su camino.'],
      ],
    }),
]

const PRINCIPAL = clase('copol2-robot-de-caja', 'Robot de caja con ojos de luz y hélice',
  'Un robot hecho con una caja: dos ojos de LED blanco y una hélice con motor, todo encendido con el interruptor del portapilas.',
  ['Integrar luces y motor en un mismo circuito.', 'Construir y presentar un proyecto propio.'],
  {
    reto: 'Vas a terminar tu robot: ojos que brillan y una hélice que gira.',
    paraQue: 'Es tu primer invento completo: lo diseñaste, lo armaste y funciona.',
    duracion: '2 clases de 40 minutos',
    dibujo: 'malla-2do-robot-de-caja',
    piezas: [CAJA, { ...LED('blanco'), nombre: '2 LED blancos' }, MOTOR, { nombre: 'Hélice de cartulina', paraQue: 'Se pega al eje del motor.' }, COBRE, PINZA, PORTA],
    pasos: [
      ['Revisa los ojos', 'Deben encender como en la clase anterior.'],
      ['Pega el motor', 'Con cinta, en el lugar que elegiste, con el eje hacia afuera.'],
      ['Conecta el motor', 'Un cable al camino + y el otro al camino –, sujetos con cinta o con la pinza.'],
      ['Pon la hélice', 'Recorta una hélice de cartulina y pégala al eje.'],
      ['Conecta las pilas', 'Cable rojo al camino + y negro al camino –. Pega el portapilas atrás.'],
      ['Enciende', 'Pasa el interruptor a ON.', 'Aleja la cara de la hélice.'],
      ['Decora', 'Brazos, antenas, boca y el nombre de tu robot.'],
    ],
    debePasar: ['Con el interruptor en ON, los ojos brillan y la hélice gira.', 'Con el interruptor en OFF, todo se apaga.'],
    fallas: [
      ['La hélice gira pero los ojos casi no brillan', 'El motor usa mucha energía: pon pilas nuevas.'],
      ['La hélice no gira', 'Revisa que no roce la caja y que los cables del motor toquen el cobre.'],
      ['Nada funciona', 'Revisa que el camino + y el camino – no se toquen en ningún lugar.'],
      F_CALOR,
    ],
    demuestra: 'Presenta tu robot: di su nombre, qué hace y cómo viaja la corriente.',
    preguntas: [
      ['¿Qué enciende y apaga todo el robot?', ['El interruptor del portapilas', 'La hélice', 'La caja'], 'Abre y cierra el camino.'],
      ['¿Cuántos caminos en paralelo tiene tu robot?', ['Tres: dos ojos y un motor', 'Uno', 'Diez'], 'Cada pieza con su camino.'],
      ['Si los ojos brillan poco, ¿qué revisas?', ['Las pilas', 'La decoración', 'El nombre'], 'El motor consume mucha energía.'],
    ],
  })

module.exports = {
  nombre: 'Luces, cobre y mi robot de caja',
  proyectoPrincipal: 'Robot de caja con ojos de luz y hélice',
  alimentacion: 'Portapilas con 2 pilas AA e interruptor (3 V)',
  notas: 'Todo funciona con 3 V. Los LED rojo y verde llevan la resistencia de 100 Ω; el azul y los blancos van directos.',
  descripcion: 'Kit 2do EGB — COPOL, malla 2027. Computadora y primeros programas en ChaskiBlocks IA, luces con pilas en protoboard, caminos de cobre y motor, y el robot de caja. Además, los proyectos ChaskiBots: interruptor táctil mágico y el kit de madera del perro robot.',
  parciales: [
    ['Parcial 1 · Computadora y primeros programas', COMPUTADORA],
    ['Parcial 2 · Luces con pilas', LUCES],
    ['Parcial 3 · Cobre y movimiento', COBRE_Y_MOTOR],
    ['Parcial 4 · Mi robot de caja', ROBOT],
  ],
  principal: PRINCIPAL,
  nuestros: ['copol-tactil-enciende-led', 'copol-tactil-un-transistor', 'copol-tactil-par-darlington', 'copol-interruptor-tactil-magico', 'copol-tactil-detector-de-humedad',
    'copol-perro-piezas-y-plano', 'copol-perro-arma-el-cuerpo', 'copol-el-robot-perro'],
}
