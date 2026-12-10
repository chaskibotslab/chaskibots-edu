/** COPOL · 7.º EGB · Proyecto 12 (integrador): la casa inteligente. */
const { clase } = require('./comun.js')
const S = require('./septimo-comun.js')
const { NANO, PROTO400, JUMP, BOT, BUZ, POTE, TRANS, DIO, IDE, RIELES, SUBIR, CAP, AAA6, OLED, DHT, SUELO, RELE, VENT, LUCES, R_BASE,
  C_OLED, C_DHT, C_SUELO, C_POT, C_BOT_A, C_BOT_B, C_BUZ, C_RELE, C_VENT, C_SALA, C_COCINA, C_DORM, C_JARDIN, C_ROJO, de,
  K_OLED, K_OLED_SETUP, K_DHT, K_DHT_SETUP, K_RELE, K_SUELO, E_RELE,
  P_NANO, P_OLED, P_DHT, P_SUELO, P_RELE, P_VENT, F_SUBIR, F_OLED, F_DHT, F_RELE, F_SUELO } = S

const c12 = [...C_OLED, ...C_DHT, ...C_SUELO, ...C_POT, ...C_BOT_A, ...C_BOT_B, ...C_SALA, ...C_COCINA, ...C_DORM, ...C_JARDIN, ...C_ROJO, ...C_RELE, ...C_BUZ, ...C_VENT,
  ['BATERIA 9V', '+', 'VIN'], ['BATERIA 9V', '-', 'GND']]

module.exports = clase('copol7-casa-inteligente', 'Proyecto 12 · Casa inteligente',
  'Una maqueta de casa controlada por un Arduino Nano: climatización automática, riego automático del jardín, luces por escenas, alerta de calor y un panel OLED con tres páginas.',
  ['Integrar sensores, actuadores y pantalla en un sistema domótico.', 'Organizar un programa grande en funciones y probarlo por partes.'],
  {
    reto: 'Vas a construir y programar tu casa inteligente: cuida la temperatura, riega el jardín, maneja las luces y te informa todo en una pantalla.',
    paraQue: 'Es el proyecto que reúne todo el año. La domótica real funciona igual: sensores que miden, un controlador que decide y aparatos que actúan.',
    duracion: '5 clases de 45 minutos',
    piezas: [NANO, { ...PROTO400, nombre: '2 protoboards de 400 puntos' }, OLED, DHT, SUELO, RELE, VENT, TRANS, DIO, R_BASE, CAP, LUCES(5), { ...BOT, nombre: '2 botoneras de 12 mm' }, BUZ, POTE, AAA6,
      { nombre: 'Batería de 9 V con broche', paraQue: 'Energía del Nano para exhibir la casa sin computadora.', cuidado: 'Positivo a VIN, negativo a GND.' },
      { ...JUMP, nombre: 'Cables jumper de 30 cm' },
      { nombre: 'Maqueta de cartón o MDF', paraQue: 'La casa: sala, cocina, dormitorio y jardín, según tu diseño 3D.', cuidado: 'Los cortes los hace el docente.' }, IDE],
    conex: c12,
    pasos: [
      ['Construye la maqueta', 'Según tu diseño 3D: base, paredes y cuatro espacios. Deja un lugar atrás o debajo para las dos protoboards.'],
      ['Central de control', 'En la primera protoboard: el Nano, la pantalla, los dos botones, la perilla y el buzzer.', 'Es el «tablero» de la casa: debe quedar a la vista.'],
      P_NANO, RIELES, P_OLED(c12),
      ['Conecta el panel', 'Botón A en D3, botón B en D4 (la otra pata a la línea azul). Perilla: centro a A1. Buzzer: + a D8.', null, de(c12, 'BOTON A', 'BOTON B', 'POTENCIOMETRO', 'BUZZER')],
      P_DHT(c12), P_SUELO(c12),
      ['Instala las luces', 'Con cables de 30 cm: sala D5, cocina D6, dormitorio D10, jardín D11 y LED rojo de alerta D12. Cada LED con su resistencia a la línea azul.', 'Marca cada cable con cinta y el nombre de la habitación.', de(c12, 'LUZ SALA', 'LUZ COCINA', 'LUZ DORMITORIO', 'LUZ JARDIN', 'LED ROJO')],
      ['Etapa de potencia', 'La segunda protoboard es para el ventilador y el relé. Une con un cable las líneas azules de las dos protoboards, y con otro las rojas.'],
      P_VENT(c12), P_RELE(c12),
      ['Circuito de la bomba', 'Rojo de las pilas AAA al tornillo COM del relé. Del tornillo NO, una resistencia y un LED (la «bomba») hasta el negro de las pilas.'],
      SUBIR,
      ['Prueba por partes', 'Página Clima: baja el objetivo con la perilla y mira el ventilador. Página Jardín: saca el sensor de la tierra. Página Luces: cambia de escena.'],
      ['Modo exhibición', 'Desconecta el USB y conecta la batería de 9 V: positivo a VIN y negativo a GND.', null, de(c12, 'BATERIA 9V')],
    ],
    programa: `/*
  Proyecto 12: casa inteligente
  7mo EGB - Arduino Nano
  Paginas: Clima, Jardin y Luces. Boton A cambia de pagina; boton B hace la accion de esa pagina.
*/
${K_OLED}${K_DHT}${K_RELE}${K_SUELO}
const int PERILLA = A1, BOTON_PAGINA = 3, BOTON_ACCION = 4, BUZZER = 8, VENTILADOR = 9, ROJO = 12;
const int LUCES[4] = {5, 6, 10, 11};        // sala, cocina, dormitorio, jardin
const int SECO = 35, MOJADO = 55;
const float CALOR = 32.0;                   // alerta de calor

int pagina = 0, escena = 0, objetivo = 24, fuerza = 0, suelo = 50;
bool climaAutomatico = true, regando = false;
bool antesP = HIGH, antesA = HIGH;
float temperatura = 0;
unsigned long ultimaLectura = 0, riegoManualHasta = 0, ultimoAviso = 0;

void leerSensores() {
  if (ultimaLectura != 0 && millis() - ultimaLectura < 2000) return;
  ultimaLectura = millis();
  float t = clima.readTemperature();
  if (!isnan(t)) temperatura = t;
  suelo = humedadSuelo();
}

void leerBotones() {
  bool p = digitalRead(BOTON_PAGINA), a = digitalRead(BOTON_ACCION);
  if (antesP == HIGH && p == LOW) { pagina = (pagina + 1) % 3; tone(BUZZER, 1500, 40); }
  if (antesA == HIGH && a == LOW) {
    if (pagina == 0) climaAutomatico = !climaAutomatico;
    if (pagina == 1) riegoManualHasta = millis() + 3000;
    if (pagina == 2) escena = (escena + 1) % 3;
    tone(BUZZER, 1000, 40);
  }
  antesP = p;
  antesA = a;
}

void controlarClima() {
  objetivo = map(analogRead(PERILLA), 0, 1023, 18, 32);
  fuerza = 0;
  if (climaAutomatico && temperatura > objetivo) fuerza = constrain(140 + (temperatura - objetivo) * 40, 140, 255);
  analogWrite(VENTILADOR, fuerza);
}

void controlarRiego() {
  if (suelo < SECO) regando = true;
  if (suelo > MOJADO) regando = false;
  rele(regando || millis() < riegoManualHasta);
}

void controlarLuces() {                     // escena 0: apagadas, 1: todas, 2: noche
  analogWrite(LUCES[0], escena == 1 ? 255 : 0);
  analogWrite(LUCES[1], escena == 1 ? 255 : 0);
  analogWrite(LUCES[2], escena == 1 ? 255 : (escena == 2 ? 40 : 0));   // dormitorio tenue de noche
  digitalWrite(LUCES[3], escena != 0);                                 // jardin encendido de noche
}

void alertas() {
  bool calor = temperatura > CALOR;
  digitalWrite(ROJO, calor);
  if (calor && millis() - ultimoAviso > 2000) { ultimoAviso = millis(); tone(BUZZER, 1800, 200); }
}

void mostrar() {
  if (pagina == 0) {
    titulo(F("1/3 Clima"));
    oled.setTextSize(2);
    oled.print(temperatura, 1); oled.print(F(" C"));
    oled.setTextSize(1);
    oled.setCursor(0, 42);
    oled.print(F("Objetivo ")); oled.print(objetivo);
    oled.print(climaAutomatico ? F(" C  AUTO") : F(" C  APAGADO"));
    oled.setCursor(0, 54);
    oled.print(F("Ventilador ")); oled.print(fuerza * 100L / 255); oled.print(F(" %"));
  } else if (pagina == 1) {
    titulo(F("2/3 Jardin"));
    oled.setTextSize(2);
    oled.print(suelo); oled.println(F(" %"));
    if (regando || millis() < riegoManualHasta) oled.print(F("Regando"));
    else oled.print(F("En espera"));
  } else {
    titulo(F("3/3 Luces"));
    oled.setTextSize(2);
    if (escena == 0) oled.print(F("Apagadas"));
    if (escena == 1) oled.print(F("Todas"));
    if (escena == 2) oled.print(F("Noche"));
  }
  oled.display();
}

void setup() {
  pinMode(BOTON_PAGINA, INPUT_PULLUP);
  pinMode(BOTON_ACCION, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  pinMode(VENTILADOR, OUTPUT);
  pinMode(ROJO, OUTPUT);
  pinMode(RELE, OUTPUT);
  for (int i = 0; i < 4; i++) pinMode(LUCES[i], OUTPUT);
  rele(false);
${K_OLED_SETUP}${K_DHT_SETUP}}

void loop() {
  leerSensores();
  leerBotones();
  controlarClima();
  controlarRiego();
  controlarLuces();
  alertas();
  mostrar();
  delay(30);
}
`,
    codigo: [
      ['Un programa en funciones', 'El ciclo principal solo llama a siete funciones, cada una con un trabajo. Así se puede probar y corregir una parte sin tocar las demás.', 'leerSensores();\nleerBotones();\ncontrolarClima();'],
      ['Un botón, tres acciones', 'El botón B hace algo distinto según la página: modo del clima, riego manual o cambio de escena.', 'if (pagina == 2) escena = (escena + 1) % 3;'],
      ['Escenas de luz', 'Una escena es un conjunto de luces con un nombre: «Noche» deja el dormitorio tenue y el jardín encendido.', 'analogWrite(LUCES[2], escena == 1 ? 255 : (escena == 2 ? 40 : 0));'],
      E_RELE],
    debePasar: [
      'El botón A recorre las páginas Clima, Jardín y Luces.',
      'Clima: con el objetivo por debajo de la temperatura, el ventilador gira; el botón B apaga o activa el modo automático.',
      'Jardín: con la tierra seca, el relé enciende la bomba; el botón B riega tres segundos.',
      'Luces: el botón B pasa por las escenas Apagadas, Todas y Noche.',
      'Sobre 32 grados se enciende el LED rojo y suena la alerta. Con la batería de 9 V funciona sin computadora.',
    ],
    fallas: [
      F_OLED, F_DHT, F_SUELO, F_RELE,
      ['El Nano se reinicia cuando arranca el ventilador', 'El motor debe usar las pilas AAA y no el pin 5V. Revisa el capacitor junto al motor.'],
      ['Una luz no enciende', 'Sigue su cable desde la habitación hasta el pin y revisa que el LED no esté al revés.'],
      ['Algo se calienta', 'Desconecta la batería y las pilas, y avisa a tu docente.'],
      F_SUBIR,
    ],
    demuestra: 'Presenta tu casa con las diapositivas del Parcial 1 y completa las conclusiones de tu informe. Luego agrega una mejora propia: por ejemplo, una cuarta escena «Fiesta» o un aviso cuando falte regar.',
    preguntas: [
      ['¿Cuáles son las tres partes de un sistema domótico?', ['Sensores, controlador y actuadores', 'Pilas, cables y cinta', 'Pantalla, teclado y ratón'], 'Medir, decidir y actuar.'],
      ['¿Por qué dividir el programa en funciones?', ['Para probar y corregir cada parte por separado', 'Para que sea más largo', 'Porque el Nano lo exige'], 'Cada función tiene un solo trabajo.'],
      ['¿Qué aparato usa el relé y cuál el transistor?', ['Relé: la bomba. Transistor: el ventilador', 'Los dos, la pantalla', 'Relé: las luces. Transistor: el buzzer'], 'El relé conecta o desconecta; el transistor además regula.'],
      ['¿Por qué el ventilador y la bomba usan pilas aparte?', ['Porque piden más corriente de la que entrega el Nano', 'Por el color', 'Para pesar más'], 'El Nano solo da las órdenes.'],
    ],
  })
