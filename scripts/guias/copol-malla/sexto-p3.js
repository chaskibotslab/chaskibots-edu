/** COPOL · 6.º EGB · Parcial 3: Arduino UNO, programación por bloques y proyectos 1 al 7. */
const { COMPU, PLATAFORMA, F_CUENTA, clase } = require('./comun.js')
const { UNO, PROTO400, JUMP, BOT, BUZ, POTE, IDE, RIELES, SUBIR, F_SUBIR, F_GND } = require('./arduino.js')
const S = require('./sexto-comun.js')
const { LCD, JOY, PASO, PIR, LEDS, CAP, AAA6, C_LCD, C_JOY, C_POT, C_PIR, C_BOT_A, C_BOT_B, C_BUZ, C_VERDE, C_ROJO, C_PASO,
  K_LCD, K_LCD_SETUP, K_PASO, E_LCD, E_PASO, P_LCD, P_PASO_PILAS, F_LCD, F_PASO } = S

const de = (conex, ...comps) => conex.map((c, i) => (comps.includes(c[0]) ? i : -1)).filter(i => i >= 0)
const BLOQUES = { nombre: 'Simulador ChaskiBlocks Robótica', paraQue: 'Se programa un Arduino uniendo bloques; al lado se ve el mismo programa escrito en código.' }
const DOS_BOT = { ...BOT, nombre: '2 botoneras de 12 mm' }

const c1 = [...C_LCD, ...C_BOT_A, ...C_VERDE, ...C_BUZ]
const C_BARRA = ['D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'A0', 'A1'].map((p, i) => [`LED ${i + 1}`, 'Ánodo (+), cátodo via R220 a GND', p])
const c2 = [...C_BARRA, ...C_POT, ...C_BOT_A, ...C_BUZ]
const c3 = [...C_PASO, ...C_JOY, ...C_LCD]
const c4 = [...C_LCD, ...C_JOY, ...C_BOT_A, ...C_VERDE, ...C_ROJO, ...C_BUZ]
const c5 = [...C_POT, ...C_JOY, ...C_BUZ, ...C_VERDE, ...C_ROJO]
const c6 = [...C_PASO, ...C_LCD, ...C_BOT_A, ...C_BOT_B, ...C_VERDE]
const c7 = [...C_PIR, ...C_LCD, ...C_BOT_A, ...C_VERDE, ...C_ROJO, ...C_BUZ]

module.exports = [
  clase('copol6-bloques-mi-primer-programa', 'Bloques: mi primer programa para Arduino',
    'En el simulador ChaskiBlocks Robótica se programa por bloques un LED que parpadea y se compara con el código que se genera.',
    ['Reconocer las partes del Arduino UNO: pines digitales, analógicos y de energía.', 'Programar una secuencia con bloques y leer el código equivalente.'],
    {
      reto: 'Vas a escribir tu primer programa para Arduino sin teclear código: unirás bloques para que un LED parpadee.',
      paraQue: 'Los bloques te dejan pensar en la lógica sin preocuparte por comas y paréntesis. Al lado verás el código real: así aprendes los dos a la vez.',
      piezas: [COMPU, PLATAFORMA, BLOQUES],
      pasos: [
        ['Abre el simulador', 'Plataforma → Simuladores → ChaskiBlocks Robótica.'],
        ['Conoce la pantalla', 'A la izquierda están los bloques por categoría, al centro tu programa y a un lado el código que se genera.'],
        ['Enciende un pin', 'Busca el bloque que escribe en un pin digital. Elige el pin 13 y el valor ALTO (encendido).'],
        ['Agrega una espera', 'Bloque de esperar: 1 segundo.'],
        ['Apaga y espera', 'Repite: pin 13 en BAJO y otra espera de 1 segundo.', 'Todo dentro del bloque que se repite por siempre.'],
        ['Lee el código', 'Busca en el código las palabras digitalWrite y delay: son tus bloques, escritos.'],
      ],
      debePasar: ['En el simulador el LED parpadea una vez por segundo.', 'Puedes señalar qué línea del código corresponde a cada bloque.'],
      fallas: [['El LED se queda encendido', 'Falta el bloque que lo apaga o la segunda espera.'], ['Los bloques no encajan', 'Fíjate en la forma: cada bloque solo entra donde calza.'], F_CUENTA],
      demuestra: 'Cambia los tiempos para que el LED haga la señal SOS: tres destellos cortos, tres largos y tres cortos.',
      preguntas: [
        ['¿Qué hace digitalWrite(13, HIGH)?', ['Enciende el pin 13', 'Lee el pin 13', 'Espera 13 segundos'], 'HIGH (alto) es encendido.'],
        ['¿En qué unidad cuenta delay?', ['Milisegundos', 'Segundos', 'Minutos'], '1000 milisegundos son un segundo.'],
        ['¿Qué parte del programa se repite sin parar?', ['Lo que está en el ciclo «por siempre» (loop)', 'Nada', 'Solo la primera línea'], 'Un Arduino repite su programa mientras tenga energía.'],
      ],
    }),
  clase('copol6-bloques-decisiones-y-ciclos', 'Bloques: decisiones y ciclos',
    'Se programa por bloques un semáforo y una luz que responde a un botón: secuencias, condiciones y ciclos.',
    ['Usar condiciones (si… entonces) y ciclos de repetición.', 'Relacionar los bloques con if, for y loop.'],
    {
      reto: 'Vas a programar un semáforo y luego harás que una luz obedezca a un botón.',
      paraQue: 'Secuencia, condición y ciclo: con esas tres ideas se escribe cualquier programa, desde un semáforo hasta un robot.',
      piezas: [COMPU, PLATAFORMA, BLOQUES],
      pasos: [
        ['Semáforo: la secuencia', 'Tres pines (por ejemplo 6, 7 y 8): enciende uno, espera, apágalo y pasa al siguiente.'],
        ['Usa un ciclo', 'Con un bloque de repetir, haz que el amarillo parpadee tres veces antes del rojo.'],
        ['Agrega una condición', 'Bloque «si… entonces»: si el botón del pin 3 está presionado, enciende el LED; si no, apágalo.'],
        ['Mira el código', 'Encuentra las palabras if, else y for.'],
        ['Cárgalo a una placa real (con tu docente)', 'ChaskiBlocks puede enviar el programa a un Arduino conectado por USB.', 'Arma antes el circuito: LED con resistencia en los pines que usaste.'],
      ],
      debePasar: ['El semáforo cambia en orden y el amarillo parpadea tres veces.', 'El LED responde al botón.'],
      fallas: [['Se encienden dos luces a la vez', 'Apaga una antes de encender la siguiente.'], ['El botón funciona al revés', 'Con la resistencia interna, presionado se lee como BAJO.'], F_CUENTA],
      demuestra: 'Programa un semáforo peatonal: al presionar el botón, el semáforo de autos pasa a rojo durante cinco segundos.',
      preguntas: [
        ['¿Qué bloque permite decidir?', ['«si… entonces»', '«esperar»', '«repetir»'], 'Es la condición (if).'],
        ['¿Para qué sirve un ciclo?', ['Para repetir sin copiar los bloques muchas veces', 'Para decidir', 'Para apagar'], 'En código es un for.'],
        ['Con la resistencia interna, un botón presionado se lee como…', ['BAJO (LOW)', 'ALTO (HIGH)', '1023'], 'El botón une el pin con GND.'],
      ],
    }),
  clase('copol6-p01-pantalla-de-bienvenida', 'Proyecto 1 · Pantalla de bienvenida',
    'La pantalla LCD muestra un saludo; con el botón cambia el mensaje, se enciende el LED y suena un pitido.',
    ['Mostrar texto en una pantalla LCD con I2C.', 'Cambiar de estado con un botón.'],
    {
      reto: 'Vas a hacer que tu Arduino «hable» por una pantalla y cambie de mensaje cuando presiones un botón.',
      paraQue: 'La pantalla será el tablero de tu carro controlado: ahí verás qué está haciendo.',
      piezas: [UNO, LCD, BOT, LEDS(1), BUZ, PROTO400, JUMP, IDE],
      conex: c1,
      pasos: [
        RIELES, P_LCD(c1),
        ['Conecta el botón', 'Una pata al pin D3 y la diagonal a la línea azul.', null, de(c1, 'BOTON A')],
        ['Conecta el LED y el buzzer', 'LED: pata larga a D6, corta por la resistencia a la línea azul. Buzzer: + a D5.', null, de(c1, 'LED VERDE', 'BUZZER')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 1: pantalla de bienvenida
  6to EGB - Arduino UNO
*/
${K_LCD}
const int BOTON = 3, BUZZER = 5, LED = 6;
const char* MENSAJES[3] = {"Hola, soy UNO   ", "COPOL 6to EGB   ", "Listo para armar"};
int cual = 0;
bool antes = HIGH;

void mostrar() {
  lcd.setCursor(0, 0);
  lcd.print("Mensaje ");
  lcd.print(cual + 1);
  lcd.setCursor(0, 1);
  lcd.print(MENSAJES[cual]);
}

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  pinMode(LED, OUTPUT);
${K_LCD_SETUP}  mostrar();
}

void loop() {
  bool ahora = digitalRead(BOTON);
  if (antes == HIGH && ahora == LOW) {
    cual = (cual + 1) % 3;
    mostrar();
    digitalWrite(LED, HIGH);
    tone(BUZZER, 1500, 80);
    delay(150);
    digitalWrite(LED, LOW);
  }
  antes = ahora;
  delay(20);
}
`,
      codigo: [E_LCD,
        ['Una lista de mensajes', 'Los tres textos se guardan en una lista; «cual» dice cuál se muestra.', 'const char* MENSAJES[3] = { ... };'],
        ['Pasar al siguiente', 'Después del tercero vuelve al primero.', 'cual = (cual + 1) % 3;']],
      debePasar: ['La pantalla muestra «Mensaje 1» y un texto.', 'Cada pulsación cambia el mensaje, destella el LED y suena.'],
      fallas: [F_LCD, ['Cambia varias veces con una pulsación', 'Sube el retardo final de 20 a 50.'], F_GND, F_SUBIR],
      demuestra: 'Cambia los tres mensajes por los tuyos (máximo 16 letras, sin tildes) y agrega un cuarto.',
      preguntas: [
        ['¿Cuántos cables de datos usa la pantalla I2C?', ['Dos: SDA y SCL', 'Ocho', 'Ninguno'], 'I2C envía todo por dos cables.'],
        ['¿Qué hace lcd.setCursor(0, 1)?', ['Va al inicio de la segunda fila', 'Borra la pantalla', 'Apaga la luz'], 'Columna 0, fila 1.'],
        ['¿Por qué los mensajes tienen 16 letras?', ['Para tapar el texto anterior de esa fila', 'Porque es obligatorio', 'Para que suene'], 'La pantalla no se borra sola.'],
      ],
    }),
  clase('copol6-p02-barra-de-diez-luces', 'Proyecto 2 · Barra de diez luces',
    'Diez LED forman una barra que sube con la perilla; el botón cambia entre modo barra y modo punto.',
    ['Recorrer una lista de pines con un ciclo for.', 'Convertir una lectura analógica en un nivel con map().'],
    {
      reto: 'Vas a construir un indicador de nivel con tus diez LED, como el del volumen de un equipo de sonido.',
      paraQue: 'Diez LED con diez líneas repetidas sería un programa enorme. Con una lista y un ciclo son cuatro líneas.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, LEDS(10), POTE, BOT, BUZ, PROTO400, JUMP, IDE],
      conex: c2,
      pasos: [
        RIELES,
        ['Coloca los diez LED', 'En fila. La pata corta de cada uno va, por su resistencia de 220 Ω, a la línea azul.'],
        ['Conéctalos a sus pines', 'En orden: D6, D7, D8, D9, D10, D11, D12, D13, A0 y A1.', 'Hazlo de izquierda a derecha y revisa con el dedo.', de(c2, ...C_BARRA.map(x => x[0]))],
        ['Conecta la perilla', 'Orillas a 5 V y GND; centro a A2.', null, de(c2, 'POTENCIOMETRO')],
        ['Conecta el botón y el buzzer', 'Botón: D3 y línea azul. Buzzer: + a D5.', null, de(c2, 'BOTON A', 'BUZZER')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 2: barra de diez luces
  6to EGB - Arduino UNO
*/
const int LEDS[10] = {6, 7, 8, 9, 10, 11, 12, 13, A0, A1};
const int PERILLA = A2, BOTON = 3, BUZZER = 5;
bool modoPunto = false;
bool antes = HIGH;
int nivelAntes = -1;

void setup() {
  for (int i = 0; i < 10; i++) pinMode(LEDS[i], OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  bool ahora = digitalRead(BOTON);
  if (antes == HIGH && ahora == LOW) modoPunto = !modoPunto;
  antes = ahora;

  int nivel = map(analogRead(PERILLA), 0, 1023, 0, 10);
  for (int i = 0; i < 10; i++) {
    bool encendido = modoPunto ? (i == nivel - 1) : (i < nivel);
    digitalWrite(LEDS[i], encendido);
  }
  if (nivel == 10 && nivelAntes != 10) tone(BUZZER, 2000, 100);   // llego al tope
  nivelAntes = nivel;
  delay(20);
}
`,
      codigo: [
        ['Una lista de pines', 'Los diez pines van en una lista; LEDS[0] es el primero.', 'const int LEDS[10] = {6, 7, 8, 9, 10, 11, 12, 13, A0, A1};'],
        ['El ciclo que decide cada luz', 'En modo barra se encienden todos los que están por debajo del nivel; en modo punto, solo uno.', 'bool encendido = modoPunto ? (i == nivel - 1) : (i < nivel);'],
        ['Cambiar de modo', 'El signo ! invierte: de falso a verdadero y al revés.', 'modoPunto = !modoPunto;']],
      debePasar: ['Al girar la perilla, la barra sube y baja de 0 a 10 luces.', 'Con el botón pasa a modo punto: solo una luz se mueve.', 'Al llegar al tope suena un pitido.'],
      fallas: [['Una luz no enciende', 'Ese LED está al revés o su cable no llegó al pin correcto.'], ['La barra sube en desorden', 'Los cables no siguen el orden de la lista.'], F_GND, F_SUBIR],
      demuestra: 'Agrega un tercer modo: luces que van y vuelven solas (como el auto fantástico), con la perilla controlando la velocidad.',
      preguntas: [
        ['¿Qué número tiene el primer elemento de una lista?', ['0', '1', '10'], 'Las listas empiezan en cero.'],
        ['¿Qué ventaja tiene el ciclo for aquí?', ['Maneja los diez LED con pocas líneas', 'Hace que brillen más', 'Ahorra pila'], 'Sin él habría que repetir todo diez veces.'],
        ['¿Qué hace el signo !?', ['Invierte verdadero y falso', 'Suma uno', 'Termina el programa'], 'Sirve para alternar entre dos modos.'],
      ],
    }),
  clase('copol6-p03-motor-paso-a-paso-con-joystick', 'Proyecto 3 · Motor paso a paso con joystick',
    'La palanca del joystick hace girar el motor paso a paso hacia un lado u otro y la pantalla muestra el ángulo.',
    ['Controlar un motor paso a paso con la librería Stepper.', 'Leer un joystick y usar una zona muerta.'],
    {
      reto: 'Vas a mover un motor con una palanca y a ver en la pantalla en qué ángulo está.',
      paraQue: 'Las impresoras 3D y las máquinas CNC usan motores paso a paso porque saben exactamente cuánto giraron.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, PASO, JOY, LCD, AAA6, PROTO400, JUMP, IDE],
      conex: c3,
      pasos: [
        RIELES,
        ['Conecta el controlador del motor', 'IN1→D8, IN2→D9, IN3→D10, IN4→D11. Su «–» a la línea azul.', null, de(c3, 'CONTROLADOR PASO A PASO')],
        P_PASO_PILAS,
        ['Conecta el joystick', '+5V y GND a las líneas; VRx a A0, VRy a A1 y SW a D2.', null, de(c3, 'JOYSTICK')],
        P_LCD(c3), SUBIR,
      ],
      programa: `/*
  Proyecto 3: motor paso a paso con joystick
  6to EGB - Arduino UNO
*/
${K_LCD}${K_PASO}
const int EJE_X = A0, EJE_Y = A1, BOTON_JOY = 2;
long pasos = 0;
unsigned long ultimaPantalla = 0;

void setup() {
  pinMode(BOTON_JOY, INPUT_PULLUP);
  pinMode(EJE_Y, INPUT);
${K_LCD_SETUP}  motor.setSpeed(12);
  lcd.print("Angulo:");
}

void loop() {
  int x = analogRead(EJE_X) - 512;          // de -512 a 511
  if (x > 100) { motor.step(8); pasos += 8; }
  else if (x < -100) { motor.step(-8); pasos -= 8; }
  if (digitalRead(BOTON_JOY) == LOW) pasos = 0;   // este punto es el nuevo cero

  if (millis() - ultimaPantalla > 300) {
    ultimaPantalla = millis();
    lcd.setCursor(0, 1);
    lcd.print(pasos * 360 / PASOS_VUELTA);
    lcd.print(" grados   ");
  }
}
`,
      codigo: [E_PASO,
        ['La zona muerta', 'El joystick en reposo no marca justo el centro. Solo se mueve si pasa de 100.', 'if (x > 100) { ... } else if (x < -100) { ... }'],
        ['De pasos a grados', 'Una vuelta son 2048 pasos y 360 grados.', 'pasos * 360 / PASOS_VUELTA']],
      debePasar: ['Con la palanca a un lado, el motor gira; al otro lado, gira al revés.', 'Con la palanca suelta, el motor está quieto.', 'La pantalla muestra el ángulo y el botón de la palanca lo pone en cero.'],
      fallas: [F_PASO, F_LCD, ['El motor gira solo', 'Sube la zona muerta de 100 a 150.'], F_SUBIR],
      demuestra: 'Pega una flecha de cartulina al eje y un transportador detrás: comprueba si 90 grados en la pantalla son 90 grados de verdad.',
      preguntas: [
        ['¿Cuántos pasos tiene una vuelta de este motor?', ['2048', '360', '100'], 'Con esos pasos se calcula el ángulo.'],
        ['¿Para qué sirve la zona muerta?', ['Para que el motor no se mueva con la palanca suelta', 'Para ir más rápido', 'Para ahorrar pila'], 'El centro del joystick nunca es exacto.'],
        ['¿Por qué el motor usa pilas aparte?', ['Porque pide más corriente de la que da el Arduino', 'Por el color', 'Para pesar más'], 'El Arduino solo envía las órdenes.'],
      ],
    }),
  clase('copol6-p04-menu-con-joystick', 'Proyecto 4 · Menú con joystick',
    'Con la palanca se elige una opción en la pantalla y con el botón se ejecuta: luz verde, luz roja o melodía.',
    ['Programar un menú con opciones.', 'Organizar el programa con funciones y switch.'],
    {
      reto: 'Vas a crear un menú como el de un electrodoméstico: subes y bajas con la palanca y aceptas con un botón.',
      paraQue: 'Casi todas las máquinas con pantalla tienen un menú. Programarlo enseña a ordenar un programa en partes.',
      piezas: [UNO, LCD, JOY, BOT, LEDS(2), BUZ, PROTO400, JUMP, IDE],
      conex: c4,
      pasos: [
        RIELES, P_LCD(c4),
        ['Conecta el joystick', '+5V y GND a las líneas; VRx a A0, VRy a A1, SW a D2.', null, de(c4, 'JOYSTICK')],
        ['Conecta el botón de aceptar', 'D3 y línea azul.', null, de(c4, 'BOTON A')],
        ['Conecta las salidas', 'LED verde en D6, LED rojo en D7 y buzzer en D5.', null, de(c4, 'LED VERDE', 'LED ROJO', 'BUZZER')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 4: menu con joystick
  6to EGB - Arduino UNO
*/
${K_LCD}
const int EJE_X = A0, EJE_Y = A1, BOTON_JOY = 2, ACEPTAR = 3, BUZZER = 5, VERDE = 6, ROJO = 7;
const char* OPCIONES[3] = {"1 Luz verde     ", "2 Luz roja      ", "3 Melodia       "};
int opcion = 0;
bool palancaLibre = true;

void mostrar() {
  lcd.setCursor(0, 0);
  lcd.print("Elige y acepta  ");
  lcd.setCursor(0, 1);
  lcd.print(OPCIONES[opcion]);
}

void ejecutar() {
  switch (opcion) {
    case 0: digitalWrite(VERDE, !digitalRead(VERDE)); break;
    case 1: digitalWrite(ROJO, !digitalRead(ROJO)); break;
    case 2:
      tone(BUZZER, 523, 150); delay(180);
      tone(BUZZER, 659, 150); delay(180);
      tone(BUZZER, 784, 250); delay(280);
      break;
  }
}

void setup() {
  pinMode(BOTON_JOY, INPUT_PULLUP);
  pinMode(ACEPTAR, INPUT_PULLUP);
  pinMode(EJE_X, INPUT);
  pinMode(BUZZER, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(ROJO, OUTPUT);
${K_LCD_SETUP}  mostrar();
}

void loop() {
  int y = analogRead(EJE_Y) - 512;
  if (palancaLibre && y > 250) { opcion = (opcion + 1) % 3; palancaLibre = false; mostrar(); }
  if (palancaLibre && y < -250) { opcion = (opcion + 2) % 3; palancaLibre = false; mostrar(); }
  if (abs(y) < 100) palancaLibre = true;     // volvio al centro

  if (digitalRead(ACEPTAR) == LOW || digitalRead(BOTON_JOY) == LOW) {
    ejecutar();
    delay(250);
  }
  delay(20);
}
`,
      codigo: [
        ['Un paso por cada movimiento', 'La opción cambia una sola vez; hasta que la palanca vuelva al centro no cambia otra vez.', 'if (abs(y) < 100) palancaLibre = true;'],
        ['switch: elegir entre casos', 'Según el número de la opción se ejecuta un caso u otro.', 'switch (opcion) { case 0: ... break; }'],
        E_LCD],
      debePasar: ['La palanca cambia la opción en pantalla, de una en una.', 'El botón ejecuta la opción elegida.', 'La opción 3 toca tres notas.'],
      fallas: [F_LCD, ['La opción pasa muy rápido', 'Revisa que exista la línea que espera a que la palanca vuelva al centro.'], ['Arriba y abajo están invertidos', 'Gira el joystick o intercambia +1 y +2 en el programa.'], F_SUBIR],
      demuestra: 'Agrega una cuarta opción «Apagar todo» que apague las dos luces.',
      preguntas: [
        ['¿Para qué sirve switch?', ['Para elegir entre varios casos según un valor', 'Para repetir', 'Para esperar'], 'Es más claro que muchos if seguidos.'],
        ['¿Qué pasa sin «palancaLibre»?', ['La opción cambiaría muchas veces por un solo movimiento', 'Nada', 'No encendería'], 'El programa da miles de vueltas por segundo.'],
        ['¿Qué ventaja tiene la función ejecutar()?', ['Ordena el programa en partes con nombre', 'Lo hace más largo', 'Ninguna'], 'Cada función hace una sola cosa.'],
      ],
    }),
  clase('copol6-p05-instrumento-electronico', 'Proyecto 5 · Instrumento electrónico',
    'La perilla elige la nota, la palanca la hace subir o bajar y los LED indican si el sonido es grave o agudo. Un capacitor estabiliza la lectura.',
    ['Generar sonidos de distinta frecuencia con tone().', 'Filtrar una señal analógica con un capacitor.'],
    {
      reto: 'Vas a construir un instrumento musical: giras la perilla para cambiar la nota y mueves la palanca para hacerla vibrar.',
      paraQue: 'El sonido es una vibración: más vibraciones por segundo, más agudo. Y verás para qué sirve un capacitor en un circuito con Arduino.',
      piezas: [UNO, POTE, JOY, BUZ, LEDS(2), CAP, PROTO400, JUMP, IDE],
      conex: c5,
      pasos: [
        RIELES,
        ['Conecta la perilla', 'Orillas a 5 V y GND; centro a A2.', null, de(c5, 'POTENCIOMETRO')],
        ['Agrega el capacitor', 'Entre el pin A2 y la línea azul, con la franja (–) hacia la línea azul.', 'Así la lectura no «tiembla» y la nota suena firme.'],
        ['Conecta el joystick', 'VRx a A0, VRy a A1, SW a D2; +5V y GND a las líneas.', null, de(c5, 'JOYSTICK')],
        ['Conecta buzzer y LED', 'Buzzer en D5, LED verde en D6 y LED rojo en D7.', null, de(c5, 'BUZZER', 'LED VERDE', 'LED ROJO')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 5: instrumento electronico
  6to EGB - Arduino UNO
*/
const int EJE_X = A0, EJE_Y = A1, PERILLA = A2, BOTON_JOY = 2, BUZZER = 5, VERDE = 6, ROJO = 7;

void setup() {
  pinMode(BOTON_JOY, INPUT_PULLUP);
  pinMode(EJE_X, INPUT);
  pinMode(BUZZER, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(ROJO, OUTPUT);
}

void loop() {
  int nota = map(analogRead(PERILLA), 0, 1023, 200, 1200);       // frecuencia base
  int vibrato = map(analogRead(EJE_Y), 0, 1023, -80, 80);        // la palanca la mueve un poco
  int frecuencia = nota + vibrato;

  if (digitalRead(BOTON_JOY) == LOW) noTone(BUZZER);             // presionar la palanca: silencio
  else tone(BUZZER, frecuencia);

  digitalWrite(VERDE, frecuencia < 700);                         // grave
  digitalWrite(ROJO, frecuencia >= 700);                         // agudo
  delay(15);
}
`,
      codigo: [
        ['De la perilla a la nota', 'map convierte la posición en una frecuencia entre 200 y 1200 vibraciones por segundo.', 'map(analogRead(PERILLA), 0, 1023, 200, 1200)'],
        ['Sumar el vibrato', 'La palanca suma o resta hasta 80 a la nota.', 'int frecuencia = nota + vibrato;'],
        ['Silencio', 'noTone apaga el sonido.', 'noTone(BUZZER);']],
      debePasar: ['Al girar la perilla, el sonido pasa de grave a agudo.', 'Al mover la palanca, la nota sube o baja un poco.', 'LED verde con sonidos graves y rojo con agudos; al presionar la palanca hay silencio.'],
      fallas: [['El sonido tiembla solo', 'Revisa el capacitor: entre A2 y GND, con la franja hacia GND.'], ['No suena', 'La pata larga del buzzer va a D5. Si es un buzzer activo sonará siempre igual: pide a tu docente uno pasivo.'], F_GND, F_SUBIR],
      demuestra: 'Quita el capacitor, escucha, y vuelve a ponerlo. Explica con tus palabras qué cambió.',
      preguntas: [
        ['¿Qué hace más agudo un sonido?', ['Más vibraciones por segundo', 'Más volumen', 'Más cables'], 'Eso es la frecuencia.'],
        ['¿Para qué está el capacitor?', ['Para suavizar la lectura de la perilla', 'Para dar más volumen', 'Para encender los LED'], 'Filtra los cambios bruscos.'],
        ['¿Qué hace noTone?', ['Detiene el sonido', 'Sube el volumen', 'Cambia la nota'], 'Apaga el tono del pin.'],
      ],
    }),
  clase('copol6-p06-dial-de-posiciones', 'Proyecto 6 · Dial de posiciones',
    'Dos botones llevan el motor paso a paso a cuatro posiciones exactas (0°, 90°, 180° y 270°) y la pantalla indica cuál.',
    ['Mover un motor paso a paso a posiciones exactas.', 'Calcular el camino más corto entre dos posiciones.'],
    {
      reto: 'Vas a construir un selector giratorio de cuatro posiciones, como la perilla de una lavadora.',
      paraQue: 'Tu carro necesitará precisión. Aquí practicas a pedir «exactamente un cuarto de vuelta» y comprobar que llega.',
      piezas: [UNO, PASO, LCD, DOS_BOT, LEDS(1), AAA6, PROTO400, JUMP, IDE],
      conex: c6,
      pasos: [
        RIELES,
        ['Conecta el controlador', 'IN1→D8, IN2→D9, IN3→D10, IN4→D11; «–» a la línea azul.', null, de(c6, 'CONTROLADOR PASO A PASO')],
        P_PASO_PILAS, P_LCD(c6),
        ['Conecta los botones y el LED', 'Botón A en D3, botón B en D4 (la otra pata de cada uno a la línea azul). LED verde en D6.', null, de(c6, 'BOTON A', 'BOTON B', 'LED VERDE')],
        SUBIR,
        ['Marca las posiciones', 'Pega una flecha al eje y dibuja en cartulina las cuatro posiciones: Lavar, Enjuagar, Secar y Apagado.'],
      ],
      programa: `/*
  Proyecto 6: dial de posiciones
  6to EGB - Arduino UNO
*/
${K_LCD}${K_PASO}
const int SIGUIENTE = 3, ANTERIOR = 4, LED = 6;
const char* NOMBRES[4] = {"Apagado  ", "Lavar    ", "Enjuagar ", "Secar    "};
int posicion = 0;

void mostrar() {
  lcd.setCursor(0, 0);
  lcd.print("Posicion ");
  lcd.print(posicion * 90);
  lcd.print("   ");
  lcd.setCursor(0, 1);
  lcd.print(NOMBRES[posicion]);
}

void girar(int cuartos) {
  digitalWrite(LED, HIGH);                 // encendido mientras se mueve
  motor.step(cuartos * (PASOS_VUELTA / 4));
  digitalWrite(LED, LOW);
  posicion = (posicion + cuartos + 4) % 4;
  mostrar();
}

void setup() {
  pinMode(SIGUIENTE, INPUT_PULLUP);
  pinMode(ANTERIOR, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
${K_LCD_SETUP}  motor.setSpeed(12);
  mostrar();
}

void loop() {
  if (digitalRead(SIGUIENTE) == LOW) girar(1);
  if (digitalRead(ANTERIOR) == LOW) girar(-1);
  delay(20);
}
`,
      codigo: [E_PASO,
        ['Un cuarto de vuelta', '2048 pasos dividido para 4 son 512 pasos.', 'motor.step(cuartos * (PASOS_VUELTA / 4));'],
        ['Dar la vuelta completa', 'De la posición 3 se pasa a la 0, y de la 0 hacia atrás a la 3.', 'posicion = (posicion + cuartos + 4) % 4;']],
      debePasar: ['Cada pulsación gira exactamente un cuarto de vuelta.', 'La pantalla muestra los grados y el nombre de la posición.', 'El LED está encendido solo mientras el motor se mueve.'],
      fallas: [F_PASO, F_LCD, ['Después de varias vueltas la flecha ya no coincide', 'La flecha resbala en el eje: fíjala mejor.'], F_SUBIR],
      demuestra: 'Programa un ciclo automático: Lavar 3 segundos, Enjuagar 3, Secar 3 y Apagado.',
      preguntas: [
        ['¿Cuántos pasos son 90 grados?', ['512', '90', '2048'], 'La cuarta parte de 2048.'],
        ['¿Qué logra «% 4»?', ['Que después de la posición 3 venga la 0', 'Que gire más rápido', 'Que se apague'], 'Las posiciones dan la vuelta.'],
        ['¿Por qué el motor paso a paso es preciso?', ['Porque avanza una cantidad exacta de pasos', 'Porque es más grande', 'Porque usa pilas'], 'Un motor DC normal no sabe cuánto giró.'],
      ],
    }),
  clase('copol6-p07-alarma-con-sensor-de-movimiento', 'Proyecto 7 · Alarma con sensor de movimiento',
    'Una alarma que se activa y desactiva con un botón: si el sensor PIR detecta movimiento estando activada, suena y la pantalla avisa.',
    ['Leer un sensor de movimiento PIR.', 'Programar estados: desactivada, activada y sonando.'],
    {
      reto: 'Vas a construir la alarma de tu cuarto: se arma con un botón y avisa si alguien entra.',
      paraQue: 'Las alarmas reales trabajan por estados. Pensar en estados es la forma de programar cualquier máquina automática.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, PIR, LCD, BOT, LEDS(2), BUZ, PROTO400, JUMP, IDE],
      conex: c7,
      pasos: [
        RIELES,
        ['Conecta el sensor PIR', 'VCC a la línea roja, GND a la azul y OUT al pin A3.', 'Revisa los nombres impresos debajo de la tapa blanca: el orden cambia según el modelo.', de(c7, 'SENSOR PIR')],
        P_LCD(c7),
        ['Conecta el botón', 'D3 y línea azul.', null, de(c7, 'BOTON A')],
        ['Conecta las salidas', 'LED verde en D6, LED rojo en D7 y buzzer en D5.', null, de(c7, 'LED VERDE', 'LED ROJO', 'BUZZER')],
        SUBIR,
        ['Espera y prueba', 'Deja el sensor quieto 30 segundos. Activa la alarma, aléjate y vuelve a pasar la mano.'],
      ],
      programa: `/*
  Proyecto 7: alarma con sensor de movimiento
  6to EGB - Arduino UNO
*/
${K_LCD}
const int SENSOR = A3, BOTON = 3, BUZZER = 5, VERDE = 6, ROJO = 7;
int estado = 0;            // 0 desactivada, 1 activada, 2 sonando
bool antes = HIGH;

void mostrar() {
  lcd.setCursor(0, 0);
  lcd.print("Alarma:         ");
  lcd.setCursor(0, 1);
  if (estado == 0) lcd.print("Desactivada     ");
  if (estado == 1) lcd.print("Activada        ");
  if (estado == 2) lcd.print("MOVIMIENTO!     ");
  digitalWrite(VERDE, estado == 0);
  digitalWrite(ROJO, estado != 0);
}

void setup() {
  pinMode(SENSOR, INPUT);
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(ROJO, OUTPUT);
${K_LCD_SETUP}  mostrar();
}

void loop() {
  bool ahora = digitalRead(BOTON);
  if (antes == HIGH && ahora == LOW) {          // el boton arma o desarma
    if (estado == 0) { estado = 1; mostrar(); delay(5000); }   // 5 segundos para salir
    else { estado = 0; noTone(BUZZER); mostrar(); }
  }
  antes = ahora;

  if (estado == 1 && digitalRead(SENSOR) == HIGH) { estado = 2; mostrar(); }
  if (estado == 2) {
    tone(BUZZER, 1800, 150);
    delay(300);
  }
  delay(20);
}
`,
      codigo: [
        ['Los tres estados', 'Un número recuerda en qué situación está la alarma.', 'int estado = 0;   // 0 desactivada, 1 activada, 2 sonando'],
        ['Tiempo para salir', 'Al activar, espera cinco segundos antes de vigilar.', 'delay(5000);'],
        ['Detectar', 'El PIR entrega HIGH cuando ve movimiento.', 'if (estado == 1 && digitalRead(SENSOR) == HIGH)']],
      debePasar: ['Desactivada: LED verde y la pantalla lo indica.', 'Al activarla hay 5 segundos para salir; luego, si hay movimiento, suena y se enciende el rojo.', 'El botón la apaga.'],
      fallas: [['Suena apenas se activa', 'El sensor aún te ve: aléjate más o sube los 5 segundos a 10.'], ['Nunca detecta', 'Revisa el orden de las patas del PIR y espera 30 segundos tras encender.'], F_LCD, F_SUBIR],
      demuestra: 'Cuenta cuántas veces se disparó la alarma y muéstralo en la pantalla.',
      preguntas: [
        ['¿Qué detecta un sensor PIR?', ['El movimiento de un cuerpo caliente', 'La luz', 'El sonido'], 'Capta el calor que se mueve.'],
        ['¿Cuántos estados tiene la alarma?', ['Tres', 'Uno', 'Diez'], 'Desactivada, activada y sonando.'],
        ['¿Para qué son los 5 segundos?', ['Para salir antes de que empiece a vigilar', 'Para cargar la pila', 'Para que suene'], 'Sin ese tiempo te detectaría a ti.'],
      ],
    }),
]
