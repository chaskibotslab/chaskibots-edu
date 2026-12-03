/**
 * COPOL — ampliación del programa:
 *   EXTRA   prácticas básicas nuevas con las mismas piezas del kit electrónico
 *           (3.º dímmer, 4.º LDR directa, 5.º pulsador, 2.º detector de humedad).
 *   MADERA  lecciones del kit de madera de 1.º (robot pintador), 2.º (robot perro)
 *           y 3.º (robot carretilla), que no tenían ninguna.
 *
 * OJO: igual que copol-madera.js, las lecciones de madera se escribieron sin tener
 * a la vista la lista de piezas de cada caja: describen el armado típico de estos
 * kits y remiten al instructivo de la caja. El docente las revisa contra el kit real.
 *
 * Cada proyecto: [slug, título, tipo, orden, descripción, objetivos, guía]
 * La respuesta correcta se escribe primera; scripts/copol-materiales.js la reparte.
 */
const pregunta = (pregunta, opciones, explicacion) => ({ pregunta, opciones, correcta: 0, explicacion })

const BATERIA = { nombre: 'Batería de 9 V con portabatería', paraQue: 'Da la energía del circuito. El cable rojo es el positivo (+) y el negro es el negativo (–).', cuidado: 'Nunca juntes el cable rojo con el negro directamente: la batería se calienta y se gasta.' }
const PROTO = { nombre: 'Protoboard', paraQue: 'Es la base donde se arman los circuitos sin soldar. Las líneas largas de los bordes reparten el positivo (roja) y el negativo (azul o negra).', cuidado: 'Los agujeros de una misma fila corta están unidos por dentro.' }
const R470 = { nombre: 'Resistencia de 470 Ω', paraQue: 'Frena la corriente para que el LED no se queme.', cuidado: 'Sus franjas son amarillo, violeta y café. No tiene lado.' }
const RIELES = { titulo: 'Conecta la batería a la protoboard', texto: 'Lleva el cable rojo de la batería a la línea roja (+) y el cable negro a la línea negra o azul (–). Hazlo al final: mientras armas, deja un cable de la batería suelto.' }
const LED_REVES = { problema: 'El LED no enciende', revisa: 'Gira el LED: la pata larga debe mirar hacia el lado positivo. Revisa que cada pata esté bien metida en su fila.' }
const GASTADA = { problema: 'Todo está bien conectado y no enciende', revisa: 'Prueba con otra batería: puede estar gastada. Revisa que el broche del portabatería esté bien apretado.' }
const CALIENTE = { problema: 'Algo se calienta', revisa: 'Desconecta la batería de inmediato y avisa a tu docente. Casi siempre es un cable que une el positivo con el negativo sin pasar por ninguna pieza.' }
const PILAS = 'Las pilas las entrega y las recoge el docente. Si una pila se calienta, se saca de inmediato.'
const CAJA = 'El docente compara con el dibujo del instructivo de la caja que no falte ninguna pieza.'

const EXTRA = {
  'kit-copol-tercero-egb': [
    ['copol-casa-dimmer', 'El dímmer: una perilla para la luz', 'practica', -1,
      'Con el potenciómetro, la resistencia y un LED se arma una luz que sube y baja de brillo al girar la perilla.',
      ['Usar un potenciómetro como resistencia variable.', 'Relacionar más resistencia con menos brillo.'],
      {
        reto: { texto: 'Vas a armar una luz con perilla: al girarla, el LED brilla más o brilla menos. Es el dímmer que llevará la sala de tu casa iluminada.', paraQue: 'Las lámparas con perilla, el volumen de un parlante y el brillo de una pantalla funcionan con la misma idea: una resistencia que cambia.', duracion: '30 minutos' },
        piezas: [
          { nombre: 'Potenciómetro de 5 kΩ', paraQue: 'Es una resistencia que cambia al girar la perilla.', cuidado: 'Tiene tres patas. Aquí se usan solo dos: la del centro y una de las orillas.' },
          R470, { nombre: 'LED', paraQue: 'Es la luz que vas a controlar.', cuidado: 'La pata larga es el lado +.' }, BATERIA, PROTO,
        ],
        pasos: [
          { titulo: 'Coloca el potenciómetro', texto: 'Pon el potenciómetro en la protoboard con cada pata en una fila distinta. Une una pata de la orilla con la línea roja (+).' },
          { titulo: 'Coloca la resistencia', texto: 'Pon una pata de la resistencia de 470 Ω en la misma fila que la pata del centro del potenciómetro. La otra pata va a una fila libre.', consejo: 'La resistencia se queda siempre: así, aunque gires la perilla hasta el tope, el LED no se quema.' },
          { titulo: 'Coloca el LED', texto: 'Pon la pata larga del LED en la fila donde quedó la resistencia y la pata corta en la línea negra (–).' },
          RIELES,
          { titulo: 'Gira la perilla', texto: 'Gira despacio de un tope al otro y mira el LED.' },
        ],
        codigo: [],
        prueba: {
          queDebePasar: ['Con la perilla hacia un lado, el LED brilla fuerte.', 'Al girar hacia el otro lado, el LED brilla cada vez menos (no llega a apagarse del todo).'],
          siNoFunciona: [
            { problema: 'El brillo no cambia al girar', revisa: 'Estás usando las dos patas de las orillas. Cambia una de ellas por la pata del centro.' },
            LED_REVES, GASTADA, CALIENTE,
          ],
        },
        demuestra: { reto: 'Busca la posición de la perilla en la que el LED se ve apenas. Marca esa posición con un lápiz y explica qué pasa con la corriente en ese punto.', preguntas: [
          pregunta('¿Qué hace el potenciómetro al girarlo?', ['Cambia su resistencia', 'Cambia el color del LED', 'Carga la batería'], 'Más resistencia deja pasar menos corriente, y el LED brilla menos.'),
          pregunta('¿Qué patas del potenciómetro se usan en el dímmer?', ['La del centro y una de la orilla', 'Solo las dos de las orillas', 'Ninguna'], 'Entre el centro y una orilla la resistencia cambia al girar.'),
          pregunta('¿Para qué se deja la resistencia de 470 Ω?', ['Para proteger el LED cuando la perilla está al tope', 'Para que el LED cambie de color', 'Para gastar más batería'], 'Con la perilla al tope el potenciómetro casi no frena; la resistencia fija cuida al LED.'),
        ] },
      }],
  ],
  'kit-copol-cuarto-egb': [
    ['copol-farola-luz-que-obedece', 'La luz que obedece a la luz', 'practica', -7,
      'Se conoce la LDR (sensor de luz) conectándola en fila con el LED: con luz brilla, al taparla se apaga.',
      ['Reconocer la LDR y comprobar que su resistencia cambia con la luz.', 'Armar un circuito en serie de tres piezas.'],
      {
        reto: { texto: 'Vas a conocer la LDR, una pieza que siente la luz. La pondrás en fila con el LED y verás que el LED brilla cuando a la LDR le llega luz y se apaga cuando la tapas.', paraQue: 'El brillo automático del celular y las luces de la calle usan un sensor de luz como este.', duracion: '30 minutos' },
        piezas: [
          { nombre: 'LDR (fotorresistencia)', paraQue: 'Es una resistencia que cambia con la luz: con mucha luz deja pasar la corriente; a oscuras casi no la deja pasar.', cuidado: 'No tiene lado: puede ir en cualquier sentido.' },
          { nombre: 'LED blanco', paraQue: 'Es la luz del circuito.', cuidado: 'La pata larga es el lado +.' }, R470, BATERIA, PROTO,
        ],
        pasos: [
          { titulo: 'Deja armado el LED', texto: 'Parte del circuito de la práctica anterior: línea roja, resistencia de 470 Ω y LED (pata larga hacia la resistencia).' },
          { titulo: 'Saca la pata corta del LED de la línea negra', texto: 'Llévala a una fila libre de la protoboard.' },
          { titulo: 'Coloca la LDR', texto: 'Pon una pata de la LDR en esa misma fila y la otra pata en la línea negra (–). La LDR queda en fila, después del LED.' },
          RIELES,
          { titulo: 'Juega con la luz', texto: 'Acerca el circuito a una ventana o a una lámpara. Luego tapa la LDR con el dedo o con la tapa de un marcador.' },
        ],
        codigo: [],
        prueba: {
          queDebePasar: ['Con buena luz sobre la LDR, el LED se enciende.', 'Al tapar la LDR, el LED se apaga o queda muy débil.'],
          siNoFunciona: [
            { problema: 'El LED brilla muy poco aunque hay luz', revisa: 'Acerca más la LDR a la ventana o a una lámpara. Con la luz del salón apagada es normal que brille poco.' },
            { problema: 'El LED no cambia al tapar la LDR', revisa: 'La LDR no quedó en fila con el LED. Revisa que la pata corta del LED y una pata de la LDR compartan la misma fila, y que nada más toque esa fila.' },
            LED_REVES, GASTADA, CALIENTE,
          ],
        },
        demuestra: { reto: 'Este circuito hace lo contrario de una farola: se enciende de día. Explica con tus palabras qué habría que lograr para que se encienda de noche. (Lo resolverás con el transistor.)', preguntas: [
          pregunta('¿Qué le pasa a la LDR cuando recibe mucha luz?', ['Deja pasar más corriente', 'Deja pasar menos corriente', 'Se apaga'], 'Con luz, su resistencia baja.'),
          pregunta('¿Por qué se apaga el LED al tapar la LDR?', ['Porque la LDR a oscuras casi no deja pasar corriente', 'Porque el LED se cansa', 'Porque la batería se desconecta'], 'A oscuras la resistencia de la LDR es muy grande.'),
          pregunta('¿Cómo están conectados el LED y la LDR?', ['En serie: uno detrás del otro', 'En paralelo', 'No están conectados'], 'La misma corriente pasa por la resistencia, el LED y la LDR.'),
        ] },
      }],
  ],
  'kit-copol-quinto-egb': [
    ['copol-tanque-led-con-pulsador', 'Una luz con pulsador', 'practica', -7,
      'Se agrega el pulsador al circuito del LED: la luz se enciende solo mientras se presiona.',
      ['Usar un pulsador para abrir y cerrar un circuito.', 'Distinguir circuito abierto y circuito cerrado.'],
      {
        reto: { texto: 'Vas a controlar tu LED con un pulsador: se enciende mientras lo presionas y se apaga al soltarlo.', paraQue: 'El timbre de una casa, las teclas de un control y el botón de un ascensor son pulsadores.', duracion: '25 minutos' },
        piezas: [
          { nombre: 'Pulsador', paraQue: 'Une sus patas solo mientras lo presionas.', cuidado: 'Tiene cuatro patas, unidas de dos en dos. Ponlo a caballo sobre el canal del centro de la protoboard y usa dos patas en diagonal: así nunca falla.' },
          { nombre: 'LED rojo', paraQue: 'Es la luz del circuito.', cuidado: 'La pata larga es el lado +.' },
          { nombre: 'Resistencia para el LED (1 kΩ, 220 Ω o 330 Ω)', paraQue: 'Frena la corriente para que el LED no se queme.', cuidado: 'Usa la que venga en tu kit.' }, BATERIA, PROTO,
          { nombre: 'Cables jumper', paraQue: 'Unen las piezas con las líneas roja y negra.' },
        ],
        pasos: [
          { titulo: 'Coloca el pulsador', texto: 'Ponlo a caballo sobre el canal central de la protoboard. Presiona parejo hasta que entren las cuatro patas.' },
          { titulo: 'Del positivo al pulsador', texto: 'Con un jumper, une la línea roja (+) con la fila de una pata del pulsador.' },
          { titulo: 'Del pulsador a la resistencia', texto: 'Pon una pata de la resistencia en la fila de la pata en diagonal (la del otro lado del canal). La otra pata de la resistencia va a una fila libre.' },
          { titulo: 'Coloca el LED', texto: 'Pon la pata larga del LED en la fila donde quedó la resistencia y la pata corta en la línea negra (–).' },
          RIELES,
        ],
        codigo: [],
        prueba: {
          queDebePasar: ['Sin presionar, el LED está apagado.', 'Mientras presionas el pulsador, el LED está encendido.'],
          siNoFunciona: [
            { problema: 'El LED está siempre encendido', revisa: 'Usaste dos patas del pulsador que ya están unidas por dentro. Cambia una conexión a la pata en diagonal.' },
            LED_REVES, GASTADA, CALIENTE,
          ],
        },
        demuestra: { reto: 'Inventa un mensaje en clave con luces cortas y largas (como el código morse) y envíaselo a un compañero.', preguntas: [
          pregunta('¿Qué hace el pulsador cuando lo presionas?', ['Cierra el camino y deja pasar la corriente', 'Guarda energía', 'Cambia el color del LED'], 'Con el camino cerrado, la corriente llega al LED.'),
          pregunta('¿Cómo se llama un circuito con el camino cortado?', ['Circuito abierto', 'Circuito cerrado', 'Circuito roto'], 'Abierto: no pasa corriente. Cerrado: sí pasa.'),
          pregunta('¿Por qué el LED se apaga al soltar el pulsador?', ['Porque el camino se abre', 'Porque la batería se acaba', 'Porque el LED se enfría'], 'Sin camino completo no hay corriente.'),
        ] },
      }],
  ],
  'kit-copol-segundo-egb': [
    ['copol-tactil-detector-de-humedad', 'Otro uso: detector de humedad', 'adicional', 2,
      'Con el mismo circuito del interruptor táctil se descubre qué cosas dejan pasar un poquito de corriente: papel mojado, una planta, una fruta.',
      ['Usar el circuito táctil como instrumento para investigar.', 'Clasificar materiales según dejen pasar o no la corriente.'],
      {
        reto: { texto: 'Tu interruptor táctil es tan sensible que también detecta la humedad. Vas a usarlo para investigar qué cosas dejan pasar un poquito de corriente y cuáles no.', paraQue: 'Los sensores que avisan cuándo regar una planta funcionan así: la tierra húmeda deja pasar más corriente que la tierra seca.', duracion: '30 minutos' },
        piezas: [
          { nombre: 'Tu interruptor táctil armado', paraQue: 'Es el circuito del proyecto principal, con sus dos placas de cobre.' },
          { nombre: 'Cosas para probar', paraQue: 'Papel seco, papel mojado, una hoja de planta, una rodaja de fruta, una regla de plástico, una moneda.', cuidado: 'El agua va solo en el papel o en un plato, lejos de la batería y de la protoboard.' },
        ],
        pasos: [
          { titulo: 'Comprueba tu circuito', texto: 'Toca las dos placas con un dedo: el LED debe encender. Si no, repasa el proyecto principal.' },
          { titulo: 'Prueba el papel seco', texto: 'Pon un pedazo de papel seco tocando las dos placas a la vez. Mira el LED.' },
          { titulo: 'Prueba el papel mojado', texto: 'Moja apenas el papel con una gota de agua y ponlo otra vez sobre las dos placas.' },
          { titulo: 'Sigue investigando', texto: 'Prueba cada objeto de tu lista. Anota en una tabla: objeto y si el LED enciende, enciende poco o no enciende.' },
        ],
        codigo: [],
        prueba: {
          queDebePasar: ['Con papel seco o plástico, el LED no enciende.', 'Con papel mojado, la hoja de planta o la fruta, el LED enciende.', 'Con la moneda, el LED enciende fuerte.'],
          siNoFunciona: [
            { problema: 'No enciende ni con el papel mojado', revisa: 'El papel debe tocar las dos placas a la vez. Agrega una pizca de sal al agua.' },
            { problema: 'Enciende sin poner nada', revisa: 'Quedó una gota de agua entre las placas. Sécalas con papel.' },
          ],
        },
        demuestra: { reto: 'Ordena tus objetos del que mejor deja pasar la corriente al que peor. Explica por qué una planta bien regada enciende el LED.', preguntas: [
          pregunta('¿Por qué el papel mojado enciende el LED y el seco no?', ['Porque el agua deja pasar un poquito de corriente', 'Porque el agua pesa más', 'Porque el papel seco es más grande'], 'Esa corriente pequeña basta para activar los dos transistores.'),
          pregunta('¿Qué material NO dejó pasar la corriente?', ['El plástico', 'La moneda', 'El papel mojado'], 'El plástico es un aislante.'),
        ] },
      }],
  ],
}

// ───────────────────────── kits de madera de 1.º, 2.º y 3.º ─────────────────────────
const FALTA = { problema: 'Falta una pieza', revisa: 'Revisa dentro de la caja y debajo de la plancha de madera. Si no aparece, avisa al docente.' }

const PINTADOR = [
  ['copol-pintador-piezas-y-plano', 'Kit de madera · Robot pintador: conoce las piezas', 'adicional', 3,
    'Se abre el kit de madera del robot pintador, se reconoce cada pieza y se descubre para qué sirve el peso del motor.',
    ['Reconocer y nombrar las piezas del kit.', 'Anticipar cómo se moverá el robot.'],
    {
      reto: { texto: 'Vas a conocer las piezas de tu robot pintador: un robot que dibuja solo, con marcadores en lugar de patas.', paraQue: 'El celular vibra con un motorcito igual al de tu robot: tiene un peso torcido que lo hace temblar.', duracion: '25 minutos' },
      piezas: [
        { nombre: 'Cuerpo de madera', paraQue: 'Es la base redonda donde va todo lo demás.', cuidado: 'Las piezas se sacan de la plancha empujando con el dedo, sin forzar.' },
        { nombre: 'Motorcito con peso', paraQue: 'Al girar con un peso de un solo lado, hace temblar a todo el robot.', cuidado: 'Los cablecitos no se jalan.' },
        { nombre: 'Portapilas con interruptor', paraQue: 'Guarda las pilas y enciende o apaga el robot.', cuidado: PILAS },
        { nombre: 'Tres marcadores', paraQue: 'Son las patas del robot y también sus pinceles.', cuidado: 'Se dejan tapados hasta el momento de pintar.' },
        { nombre: 'Ligas y ojos', paraQue: 'Las ligas sujetan los marcadores. Los ojos le dan cara al robot.' },
      ],
      pasos: [
        { titulo: 'Abre la caja', texto: 'Saca todas las piezas y ponlas sobre la mesa, sin amontonarlas.' },
        { titulo: 'Busca el motor', texto: 'Encuentra el motorcito. Mira su puntita: ahí va un peso que queda torcido, de un solo lado.' },
        { titulo: 'Busca la energía', texto: 'Encuentra el portapilas y su interruptor. Todavía sin pilas.' },
        { titulo: 'Cuenta y ordena', texto: 'Agrupa: piezas de madera, piezas eléctricas, marcadores y ligas.', consejo: CAJA },
      ],
      codigo: [],
      prueba: { queDebePasar: ['Todas las piezas están sobre la mesa, ordenadas.', 'Cada estudiante señala el motor, el portapilas y los marcadores.'], siNoFunciona: [FALTA] },
      demuestra: { reto: 'Dibuja cómo crees que se verá tu robot terminado y por dónde crees que caminará.', preguntas: [
        pregunta('¿Qué hace temblar al robot?', ['El motor con un peso de un solo lado', 'Los marcadores', 'Los ojos'], 'El peso torcido sacude al motor, y el motor sacude al robot.'),
        pregunta('¿Qué piezas hacen de patas?', ['Los marcadores', 'Las ligas', 'Las pilas'], 'Son patas y pinceles a la vez.'),
      ] },
    }],
  ['copol-pintador-arma-el-robot', 'Kit de madera · Robot pintador: arma el robot', 'adicional', 4,
    'Se arma el cuerpo, se fijan el motor y el portapilas y se sujetan los tres marcadores con ligas.',
    ['Seguir un instructivo paso a paso.', 'Conectar un motor a un portapilas con interruptor.'],
    {
      reto: { texto: 'Vas a armar tu robot pintador: cuerpo, motor, pilas y tres patas de marcador.', paraQue: 'Armar siguiendo un plano es lo que hacen los técnicos cuando construyen una máquina.', duracion: '40 minutos' },
      piezas: [
        { nombre: 'Cuerpo de madera', paraQue: 'Sostiene el motor, el portapilas y las patas.' },
        { nombre: 'Motorcito con peso', paraQue: 'Va arriba o al centro del cuerpo, con el peso libre para girar.' },
        { nombre: 'Portapilas con interruptor', paraQue: 'Da la energía al motor.', cuidado: PILAS },
        { nombre: 'Tres marcadores y ligas', paraQue: 'Las ligas aprietan cada marcador contra el cuerpo.' },
      ],
      pasos: [
        { titulo: 'Arma el cuerpo', texto: 'Encaja las piezas de madera del cuerpo como muestra el instructivo de la caja.', consejo: 'Si una unión queda floja, el docente pone una gotita de goma blanca.' },
        { titulo: 'Fija el motor', texto: 'Coloca el motorcito en su lugar. Comprueba con el dedo que el peso gira libre, sin rozar la madera.' },
        { titulo: 'Fija el portapilas', texto: 'Pega o encaja el portapilas en el cuerpo, con el interruptor a la mano y en apagado.' },
        { titulo: 'Conecta', texto: 'Une los dos cables del motor con los dos cables del portapilas, como muestra el instructivo: rojo con rojo y negro con negro.', consejo: 'Si los cables vienen pelados, se enrollan entre sí y se cubren con cinta. Lo revisa el docente.' },
        { titulo: 'Pon las patas', texto: 'Sujeta los tres marcadores con las ligas, con la punta hacia abajo y todos a la misma altura. Deja las tapas puestas.' },
        { titulo: 'Ponle cara', texto: 'Pega los ojos. Tu robot ya se queda de pie en sus tres patas.' },
      ],
      codigo: [],
      prueba: { queDebePasar: ['El robot se queda de pie sobre los tres marcadores, sin cojear.', 'El peso del motor gira libre al empujarlo con el dedo.'], siNoFunciona: [
        { problema: 'El robot cojea', revisa: 'Un marcador quedó más alto. Afloja su liga y nivela las tres puntas sobre la mesa.' },
        { problema: 'El peso roza la madera', revisa: 'Mueve un poco el motor hacia afuera y vuelve a fijarlo.' },
      ] },
      demuestra: { reto: 'Explica a un compañero por qué el robot necesita tres patas y no dos.', preguntas: [
        pregunta('¿Con qué se sujetan los marcadores?', ['Con ligas', 'Con las pilas', 'Con el interruptor'], 'Las ligas los aprietan contra el cuerpo.'),
        pregunta('¿Qué une al motor con las pilas?', ['Dos cables', 'Un marcador', 'Los ojos'], 'La corriente va por un cable y vuelve por el otro.'),
      ] },
    }],
  ['copol-el-robot-pintador', 'Kit de madera · Robot pintador: ¡a pintar!', 'adicional', 5,
    'Se ponen las pilas, se destapan los marcadores y el robot dibuja solo sobre un pliego de papel.',
    ['Descubrir que la vibración puede mover un objeto.', 'Experimentar: cambiar algo y observar qué cambia en el dibujo.'],
    {
      reto: { texto: '¡Tu robot va a pintar solo! Lo enciendes sobre un papel grande y él camina dejando su dibujo.', paraQue: 'Probar, cambiar una cosa y volver a probar es la forma en que trabajan los científicos.', duracion: '35 minutos' },
      piezas: [
        { nombre: 'Robot pintador armado', paraQue: 'Vibra y camina sobre sus marcadores.' },
        { nombre: 'Pilas', paraQue: 'Dan la energía al motor.', cuidado: PILAS },
        { nombre: 'Pliego de papel', paraQue: 'Es el lienzo del robot.', cuidado: 'Se pega a la mesa o al piso con cinta, para no manchar.' },
      ],
      pasos: [
        { titulo: 'Prepara el lienzo', texto: 'Pega el pliego de papel sobre la mesa o el piso.' },
        { titulo: 'Pon las pilas', texto: 'Con el interruptor en apagado, coloca las pilas fijándote en los signos + y –.' },
        { titulo: 'Destapa y enciende', texto: 'Quita las tapas de los marcadores, pon el robot en el centro del papel y enciéndelo.' },
        { titulo: 'Observa', texto: 'Mira qué dibujo hace: ¿círculos, rayas, espirales? Apágalo antes de que llegue al borde.' },
        { titulo: 'Cambia una sola cosa', texto: 'Inclina un marcador, o sube uno un poquito. Enciende de nuevo y compara el dibujo.' },
        { titulo: 'Guarda', texto: 'Apaga, tapa los marcadores y saca las pilas.' },
      ],
      codigo: [],
      prueba: { queDebePasar: ['Al encender, el robot vibra y se desplaza solo.', 'Deja líneas de colores sobre el papel.', 'Al cambiar un marcador, el dibujo cambia.'], siNoFunciona: [
        { problema: 'El motor no gira', revisa: 'Revisa que las pilas estén en el sentido correcto y que los cables no se hayan soltado.' },
        { problema: 'Vibra pero no avanza', revisa: 'Las puntas no tocan parejo el papel. Nivela los tres marcadores.' },
        { problema: 'Se cae', revisa: 'Abre un poco las patas hacia afuera para que tenga mejor apoyo.' },
      ] },
      demuestra: { reto: 'Presenta tu dibujo y cuenta qué cambiaste para que el robot dibujara distinto.', preguntas: [
        pregunta('¿Por qué avanza el robot si no tiene ruedas?', ['Porque la vibración lo hace dar saltitos', 'Porque lo empuja el viento', 'Porque el papel se mueve'], 'Cada temblor lo desplaza un poquito.'),
        pregunta('¿Qué da la energía al robot?', ['Las pilas', 'Los marcadores', 'El papel'], 'Las pilas mueven el motor.'),
        pregunta('¿Qué pasa si inclinas un marcador?', ['Cambia el dibujo', 'Se apaga el robot', 'Nada'], 'El robot se apoya distinto y camina hacia otro lado.'),
      ] },
    }],
]

const PERRO = [
  ['copol-perro-piezas-y-plano', 'Kit de madera · Robot perro: piezas y plano', 'adicional', 3,
    'Se revisa el kit del robot perro y se identifica el motor con engranajes y las piezas que mueven las patas.',
    ['Reconocer las piezas del kit y leer el plano.', 'Identificar el motor con caja de engranajes y las manivelas.'],
    {
      reto: { texto: 'Vas a conocer las piezas de tu robot perro: un perro de madera que camina solo con un motor.', paraQue: 'Los robots de cuatro patas que exploran lugares difíciles caminan coordinando sus patas, como el tuyo.', duracion: '25 minutos' },
      piezas: [
        { nombre: 'Piezas de madera', paraQue: 'Forman el cuerpo, la cabeza, la cola y las cuatro patas.', cuidado: 'Se sacan de la plancha empujando con el dedo. Las patas son delgadas: sin forzar.' },
        { nombre: 'Motor con caja de engranajes', paraQue: 'El motor gira rápido; los engranajes lo vuelven lento y fuerte para mover las patas.', cuidado: 'Los cables no se jalan.' },
        { nombre: 'Manivelas', paraQue: 'Son las piezas que van en el eje del motor y empujan las patas adelante y atrás.' },
        { nombre: 'Portapilas con interruptor', paraQue: 'Guarda las pilas y enciende el perro.', cuidado: PILAS },
        { nombre: 'Tornillos y tuercas', paraQue: 'Unen las patas dejando que giren.' },
      ],
      pasos: [
        { titulo: 'Abre la caja', texto: 'Saca todas las piezas y ponlas ordenadas sobre la mesa.' },
        { titulo: 'Arma el perro sin unir', texto: 'Acomoda las piezas de madera sobre la mesa formando el perro, como un rompecabezas, sin encajarlas todavía.' },
        { titulo: 'Busca el motor', texto: 'Encuentra el motor con su caja de engranajes. Gira su eje con los dedos: cuesta, porque es lento y fuerte.' },
        { titulo: 'Lee el plano', texto: 'Mira en el instructivo en qué orden se arma. Cuenta los tornillos.', consejo: CAJA },
      ],
      codigo: [],
      prueba: { queDebePasar: ['Las piezas están ordenadas y completas.', 'Cada estudiante señala el motor, las manivelas y el portapilas.'], siNoFunciona: [FALTA] },
      demuestra: { reto: 'Explica con tus manos cómo se mueven las patas de un perro cuando camina.', preguntas: [
        pregunta('¿Para qué sirven los engranajes del motor?', ['Para que gire más lento y con más fuerza', 'Para que brille', 'Para guardar pilas'], 'Sin engranajes el motor gira rápido pero sin fuerza.'),
        pregunta('¿Qué piezas empujan las patas?', ['Las manivelas', 'Los tornillos sueltos', 'La cola'], 'Giran con el eje del motor y mueven las patas.'),
      ] },
    }],
  ['copol-perro-arma-el-cuerpo', 'Kit de madera · Robot perro: arma el cuerpo y las patas', 'adicional', 4,
    'Se arma el cuerpo con el motor adentro, se montan las cuatro patas y se conecta el portapilas.',
    ['Armar un mecanismo siguiendo un plano.', 'Comprobar que las piezas móviles giran libres.'],
    {
      reto: { texto: 'Vas a armar tu robot perro: el cuerpo con su motor, las cuatro patas y la energía.', paraQue: 'Un mecanismo bien armado se mueve suave. Aprender a ajustar es parte de construir.', duracion: '45 minutos' },
      piezas: [
        { nombre: 'Cuerpo de madera', paraQue: 'Guarda el motor y sostiene las patas.' },
        { nombre: 'Motor con engranajes y manivelas', paraQue: 'Mueve las patas.' },
        { nombre: 'Cuatro patas', paraQue: 'Se unen al cuerpo y a las manivelas.', cuidado: 'Los tornillos de las patas no se aprietan hasta el fondo: la pata debe poder girar.' },
        { nombre: 'Portapilas con interruptor', paraQue: 'Da la energía.', cuidado: PILAS },
      ],
      pasos: [
        { titulo: 'Arma el cuerpo', texto: 'Encaja los dos lados del cuerpo con el motor en medio, como muestra el instructivo. El eje del motor sale por los dos lados.' },
        { titulo: 'Pon las manivelas', texto: 'Coloca una manivela en cada extremo del eje. Deben quedar opuestas: una hacia arriba cuando la otra está hacia abajo.', consejo: 'Así las patas de un lado avanzan mientras las del otro lado se apoyan.' },
        { titulo: 'Monta las patas', texto: 'Une cada pata al cuerpo y a su manivela con los tornillos, siguiendo el dibujo. Deja un poquito de juego.' },
        { titulo: 'Cabeza y cola', texto: 'Encaja la cabeza y la cola.' },
        { titulo: 'Conecta el portapilas', texto: 'Fija el portapilas y une sus cables con los del motor, como muestra el instructivo. Interruptor en apagado.' },
        { titulo: 'Prueba a mano', texto: 'Gira una manivela con el dedo: las cuatro patas deben moverse sin trabarse.' },
      ],
      codigo: [],
      prueba: { queDebePasar: ['El perro se queda de pie.', 'Al girar la manivela con el dedo, las cuatro patas se mueven sin trabarse.'], siNoFunciona: [
        { problema: 'Una pata se traba', revisa: 'Su tornillo está muy apretado. Aflójalo media vuelta.' },
        { problema: 'Las patas chocan entre sí', revisa: 'Las manivelas no quedaron opuestas. Saca una y gírala media vuelta.' },
      ] },
      demuestra: { reto: 'Muestra a un compañero cuál tornillo debe quedar flojo y explica por qué.', preguntas: [
        pregunta('¿Por qué los tornillos de las patas no se aprietan del todo?', ['Para que las patas puedan girar', 'Para ahorrar tornillos', 'Para que se caigan'], 'Una pata apretada no se mueve.'),
        pregunta('¿Cómo deben quedar las dos manivelas?', ['Opuestas', 'Iguales', 'Sueltas'], 'Así el perro alterna sus patas al caminar.'),
      ] },
    }],
  ['copol-el-robot-perro', 'Kit de madera · Robot perro: ¡a caminar!', 'adicional', 5,
    'Se ponen las pilas, se ajusta el paso y se hace una carrera midiendo la distancia que recorre cada perro.',
    ['Poner en marcha un mecanismo y ajustarlo.', 'Medir y comparar distancias.'],
    {
      reto: { texto: '¡Tu perro va a caminar solo! Lo vas a encender, a ajustar su paso y a medir cuánto avanza.', paraQue: 'Medir cuánto avanza una máquina es la forma de saber si un cambio la mejoró.', duracion: '35 minutos' },
      piezas: [
        { nombre: 'Robot perro armado', paraQue: 'Camina moviendo sus cuatro patas.' },
        { nombre: 'Pilas', paraQue: 'Dan la energía al motor.', cuidado: PILAS },
        { nombre: 'Cinta métrica o regla', paraQue: 'Para medir cuánto avanza.' },
      ],
      pasos: [
        { titulo: 'Pon las pilas', texto: 'Con el interruptor en apagado, coloca las pilas fijándote en los signos + y –.' },
        { titulo: 'Enciende en el aire', texto: 'Levanta el perro y enciéndelo: mira cómo se mueven las patas. Apágalo.' },
        { titulo: 'Al piso', texto: 'Ponlo en un piso liso y enciéndelo. Observa si camina derecho.' },
        { titulo: 'Mide', texto: 'Marca una línea de salida. Deja caminar al perro 10 segundos y mide cuánto avanzó.' },
        { titulo: 'Mejora', texto: 'Prueba en otro piso (baldosa, madera, alfombra) y vuelve a medir. Anota en cuál camina mejor.' },
        { titulo: 'Guarda', texto: 'Apaga y saca las pilas.' },
      ],
      codigo: [],
      prueba: { queDebePasar: ['Al encender, las cuatro patas se mueven y el perro avanza.', 'El perro recorre una distancia que se puede medir.'], siNoFunciona: [
        { problema: 'El motor suena pero no camina', revisa: 'Una pata está trabada o una manivela se soltó del eje. Revisa a mano, con el interruptor apagado.' },
        { problema: 'Camina hacia atrás', revisa: 'Los cables del motor están al revés: intercámbialos.' },
        { problema: 'Patina y no avanza', revisa: 'El piso es muy liso. Prueba sobre una cartulina o pon un pedacito de liga en cada pata.' },
        { problema: 'No hace nada', revisa: 'Revisa el sentido de las pilas y que ningún cable esté suelto.' },
      ] },
      demuestra: { reto: 'Haz una tabla con la distancia que recorrió tu perro en cada tipo de piso y explica en cuál camina mejor y por qué.', preguntas: [
        pregunta('¿Qué pasa si se intercambian los cables del motor?', ['El motor gira al revés', 'El motor se apaga', 'Las pilas se cargan'], 'Cambiar el sentido de la corriente cambia el sentido de giro.'),
        pregunta('¿Por qué el perro patina en un piso muy liso?', ['Porque sus patas no se agarran', 'Porque pesa mucho', 'Porque no tiene pilas'], 'Hace falta roce para empujarse hacia adelante.'),
        pregunta('¿Qué convierte el giro del motor en pasos?', ['Las manivelas y las patas', 'El interruptor', 'La cola'], 'Es un mecanismo: cambia un movimiento en otro.'),
      ] },
    }],
]

const CARRETILLA = [
  ['copol-carretilla-piezas-y-plano', 'Kit de madera · Robot carretilla: piezas y plano', 'adicional', 3,
    'Se revisa el kit del robot carretilla: el robot, su carretilla, las ruedas, el motor y el portapilas.',
    ['Reconocer las piezas y leer el plano de armado.', 'Identificar qué parte da la energía, cuál mueve y cuál carga.'],
    {
      reto: { texto: 'Vas a conocer las piezas de tu robot carretilla: un robot que avanza solo empujando una carretilla con carga.', paraQue: 'En las bodegas y fábricas hay robots que llevan cajas de un lado a otro. El tuyo hace lo mismo en pequeño.', duracion: '25 minutos' },
      piezas: [
        { nombre: 'Piezas de madera del robot', paraQue: 'Forman el cuerpo que guarda el motor y las pilas.', cuidado: 'Se sacan de la plancha con cuidado, empujando con el dedo.' },
        { nombre: 'Carretilla y ruedas grandes', paraQue: 'La carretilla lleva la carga; las ruedas la hacen rodar.' },
        { nombre: 'Motor con caja de engranajes', paraQue: 'Hace girar las ruedas, lento y con fuerza.', cuidado: 'Los cables no se jalan.' },
        { nombre: 'Portapilas con interruptor', paraQue: 'Guarda las pilas y enciende el robot.', cuidado: PILAS },
        { nombre: 'Ejes, tornillos y tuercas', paraQue: 'Los ejes atraviesan las ruedas; los tornillos unen las piezas.' },
      ],
      pasos: [
        { titulo: 'Abre la caja', texto: 'Saca las piezas y ponlas ordenadas sobre la mesa.' },
        { titulo: 'Separa en tres grupos', texto: 'Lo que da energía (portapilas), lo que mueve (motor, ruedas, ejes) y lo que sostiene y carga (madera).' },
        { titulo: 'Lee el plano', texto: 'Mira en el instructivo el orden de armado. Señala dónde va el motor y dónde las ruedas.', consejo: CAJA },
        { titulo: 'Prueba una rueda', texto: 'Pasa un eje por una rueda y hazla girar con el dedo: debe girar derecha, sin bailar.' },
      ],
      codigo: [],
      prueba: { queDebePasar: ['Las piezas están completas y separadas en tres grupos.', 'Cada estudiante explica qué grupo da la energía, cuál mueve y cuál carga.'], siNoFunciona: [FALTA] },
      demuestra: { reto: 'Dibuja el robot terminado y marca con flechas por dónde viaja la energía: de las pilas al motor y del motor a las ruedas.', preguntas: [
        pregunta('¿Qué parte hace girar las ruedas?', ['El motor', 'La carretilla', 'El interruptor'], 'El motor recibe energía de las pilas y gira.'),
        pregunta('¿Para qué sirve la carretilla?', ['Para llevar la carga', 'Para guardar las pilas', 'Para encender el robot'], 'Es la parte que transporta.'),
      ] },
    }],
  ['copol-carretilla-arma-el-robot', 'Kit de madera · Robot carretilla: arma el robot', 'adicional', 4,
    'Se arma el cuerpo con el motor, se montan los ejes y las ruedas, se une la carretilla y se conecta el portapilas.',
    ['Armar una máquina con ruedas siguiendo un plano.', 'Comprobar que rueda libre y derecha.'],
    {
      reto: { texto: 'Vas a armar tu robot carretilla y a dejarlo listo para rodar.', paraQue: 'Si las ruedas quedan derechas y libres, la máquina gasta menos energía y avanza más.', duracion: '45 minutos' },
      piezas: [
        { nombre: 'Cuerpo de madera', paraQue: 'Guarda el motor y el portapilas.' },
        { nombre: 'Motor con engranajes', paraQue: 'Mueve el eje de las ruedas.' },
        { nombre: 'Ruedas y ejes', paraQue: 'Hacen rodar al robot y a su carretilla.', cuidado: 'Las ruedas se empujan parejo en el eje, sin torcerlas.' },
        { nombre: 'Carretilla', paraQue: 'Se une al frente del robot.' },
        { nombre: 'Portapilas con interruptor', paraQue: 'Da la energía.', cuidado: PILAS },
      ],
      pasos: [
        { titulo: 'Arma el cuerpo', texto: 'Encaja las paredes del cuerpo con el motor en su lugar, como muestra el instructivo.', consejo: 'Si una unión queda floja, el docente pone una gotita de goma blanca.' },
        { titulo: 'Monta las ruedas del motor', texto: 'Pasa el eje del motor y coloca una rueda a cada lado.' },
        { titulo: 'Arma la carretilla', texto: 'Encaja las piezas de la carretilla y colócale sus ruedas grandes.' },
        { titulo: 'Une robot y carretilla', texto: 'Une la carretilla al frente del robot como indica el instructivo.' },
        { titulo: 'Conecta el portapilas', texto: 'Fija el portapilas y une sus cables con los del motor, como muestra el instructivo. Interruptor en apagado.' },
        { titulo: 'Prueba de rodado', texto: 'Empuja el robot con la mano sobre la mesa: debe rodar derecho y sin frenarse.' },
      ],
      codigo: [],
      prueba: { queDebePasar: ['El robot rueda derecho al empujarlo con la mano.', 'Ninguna rueda roza la madera.'], siNoFunciona: [
        { problema: 'Una rueda roza', revisa: 'Sepárala un poquito del cuerpo, sin sacarla del eje.' },
        { problema: 'Se va de lado', revisa: 'Una rueda quedó torcida en su eje. Sácala y vuelve a ponerla derecha.' },
      ] },
      demuestra: { reto: 'Explica a un compañero cómo comprobaste que tu robot rueda derecho.', preguntas: [
        pregunta('¿Qué pasa si una rueda roza la madera?', ['El robot se frena', 'El robot corre más', 'Nada'], 'El roce gasta la fuerza del motor.'),
        pregunta('¿Dónde va el motor?', ['Dentro del cuerpo, unido al eje de las ruedas', 'En la carretilla', 'En el portapilas'], 'Desde ahí hace girar las ruedas.'),
      ] },
    }],
  ['copol-el-robot-carretilla', 'Kit de madera · Robot carretilla: ¡a transportar!', 'adicional', 5,
    'Se ponen las pilas y el robot transporta carga: se mide cuánto peso puede llevar y cuánto tarda.',
    ['Poner en marcha la máquina y resolver fallas.', 'Experimentar con la carga y registrar resultados.'],
    {
      reto: { texto: '¡Tu robot va a trabajar! Llevará carga en su carretilla de un lado a otro del salón.', paraQue: 'Los ingenieros prueban cuánta carga soporta una máquina antes de usarla de verdad.', duracion: '35 minutos' },
      piezas: [
        { nombre: 'Robot carretilla armado', paraQue: 'Avanza solo empujando su carretilla.' },
        { nombre: 'Pilas', paraQue: 'Dan la energía al motor.', cuidado: PILAS },
        { nombre: 'Carga', paraQue: 'Borradores, tapas o bloques pequeños, todos iguales para poder contar.' },
        { nombre: 'Regla y reloj', paraQue: 'Para medir distancia y tiempo.' },
      ],
      pasos: [
        { titulo: 'Pon las pilas', texto: 'Con el interruptor en apagado, coloca las pilas fijándote en los signos + y –.' },
        { titulo: 'Primer viaje, sin carga', texto: 'Marca una salida y una meta a un metro. Enciende el robot y cuenta los segundos que tarda.' },
        { titulo: 'Segundo viaje, con carga', texto: 'Pon dos borradores en la carretilla y repite. Anota el tiempo.' },
        { titulo: 'Más carga', texto: 'Agrega carga de dos en dos y repite, hasta que el robot ya no pueda avanzar.' },
        { titulo: 'Guarda', texto: 'Apaga y saca las pilas.' },
      ],
      codigo: [],
      prueba: { queDebePasar: ['Al encender, el robot avanza solo en línea recta.', 'Con más carga, tarda más en llegar a la meta.'], siNoFunciona: [
        { problema: 'No avanza', revisa: 'Revisa el sentido de las pilas y que los cables no estén sueltos.' },
        { problema: 'Avanza hacia atrás', revisa: 'Los cables del motor están al revés: intercámbialos.' },
        { problema: 'Las ruedas giran pero patina', revisa: 'Lleva demasiada carga o el piso es muy liso. Quita carga o prueba sobre cartulina.' },
      ] },
      demuestra: { reto: 'Haz una tabla de carga y tiempo. Presenta cuál fue la carga máxima de tu robot.', preguntas: [
        pregunta('¿Qué pasa con el tiempo cuando el robot lleva más carga?', ['Tarda más', 'Tarda menos', 'Tarda lo mismo'], 'El motor tiene que hacer más fuerza y avanza más lento.'),
        pregunta('¿De dónde sale la energía que mueve al robot?', ['De las pilas', 'De la carretilla', 'De las ruedas'], 'Las pilas la entregan al motor.'),
        pregunta('¿Por qué se usa carga toda igual?', ['Para poder contar y comparar', 'Porque es más bonita', 'Porque pesa menos'], 'Así cada prueba se puede comparar con la anterior.'),
      ] },
    }],
]

module.exports = {
  EXTRA,
  MADERA: { 'kit-copol-primero-egb': PINTADOR, 'kit-copol-segundo-egb': PERRO, 'kit-copol-tercero-egb': CARRETILLA },
}
