/** COPOL · 6.º EGB · Parcial 4: proyectos 8 al 11 y el carro robótico controlado (Proyecto 12). */
const { clase } = require('./comun.js')
const { UNO, PROTO400, JUMP, BOT, BUZ, POTE, L293D, MOTORES, BAT9, TRANS, DIO, IDE, RIELES, SUBIR, F_SUBIR, F_GND, F_CAL } = require('./arduino.js')
const { LCD, JOY, PASO, PIR, LEDS, CAP, AAA6, C_LCD, C_JOY, C_POT, C_PIR, C_BOT_A, C_BOT_B, C_BUZ, C_VERDE, C_ROJO, C_PASO, C_L293,
  K_LCD, K_LCD_SETUP, K_PASO, K_L293, K_L293_SETUP, E_LCD, E_PASO, E_L293, P_LCD, P_PASO_PILAS, F_LCD, F_PASO } = require('./sexto-comun.js')

const de = (conex, ...comps) => conex.map((c, i) => (comps.includes(c[0]) ? i : -1)).filter(i => i >= 0)
const DOS_BOT = { ...BOT, nombre: '2 botoneras de 12 mm' }
const P_L293 = ['Coloca el L293D', 'A caballo sobre el canal central, con la muesca hacia arriba. La pata 1 es la de arriba a la izquierda.', 'Las patas se cuentan en U: bajas por la izquierda (1 a 8) y subes por la derecha (9 a 16).']
const P_L293_CONTROL = c => ['Conecta el control del L293D', 'Pata 1→D9, 2→D7, 7→D8, 9→D10, 10→D11, 15→D12. Pata 16 a la línea roja; patas 4, 5, 12 y 13 a la línea azul.', null, de(c, 'L293D')]
const P_L293_MOTORES = ['Conecta los motores y sus pilas', 'Motor izquierdo a las patas 3 y 6; motor derecho a las patas 11 y 14. Rojo de las pilas AAA a la pata 8; negro a la línea azul.', 'La pata 8 recibe los 6 V de las pilas, nunca los 5 V del Arduino.']

const c8 = [['TRANSISTOR', 'Base via R220', 'D9'], ['TRANSISTOR', 'Emisor', 'GND', 'también el negativo de la batería de 9 V'], ...C_POT]
const c9 = [...C_PIR, ...C_PASO, ...C_LCD, ...C_BOT_A, ...C_VERDE]
const c10 = [...C_L293, ...C_BOT_A, ...C_BOT_B, ...C_BUZ, ...C_LCD]
const c11 = [...C_PASO, ...C_JOY, ...C_LCD, ...C_BOT_A, ...C_VERDE]
const C_LUCES = [['LUCES', 'LED delantero (+), cátodo via R220 a GND', 'D6'], ['LUCES', 'LED trasero (+), cátodo via R220 a GND', 'D13']]
const c12 = [...C_L293, ...C_JOY, ...C_LCD, ...C_BOT_A, ...C_BUZ, ...C_LUCES]

const PROYECTOS = [
  clase('copol6-p08-velocidad-de-un-motor', 'Proyecto 8 · Velocidad de un motor con perilla',
    'La perilla regula la velocidad de un motor DC mediante PWM y un transistor, con diodo y capacitor de protección.',
    ['Controlar la velocidad de un motor con PWM.', 'Usar diodo y capacitor para proteger el circuito del ruido del motor.'],
    {
      reto: 'Vas a controlar la velocidad de un motor con una perilla, como el acelerador de un auto.',
      paraQue: 'Tu carro no solo debe avanzar: debe poder ir despacio. PWM es la forma de «dosificar» la fuerza de un motor.',
      piezas: [UNO, TRANS, DIO, CAP, { nombre: 'Resistencia de 220 Ω', paraQue: 'Protege la base del transistor.' }, POTE, { nombre: 'Motor DC con caja reductora amarilla', paraQue: 'El motor que vas a controlar.' }, BAT9, PROTO400, JUMP, IDE],
      conex: c8,
      pasos: [
        ['Une las tierras', 'GND del Arduino a la línea azul; el negativo de la batería de 9 V también a la línea azul.', 'Sin tierra común, el transistor no entiende al Arduino.', [1]],
        ['Coloca el transistor', 'Cara plana hacia ti: emisor, base, colector. Emisor a la línea azul. Del pin D9, la resistencia de 220 Ω hasta la base.', null, [0]],
        ['Conecta el motor', 'Un cable al positivo de la batería de 9 V y el otro a la fila del colector.'],
        ['Protege el circuito', 'Diodo en paralelo con el motor (franja hacia el positivo). Capacitor también en paralelo con el motor (franja – hacia el colector).', 'El diodo corta los picos y el capacitor suaviza el ruido eléctrico.'],
        ['Conecta la perilla', 'Orillas a 5 V y GND del Arduino; centro a A2.', null, de(c8, 'POTENCIOMETRO')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 8: velocidad de un motor con perilla
  6to EGB - Arduino UNO + transistor
*/
const int MOTOR = 9;       // pin PWM
const int PERILLA = A2;

void setup() {
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  int velocidad = map(analogRead(PERILLA), 0, 1023, 0, 255);
  if (velocidad < 60) velocidad = 0;      // por debajo de esto el motor solo zumba
  analogWrite(MOTOR, velocidad);
  delay(20);
}
`,
      codigo: [
        ['De la perilla al motor', 'La lectura (0 a 1023) se convierte en fuerza PWM (0 a 255).', 'map(analogRead(PERILLA), 0, 1023, 0, 255)'],
        ['El mínimo útil', 'Con muy poca fuerza el motor no arranca y solo zumba: mejor apagarlo.', 'if (velocidad < 60) velocidad = 0;'],
        ['PWM', 'analogWrite enciende y apaga el pin muy rápido; cuanto más tiempo encendido, más fuerza.', 'analogWrite(MOTOR, velocidad);']],
      debePasar: ['Con la perilla al mínimo, el motor está detenido.', 'Al girar, el motor arranca y aumenta su velocidad de forma gradual.', 'El transistor no se calienta.'],
      fallas: [['El motor no gira', 'Revisa la tierra común y el orden de las patas del transistor.'], ['Gira siempre a tope', 'El motor debe ir entre el positivo de 9 V y el colector, no a la línea azul.'], F_CAL, F_SUBIR],
      demuestra: 'Busca el valor exacto en que tu motor empieza a girar y cámbialo en el programa en lugar de 60.',
      preguntas: [
        ['¿Qué rango acepta analogWrite?', ['0 a 255', '0 a 1023', '0 a 9'], 'Es la fuerza PWM.'],
        ['¿Para qué sirve el capacitor junto al motor?', ['Para reducir el ruido eléctrico', 'Para que gire al revés', 'Para medir la velocidad'], 'Los motores generan interferencias.'],
        ['¿Por qué el motor zumba con valores bajos?', ['Porque no recibe fuerza suficiente para arrancar', 'Porque está roto', 'Por la perilla'], 'Arrancar cuesta más que seguir girando.'],
      ],
    }),
  clase('copol6-p09-puerta-automatica', 'Proyecto 9 · Puerta automática',
    'Cuando el sensor PIR detecta a una persona, el motor paso a paso abre la puerta, espera y la cierra; el botón la abre a mano.',
    ['Combinar un sensor con un movimiento preciso.', 'Programar una secuencia con espera y aviso en pantalla.'],
    {
      reto: 'Vas a construir la puerta automática de un centro comercial: se abre sola cuando alguien se acerca.',
      paraQue: 'Sensor que detecta, motor que actúa y pantalla que informa: así es un sistema automático completo.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, PIR, PASO, LCD, BOT, LEDS(1), AAA6, PROTO400, JUMP, { nombre: 'Puerta de cartón con un hilo o engrane', paraQue: 'El eje del motor la abre al girar.' }, IDE],
      conex: c9,
      pasos: [
        RIELES,
        ['Conecta el sensor PIR', 'VCC a la línea roja, GND a la azul, OUT a A3.', null, de(c9, 'SENSOR PIR')],
        ['Conecta el controlador del motor', 'IN1→D8, IN2→D9, IN3→D10, IN4→D11; «–» a la línea azul.', null, de(c9, 'CONTROLADOR PASO A PASO')],
        P_PASO_PILAS, P_LCD(c9),
        ['Conecta el botón y el LED', 'Botón en D3; LED verde en D6.', null, de(c9, 'BOTON A', 'LED VERDE')],
        SUBIR,
        ['Arma la puerta', 'Pega una puerta de cartón al eje, o enróllale un hilo que tire de una puerta corrediza.'],
      ],
      programa: `/*
  Proyecto 9: puerta automatica
  6to EGB - Arduino UNO
*/
${K_LCD}${K_PASO}
const int SENSOR = A3, BOTON = 3, LED = 6;
const int APERTURA = PASOS_VUELTA / 4;     // un cuarto de vuelta

void estado(const char* texto) {
  lcd.setCursor(0, 1);
  lcd.print(texto);
}

void abrirYCerrar() {
  digitalWrite(LED, HIGH);
  estado("Abriendo...     ");
  motor.step(APERTURA);
  estado("Abierta         ");
  delay(3000);
  estado("Cerrando...     ");
  motor.step(-APERTURA);
  estado("Cerrada         ");
  digitalWrite(LED, LOW);
}

void setup() {
  pinMode(SENSOR, INPUT);
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
${K_LCD_SETUP}  motor.setSpeed(12);
  lcd.print("Puerta:");
  estado("Cerrada         ");
}

void loop() {
  if (digitalRead(SENSOR) == HIGH || digitalRead(BOTON) == LOW) abrirYCerrar();
  delay(50);
}
`,
      codigo: [E_PASO,
        ['Una función para todo el movimiento', 'abrirYCerrar() hace los cuatro pasos en orden y avisa cada uno en la pantalla.', 'void abrirYCerrar() { ... }'],
        ['Dos formas de abrir', 'El símbolo || significa «o»: abre si hay movimiento o si se presiona el botón.', 'if (digitalRead(SENSOR) == HIGH || digitalRead(BOTON) == LOW)']],
      debePasar: ['Al pasar la mano frente al sensor, la puerta abre, espera 3 segundos y cierra.', 'La pantalla muestra cada estado.', 'El botón también la abre.'],
      fallas: [['Se abre una y otra vez', 'El PIR sigue activo unos segundos: gira su perilla de tiempo al mínimo.'], F_PASO, F_LCD, F_SUBIR],
      demuestra: 'Cuenta cuántas personas entraron y muéstralo en la primera fila de la pantalla.',
      preguntas: [
        ['¿Qué significa ||?', ['«o»: basta que una condición se cumpla', '«y»', '«no»'], 'Sensor o botón.'],
        ['¿Por qué se usa un motor paso a paso para la puerta?', ['Porque abre y cierra la misma cantidad exacta', 'Porque es más rápido', 'Porque es más barato'], 'Vuelve justo al punto de partida.'],
        ['¿Qué pasa si se quita la espera de 3 segundos?', ['La puerta cierra apenas termina de abrir', 'No abre', 'Suena'], 'Nadie alcanzaría a pasar.'],
      ],
    }),
  clase('copol6-p10-banda-transportadora', 'Proyecto 10 · Banda transportadora',
    'Dos motores mueven una banda: un botón la arranca y la detiene, el otro invierte el sentido, y la pantalla muestra el estado.',
    ['Manejar dos motores con el puente H L293D.', 'Programar marcha, paro e inversión de giro.'],
    {
      reto: 'Vas a construir la banda transportadora de una fábrica, con botones de marcha e inversión.',
      paraQue: 'Es tu primer trabajo con el puente H: el mismo chip, los mismos pines y la misma función que usará tu carro.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, L293D, MOTORES, DOS_BOT, BUZ, LCD, AAA6, PROTO400, JUMP, { nombre: 'Tira de cartulina o liga ancha', paraQue: 'La banda: rodea las dos llantas.' }, IDE],
      conex: c10,
      pasos: [
        RIELES, P_L293, P_L293_CONTROL(c10), P_L293_MOTORES,
        ['Conecta botones y buzzer', 'Botón A en D3, botón B en D4 y buzzer en D5.', null, de(c10, 'BOTON A', 'BOTON B', 'BUZZER')],
        P_LCD(c10), SUBIR,
        ['Arma la banda', 'Fija los dos motores sobre un cartón, con las llantas alineadas, y rodéalas con la tira.'],
      ],
      programa: `/*
  Proyecto 10: banda transportadora
  6to EGB - Arduino UNO + L293D
*/
${K_LCD}${K_L293}
const int MARCHA = 3, INVERTIR = 4, BUZZER = 5;
bool encendida = false;
int sentido = 1;                 // 1 adelante, -1 atras
bool antesM = HIGH, antesI = HIGH;

void actualizar() {
  motores(encendida ? 200 * sentido : 0, encendida ? 200 * sentido : 0);
  lcd.setCursor(0, 0);
  lcd.print(encendida ? "Banda: MARCHA   " : "Banda: PARADA   ");
  lcd.setCursor(0, 1);
  lcd.print(sentido == 1 ? "Sentido: avance " : "Sentido: reversa");
}

void setup() {
${K_L293_SETUP}  pinMode(MARCHA, INPUT_PULLUP);
  pinMode(INVERTIR, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
${K_LCD_SETUP}  actualizar();
}

void loop() {
  bool m = digitalRead(MARCHA), i = digitalRead(INVERTIR);
  if (antesM == HIGH && m == LOW) {
    encendida = !encendida;
    tone(BUZZER, encendida ? 1500 : 600, 150);
    actualizar();
  }
  if (antesI == HIGH && i == LOW) {
    motores(0, 0);               // se detiene antes de invertir
    delay(400);
    sentido = -sentido;
    actualizar();
  }
  antesM = m;
  antesI = i;
  delay(20);
}
`,
      codigo: [E_L293,
        ['Parar antes de invertir', 'Cambiar de sentido de golpe maltrata los motores: primero se detiene un momento.', 'motores(0, 0);\ndelay(400);\nsentido = -sentido;'],
        ['Una función que lo actualiza todo', 'actualizar() mueve los motores y escribe la pantalla según las dos variables.', 'void actualizar() { ... }']],
      debePasar: ['El botón A arranca y detiene la banda, con un pitido distinto.', 'El botón B invierte el sentido.', 'La pantalla muestra marcha o paro y el sentido.'],
      fallas: [['Un motor gira al revés que el otro', 'Intercambia los dos cables de ese motor en el L293D.'], ['Los motores no giran', 'Revisa la pata 8 (rojo de las pilas) y la tierra común.'], ['El chip se calienta', 'Desconecta todo: revisa que la muesca esté hacia arriba.'], F_LCD, F_SUBIR],
      demuestra: 'Agrega la perilla en A2 para regular la velocidad de la banda.',
      preguntas: [
        ['¿Qué permite el puente H que un transistor solo no permite?', ['Invertir el sentido del motor', 'Encender un LED', 'Medir distancia'], 'Cambia el sentido de la corriente.'],
        ['¿Por qué se detiene antes de invertir?', ['Para no maltratar los motores', 'Para ahorrar pila', 'Para que suene'], 'El cambio brusco exige mucha corriente.'],
        ['¿Qué guarda la variable «sentido»?', ['1 o -1 según la dirección', 'La velocidad', 'El tiempo'], 'Al multiplicarla por la velocidad cambia el signo.'],
      ],
    }),
  clase('copol6-p11-grua-giratoria', 'Proyecto 11 · Grúa giratoria',
    'El joystick gira la torre de una grúa con el motor paso a paso; hay límites de giro, un LED de aviso y un botón para volver al inicio.',
    ['Controlar un mecanismo con límites de seguridad.', 'Recordar una posición y volver a ella.'],
    {
      reto: 'Vas a construir una grúa torre: la palanca la gira, no puede pasarse de sus límites y un botón la devuelve al centro.',
      paraQue: 'Las máquinas reales tienen límites para no dañarse. Programarlos es parte del trabajo de un ingeniero.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, PASO, JOY, LCD, BOT, LEDS(1), AAA6, PROTO400, JUMP, { nombre: 'Brazo de cartón o palitos de helado', paraQue: 'El brazo de la grúa, pegado al eje del motor.' }, IDE],
      conex: c11,
      pasos: [
        RIELES,
        ['Conecta el controlador del motor', 'IN1→D8, IN2→D9, IN3→D10, IN4→D11; «–» a la línea azul.', null, de(c11, 'CONTROLADOR PASO A PASO')],
        P_PASO_PILAS,
        ['Conecta el joystick', 'VRx a A0, VRy a A1, SW a D2; +5V y GND a las líneas.', null, de(c11, 'JOYSTICK')],
        P_LCD(c11),
        ['Conecta el botón y el LED', 'Botón en D3 y LED verde en D6.', null, de(c11, 'BOTON A', 'LED VERDE')],
        SUBIR,
        ['Monta el brazo', 'Con la grúa en su posición central, pega el brazo al eje.'],
      ],
      programa: `/*
  Proyecto 11: grua giratoria
  6to EGB - Arduino UNO
*/
${K_LCD}${K_PASO}
const int EJE_X = A0, EJE_Y = A1, BOTON_JOY = 2, INICIO = 3, LED = 6;
const long LIMITE = PASOS_VUELTA / 4;      // 90 grados a cada lado
long pasos = 0;
unsigned long ultimaPantalla = 0;

void setup() {
  pinMode(BOTON_JOY, INPUT_PULLUP);
  pinMode(INICIO, INPUT_PULLUP);
  pinMode(EJE_Y, INPUT);
  pinMode(LED, OUTPUT);
${K_LCD_SETUP}  motor.setSpeed(12);
  lcd.print("Grua:");
}

void loop() {
  int x = analogRead(EJE_X) - 512;
  if (x > 100 && pasos < LIMITE) { motor.step(8); pasos += 8; }
  if (x < -100 && pasos > -LIMITE) { motor.step(-8); pasos -= 8; }
  digitalWrite(LED, pasos >= LIMITE || pasos <= -LIMITE);     // aviso de limite

  if (digitalRead(INICIO) == LOW || digitalRead(BOTON_JOY) == LOW) {   // volver al centro
    motor.step(-pasos);
    pasos = 0;
  }
  if (millis() - ultimaPantalla > 300) {
    ultimaPantalla = millis();
    lcd.setCursor(0, 1);
    lcd.print(pasos * 360 / PASOS_VUELTA);
    lcd.print(" grados    ");
  }
}
`,
      codigo: [
        ['Los límites', 'Solo gira si aún no llegó al tope de ese lado.', 'if (x > 100 && pasos < LIMITE)'],
        ['Volver al inicio', 'Como el programa recuerda cuántos pasos dio, basta darlos al revés.', 'motor.step(-pasos);\npasos = 0;'],
        E_LCD],
      debePasar: ['La palanca gira la grúa hacia los dos lados.', 'Al llegar a 90° se detiene y se enciende el LED.', 'El botón la devuelve al centro y la pantalla marca 0.'],
      fallas: [F_PASO, F_LCD, ['No vuelve exactamente al centro', 'El brazo resbala en el eje o es muy pesado: aligéralo.'], F_SUBIR],
      demuestra: 'Cambia el límite a 45 grados por lado y haz que el LED parpadee cuando falten 10 grados para el tope.',
      preguntas: [
        ['¿Para qué sirven los límites?', ['Para que la máquina no se dañe ni dañe a nadie', 'Para ir más rápido', 'Para gastar menos'], 'Es seguridad programada.'],
        ['¿Cómo sabe la grúa volver al centro?', ['Recuerda cuántos pasos dio', 'Con una cámara', 'Al azar'], 'La variable «pasos» lleva la cuenta.'],
        ['¿Qué significa &&?', ['«y»: deben cumplirse las dos condiciones', '«o»', '«no»'], 'Palanca movida y límite no alcanzado.'],
      ],
    }),
]

const PRINCIPAL = clase('copol6-carro-robotico-controlado', 'Proyecto 12 · Carro robótico controlado',
  'Un carro de dos motores manejado con un mando de joystick unido por cables de 30 cm: avanza, retrocede y gira; tiene luces, claxon y una pantalla con la velocidad.',
  ['Integrar joystick, puente H, motores, pantalla, luces y sonido en un vehículo.', 'Programar la mezcla de dos ejes del joystick en la velocidad de dos ruedas.'],
  {
    reto: 'Vas a construir y programar tu carro robótico: lo manejarás con un mando que tú mismo armas.',
    paraQue: 'Es el proyecto que reúne todo el año: electrónica, programación y construcción. Así se manejan las grúas, los drones y los robots de exploración.',
    duracion: '4 clases de 45 minutos',
    piezas: [UNO, L293D, MOTORES, JOY, LCD, BOT, BUZ, LEDS(2), AAA6, BAT9, { ...PROTO400, nombre: '2 protoboards de 400 puntos' }, { ...JUMP, nombre: 'Cables jumper de 30 cm' }, { nombre: 'Base de cartón grueso o MDF (18 × 12 cm) y una tapa de botella', paraQue: 'El chasis y el tercer apoyo.', cuidado: 'Los cortes los hace el docente.' }, IDE],
    conex: c12,
    pasos: [
      ['Arma el chasis', 'Motores atrás y por debajo, llantas hacia afuera. Tapa de botella adelante como tercer apoyo. Encima: Arduino, una protoboard y las pilas.'],
      RIELES, P_L293, P_L293_CONTROL(c12), P_L293_MOTORES,
      ['Pon las luces', 'LED delantero en D6 y LED trasero en D13, cada uno con su resistencia a la línea azul.', null, de(c12, 'LUCES')],
      ['Arma el mando', 'En la segunda protoboard coloca el joystick, la pantalla, el botón y el buzzer.'],
      ['Une el mando con el carro', 'Con los cables de 30 cm: joystick (5 V, GND, VRx→A0, VRy→A1, SW→D2), pantalla (SDA→A4, SCL→A5), botón (D3) y buzzer (D5).', 'Agrupa los cables con cinta o una liga: es el «cordón» del mando.', de(c12, 'JOYSTICK', 'LCD I2C', 'BOTON A', 'BUZZER')],
      SUBIR,
      ['Prueba con las ruedas en el aire', 'Empuja la palanca hacia adelante: las dos ruedas deben avanzar. Si una gira al revés, intercambia los dos cables de ese motor.'],
      ['A la pista', 'Desconecta el USB, conecta la batería de 9 V al Arduino (+ a VIN, – a GND) y maneja.'],
    ],
    programa: `/*
  Proyecto 12: carro robotico controlado
  6to EGB - Arduino UNO + L293D + joystick + LCD
*/
${K_LCD}${K_L293}
const int EJE_X = A0, EJE_Y = A1, BOTON_JOY = 2, CLAXON = 3, BUZZER = 5, LUZ_DELANTE = 6, LUZ_ATRAS = 13;
bool luces = false;
bool antesJoy = HIGH;
unsigned long ultimaPantalla = 0;

int eje(int pin) {                       // de -255 a 255, con zona muerta
  int v = map(analogRead(pin), 0, 1023, -255, 255);
  return abs(v) < 40 ? 0 : v;
}

void setup() {
${K_L293_SETUP}  pinMode(BOTON_JOY, INPUT_PULLUP);
  pinMode(CLAXON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  pinMode(LUZ_DELANTE, OUTPUT);
  pinMode(LUZ_ATRAS, OUTPUT);
${K_LCD_SETUP}  lcd.print("Carro COPOL");
}

void loop() {
  int avance = eje(EJE_Y);
  int giro = eje(EJE_X);
  int izq = constrain(avance + giro, -255, 255);
  int der = constrain(avance - giro, -255, 255);
  motores(izq, der);

  bool joy = digitalRead(BOTON_JOY);
  if (antesJoy == HIGH && joy == LOW) luces = !luces;      // presionar la palanca: luces
  antesJoy = joy;
  digitalWrite(LUZ_DELANTE, luces);
  digitalWrite(LUZ_ATRAS, luces || avance < 0);            // la trasera tambien avisa la reversa

  if (digitalRead(CLAXON) == LOW) tone(BUZZER, 900);
  else noTone(BUZZER);

  if (millis() - ultimaPantalla > 300) {                   // telemetria
    ultimaPantalla = millis();
    lcd.setCursor(0, 1);
    lcd.print("I:");
    lcd.print(izq);
    lcd.print(" D:");
    lcd.print(der);
    lcd.print("      ");
  }
  delay(20);
}
`,
    codigo: [E_L293,
      ['Leer un eje', 'La función eje() convierte la palanca en un número de -255 a 255 y deja en 0 los valores pequeños.', 'int avance = eje(EJE_Y);'],
      ['Mezclar avance y giro', 'Para girar, una rueda va más rápido que la otra: se suma el giro a una y se resta a la otra.', 'int izq = constrain(avance + giro, -255, 255);\nint der = constrain(avance - giro, -255, 255);'],
      ['Telemetría', 'La pantalla muestra la velocidad que se envía a cada rueda.', 'lcd.print("I:"); lcd.print(izq);']],
    debePasar: ['Palanca adelante: avanza. Atrás: retrocede y se enciende la luz trasera.', 'Palanca a un lado: gira hacia ese lado.', 'Al presionar la palanca se encienden las luces; el botón hace sonar el claxon.', 'La pantalla muestra la velocidad de cada rueda.'],
    fallas: [
      ['Avanza cuando empujo hacia atrás', 'Gira el joystick media vuelta en el mando, o cambia el signo de «avance» en el programa.'],
      ['Gira hacia el lado contrario', 'Intercambia + y – en las dos líneas de la mezcla.'],
      ['El Arduino se reinicia al arrancar', 'Los motores deben alimentarse de las pilas AAA (pata 8). Revisa también la batería de 9 V.'],
      ['Se mueve solo con la palanca suelta', 'Sube la zona muerta de 40 a 70.'],
      ['Algo se calienta', 'Desconecta todo y avisa a tu docente. Revisa la posición del L293D.'],
    ],
    demuestra: 'Arma una pista con conos y mide tu tiempo en tres vueltas. Luego cambia una sola cosa (zona muerta, velocidad máxima o reparto del peso) y vuelve a medir. En el Laboratorio de robótica 3D busca la categoría «Radiocontrol (RC)» y compara cómo manejan esos robots.',
    preguntas: [
      ['¿Cómo gira un carro de dos motores?', ['Una rueda va más rápido que la otra', 'Con un volante', 'Frenando las dos'], 'Giro diferencial.'],
      ['¿Para qué sirve constrain?', ['Para que la velocidad no pase de -255 ni de 255', 'Para sumar', 'Para esperar'], 'Mantiene el valor dentro del rango válido.'],
      ['¿Qué es la telemetría?', ['Los datos que la máquina envía para saber cómo está', 'Un tipo de motor', 'El claxon'], 'En la pantalla ves la velocidad de cada rueda.'],
      ['¿Por qué una zona muerta en el joystick?', ['Porque en reposo no marca exactamente cero', 'Para ir más lento', 'Para ahorrar cables'], 'Sin ella el carro se movería solo.'],
    ],
  })

module.exports = { PROYECTOS, PRINCIPAL }
