/** COPOL · 7.º EGB · Parcial 4 (primera parte): proyectos 8 al 11 de la casa inteligente. */
const { clase } = require('./comun.js')
const S = require('./septimo-comun.js')
const { NANO, PROTO400, JUMP, BOT, BUZ, POTE, TRANS, DIO, IDE, RIELES, SUBIR, F_CAL, CAP, AAA6, OLED, DHT, SUELO, RELE, VENT, LUCES, R_BASE,
  C_OLED, C_DHT, C_SUELO, C_POT, C_BOT_A, C_BOT_B, C_BUZ, C_RELE, C_VENT, C_SALA, C_COCINA, C_JARDIN, C_ROJO, de,
  K_OLED, K_OLED_SETUP, K_DHT, K_DHT_SETUP, K_RELE, K_SUELO, E_OLED, E_DHT, E_RELE, E_SUELO,
  P_NANO, P_OLED, P_DHT, P_SUELO, P_RELE, P_VENT, F_SUBIR, F_OLED, F_DHT, F_RELE, F_SUELO } = S

const DOS_BOT = { ...BOT, nombre: '2 botoneras de 12 mm' }
const BOMBA = { nombre: 'LED con resistencia de 220 Ω (la «bomba»)', paraQue: 'Representa la bomba de agua: se enciende cuando el relé conecta.', cuidado: 'Si tu docente tiene una mini bomba de 6 V, va en su lugar.' }
const P_BOMBA = ['Arma el circuito de la bomba', 'Rojo de las pilas AAA al tornillo COM del relé. Del tornillo NO, una resistencia de 220 Ω y luego la pata larga de un LED; su pata corta, al negro de las pilas.', 'Ese LED representa la bomba de agua.']
const P_BOTONES = c => ['Conecta los botones', 'Botón A en D3 y botón B en D4; la otra pata de cada uno a la línea azul.', null, de(c, 'BOTON A', 'BOTON B')]
const c8 = [...C_OLED, ...C_DHT, ...C_VENT, ...C_POT]
const c9 = [...C_OLED, ...C_SUELO, ...C_RELE, ...C_JARDIN, ...C_BOT_A]
const c10 = [...C_OLED, ...C_RELE, ...C_BOT_A, ...C_BOT_B, ...C_JARDIN, ...C_ROJO, ...C_BUZ]
const c11 = [...C_OLED, ...C_DHT, ...C_SUELO, ...C_SALA, ...C_COCINA, ...C_BOT_A, ...C_BOT_B, ...C_BUZ]

module.exports = [
  clase('copol7-p08-climatizacion-automatica', 'Proyecto 8 · Climatización automática',
    'La perilla fija la temperatura deseada. Si la casa está más caliente, el ventilador se enciende solo y gira más rápido cuanto más calor hace.',
    ['Programar un control automático con un valor objetivo.', 'Hacer que la respuesta sea proporcional a la diferencia.'],
    {
      reto: 'Vas a construir el aire acondicionado de tu casa: tú eliges la temperatura y el ventilador hace el resto.',
      paraQue: 'Así trabajan los termostatos: comparan lo que hay con lo que se quiere y actúan según la diferencia.',
      duracion: '2 clases de 40 minutos',
      piezas: [NANO, OLED, DHT, VENT, TRANS, DIO, R_BASE, CAP, POTE, AAA6, PROTO400, JUMP, IDE],
      conex: c8,
      pasos: [
        P_NANO, RIELES, P_OLED(c8), P_DHT(c8), P_VENT(c8),
        ['Agrega el capacitor', 'En paralelo con el motor, con la franja (–) hacia el colector del transistor.', 'Reduce el ruido eléctrico del motor, que puede alterar la pantalla.'],
        ['Conecta la perilla', 'Orillas a las líneas roja y azul; centro a A1.', null, de(c8, 'POTENCIOMETRO')],
        SUBIR,
        ['Prueba', 'Gira la perilla hasta un objetivo menor que la temperatura actual: el ventilador arranca. Súbelo: se detiene.'],
      ],
      programa: `/*
  Proyecto 8: climatizacion automatica
  7mo EGB - Arduino Nano + transistor
*/
${K_OLED}${K_DHT}
const int PERILLA = A1, VENTILADOR = 9;
float temperatura = 0;
unsigned long ultimaLectura = 0;

void setup() {
  pinMode(VENTILADOR, OUTPUT);
${K_OLED_SETUP}${K_DHT_SETUP}}

void loop() {
  if (ultimaLectura == 0 || millis() - ultimaLectura > 2000) {
    ultimaLectura = millis();
    float t = clima.readTemperature();
    if (!isnan(t)) temperatura = t;
  }
  int objetivo = map(analogRead(PERILLA), 0, 1023, 18, 32);

  int fuerza = 0;
  if (temperatura > objetivo) {
    fuerza = constrain(140 + (temperatura - objetivo) * 40, 140, 255);   // mas calor, mas fuerza
  }
  analogWrite(VENTILADOR, fuerza);

  titulo(F("Climatizacion"));
  oled.setTextSize(2);
  oled.print(temperatura, 1);
  oled.print(F(" C"));
  oled.setTextSize(1);
  oled.setCursor(0, 42);
  oled.print(F("Objetivo: "));
  oled.print(objetivo);
  oled.print(F(" C"));
  oled.setCursor(0, 54);
  oled.print(F("Ventilador: "));
  oled.print(fuerza * 100L / 255);
  oled.print(F(" %"));
  oled.display();
  delay(50);
}
`,
      codigo: [
        ['El objetivo', 'La perilla elige una temperatura entre 18 y 32 grados.', 'int objetivo = map(analogRead(PERILLA), 0, 1023, 18, 32);'],
        ['Respuesta proporcional', 'Por cada grado de más, 40 puntos más de fuerza, sin pasar de 255.', 'fuerza = constrain(140 + (temperatura - objetivo) * 40, 140, 255);'],
        E_DHT],
      debePasar: ['La pantalla muestra temperatura, objetivo y porcentaje del ventilador.', 'Con el objetivo por debajo de la temperatura, el ventilador gira; cuanto mayor la diferencia, más rápido.', 'Con el objetivo por encima, se detiene.'],
      fallas: [F_DHT, ['El ventilador solo zumba', 'Sube el 140 del programa a 160.'], ['La pantalla parpadea cuando arranca el motor', 'Revisa el capacitor y que el motor use las pilas AAA, no el Nano.'], F_CAL, F_SUBIR],
      demuestra: 'Calienta el sensor con los dedos y anota a qué temperatura llega el ventilador al 100 %.',
      preguntas: [
        ['¿Qué compara un termostato?', ['La temperatura actual con la deseada', 'La hora con la fecha', 'Dos sensores de luz'], 'Y actúa según la diferencia.'],
        ['¿Qué significa «proporcional»?', ['A mayor diferencia, mayor respuesta', 'Siempre al máximo', 'Siempre apagado'], 'Un ajuste suave gasta menos.'],
        ['¿Para qué sirve constrain?', ['Para mantener la fuerza entre 140 y 255', 'Para medir', 'Para esperar'], 'Evita valores fuera de rango.'],
      ],
    }),
  clase('copol7-p09-riego-automatico', 'Proyecto 9 · Riego automático',
    'Cuando la tierra está seca, el relé enciende la bomba hasta que la humedad sube. Un botón permite regar a mano durante tres segundos.',
    ['Automatizar una acción con un sensor y un relé.', 'Usar dos umbrales para evitar que el relé encienda y apague sin parar.'],
    {
      reto: 'Vas a construir el sistema de riego del jardín: riega solo cuando la planta lo necesita.',
      paraQue: 'El riego automático se usa en invernaderos y cultivos de todo el país. Ahorra agua y trabajo.',
      duracion: '2 clases de 40 minutos',
      piezas: [NANO, OLED, SUELO, RELE, BOMBA, LUCES(1), BOT, AAA6, PROTO400, JUMP, IDE],
      conex: c9,
      pasos: [
        P_NANO, RIELES, P_OLED(c9), P_SUELO(c9), P_RELE(c9), P_BOMBA,
        ['Conecta la luz y el botón', 'Luz verde del jardín en D11. Botón A entre D3 y la línea azul.', null, de(c9, 'LUZ JARDIN', 'BOTON A')],
        SUBIR,
        ['Prueba con tierra', 'Sensor al aire: la bomba se enciende. Sensor en tierra mojada: se apaga.'],
      ],
      programa: `/*
  Proyecto 9: riego automatico
  7mo EGB - Arduino Nano + rele
*/
${K_OLED}${K_RELE}${K_SUELO}
const int BOTON = 3, VERDE = 11;
const int SECO = 35, MOJADO = 55;    // empieza a regar bajo 35 % y se detiene sobre 55 %
bool regando = false;
unsigned long manualHasta = 0;

void setup() {
  pinMode(RELE, OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(VERDE, OUTPUT);
  rele(false);
${K_OLED_SETUP}}

void loop() {
  int h = humedadSuelo();
  if (h < SECO) regando = true;
  if (h > MOJADO) regando = false;
  if (digitalRead(BOTON) == LOW) manualHasta = millis() + 3000;    // riego manual de 3 segundos

  bool bomba = regando || millis() < manualHasta;
  rele(bomba);
  digitalWrite(VERDE, !bomba);

  titulo(F("Riego"));
  oled.setTextSize(2);
  oled.print(h);
  oled.println(F(" %"));
  if (bomba) oled.print(F("Regando"));
  else oled.print(F("En espera"));
  oled.display();
  delay(100);
}
`,
      codigo: [E_SUELO, E_RELE,
        ['Dos umbrales', 'Empieza a regar bajo 35 % y no se detiene hasta pasar de 55 %. Con un solo número, el relé encendería y apagaría sin parar.', 'if (h < SECO) regando = true;\nif (h > MOJADO) regando = false;']],
      debePasar: ['Con tierra seca, el relé hace clic y la «bomba» se enciende.', 'Al mojar la tierra por encima de 55 %, se apaga y se enciende la luz verde.', 'El botón riega tres segundos aunque la tierra esté húmeda.'],
      fallas: [F_SUELO, F_RELE, ['El relé hace clic muchas veces seguidas', 'Separa más los dos umbrales: por ejemplo 30 y 60.'], F_OLED, F_SUBIR],
      demuestra: 'Agrega un límite de seguridad: si la bomba lleva 10 segundos encendida, se detiene y la pantalla avisa «Revisar tanque».',
      preguntas: [
        ['¿Por qué dos umbrales y no uno?', ['Para que el relé no encienda y apague sin parar', 'Para gastar más agua', 'Por adorno'], 'Se llama histéresis.'],
        ['¿Qué hace el relé aquí?', ['Conecta la bomba a sus pilas', 'Mide la humedad', 'Muestra el texto'], 'El Nano no puede alimentar una bomba.'],
        ['¿Para qué sirve el riego manual?', ['Para regar cuando la persona lo decide', 'Para apagar el sensor', 'Para nada'], 'Lo automático no debe quitar el control.'],
      ],
    }),
  clase('copol7-p10-cerradura-con-clave', 'Proyecto 10 · Cerradura con clave',
    'La puerta se abre con una clave de cuatro pulsaciones en dos botones. El relé hace de cerradura; tres errores disparan la alarma.',
    ['Comprobar una secuencia de entradas.', 'Programar una respuesta de seguridad ante errores repetidos.'],
    {
      reto: 'Vas a ponerle cerradura electrónica a tu casa: solo abre quien conoce la clave, y avisa si alguien intenta adivinarla.',
      paraQue: 'Las cerraduras electrónicas y las cajas de seguridad funcionan así: una clave, un contador de errores y un relé.',
      piezas: [NANO, OLED, RELE, DOS_BOT, LUCES(2), BUZ, PROTO400, JUMP, IDE],
      conex: c10,
      pasos: [
        P_NANO, RIELES, P_OLED(c10), P_RELE(c10), P_BOTONES(c10),
        ['Conecta las luces y el buzzer', 'Luz verde en D11, LED rojo en D12 y buzzer en D8.', null, de(c10, 'LUZ JARDIN', 'LED ROJO', 'BUZZER')],
        SUBIR,
        ['Prueba la clave', 'La clave inicial es A, B, B, A. Luego equivócate tres veces a propósito.'],
      ],
      programa: `/*
  Proyecto 10: cerradura con clave
  7mo EGB - Arduino Nano + rele
*/
${K_OLED}${K_RELE}
const int BOTON_A = 3, BOTON_B = 4, BUZZER = 8, VERDE = 11, ROJO = 12;
const int CLAVE[4] = {1, 2, 2, 1};   // 1 = boton A, 2 = boton B
int paso = 0, fallos = 0;
bool antesA = HIGH, antesB = HIGH;

void mensaje(const __FlashStringHelper* texto) {
  titulo(F("Cerradura"));
  oled.setTextSize(2);
  oled.print(texto);
  oled.display();
}

void abrir() {
  rele(true);
  digitalWrite(VERDE, HIGH);
  mensaje(F("Abierta"));
  tone(BUZZER, 1500, 200);
  delay(4000);
  rele(false);
  digitalWrite(VERDE, LOW);
  paso = 0;
  fallos = 0;
}

void alarma() {
  mensaje(F("ALARMA"));
  for (int i = 0; i < 10; i++) {
    digitalWrite(ROJO, HIGH); tone(BUZZER, 1800, 150); delay(200);
    digitalWrite(ROJO, LOW); delay(200);
  }
  fallos = 0;
}

void tecla(int cual) {
  tone(BUZZER, 1200, 50);
  if (cual == CLAVE[paso]) {
    paso++;
    if (paso == 4) abrir();
  } else {
    paso = 0;
    fallos++;
    mensaje(F("Error"));
    tone(BUZZER, 300, 400);
    delay(800);
    if (fallos == 3) alarma();
  }
}

void setup() {
  pinMode(RELE, OUTPUT);
  pinMode(BOTON_A, INPUT_PULLUP);
  pinMode(BOTON_B, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(ROJO, OUTPUT);
  rele(false);
${K_OLED_SETUP}}

void loop() {
  bool a = digitalRead(BOTON_A), b = digitalRead(BOTON_B);
  if (antesA == HIGH && a == LOW) tecla(1);
  if (antesB == HIGH && b == LOW) tecla(2);
  antesA = a;
  antesB = b;

  titulo(F("Cerradura"));
  oled.setTextSize(2);
  for (int i = 0; i < paso; i++) oled.print('*');
  oled.display();
  delay(30);
}
`,
      codigo: [
        ['La clave', 'Cuatro pulsaciones: 1 es el botón A y 2 es el botón B.', 'const int CLAVE[4] = {1, 2, 2, 1};'],
        ['Contar los errores', 'Cada error suma uno; al tercero se dispara la alarma.', 'fallos++;\nif (fallos == 3) alarma();'],
        E_RELE],
      debePasar: ['Con A, B, B, A el relé hace clic, se enciende la luz verde y la pantalla dice «Abierta» durante 4 segundos.', 'Cada pulsación correcta suma un asterisco.', 'Tres errores disparan la alarma con luz roja y sonido.'],
      fallas: [['Una pulsación cuenta doble', 'Sube el retardo final de 30 a 60.'], F_RELE, F_OLED, F_SUBIR],
      demuestra: 'Cambia la clave por una de seis pulsaciones y calcula cuántas claves distintas existen.',
      preguntas: [
        ['¿Cuántas claves hay con 4 pulsaciones de 2 botones?', ['16', '8', '4'], '2 × 2 × 2 × 2.'],
        ['¿Para qué contar los errores?', ['Para detectar a quien intenta adivinar', 'Para ahorrar pila', 'Para abrir más rápido'], 'Sin límite, bastaría probar todas.'],
        ['¿Por qué se muestran asteriscos?', ['Para no revelar la clave en la pantalla', 'Porque es más bonito', 'Por error'], 'Igual que al escribir una contraseña.'],
      ],
    }),
  clase('copol7-p11-panel-domotico', 'Proyecto 11 · Panel domótico',
    'Un panel con tres páginas (clima, jardín y luces) que se recorren con un botón; el otro enciende las luces. Avisa si la planta necesita agua.',
    ['Organizar la información en páginas.', 'Leer varios sensores sin detener el programa.'],
    {
      reto: 'Vas a construir el panel de control de la casa: toda la información en una pantalla, por páginas.',
      paraQue: 'Es el ensayo general del proyecto final: varios sensores, varias salidas y una sola pantalla que lo ordena todo.',
      duracion: '2 clases de 40 minutos',
      piezas: [NANO, OLED, DHT, SUELO, LUCES(2), DOS_BOT, BUZ, PROTO400, JUMP, IDE],
      conex: c11,
      pasos: [
        P_NANO, RIELES, P_OLED(c11), P_DHT(c11), P_SUELO(c11),
        ['Conecta las luces', 'Sala en D5 y cocina en D6, cada una con su resistencia.', null, de(c11, 'LUZ SALA', 'LUZ COCINA')],
        P_BOTONES(c11),
        ['Conecta el buzzer', 'Pata larga a D8.', null, de(c11, 'BUZZER')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 11: panel domotico
  7mo EGB - Arduino Nano
*/
${K_OLED}${K_DHT}${K_SUELO}
const int BOTON_PAGINA = 3, BOTON_LUCES = 4, SALA = 5, COCINA = 6, BUZZER = 8;
int pagina = 0;                      // 0 clima, 1 jardin, 2 luces
bool luces = false;
bool antesP = HIGH, antesL = HIGH;
float temperatura = 0, humedadAire = 0;
int suelo = 0;
unsigned long ultimaLectura = 0;

void setup() {
  pinMode(BOTON_PAGINA, INPUT_PULLUP);
  pinMode(BOTON_LUCES, INPUT_PULLUP);
  pinMode(SALA, OUTPUT);
  pinMode(COCINA, OUTPUT);
  pinMode(BUZZER, OUTPUT);
${K_OLED_SETUP}${K_DHT_SETUP}}

void loop() {
  if (ultimaLectura == 0 || millis() - ultimaLectura > 2000) {
    ultimaLectura = millis();
    float t = clima.readTemperature();
    if (!isnan(t)) { temperatura = t; humedadAire = clima.readHumidity(); }
    suelo = humedadSuelo();
    if (suelo < 35) tone(BUZZER, 700, 80);          // la planta tiene sed
  }

  bool p = digitalRead(BOTON_PAGINA), l = digitalRead(BOTON_LUCES);
  if (antesP == HIGH && p == LOW) { pagina = (pagina + 1) % 3; tone(BUZZER, 1500, 40); }
  if (antesL == HIGH && l == LOW) luces = !luces;
  antesP = p;
  antesL = l;
  digitalWrite(SALA, luces);
  digitalWrite(COCINA, luces);

  if (pagina == 0) {
    titulo(F("1/3 Clima"));
    oled.setTextSize(2);
    oled.print(temperatura, 1); oled.println(F(" C"));
    oled.print(humedadAire, 0); oled.print(F(" %"));
  } else if (pagina == 1) {
    titulo(F("2/3 Jardin"));
    oled.setTextSize(2);
    oled.print(suelo); oled.println(F(" %"));
    if (suelo < 35) oled.print(F("Regar"));
    else oled.print(F("Bien"));
  } else {
    titulo(F("3/3 Luces"));
    oled.setTextSize(2);
    if (luces) oled.print(F("Encendidas"));
    else oled.print(F("Apagadas"));
  }
  oled.display();
  delay(40);
}
`,
      codigo: [
        ['Las páginas', 'Un número dice qué página se muestra; el botón lo hace avanzar y, después de la tercera, vuelve a la primera.', 'pagina = (pagina + 1) % 3;'],
        ['Leer cada dos segundos', 'Los sensores se leen por reloj; así los botones responden al instante.', 'if (millis() - ultimaLectura > 2000)'],
        E_OLED],
      debePasar: ['El botón A recorre las tres páginas.', 'El botón B enciende y apaga las dos luces desde cualquier página.', 'Con el sensor de suelo seco suena un aviso corto cada dos segundos y la página del jardín dice «Regar».'],
      fallas: [F_OLED, F_DHT, F_SUELO, ['Los botones tardan en responder', 'Revisa que no haya ningún delay largo en el programa.'], F_SUBIR],
      demuestra: 'Agrega una cuarta página «Resumen» con los tres datos en letra pequeña.',
      preguntas: [
        ['¿Para qué sirven las páginas?', ['Para mostrar mucha información en una pantalla pequeña', 'Para gastar memoria', 'Para decorar'], 'Como las pantallas de un celular.'],
        ['¿Qué hace «% 3»?', ['Después de la página 2 vuelve a la 0', 'Divide para 3', 'Apaga'], 'Las páginas dan la vuelta.'],
        ['¿Por qué no usar delay(2000) para el sensor?', ['Porque los botones dejarían de responder', 'Porque daña el sensor', 'Porque no existe'], 'delay detiene todo el programa.'],
      ],
    }),
]
