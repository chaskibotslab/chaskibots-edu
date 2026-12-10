/** COPOL · 7.º EGB · Parcial 3 (primera parte): proyectos 1 al 4 de la casa inteligente. */
const { clase } = require('./comun.js')
const S = require('./septimo-comun.js')
const { NANO, PROTO400, JUMP, BOT, BUZ, POTE, IDE, RIELES, SUBIR, F_GND, OLED, DHT, SUELO, LUCES,
  C_OLED, C_DHT, C_SUELO, C_POT, C_BOT_A, C_BOT_B, C_BUZ, C_SALA, C_COCINA, C_JARDIN, C_ROJO, de,
  K_OLED, K_OLED_SETUP, K_DHT, K_DHT_SETUP, K_SUELO, E_OLED, E_DHT, E_SUELO,
  P_NANO, P_OLED, P_DHT, P_SUELO, F_SUBIR, F_OLED, F_DHT, F_SUELO } = S

const DOS_BOT = { ...BOT, nombre: '2 botoneras de 12 mm' }
const BAT = { nombre: 'Batería de 9 V con broche', paraQue: 'Energía para usar el Nano sin computadora.', cuidado: 'Positivo al pin VIN y negativo a GND. Nunca al pin 5V.' }
const c1 = [...C_OLED, ...C_DHT, ...C_ROJO, ...C_BUZ]
const c2 = [...C_OLED, ...C_SALA, ...C_COCINA, ...C_BOT_A, ...C_BOT_B, ...C_BUZ, ...C_POT]
const c3 = [...C_OLED, ...C_DHT, ...C_BOT_A, ...C_BOT_B, ['BATERIA 9V', '+', 'VIN'], ['BATERIA 9V', '-', 'GND']]
const c4 = [...C_OLED, ...C_SUELO, ...C_JARDIN, ...C_ROJO, ...C_BUZ]

module.exports = [
  clase('copol7-p01-estacion-del-clima', 'Proyecto 1 · Estación del clima',
    'La pantalla OLED muestra la temperatura y la humedad de la casa; si hace demasiado calor, se enciende una luz roja y suena un aviso.',
    ['Leer un sensor DHT11.', 'Mostrar datos en una pantalla OLED y dar una alerta con un umbral.'],
    {
      reto: 'Vas a construir el termómetro de tu casa inteligente, con pantalla y aviso de calor.',
      paraQue: 'Medir es el primer paso para automatizar: la casa no puede decidir si no sabe qué temperatura hay.',
      piezas: [NANO, OLED, DHT, LUCES(1), BUZ, PROTO400, JUMP, IDE],
      conex: c1,
      pasos: [
        P_NANO, RIELES, P_OLED(c1), P_DHT(c1),
        ['Conecta la alerta', 'LED rojo: pata larga a D12 y la corta, por la resistencia, a la línea azul. Buzzer: + a D8.', null, de(c1, 'LED ROJO', 'BUZZER')],
        SUBIR,
        ['Prueba el aviso', 'Sostén el sensor entre los dedos o acércale el aliento y mira cómo sube la lectura.'],
      ],
      programa: `/*
  Proyecto 1: estacion del clima
  7mo EGB - Arduino Nano
*/
${K_OLED}${K_DHT}
const int BUZZER = 8, ROJO = 12;
const float LIMITE = 26.0;           // grados para dar la alerta

void setup() {
  pinMode(BUZZER, OUTPUT);
  pinMode(ROJO, OUTPUT);
${K_OLED_SETUP}${K_DHT_SETUP}}

void loop() {
  float t = clima.readTemperature();
  float h = clima.readHumidity();

  titulo(F("Clima de la casa"));
  if (isnan(t)) {
    oled.print(F("Revisa el sensor"));
  } else {
    oled.setTextSize(2);
    oled.print(t, 1);
    oled.println(F(" C"));
    oled.print(h, 0);
    oled.println(F(" %"));
  }
  oled.display();

  bool calor = t > LIMITE;
  digitalWrite(ROJO, calor);
  if (calor) tone(BUZZER, 1200, 150);
  delay(2000);                       // el DHT11 se lee cada 2 segundos
}
`,
      codigo: [E_DHT, E_OLED,
        ['El umbral', 'Si la temperatura pasa del límite, «calor» es verdadero y se enciende la alerta.', 'bool calor = t > LIMITE;']],
      debePasar: ['La pantalla muestra la temperatura en grados y la humedad en porcentaje.', 'Al pasar de 26 grados se enciende el LED rojo y suena un pitido cada dos segundos.'],
      fallas: [F_OLED, F_DHT, ['Nunca da la alerta', 'Baja el límite a un grado más que la temperatura del aula para probar.'], F_SUBIR],
      demuestra: 'Agrega un segundo aviso: si la humedad pasa de 70 %, la pantalla escribe «Aire húmedo».',
      preguntas: [
        ['¿Qué mide el DHT11?', ['Temperatura y humedad del aire', 'Distancia', 'Luz'], 'Dos datos con un solo sensor.'],
        ['¿Por qué se espera 2 segundos?', ['Porque el sensor necesita ese tiempo entre lecturas', 'Para ahorrar pila', 'Por el buzzer'], 'Es un sensor lento.'],
        ['¿Qué hace oled.display()?', ['Muestra en la pantalla todo lo que se preparó', 'Borra', 'Apaga'], 'Sin esa línea no se ve nada.'],
      ],
    }),
  clase('copol7-p02-luces-regulables-y-timbre', 'Proyecto 2 · Luces regulables y timbre',
    'Un botón elige la habitación (sala o cocina), la perilla regula su brillo y otro botón toca el timbre. La pantalla muestra habitación y porcentaje.',
    ['Controlar el brillo de varias luces con PWM.', 'Guardar un valor por habitación en una lista.'],
    {
      reto: 'Vas a instalar las luces de la sala y la cocina con regulador, y el timbre de la puerta.',
      paraQue: 'Regular la luz en vez de solo prenderla ahorra energía. Y guardar un valor por habitación es tu primera «memoria» de la casa.',
      piezas: [NANO, OLED, LUCES(2), DOS_BOT, BUZ, POTE, PROTO400, JUMP, IDE],
      conex: c2,
      pasos: [
        P_NANO, RIELES, P_OLED(c2),
        ['Conecta las dos luces', 'Sala en D5 y cocina en D6, cada una con su resistencia a la línea azul.', null, de(c2, 'LUZ SALA', 'LUZ COCINA')],
        ['Conecta los botones y el timbre', 'Botón A en D3, botón B en D4 (la otra pata a la línea azul). Buzzer: + a D8.', null, de(c2, 'BOTON A', 'BOTON B', 'BUZZER')],
        ['Conecta la perilla', 'Orillas a las líneas roja y azul; centro a A1.', null, de(c2, 'POTENCIOMETRO')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 2: luces regulables y timbre
  7mo EGB - Arduino Nano
*/
${K_OLED}
const int BOTON_HABITACION = 3, TIMBRE = 4, SALA = 5, COCINA = 6, BUZZER = 8, PERILLA = A1;
int brillo[2] = {0, 0};              // 0 = sala, 1 = cocina
int cual = 0;
bool antes = HIGH;

void setup() {
  pinMode(BOTON_HABITACION, INPUT_PULLUP);
  pinMode(TIMBRE, INPUT_PULLUP);
  pinMode(SALA, OUTPUT);
  pinMode(COCINA, OUTPUT);
  pinMode(BUZZER, OUTPUT);
${K_OLED_SETUP}}

void loop() {
  bool ahora = digitalRead(BOTON_HABITACION);
  if (antes == HIGH && ahora == LOW) cual = 1 - cual;     // cambia de habitacion
  antes = ahora;

  brillo[cual] = map(analogRead(PERILLA), 0, 1023, 0, 255);
  analogWrite(SALA, brillo[0]);
  analogWrite(COCINA, brillo[1]);

  if (digitalRead(TIMBRE) == LOW) {                       // ding dong
    tone(BUZZER, 880, 200); delay(250);
    tone(BUZZER, 660, 300); delay(350);
  }

  titulo(F("Luces"));
  oled.setTextSize(2);
  if (cual == 0) oled.println(F("Sala"));
  else oled.println(F("Cocina"));
  oled.print(brillo[cual] * 100L / 255);
  oled.print(F(" %"));
  oled.display();
  delay(40);
}
`,
      codigo: [
        ['Un brillo por habitación', 'La lista guarda dos valores: el de la sala y el de la cocina.', 'int brillo[2] = {0, 0};'],
        ['Cambiar entre dos', 'Si «cual» es 0 pasa a 1, y si es 1 pasa a 0.', 'cual = 1 - cual;'],
        E_OLED],
      debePasar: ['La perilla regula la luz de la habitación elegida; la otra conserva su brillo.', 'El botón A cambia de habitación y la pantalla lo indica.', 'El botón B toca dos notas de timbre.'],
      fallas: [F_OLED, ['Al cambiar de habitación la luz salta de brillo', 'Es normal: toma la posición actual de la perilla.'], ['Una luz no regula, solo prende y apaga', 'Debe estar en D5 o D6, que son pines PWM.'], F_SUBIR],
      demuestra: 'Agrega una tercera habitación (dormitorio, pin D10) al programa y a la protoboard.',
      preguntas: [
        ['¿Qué pines permiten regular el brillo?', ['Los PWM, como D5 y D6', 'Cualquiera', 'Solo los analógicos'], 'En el Nano: 3, 5, 6, 9, 10 y 11.'],
        ['¿Qué guarda brillo[1]?', ['El brillo de la cocina', 'El de la sala', 'El número de pin'], 'La lista empieza en 0.'],
        ['¿Por qué regular la luz ahorra energía?', ['Porque el LED pasa menos tiempo encendido', 'Porque cambia de color', 'No ahorra'], 'Eso hace el PWM.'],
      ],
    }),
  clase('copol7-p03-termometro-portatil', 'Proyecto 3 · Termómetro portátil con máxima y mínima',
    'Funciona con la batería de 9 V, sin computadora. Recuerda la temperatura más alta y la más baja; un botón cambia de pantalla y otro reinicia.',
    ['Alimentar el Nano con una batería por el pin VIN.', 'Guardar valores máximo y mínimo.'],
    {
      reto: 'Vas a construir un termómetro que puedas llevar al patio y que recuerde la temperatura más alta y la más baja que midió.',
      paraQue: 'Una casa inteligente no solo mide: recuerda. Con máximos y mínimos se sabe qué pasó mientras nadie miraba.',
      piezas: [NANO, OLED, DHT, DOS_BOT, BAT, PROTO400, JUMP, IDE],
      conex: c3,
      pasos: [
        P_NANO, RIELES, P_OLED(c3), P_DHT(c3),
        ['Conecta los botones', 'Botón A en D3 y botón B en D4; la otra pata de cada uno a la línea azul.', null, de(c3, 'BOTON A', 'BOTON B')],
        SUBIR,
        ['Pásalo a batería', 'Desconecta el USB. Conecta el positivo de la batería de 9 V al pin VIN y el negativo a GND.', 'VIN acepta entre 7 y 12 V. El pin 5V no: ahí la batería dañaría la placa.', de(c3, 'BATERIA 9V')],
        ['Mide en dos lugares', 'Lleva el termómetro del aula al patio, espera dos minutos y revisa la máxima y la mínima.'],
      ],
      programa: `/*
  Proyecto 3: termometro portatil con maxima y minima
  7mo EGB - Arduino Nano
*/
${K_OLED}${K_DHT}
const int BOTON_VER = 3, BOTON_BORRAR = 4;
float actual = 0, maxima = -100, minima = 100;
bool verExtremos = false;
bool antes = HIGH;
unsigned long ultimaLectura = 0;

void setup() {
  pinMode(BOTON_VER, INPUT_PULLUP);
  pinMode(BOTON_BORRAR, INPUT_PULLUP);
${K_OLED_SETUP}${K_DHT_SETUP}}

void loop() {
  if (ultimaLectura == 0 || millis() - ultimaLectura > 2000) {
    ultimaLectura = millis();
    float t = clima.readTemperature();
    if (!isnan(t)) {
      actual = t;
      if (t > maxima) maxima = t;
      if (t < minima) minima = t;
    }
  }

  bool ahora = digitalRead(BOTON_VER);
  if (antes == HIGH && ahora == LOW) verExtremos = !verExtremos;
  antes = ahora;
  if (digitalRead(BOTON_BORRAR) == LOW) { maxima = actual; minima = actual; }

  if (verExtremos) {
    titulo(F("Maxima y minima"));
    oled.setTextSize(2);
    oled.print(F("Max ")); oled.println(maxima, 1);
    oled.print(F("Min ")); oled.println(minima, 1);
  } else {
    titulo(F("Temperatura"));
    oled.setTextSize(3);
    oled.print(actual, 1);
  }
  oled.display();
  delay(50);
}
`,
      codigo: [
        ['Recordar el máximo', 'Si la lectura nueva supera a la guardada, la reemplaza.', 'if (t > maxima) maxima = t;'],
        ['Leer sin detener el programa', 'En lugar de delay(2000) se pregunta al reloj millis() si ya pasaron dos segundos: así los botones responden siempre.', 'if (millis() - ultimaLectura > 2000)'],
        E_DHT],
      debePasar: ['Funciona con la batería, sin cable USB.', 'El botón A alterna entre la temperatura actual y la pantalla de máxima y mínima.', 'El botón B reinicia los dos valores.'],
      fallas: [['Con batería no enciende', 'Revisa positivo en VIN y negativo en GND. Prueba con una batería nueva.'], F_OLED, F_DHT, F_SUBIR],
      demuestra: 'Registra máxima y mínima en tres lugares del colegio y pásalas a tu hoja de Excel del Parcial 1.',
      preguntas: [
        ['¿A qué pin va el positivo de la batería de 9 V?', ['VIN', '5V', 'A0'], 'VIN tiene un regulador que baja el voltaje a 5 V.'],
        ['¿Qué ventaja tiene millis() sobre delay()?', ['El programa sigue atento a los botones', 'Es más lento', 'Gasta menos pila'], 'delay detiene todo.'],
        ['¿Por qué la mínima empieza en 100?', ['Para que la primera lectura real la reemplace', 'Porque hace calor', 'Por error'], 'Cualquier temperatura real es menor que 100.'],
      ],
    }),
  clase('copol7-p04-jardin-inteligente', 'Proyecto 4 · Jardín inteligente: aviso de riego',
    'El sensor mide la humedad de la tierra; la pantalla la muestra con número y barra. Si la planta tiene sed, se enciende la luz roja y suena un aviso.',
    ['Leer y calibrar un sensor analógico.', 'Dibujar una barra de nivel en la pantalla OLED.'],
    {
      reto: 'Vas a construir el cuidador de plantas de tu casa: avisa cuándo hay que regar.',
      paraQue: 'Regar solo cuando hace falta ahorra agua. Además aprenderás a calibrar: ajustar un sensor a la realidad.',
      piezas: [NANO, OLED, SUELO, LUCES(2), BUZ, PROTO400, JUMP, { nombre: 'Maceta pequeña o vaso con tierra', paraQue: 'Para probar el sensor en seco y en mojado.' }, IDE],
      conex: c4,
      pasos: [
        P_NANO, RIELES, P_OLED(c4), P_SUELO(c4),
        ['Conecta las luces y el buzzer', 'Luz del jardín (verde) en D11, LED rojo en D12 y buzzer en D8.', null, de(c4, 'LUZ JARDIN', 'LED ROJO', 'BUZZER')],
        SUBIR,
        ['Calibra', 'Anota la lectura con el sensor al aire y luego en tierra bien mojada. Si no marca cerca de 0 y de 100, ajusta los números 1000 y 350 del programa.'],
      ],
      programa: `/*
  Proyecto 4: jardin inteligente, aviso de riego
  7mo EGB - Arduino Nano
*/
${K_OLED}${K_SUELO}
const int BUZZER = 8, VERDE = 11, ROJO = 12;
const int SECO = 35;                 // por debajo de este porcentaje hay que regar

void setup() {
  pinMode(BUZZER, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(ROJO, OUTPUT);
${K_OLED_SETUP}}

void loop() {
  int h = humedadSuelo();
  bool sed = h < SECO;

  titulo(F("Jardin"));
  oled.setTextSize(2);
  oled.print(h);
  oled.print(F(" %"));
  oled.drawRect(0, 44, 128, 14, SSD1306_WHITE);            // marco de la barra
  oled.fillRect(2, 46, h * 124L / 100, 10, SSD1306_WHITE); // relleno segun la humedad
  oled.display();

  digitalWrite(VERDE, !sed);
  digitalWrite(ROJO, sed);
  if (sed) tone(BUZZER, 700, 100);
  delay(1000);
}
`,
      codigo: [E_SUELO,
        ['La barra', 'Primero el marco y después un relleno cuyo ancho depende de la humedad.', 'oled.fillRect(2, 46, h * 124L / 100, 10, SSD1306_WHITE);'],
        ['¿Tiene sed?', 'Una variable verdadero/falso decide las luces y el sonido.', 'bool sed = h < SECO;']],
      debePasar: ['En tierra mojada: porcentaje alto, barra llena y luz verde.', 'En tierra seca o al aire: porcentaje bajo, luz roja y un pitido por segundo.'],
      fallas: [F_SUELO, F_OLED, ['La lectura salta mucho', 'Entierra bien las dos puntas y no toques el sensor con la mano.'], F_SUBIR],
      demuestra: 'Mide tres tierras distintas (seca, húmeda y empapada) y anota el porcentaje de cada una.',
      preguntas: [
        ['¿Qué es calibrar?', ['Ajustar el sensor para que sus números correspondan a la realidad', 'Limpiarlo', 'Cambiarlo'], 'Cada sensor y cada tierra son distintos.'],
        ['¿Qué lectura da el sensor en tierra seca?', ['Un número alto', 'Cero', 'Negativo'], 'Por eso la función invierte la escala.'],
        ['¿Por qué ahorra agua este sistema?', ['Porque se riega solo cuando hace falta', 'Porque usa pilas', 'Porque la pantalla es pequeña'], 'Riego por necesidad, no por costumbre.'],
      ],
    }),
]
