/** COPOL · 7.º EGB · Parcial 3 (segunda parte): proyectos 5 al 7 y diseño 3D de la maqueta. */
const { COMPU, PLATAFORMA, F_CUENTA, F_GUARDAR, clase } = require('./comun.js')
const S = require('./septimo-comun.js')
const { NANO, PROTO400, JUMP, BOT, BUZ, POTE, TRANS, DIO, IDE, RIELES, SUBIR, F_CAL, CAP, AAA6, OLED, RELE, VENT, LUCES, R_BASE,
  C_OLED, C_POT, C_BOT_A, C_BOT_B, C_BUZ, C_RELE, C_VENT, C_SALA, C_COCINA, C_DORM, de,
  K_OLED, K_OLED_SETUP, K_RELE, E_OLED, E_RELE, P_NANO, P_OLED, P_RELE, P_VENT, F_SUBIR, F_OLED, F_RELE } = S

const DOS_BOT = { ...BOT, nombre: '2 botoneras de 12 mm' }
const TRES_LUCES = ['LUZ SALA', 'LUZ COCINA', 'LUZ DORMITORIO']
const P_TRES = c => ['Conecta las tres luces', 'Sala en D5, cocina en D6 y dormitorio en D10, cada una con su resistencia a la línea azul.', null, de(c, ...TRES_LUCES)]
const P_BOTONES = c => ['Conecta los botones', 'Botón A en D3 y botón B en D4; la otra pata de cada uno a la línea azul.', null, de(c, 'BOTON A', 'BOTON B')]
const c5 = [...C_OLED, ...C_POT, ...C_SALA, ...C_COCINA, ...C_DORM, ...C_BUZ]
const c6 = [...C_OLED, ...C_VENT, ...C_BOT_A, ...C_BOT_B, ...C_SALA, ...C_COCINA, ...C_DORM]
const c7 = [...C_OLED, ...C_RELE, ...C_BOT_A, ...C_BOT_B]

module.exports = [
  clase('copol7-p05-caja-fuerte-de-perilla', 'Proyecto 5 · Caja fuerte de perilla',
    'Se gira la perilla hasta cada número de la clave y se espera: tres aciertos seguidos abren la caja. Las luces muestran el avance y un capacitor estabiliza la lectura.',
    ['Programar una secuencia que se comprueba paso a paso.', 'Estabilizar una lectura analógica con un capacitor.'],
    {
      reto: 'Vas a construir la caja fuerte de la casa: se abre girando la perilla hasta los tres números secretos.',
      paraQue: 'La seguridad de una casa depende de claves. Aquí programas una y ves cómo el Arduino «espera» a que te decidas.',
      piezas: [NANO, OLED, POTE, CAP, LUCES(3), BUZ, PROTO400, JUMP, IDE],
      conex: c5,
      pasos: [
        P_NANO, RIELES, P_OLED(c5),
        ['Conecta la perilla', 'Orillas a las líneas roja y azul; centro al pin A1.', null, de(c5, 'POTENCIOMETRO')],
        ['Agrega el capacitor', 'Entre el pin A1 y la línea azul, con la franja (–) hacia la línea azul.', 'Sin él, el número «tiembla» entre dos valores.'],
        P_TRES(c5),
        ['Conecta el buzzer', 'Pata larga a D8 y la corta a la línea azul.', null, de(c5, 'BUZZER')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 5: caja fuerte de perilla
  7mo EGB - Arduino Nano
*/
${K_OLED}
const int PERILLA = A1, BUZZER = 8;
const int LUCES[3] = {5, 6, 10};
const int CLAVE[3] = {3, 7, 5};      // cambia aqui tu clave (numeros de 0 a 9)
int paso = 0, ultimo = 0;
bool usado = true;
unsigned long desde = 0;

int leerNumero() {
  return map(analogRead(PERILLA), 0, 1023, 0, 9);
}

void apagarLuces() {
  for (int i = 0; i < 3; i++) digitalWrite(LUCES[i], LOW);
}

void setup() {
  for (int i = 0; i < 3; i++) pinMode(LUCES[i], OUTPUT);
  pinMode(BUZZER, OUTPUT);
${K_OLED_SETUP}  ultimo = leerNumero();
}

void loop() {
  int numero = leerNumero();
  if (numero != ultimo) {            // la perilla se movio: se empieza a contar
    ultimo = numero;
    desde = millis();
    usado = false;
  }
  if (!usado && millis() - desde > 1500) {     // quieta 1,5 segundos: ese es el numero elegido
    usado = true;
    if (numero == CLAVE[paso]) {
      digitalWrite(LUCES[paso], HIGH);
      paso++;
      tone(BUZZER, 1500, 100);
    } else {
      paso = 0;
      apagarLuces();
      tone(BUZZER, 300, 400);
    }
  }

  titulo(F("Caja fuerte"));
  oled.setTextSize(2);
  if (paso == 3) {
    oled.print(F("ABIERTA"));
    oled.display();
    tone(BUZZER, 1047, 150); delay(200);
    tone(BUZZER, 1319, 300);
    delay(4000);
    paso = 0;
    apagarLuces();
    ultimo = leerNumero();
    usado = true;
    return;
  }
  oled.print(numero);
  oled.setTextSize(1);
  oled.setCursor(0, 48);
  oled.print(F("Numero "));
  oled.print(paso + 1);
  oled.print(F(" de 3"));
  oled.display();
  delay(40);
}
`,
      codigo: [
        ['La clave', 'Tres números guardados en una lista. «paso» dice cuál toca adivinar.', 'const int CLAVE[3] = {3, 7, 5};'],
        ['Esperar a que te decidas', 'Solo cuando la perilla lleva 1,5 segundos quieta se toma el número.', 'if (!usado && millis() - desde > 1500)'],
        ['Acierto o error', 'Si coincide, avanza y enciende una luz; si no, todo vuelve a empezar.', 'if (numero == CLAVE[paso]) { ... } else { paso = 0; }']],
      debePasar: ['La pantalla muestra el número de la perilla (0 a 9).', 'Con 3, 7 y 5 en orden, se encienden las tres luces y aparece «ABIERTA».', 'Un número equivocado apaga las luces y suena un tono grave.'],
      fallas: [['El número cambia solo', 'Revisa el capacitor entre A1 y la línea azul.'], ['No llego al 9', 'Gira hasta el tope; si falta, cambia 1023 por 1000 en el programa.'], F_OLED, F_SUBIR],
      demuestra: 'Cambia la clave por una de cuatro números y agrega la cuarta luz (pin D11).',
      preguntas: [
        ['¿Qué pasa si el segundo número es incorrecto?', ['Hay que empezar de nuevo', 'Se abre igual', 'Se apaga el Nano'], 'paso vuelve a 0.'],
        ['¿Para qué sirve el capacitor?', ['Para que la lectura de la perilla no tiemble', 'Para que suene', 'Para dar luz'], 'Filtra los cambios bruscos.'],
        ['¿Cuántas claves distintas hay con 3 números del 0 al 9?', ['1000', '30', '27'], '10 × 10 × 10.'],
      ],
    }),
  clase('copol7-p06-ventilador-de-tres-velocidades', 'Proyecto 6 · Ventilador de tres velocidades',
    'Dos botones suben y bajan la velocidad del ventilador (apagado, baja, media y alta). Las luces y la pantalla muestran el nivel.',
    ['Controlar un motor con transistor y PWM.', 'Programar niveles con una lista de valores.'],
    {
      reto: 'Vas a instalar el ventilador de la casa, con botones para subir y bajar la velocidad.',
      paraQue: 'Es la etapa de potencia del proyecto final: el Nano da la orden y el transistor mueve el motor con las pilas.',
      duracion: '2 clases de 40 minutos',
      piezas: [NANO, OLED, VENT, TRANS, DIO, R_BASE, DOS_BOT, LUCES(3), AAA6, PROTO400, JUMP, IDE],
      conex: c6,
      pasos: [
        P_NANO, RIELES, P_OLED(c6), P_VENT(c6), P_BOTONES(c6), P_TRES(c6), SUBIR,
      ],
      programa: `/*
  Proyecto 6: ventilador de tres velocidades
  7mo EGB - Arduino Nano + transistor
*/
${K_OLED}
const int SUBE = 3, BAJA = 4, VENTILADOR = 9;
const int LUCES[3] = {5, 6, 10};
const int FUERZA[4] = {0, 130, 190, 255};    // apagado, baja, media, alta
int nivel = 0;
bool antesS = HIGH, antesB = HIGH;

void setup() {
  pinMode(SUBE, INPUT_PULLUP);
  pinMode(BAJA, INPUT_PULLUP);
  pinMode(VENTILADOR, OUTPUT);
  for (int i = 0; i < 3; i++) pinMode(LUCES[i], OUTPUT);
${K_OLED_SETUP}}

void loop() {
  bool s = digitalRead(SUBE), b = digitalRead(BAJA);
  if (antesS == HIGH && s == LOW && nivel < 3) nivel++;
  if (antesB == HIGH && b == LOW && nivel > 0) nivel--;
  antesS = s;
  antesB = b;

  analogWrite(VENTILADOR, FUERZA[nivel]);
  for (int i = 0; i < 3; i++) digitalWrite(LUCES[i], i < nivel);

  titulo(F("Ventilador"));
  oled.setTextSize(2);
  if (nivel == 0) oled.print(F("Apagado"));
  else { oled.print(F("Nivel ")); oled.print(nivel); }
  oled.display();
  delay(40);
}
`,
      codigo: [
        ['Los cuatro niveles', 'La lista guarda la fuerza PWM de cada nivel.', 'const int FUERZA[4] = {0, 130, 190, 255};'],
        ['Subir sin pasarse', 'Solo sube si aún no llegó al nivel 3.', 'if (antesS == HIGH && s == LOW && nivel < 3) nivel++;'],
        ['Luces de nivel', 'Se encienden tantas luces como el nivel.', 'digitalWrite(LUCES[i], i < nivel);']],
      debePasar: ['El botón A sube y el botón B baja la velocidad, entre apagado y nivel 3.', 'Se encienden tantas luces como el nivel, y la pantalla lo escribe.', 'El transistor no se calienta.'],
      fallas: [['En nivel 1 el motor solo zumba', 'Sube 130 a 150 en la lista FUERZA.'], ['El motor no gira en ningún nivel', 'Revisa que el negro de las pilas esté unido a la línea azul y el orden de las patas del transistor.'], F_CAL, F_OLED, F_SUBIR],
      demuestra: 'Agrega un modo «brisa»: manteniendo los dos botones, el ventilador sube y baja solo, despacio.',
      preguntas: [
        ['¿Por qué el motor no se conecta directo al pin?', ['Porque el pin no da corriente suficiente', 'Porque giraría al revés', 'Por el color del cable'], 'El transistor hace de interruptor de potencia.'],
        ['¿Para qué sirve el diodo?', ['Protege al transistor cuando el motor se apaga', 'Da luz', 'Mide la velocidad'], 'El motor devuelve un golpe de electricidad.'],
        ['¿Qué pasa si no se unen las tierras?', ['El transistor no recibe bien la orden', 'Nada', 'Va más rápido'], 'Pilas y Nano necesitan un GND común.'],
      ],
    }),
  clase('copol7-p07-interruptor-domotico-con-rele', 'Proyecto 7 · Interruptor domótico con relé',
    'El Nano maneja un relé que enciende el ventilador con sus propias pilas. Un botón lo prende y apaga; el otro lo enciende diez segundos con cuenta regresiva.',
    ['Controlar un relé desde el Arduino.', 'Programar un temporizador con cuenta regresiva.'],
    {
      reto: 'Vas a construir un interruptor inteligente: se prende con un botón o por tiempo, y la pantalla muestra cuánto falta.',
      paraQue: 'Así funcionan los enchufes inteligentes: un relé, un controlador y un programa que decide cuándo conectar.',
      piezas: [NANO, OLED, RELE, VENT, DOS_BOT, AAA6, PROTO400, JUMP, IDE],
      conex: c7,
      pasos: [
        P_NANO, RIELES, P_OLED(c7), P_RELE(c7),
        ['Arma el circuito del ventilador', 'Rojo de las pilas AAA al tornillo COM del relé. Del tornillo NO, un cable a un borne del motor. El otro borne, al negro de las pilas.', 'Este circuito no toca al Nano: el relé los mantiene separados.'],
        P_BOTONES(c7), SUBIR,
      ],
      programa: `/*
  Proyecto 7: interruptor domotico con rele
  7mo EGB - Arduino Nano
*/
${K_OLED}${K_RELE}
const int BOTON = 3, TEMPORIZADOR = 4;
const unsigned long TIEMPO = 10000;  // 10 segundos
bool encendido = false;
bool antes = HIGH;
unsigned long apagarEn = 0;          // 0 = sin temporizador

void setup() {
  pinMode(RELE, OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(TEMPORIZADOR, INPUT_PULLUP);
  rele(false);
${K_OLED_SETUP}}

void loop() {
  bool ahora = digitalRead(BOTON);
  if (antes == HIGH && ahora == LOW) { encendido = !encendido; apagarEn = 0; }
  antes = ahora;
  if (digitalRead(TEMPORIZADOR) == LOW) { encendido = true; apagarEn = millis() + TIEMPO; }
  if (apagarEn != 0 && millis() >= apagarEn) { encendido = false; apagarEn = 0; }
  rele(encendido);

  titulo(F("Interruptor"));
  oled.setTextSize(2);
  if (!encendido) oled.print(F("Apagado"));
  else if (apagarEn == 0) oled.print(F("Encendido"));
  else { oled.print((apagarEn - millis()) / 1000 + 1); oled.print(F(" s")); }
  oled.display();
  delay(40);
}
`,
      codigo: [E_RELE,
        ['El temporizador', 'Se anota a qué hora del reloj interno debe apagarse.', 'apagarEn = millis() + TIEMPO;'],
        ['La cuenta regresiva', 'Lo que falta, en segundos.', '(apagarEn - millis()) / 1000 + 1']],
      debePasar: ['El botón A enciende y apaga el ventilador, con el clic del relé.', 'El botón B lo enciende 10 segundos y la pantalla cuenta hacia atrás.', 'Al llegar a cero se apaga solo.'],
      fallas: [F_RELE, ['Hay clic pero el ventilador no gira', 'Revisa los tornillos COM y NO y las pilas.'], F_OLED, F_SUBIR],
      demuestra: 'Cambia el tiempo a 30 segundos y haz que el botón B, presionado otra vez, sume 10 segundos más.',
      preguntas: [
        ['¿Qué ventaja da el relé frente al transistor?', ['Separa por completo el circuito del aparato', 'Regula la velocidad', 'Es más silencioso'], 'Por eso se usa para aparatos grandes.'],
        ['¿Puede el relé regular la velocidad?', ['No: solo conecta o desconecta', 'Sí', 'Solo de noche'], 'Para regular se usa transistor y PWM.'],
        ['¿Qué guarda «apagarEn»?', ['El momento en que debe apagarse', 'La velocidad', 'La temperatura'], 'Se compara con millis().'],
      ],
    }),
  clase('copol7-diseno-3d-de-la-maqueta', 'Diseño 3D: la maqueta de la casa inteligente',
    'En el Laboratorio CAD 3D de ChaskiBots se diseña la maqueta: habitaciones, medidas y el lugar de cada sensor, luz y aparato.',
    ['Planificar un proyecto con un modelo 3D antes de construir.', 'Decidir la ubicación de sensores y actuadores con criterio.'],
    {
      reto: 'Vas a diseñar en 3D la casa que construirás: dónde va cada habitación, cada luz y cada sensor.',
      paraQue: 'Diseñar antes de cortar evita desperdiciar material y permite detectar problemas, como un cable que no alcanza.',
      piezas: [COMPU, PLATAFORMA, { nombre: 'Laboratorio CAD 3D', paraQue: 'Herramienta de diseño en tres dimensiones de la plataforma.' }, { nombre: 'Regla y cuaderno', paraQue: 'Para medir las piezas reales y hacer el boceto.' }],
      pasos: [
        ['Boceto en papel', 'Dibuja la planta de la casa: sala, cocina, dormitorio y jardín. Anota medidas (por ejemplo, base de 30 × 20 cm).'],
        ['Mide tus piezas', 'Mide la protoboard, la pantalla y el ventilador: la maqueta debe tener espacio para ellas.'],
        ['Abre el laboratorio', 'Plataforma → Simuladores → Laboratorio CAD 3D → constructor paramétrico.'],
        ['Levanta la casa', 'Crea la base y las paredes con las medidas de tu boceto. Deja una pared abierta para ver el interior.'],
        ['Ubica los componentes', 'Marca con bloques de colores: una luz por habitación, el ventilador, la pantalla junto a la puerta y el sensor de suelo en el jardín.', 'La central (Nano y protoboards) va debajo o detrás, donde lleguen todos los cables.'],
        ['Guarda y captura', 'Guarda el diseño y haz una captura de pantalla para tu informe de Word.'],
      ],
      debePasar: ['El modelo tiene cuatro espacios y medidas reales.', 'Cada sensor y cada salida tiene un lugar marcado y una razón.'],
      fallas: [['Las piezas no caben', 'Aumenta la base o reorganiza las habitaciones antes de construir.'], F_CUENTA, F_GUARDAR],
      demuestra: 'Explica a tu equipo por qué pusiste el sensor de temperatura lejos del ventilador (o cerca) y qué pasaría si fuera al revés.',
      preguntas: [
        ['¿Por qué diseñar antes de construir?', ['Para detectar problemas sin gastar material', 'Para tardar más', 'Porque es obligatorio'], 'Corregir un modelo es gratis.'],
        ['¿Dónde conviene la central con el Nano?', ['Donde lleguen todos los cables', 'En el techo', 'Fuera de la maqueta, lejos'], 'Cables cortos, menos fallas.'],
        ['¿Por qué medir las piezas reales?', ['Para que la maqueta tenga espacio para ellas', 'Para decorarlas', 'No hace falta'], 'El diseño debe corresponder a la realidad.'],
      ],
    }),
]
