/** COPOL · 7.º EGB · Parcial 2: electrónica aplicada y simulación robótica. */
const { COMPU, PLATAFORMA, PILAS6, PROTO, R220, BOTON, TRANSISTOR, JUMPERS, AL_FINAL, F_PILAS, F_CALIENTE, F_FILA, F_CUENTA, clase } = require('./comun.js')
const S = require('./septimo-comun.js')
const { NANO, PROTO400, JUMP, POTE, IDE, RIELES, SUBIR, F_GND, RELE, VENT, LUCES, C_POT, C_SALA, de, P_NANO, F_SUBIR } = S

const LED = { nombre: 'LED de 5 mm', paraQue: 'Luz indicadora.', cuidado: 'La pata larga es el positivo.' }
const c5 = [...C_SALA, ...C_POT]

module.exports = [
  clase('copol7-e1-detector-de-agua', 'Sensores: detector de agua',
    'Dos cables hacen de sonda: cuando tocan agua, una corriente muy pequeña pasa a dos transistores y se enciende un LED.',
    ['Explicar cómo un sensor convierte algo físico en una señal eléctrica.', 'Amplificar una señal débil con dos transistores.'],
    {
      dibujo: 'malla-7mo-detector-de-agua',
      reto: 'Vas a construir un detector de fugas: un LED que se enciende cuando dos cables tocan agua.',
      paraQue: 'El sensor de humedad de tu casa inteligente funciona con esta misma idea: el agua deja pasar un poco de corriente.',
      duracion: '40 minutos',
      piezas: [{ ...TRANSISTOR, nombre: '2 transistores 2N2222A' }, LED, { ...R220, nombre: '2 resistencias de 220 Ω' }, PILAS6, PROTO, JUMPERS, { nombre: 'Vaso con un poco de agua', paraQue: 'Para probar el detector.', cuidado: 'Lejos de la protoboard y de las pilas.' }],
      pasos: [
        ['Coloca los dos transistores', 'Uno junto al otro, cara plana hacia ti. Une el emisor del primero con la base del segundo.'],
        ['Emisor y colectores', 'Emisor del segundo a la línea azul. Une entre sí los dos colectores.'],
        ['La luz', 'Línea roja → resistencia → pata larga del LED; pata corta a la fila de los colectores.'],
        ['Las sondas', 'Cable 1: desde la línea roja, con la otra punta libre. Cable 2: una resistencia desde la base del primer transistor y, de ahí, un cable con la punta libre.'],
        AL_FINAL,
        ['Prueba', 'Mete las dos puntas libres en el agua, sin que se toquen. Luego sácalas.'],
      ],
      debePasar: ['Con las puntas en el agua, el LED enciende.', 'Con las puntas al aire, el LED está apagado.'],
      fallas: [['El LED enciende muy poco', 'Acerca las puntas dentro del agua o agrega una pizca de sal.'], ['Nunca enciende', 'Revisa la unión emisor–base entre los dos transistores.'], F_FILA, F_PILAS, F_CALIENTE],
      demuestra: 'Prueba con tierra seca y con tierra mojada en un vasito. Explica por qué este circuito serviría para avisar cuándo regar.',
      preguntas: [
        ['¿Qué hace un sensor?', ['Convierte algo físico en una señal eléctrica', 'Produce luz', 'Guarda energía'], 'Aquí, la presencia de agua.'],
        ['¿Por qué se usan dos transistores?', ['Porque la corriente que pasa por el agua es muy débil', 'Para gastar más pilas', 'Por adorno'], 'Juntos amplifican mucho más.'],
        ['¿Por qué la tierra mojada conduce mejor?', ['Porque el agua con minerales deja pasar corriente', 'Porque pesa más', 'Porque es oscura'], 'La tierra seca casi no conduce.'],
      ],
    }),
  clase('copol7-e2-el-rele', 'El relé: un interruptor que obedece',
    'Un botón da la orden y el relé cierra otro circuito, separado, que enciende el ventilador. Se escucha el «clic» del relé.',
    ['Explicar cómo funciona un relé y para qué se usa.', 'Distinguir el circuito de control del circuito de potencia.'],
    {
      dibujo: 'malla-7mo-el-rele',
      reto: 'Vas a encender un ventilador con un botón que no toca al ventilador: quien hace el trabajo es un relé.',
      paraQue: 'Con relés, una señal pequeña enciende focos, bombas y electrodomésticos. Es la pieza clave de la domótica.',
      duracion: '40 minutos',
      piezas: [RELE, VENT, BOTON, PILAS6, PROTO, JUMPERS],
      pasos: [
        ['Alimenta el relé', 'VCC del módulo a la línea roja y GND a la línea azul.'],
        ['El botón de control', 'Botonera entre la pata IN del relé y la línea azul.', 'Si tu relé no responde, prueba el botón entre IN y la línea roja: hay módulos de los dos tipos.'],
        ['El circuito del ventilador', 'Un cable de la línea roja al tornillo COM del relé. Del tornillo NO, un cable a un borne del motor. El otro borne del motor, a la línea azul.', 'COM es el común y NO significa «normalmente abierto».'],
        AL_FINAL,
        ['Prueba y escucha', 'Presiona el botón: el relé hace «clic» y el ventilador gira.'],
        ['Cambia de tornillo', 'Desconecta las pilas, pasa el cable de NO a NC y repite. Anota qué cambió.'],
      ],
      debePasar: ['Al presionar se escucha un clic y el ventilador gira.', 'Con el cable en NC ocurre al revés: gira hasta que presionas.'],
      fallas: [['Se oye el clic pero el motor no gira', 'Revisa los tornillos COM y NO: aprieta bien los cables.'], ['No hay clic', 'Revisa VCC y GND del módulo y la posición del botón.'], F_PILAS, F_CALIENTE],
      demuestra: 'Dibuja con dos colores el circuito de control y el circuito de potencia, y explica por qué conviene que estén separados.',
      preguntas: [
        ['¿Qué es un relé?', ['Un interruptor manejado por una señal eléctrica', 'Un sensor de luz', 'Una pila'], 'Dentro hay un electroimán que mueve un contacto.'],
        ['¿Qué significa NO?', ['Normalmente abierto: no conduce hasta que se activa', 'Que no funciona', 'Negativo'], 'NC es lo contrario: normalmente cerrado.'],
        ['¿Con qué se usa el relé en clase?', ['Solo con pilas', 'Con el tomacorriente', 'Con cualquier cosa'], 'La corriente de la pared es peligrosa.'],
      ],
    }),
  clase('copol7-e3-simulacion-de-robots', 'Simulación: prueba un robot antes de construirlo',
    'En el Laboratorio de robótica 3D de ChaskiBots se carga un robot que evita obstáculos, se observa su sensor y se modifica su programa.',
    ['Usar un simulador para probar ideas sin riesgo.', 'Identificar sensor, controlador y actuador en un robot.'],
    {
      reto: 'Vas a probar un robot en una pista virtual y a cambiar su programa para que reaccione antes ante un obstáculo.',
      paraQue: 'En la industria todo se simula antes de fabricarse: es más rápido, más barato y nada se rompe.',
      piezas: [COMPU, PLATAFORMA, { nombre: 'Laboratorio de robótica 3D', paraQue: 'Simulador con robots, sensores y pistas en tres dimensiones.' }],
      pasos: [
        ['Abre el laboratorio', 'Plataforma → Simuladores → Laboratorio de robótica 3D.'],
        ['Elige un proyecto', 'En la galería, categoría «Obstáculos y exploración», abre «Evita obstáculos».'],
        ['Observa antes de tocar', 'Presiona iniciar y mira qué hace el robot cuando se acerca a una pared.'],
        ['Ubica las tres partes', 'Encuentra el sensor de distancia, la placa y los motores. Anótalos como entrada, cerebro y salida.'],
        ['Cambia un número', 'En el programa, busca la distancia a la que el robot reacciona y auméntala. Vuelve a iniciar.', 'Cambia una sola cosa por prueba: así sabes qué causó el cambio.'],
        ['Compara', 'Anota en una tabla: distancia elegida y si el robot chocó o no.'],
      ],
      debePasar: ['El robot esquiva los obstáculos en la simulación.', 'Al cambiar la distancia, el robot reacciona antes o después.'],
      fallas: [['El robot no se mueve', 'Presiona iniciar y revisa que el programa se haya cargado.'], ['La pantalla va lenta', 'Cierra otras pestañas del navegador.'], F_CUENTA],
      demuestra: 'Abre «Radar» en la misma categoría y explica en tres líneas en qué se parece a un sistema de alarma para tu casa.',
      preguntas: [
        ['¿Qué ventaja tiene simular?', ['Probar sin romper ni gastar piezas', 'Que no hay que pensar', 'Que no necesita programa'], 'Los errores en el simulador son gratis.'],
        ['En el robot, ¿qué parte es la entrada?', ['El sensor de distancia', 'Los motores', 'Las ruedas'], 'El sensor informa; los motores actúan.'],
        ['¿Por qué cambiar una sola cosa por prueba?', ['Para saber qué produjo el cambio', 'Para tardar más', 'Porque es obligatorio'], 'Es la base de un experimento.'],
      ],
    }),
  clase('copol7-e4-bloques-para-la-casa', 'Bloques: la lógica de una casa inteligente',
    'En ChaskiBlocks Robótica se programa por bloques la regla básica de la domótica: si un sensor pasa de un límite, se enciende una salida.',
    ['Programar una condición con un valor de sensor.', 'Leer el código Arduino que generan los bloques.'],
    {
      reto: 'Vas a programar con bloques la primera regla de tu casa: «si está oscuro, enciende la luz».',
      paraQue: 'Toda la casa inteligente son reglas como esta. Con bloques las pruebas rápido y, de paso, lees el código real.',
      piezas: [COMPU, PLATAFORMA, { nombre: 'Simulador ChaskiBlocks Robótica', paraQue: 'Programación por bloques para Arduino, con el código al lado.' }],
      pasos: [
        ['Abre el simulador', 'Plataforma → Simuladores → ChaskiBlocks Robótica.'],
        ['Lee una entrada analógica', 'Coloca el bloque que lee un pin analógico (A1) y guárdalo en una variable llamada «nivel».'],
        ['Agrega la condición', 'Bloque «si… si no»: si «nivel» es menor que 400, pin 5 en ALTO; si no, en BAJO.'],
        ['Repite por siempre', 'Todo va dentro del ciclo principal, con una espera corta al final.'],
        ['Lee el código', 'Encuentra analogRead, if, else y digitalWrite.'],
        ['Segunda regla', 'Agrega otra condición: si «nivel» es mayor que 900, suena el buzzer del pin 8.'],
      ],
      debePasar: ['El programa tiene una variable, una condición y dos salidas.', 'Puedes señalar en el código cada bloque que pusiste.'],
      fallas: [['La luz hace lo contrario', 'Cambia «menor que» por «mayor que».'], ['Los bloques no encajan', 'Las formas indican dónde entra cada uno.'], F_CUENTA],
      demuestra: 'Escribe en tu cuaderno tres reglas «si… entonces…» que tendrá tu casa inteligente.',
      preguntas: [
        ['¿Qué entrega analogRead?', ['Un número de 0 a 1023', 'Solo 0 o 1', 'Un texto'], 'Una lectura gradual.'],
        ['¿Qué es un umbral?', ['El valor límite que dispara una acción', 'Un tipo de cable', 'Un pin'], 'Como 400 en la regla de la luz.'],
        ['¿Qué hace «si no»?', ['Indica qué hacer cuando la condición no se cumple', 'Repite', 'Espera'], 'En código es else.'],
      ],
    }),
  clase('copol7-e5-conoce-el-arduino-nano', 'Conoce el Arduino Nano',
    'Se monta el Nano en la protoboard y se carga el primer programa: la perilla regula el brillo de la luz de la sala.',
    ['Montar y programar un Arduino Nano.', 'Usar una entrada analógica para controlar una salida PWM.'],
    {
      reto: 'Vas a poner en marcha el cerebro de tu casa: un Arduino Nano que regula una luz con una perilla.',
      paraQue: 'El Nano hace lo mismo que el UNO, pero cabe dentro de la maqueta. Es tu primer circuito del proyecto final.',
      piezas: [NANO, LUCES(1), POTE, PROTO400, JUMP, IDE],
      conex: c5,
      pasos: [
        P_NANO, RIELES,
        ['Conecta la luz de la sala', 'Pata larga del LED al pin D5; la corta, por la resistencia, a la línea azul.', null, de(c5, 'LUZ SALA')],
        ['Conecta la perilla', 'Orillas a la línea roja y a la azul; centro al pin A1.', null, de(c5, 'POTENCIOMETRO')],
        SUBIR,
      ],
      programa: `/*
  Conoce el Arduino Nano: luz regulable
  7mo EGB - Arduino Nano
*/
const int LUZ_SALA = 5;      // pin PWM
const int PERILLA = A1;

void setup() {
  pinMode(LUZ_SALA, OUTPUT);
}

void loop() {
  int brillo = map(analogRead(PERILLA), 0, 1023, 0, 255);
  analogWrite(LUZ_SALA, brillo);
  delay(20);
}
`,
      codigo: [
        ['Leer la perilla', 'analogRead entrega un número de 0 a 1023.', 'analogRead(PERILLA)'],
        ['Convertir el rango', 'map lo pasa a la escala del brillo, de 0 a 255.', 'map(analogRead(PERILLA), 0, 1023, 0, 255)'],
        ['Brillo con PWM', 'analogWrite enciende y apaga el pin muy rápido: cuanto más tiempo encendido, más brilla.', 'analogWrite(LUZ_SALA, brillo);']],
      debePasar: ['Al girar la perilla, la luz pasa de apagada a brillo máximo de forma gradual.', 'El Nano queda firme en la protoboard.'],
      fallas: [F_SUBIR, ['La luz no enciende', 'Gira el LED: la pata larga va hacia el pin D5.'], F_GND],
      demuestra: 'Haz que la luz funcione al revés: perilla al máximo, luz apagada.',
      preguntas: [
        ['¿En qué se diferencia el Nano del UNO?', ['Es más pequeño y va directo en la protoboard', 'No se puede programar', 'No tiene pines'], 'Usan el mismo procesador.'],
        ['¿Qué rango usa analogWrite?', ['0 a 255', '0 a 1023', '0 a 5'], 'Es la fuerza PWM.'],
        ['¿Para qué sirve map?', ['Para pasar un número de un rango a otro', 'Para dibujar', 'Para esperar'], 'De 0–1023 a 0–255.'],
      ],
    }),
]
