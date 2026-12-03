/**
 * COPOL — ampliación del programa:
 *   EXTRA   prácticas básicas nuevas con las mismas piezas del kit electrónico
 *           (3.º dímmer, 4.º LDR directa, 5.º pulsador, 2.º detector de humedad).
 *           y la primera luz de Inicial con el portapila con interruptor.
 *
 * Las lecciones del kit de madera salen de los manuales: ver copol-manuales.js.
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
  // Inicial 1 y 2: primera luz con las piezas reales del kit (portapila con interruptor y LED grande).
  // fotoUrl 'local:<id>' = recorte de la foto del kit (fotos/copol-iniciales/<id>.jpg); el cargador pone la dirección.
  'kit-copol-inicial-1': [primeraLuz('copol-luciernaga-luz-con-interruptor', 'una luciérnaga')],
  'kit-copol-inicial-2': [primeraLuz('copol-monstruo-luz-con-interruptor', 'un monstruo de ojos brillantes')],
}

function primeraLuz(slug, proyecto) {
  return [slug, 'Mi primera luz con interruptor', 'practica', -8,
    'Con el portapila con interruptor y el LED grande se enciende la primera luz, sin pegar nada todavía.',
    ['Encender y apagar una luz con un interruptor.', 'Decir con sus palabras que la pila da la energía.'],
    {
      reto: { texto: 'Vas a encender tu primera luz: una pila guardada en su cajita, un interruptor y un LED grande.', paraQue: `Las linternas funcionan igual: una pila, un interruptor y una luz. Después harás ${proyecto} con caminos de cobre.`, duracion: '20 minutos' },
      piezas: [
        { nombre: 'Portapila con interruptor y dos cables', paraQue: 'Guarda la pila de botón. Su interruptor deja pasar o corta la energía.', cuidado: 'La pila la pone y la saca el docente. Una pila de botón nunca va a la boca.', fotoUrl: 'local:portapila-cr2032-interruptor' },
        { nombre: 'Pila de botón CR2032 (3 V)', paraQue: 'Da la energía. Es pequeña y plana como una moneda.', cuidado: 'Solo la maneja el docente.', fotoUrl: 'local:pila-cr2032' },
        { nombre: 'LED rojo grande (10 mm)', paraQue: 'Es la luz. Tiene dos patitas: una larga (+) y una corta (–).', cuidado: 'Las dos patitas no deben tocarse entre sí.', fotoUrl: 'local:led-10mm-rojo' },
        { nombre: 'LED de colores (5 mm)', paraQue: 'Para probar después otros colores: azul, naranja, verde y transparente.', fotoUrl: 'local:led-generico' },
      ],
      pasos: [
        { titulo: 'Mira el portapila', texto: 'Adentro está la pila. Busca el interruptor (la palanquita negra) y los dos cablecitos que salen.', consejo: 'En Inicial el docente prepara el portapila con la pila puesta y el interruptor apagado.' },
        { titulo: 'Abre las patitas del LED', texto: 'Separa un poquito las dos patitas del LED grande, como unas piernas abiertas.' },
        { titulo: 'Enrolla los cables', texto: 'Enrolla la punta de un cablecito en una patita y la del otro cablecito en la otra patita. Aprieta con los dedos.', consejo: 'Si los cables se sueltan, el docente los asegura con un pedacito de cinta.' },
        { titulo: 'Mueve el interruptor', texto: 'Empuja la palanquita. ¿Se encendió? ¡Esa es tu primera luz! Si no enciende, cambia los cables de patita y prueba otra vez.' },
        { titulo: 'Apaga y cambia de color', texto: 'Apaga con el interruptor. Cambia el LED grande por uno de otro color y vuelve a encender.' },
      ],
      codigo: [],
      prueba: {
        queDebePasar: ['Con el interruptor en un lado, el LED se enciende.', 'Con el interruptor en el otro lado, el LED se apaga.', 'Funciona con LED de distintos colores.'],
        siNoFunciona: [
          { problema: 'El LED no enciende', revisa: 'Cambia los cables de patita: el LED solo enciende en un sentido.' },
          { problema: 'Sigue sin encender', revisa: 'Revisa que las dos patitas no se toquen y que cada cable apriete bien su patita. Prueba con otro LED.' },
          { problema: 'Enciende muy bajito', revisa: 'La pila puede estar gastada: el docente la cambia.' },
        ],
      },
      demuestra: { reto: 'Haz una linterna: enciende tu luz dentro de una caja oscura o debajo de la mesa. ¿Qué color se ve mejor?', preguntas: [
        pregunta('¿Qué da la energía para la luz?', ['La pila', 'El cable', 'El interruptor'], 'La pila guarda la energía.'),
        pregunta('¿Qué hace el interruptor?', ['Enciende y apaga la luz', 'Cambia el color', 'Guarda la pila'], 'Deja pasar o corta el camino de la energía.'),
      ] },
    }]
}

module.exports = { EXTRA }
