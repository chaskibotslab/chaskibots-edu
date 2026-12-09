// «ESP32 paso a paso»: la ruta de la mesa de electrónica para el ESP32 DevKit V1,
// del primer LED a una página web. Todos usan los mismos pines (los de los kits
// con ESP32) para que el alumno arme una sola vez y vaya sumando piezas:
//   LED 25 · 26 · 33 · 32   pulsador 27   buzzer 13   servo 18
//   perilla 34   LDR 35   ultrasonido Trig 22 · Echo 23
// Reglas de voltaje: sensores y perilla a 3V3 (un GPIO no aguanta 5 V); el servo
// es la única pieza que va a VIN (5 V del USB).

import { Banco, conPlantillas } from './circuitos'
import type { RobotDoc } from './doc'
import type { Prearmado } from './prearmados'

const ESP32 = 'esp32-devkit'
const NEGRO = '#111827'
const ROJO = '#ef4444'
const GRIS = '#94a3b8'
const NARANJA = '#f97316'
const AMARILLO = '#eab308'
const VERDE = '#22c55e'
const AZUL = '#3b82f6'
const MORADO = '#a855f7'

// ---------------------------------------------------------------------------
// Piezas que se repiten
// ---------------------------------------------------------------------------

function pulsador(b: Banco, hueco: number) {
  const p = b.poner('pulsador', hueco)
  b.cable([p, '1'], ['placa', 'GPIO27'], AZUL)
  b.cable([p, '2'], ['placa', 'GND'], NEGRO)
  return p
}

function perilla(b: Banco, hueco: number) {
  const pt = b.poner('potenciometro-10k', hueco)
  b.cable([pt, '1'], ['placa', '3V3'], ROJO)
  b.cable([pt, 'W'], ['placa', 'GPIO34'], MORADO)
  b.cable([pt, '2'], ['placa', 'GND'], NEGRO)
  return pt
}

function buzzer(b: Banco, hueco: number) {
  const z = b.poner('buzzer-pasivo', hueco)
  b.cable([z, '+'], ['placa', 'GPIO13'], MORADO)
  b.cable([z, '-'], ['placa', 'GND'], NEGRO)
  return z
}

/** Rojo, amarillo y verde en 25, 26 y 33 (huecos 1 a 3). */
function tresLeds(b: Banco) {
  b.ledConResistencia('led-rojo', 1, 'GPIO25', ROJO, 'resistencia-220')
  b.ledConResistencia('led-amarillo', 2, 'GPIO26', AMARILLO, 'resistencia-220')
  b.ledConResistencia('led-verde', 3, 'GPIO33', VERDE, 'resistencia-220')
}

// ---------------------------------------------------------------------------
// 1 · El LED de la placa
// ---------------------------------------------------------------------------

const LED_PLACA = `// ESP32 · Paso 1: el LED azul que ya viene en la placa (GPIO 2).
// No hace falta conectar nada: sirve para comprobar que la placa funciona.
const int LED = 2;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);   // encendido
  delay(500);
  digitalWrite(LED, LOW);    // apagado
  delay(500);
}
`

const LED_PLACA_LATIDO = `// Reto: el LED de la placa late como un corazón (dos destellos y una pausa).
const int LED = 2;

void destello() {
  digitalWrite(LED, HIGH);
  delay(120);
  digitalWrite(LED, LOW);
  delay(120);
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  destello();
  destello();
  delay(700);
}
`

export function construirEsp32LedPlaca(): RobotDoc {
  return new Banco('ESP32: el LED de la placa', ESP32).terminar(LED_PLACA)
}

// ---------------------------------------------------------------------------
// 2 · Primer LED externo
// ---------------------------------------------------------------------------

const PRIMER_LED = `// ESP32 · Paso 2: mi primer LED en la protoboard.
// GPIO 25 → pata larga del LED → resistencia de 220 Ω → GND.
const int LED = 25;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}
`

const SOS = `// Reto: señal de auxilio (SOS) con el LED del GPIO 25.
const int LED = 25;

void destello(int duracion) {
  digitalWrite(LED, HIGH);
  delay(duracion);
  digitalWrite(LED, LOW);
  delay(200);
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int i = 0; i < 3; i++) destello(150);   // S: tres cortos
  for (int i = 0; i < 3; i++) destello(500);   // O: tres largos
  for (int i = 0; i < 3; i++) destello(150);   // S: tres cortos
  delay(1500);
}
`

export function construirEsp32PrimerLed(): RobotDoc {
  const b = new Banco('ESP32: primer LED', ESP32)
  b.ledConResistencia('led-rojo', 2, 'GPIO25', ROJO, 'resistencia-220')
  return b.terminar(PRIMER_LED)
}

// ---------------------------------------------------------------------------
// 3 · Semáforo
// ---------------------------------------------------------------------------

const SEMAFORO = `// ESP32 · Paso 3: semáforo con tres LED.
const int ROJO = 25;
const int AMARILLO = 26;
const int VERDE = 33;

void luces(bool rojo, bool amarillo, bool verde) {
  digitalWrite(ROJO, rojo);
  digitalWrite(AMARILLO, amarillo);
  digitalWrite(VERDE, verde);
}

void setup() {
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
}

void loop() {
  luces(false, false, true);    // verde: pasan los carros
  delay(3000);
  luces(false, true, false);    // amarillo: cuidado
  delay(1000);
  luces(true, false, false);    // rojo: alto
  delay(3000);
}
`

const SECUENCIA = `// Reto: luces que corren de un lado al otro.
const int LEDS[] = {25, 26, 33};
const int CUANTOS = 3;

void setup() {
  for (int i = 0; i < CUANTOS; i++) pinMode(LEDS[i], OUTPUT);
}

void loop() {
  for (int i = 0; i < CUANTOS; i++) {          // ida
    digitalWrite(LEDS[i], HIGH);
    delay(150);
    digitalWrite(LEDS[i], LOW);
  }
  for (int i = CUANTOS - 2; i > 0; i--) {      // vuelta
    digitalWrite(LEDS[i], HIGH);
    delay(150);
    digitalWrite(LEDS[i], LOW);
  }
}
`

export function construirEsp32Semaforo(): RobotDoc {
  const b = new Banco('ESP32: semáforo', ESP32)
  tresLeds(b)
  return b.terminar(SEMAFORO)
}

// ---------------------------------------------------------------------------
// 4 · Pulsador
// ---------------------------------------------------------------------------

const PULSADOR = `// ESP32 · Paso 4: el LED se enciende mientras presionas el botón.
// El botón va entre el GPIO 27 y GND. INPUT_PULLUP usa una resistencia que
// ya está dentro del ESP32: suelto lee HIGH y presionado lee LOW.
const int BOTON = 27;
const int LED = 25;

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(BOTON) == LOW) {
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}
`

const INTERRUPTOR = `// Reto: interruptor. Cada clic cambia el LED (como la luz de tu cuarto).
const int BOTON = 27;
const int LED = 25;

bool encendido = false;
bool antes = HIGH;

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  bool ahora = digitalRead(BOTON);
  if (antes == HIGH && ahora == LOW) {     // justo cuando se presiona
    encendido = !encendido;
    digitalWrite(LED, encendido);
    Serial.println(encendido ? "Encendido" : "Apagado");
    delay(30);                             // el botón «rebota»: esperamos un instante
  }
  antes = ahora;
}
`

export function construirEsp32Pulsador(): RobotDoc {
  const b = new Banco('ESP32: pulsador y LED', ESP32)
  b.ledConResistencia('led-rojo', 2, 'GPIO25', ROJO, 'resistencia-220')
  pulsador(b, 5)
  return b.terminar(PULSADOR)
}

// ---------------------------------------------------------------------------
// 5 · PWM: el LED respira
// ---------------------------------------------------------------------------

const RESPIRA = `// ESP32 · Paso 5: el LED «respira» (PWM).
// El ESP32 puede dar PWM en cualquier GPIO de salida con ledc:
//   ledcAttach(pin, frecuencia, bits)   prepara el pin
//   ledcWrite(pin, valor)               0 = apagado, 255 = brillo completo (con 8 bits)
const int LED = 25;

void setup() {
  ledcAttach(LED, 5000, 8);
}

void loop() {
  for (int brillo = 0; brillo <= 255; brillo += 5) {     // sube
    ledcWrite(LED, brillo);
    delay(20);
  }
  for (int brillo = 255; brillo >= 0; brillo -= 5) {     // baja
    ledcWrite(LED, brillo);
    delay(20);
  }
}
`

export function construirEsp32Respira(): RobotDoc {
  const b = new Banco('ESP32: el LED respira', ESP32)
  b.ledConResistencia('led-azul', 2, 'GPIO25', AZUL, 'resistencia-220')
  return b.terminar(RESPIRA)
}

// ---------------------------------------------------------------------------
// 6 · Perilla y brillo (ADC de 12 bits)
// ---------------------------------------------------------------------------

const PERILLA = `// ESP32 · Paso 6: la perilla regula el brillo.
// El ESP32 lee voltajes con 12 bits: de 0 a 4095 (el Arduino UNO, de 0 a 1023).
// La perilla va a 3V3, nunca a 5 V: un GPIO del ESP32 solo aguanta 3,3 V.
const int PERILLA = 34;   // solo entrada, con ADC
const int LED = 25;

void setup() {
  Serial.begin(115200);
  ledcAttach(LED, 5000, 8);
}

void loop() {
  int lectura = analogRead(PERILLA);              // 0 a 4095
  int brillo = map(lectura, 0, 4095, 0, 255);     // lo pasamos a 0–255
  ledcWrite(LED, brillo);

  Serial.print("Perilla: ");
  Serial.print(lectura);
  Serial.print("  Brillo: ");
  Serial.println(brillo);
  delay(100);
}
`

export function construirEsp32Perilla(): RobotDoc {
  const b = new Banco('ESP32: perilla y brillo', ESP32)
  b.ledConResistencia('led-verde', 2, 'GPIO25', VERDE, 'resistencia-220')
  perilla(b, 5)
  return b.terminar(PERILLA)
}

// ---------------------------------------------------------------------------
// 7 · Luz nocturna (LDR)
// ---------------------------------------------------------------------------

const LUZ_NOCTURNA = `// ESP32 · Paso 7: luz nocturna. Cuando oscurece, el LED se enciende solo.
// La LDR y una resistencia de 1 kΩ forman un divisor entre 3V3 y GND:
// con mucha luz la lectura sube; a oscuras, baja.
const int LDR = 35;       // solo entrada, con ADC
const int LED = 25;
const int UMBRAL = 1500;  // cámbialo según la luz de tu salón

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
}

void loop() {
  int luz = analogRead(LDR);    // 0 a 4095
  Serial.print("Luz: ");
  Serial.println(luz);

  if (luz < UMBRAL) {
    digitalWrite(LED, HIGH);    // está oscuro
  } else {
    digitalWrite(LED, LOW);
  }
  delay(200);
}
`

export function construirEsp32LuzNocturna(): RobotDoc {
  const b = new Banco('ESP32: luz nocturna', ESP32)
  b.ledConResistencia('led-blanco', 2, 'GPIO25', NARANJA, 'resistencia-220')
  const l = b.poner('ldr', 5)
  const r = b.poner('resistencia-1000', 13)
  b.cable([l, '1'], ['placa', '3V3'], ROJO)
  b.cable([l, '2'], ['placa', 'GPIO35'], VERDE)
  b.cable([l, '2'], [r, '1'], GRIS)
  b.cable([r, '2'], ['placa', 'GND'], NEGRO)
  return b.terminar(LUZ_NOCTURNA)
}

// ---------------------------------------------------------------------------
// 8 · LED RGB
// ---------------------------------------------------------------------------

const RGB = `// ESP32 · Paso 8: LED RGB. Tres LED en uno: mezclando rojo, verde y azul
// con PWM sale cualquier color.
const int R = 25;
const int G = 26;
const int B = 33;

void color(int rojo, int verde, int azul) {
  ledcWrite(R, rojo);
  ledcWrite(G, verde);
  ledcWrite(B, azul);
}

void setup() {
  ledcAttach(R, 5000, 8);
  ledcAttach(G, 5000, 8);
  ledcAttach(B, 5000, 8);
}

void loop() {
  color(255, 0, 0);     delay(800);   // rojo
  color(0, 255, 0);     delay(800);   // verde
  color(0, 0, 255);     delay(800);   // azul
  color(255, 255, 0);   delay(800);   // amarillo = rojo + verde
  color(0, 255, 255);   delay(800);   // celeste = verde + azul
  color(255, 0, 255);   delay(800);   // morado = rojo + azul
  color(255, 255, 255); delay(800);   // blanco = los tres
}
`

const RGB_ARCOIRIS = `// Reto: arcoíris suave. Un color baja mientras el siguiente sube.
const int R = 25;
const int G = 26;
const int B = 33;

void color(int rojo, int verde, int azul) {
  ledcWrite(R, rojo);
  ledcWrite(G, verde);
  ledcWrite(B, azul);
}

void setup() {
  ledcAttach(R, 5000, 8);
  ledcAttach(G, 5000, 8);
  ledcAttach(B, 5000, 8);
}

void loop() {
  for (int i = 0; i <= 255; i += 5) { color(255 - i, i, 0); delay(20); }   // rojo → verde
  for (int i = 0; i <= 255; i += 5) { color(0, 255 - i, i); delay(20); }   // verde → azul
  for (int i = 0; i <= 255; i += 5) { color(i, 0, 255 - i); delay(20); }   // azul → rojo
}
`

export function construirEsp32Rgb(): RobotDoc {
  const b = new Banco('ESP32: LED RGB', ESP32)
  const l = b.poner('led-rgb', 3)
  const resistencias = [b.poner('resistencia-220', 1), b.poner('resistencia-220', 2), b.poner('resistencia-220', 4)]
  const pines: [string, string, string][] = [['R', 'GPIO25', ROJO], ['G', 'GPIO26', VERDE], ['B', 'GPIO33', AZUL]]
  pines.forEach(([pin, gpio, tono], i) => {
    b.cable([resistencias[i], '1'], ['placa', gpio], tono)
    b.cable([resistencias[i], '2'], [l, pin], GRIS)
  })
  b.cable([l, 'K'], ['placa', 'GND'], NEGRO)
  return b.terminar(RGB)
}

// ---------------------------------------------------------------------------
// 9 · Buzzer: timbre con melodía
// ---------------------------------------------------------------------------

const TIMBRE = `// ESP32 · Paso 9: timbre. Al presionar el botón suena una melodía.
// tone(pin, frecuencia) hace vibrar el buzzer; noTone(pin) lo calla.
const int BOTON = 27;
const int BUZZER = 13;

const int NOTAS[] = {523, 659, 784, 1047};   // do, mi, sol, do agudo (en hercios)
const int CUANTAS = 4;

void melodia() {
  for (int i = 0; i < CUANTAS; i++) {
    tone(BUZZER, NOTAS[i]);
    delay(180);
    noTone(BUZZER);
    delay(40);
  }
}

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  if (digitalRead(BOTON) == LOW) {
    melodia();
  }
}
`

const SIRENA = `// Reto: sirena. Mientras presionas, el tono sube y baja.
const int BOTON = 27;
const int BUZZER = 13;

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  if (digitalRead(BOTON) == LOW) {
    for (int f = 600; f <= 1200; f += 20) { tone(BUZZER, f); delay(10); }
    for (int f = 1200; f >= 600; f -= 20) { tone(BUZZER, f); delay(10); }
  } else {
    noTone(BUZZER);
  }
}
`

export function construirEsp32Timbre(): RobotDoc {
  const b = new Banco('ESP32: timbre con melodía', ESP32)
  buzzer(b, 3)
  pulsador(b, 6)
  return b.terminar(TIMBRE)
}

// ---------------------------------------------------------------------------
// 10 · Multitarea con millis()
// ---------------------------------------------------------------------------

const MULTITAREA = `// ESP32 · Paso 10: varias cosas a la vez, sin delay().
// delay() deja al ESP32 «dormido» y no puede atender el botón. Con millis()
// (los milisegundos desde que se encendió) cada tarea mira su propio reloj.
const int LED_RAPIDO = 25;   // cambia cada 200 ms
const int LED_LENTO = 26;    // cambia cada 1000 ms
const int LED_BOTON = 33;    // lo maneja el botón, en cualquier momento
const int BOTON = 27;

unsigned long relojRapido = 0;
unsigned long relojLento = 0;
bool rapido = false;
bool lento = false;
bool encendido = false;
bool antes = HIGH;

void setup() {
  pinMode(LED_RAPIDO, OUTPUT);
  pinMode(LED_LENTO, OUTPUT);
  pinMode(LED_BOTON, OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);
}

void loop() {
  unsigned long ahora = millis();

  // Tarea 1: LED rápido
  if (ahora - relojRapido >= 200) {
    relojRapido = ahora;
    rapido = !rapido;
    digitalWrite(LED_RAPIDO, rapido);
  }

  // Tarea 2: LED lento
  if (ahora - relojLento >= 1000) {
    relojLento = ahora;
    lento = !lento;
    digitalWrite(LED_LENTO, lento);
  }

  // Tarea 3: el botón responde al instante
  bool boton = digitalRead(BOTON);
  if (antes == HIGH && boton == LOW) {
    encendido = !encendido;
    digitalWrite(LED_BOTON, encendido);
  }
  antes = boton;
}
`

export function construirEsp32Multitarea(): RobotDoc {
  const b = new Banco('ESP32: multitarea con millis', ESP32)
  tresLeds(b)
  pulsador(b, 6)
  return b.terminar(MULTITAREA)
}

// ---------------------------------------------------------------------------
// 11 · Servo con perilla
// ---------------------------------------------------------------------------

const SERVO_PERILLA = `// ESP32 · Paso 11: la perilla mueve el servo.
// En el ESP32 se usa la librería ESP32Servo (se usa igual que Servo).
// El servo es la única pieza que va a VIN (5 V): los motores piden más corriente.
#include <ESP32Servo.h>

const int PERILLA = 34;
const int PIN_SERVO = 18;

Servo servo;

void setup() {
  Serial.begin(115200);
  servo.attach(PIN_SERVO);
}

void loop() {
  int lectura = analogRead(PERILLA);              // 0 a 4095
  int angulo = map(lectura, 0, 4095, 0, 180);     // 0° a 180°
  servo.write(angulo);

  Serial.print("Angulo: ");
  Serial.println(angulo);
  delay(50);
}
`

const SERVO_BARRIDO = `// Reto: el servo barre solo de 0° a 180° y regresa.
#include <ESP32Servo.h>

const int PIN_SERVO = 18;
Servo servo;

void setup() {
  servo.attach(PIN_SERVO);
}

void loop() {
  for (int angulo = 0; angulo <= 180; angulo += 5) { servo.write(angulo); delay(40); }
  for (int angulo = 180; angulo >= 0; angulo -= 5) { servo.write(angulo); delay(40); }
}
`

export function construirEsp32Servo(): RobotDoc {
  const b = new Banco('ESP32: servo con perilla', ESP32)
  const sv = b.montar('sg90', 'protoboard', 'servo')
  b.cable([sv, 'GND'], ['placa', 'GND'], '#7c2d12')
  b.cable([sv, 'V+'], ['placa', 'VIN'], ROJO)
  b.cable([sv, 'SIG'], ['placa', 'GPIO18'], NARANJA)
  perilla(b, 5)
  return b.terminar(SERVO_PERILLA)
}

// ---------------------------------------------------------------------------
// 12 · Sensor de estacionamiento (ultrasonido + LED + buzzer)
// ---------------------------------------------------------------------------

const ESTACIONAMIENTO = `// ESP32 · Paso 12: sensor de estacionamiento, como el de los carros.
// Lejos: verde. Cerca: amarillo y pitidos. Muy cerca: rojo y pitido seguido.
// El ultrasonido se alimenta con 3V3 para que su señal Echo no pase de 3,3 V.
const int TRIG = 22;
const int ECHO = 23;
const int ROJO = 25;
const int AMARILLO = 26;
const int VERDE = 33;
const int BUZZER = 13;

long medir() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);            // un pulso de 10 microsegundos
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long tiempo = pulseIn(ECHO, HIGH, 30000);   // lo que tarda el eco en volver
  if (tiempo == 0) return 400;                // sin eco: no hay nada cerca
  return tiempo / 58;                         // a centímetros
}

void luces(bool rojo, bool amarillo, bool verde) {
  digitalWrite(ROJO, rojo);
  digitalWrite(AMARILLO, amarillo);
  digitalWrite(VERDE, verde);
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  long cm = medir();
  Serial.print("Distancia: ");
  Serial.print(cm);
  Serial.println(" cm");

  if (cm < 10) {                // muy cerca
    luces(true, false, false);
    tone(BUZZER, 1000);
    delay(150);
  } else if (cm < 25) {         // cerca: pitidos
    luces(false, true, false);
    tone(BUZZER, 800);
    delay(80);
    noTone(BUZZER);
    delay(120);
  } else {                      // lejos
    luces(false, false, true);
    noTone(BUZZER);
    delay(150);
  }
}
`

export function construirEsp32Estacionamiento(): RobotDoc {
  const b = new Banco('ESP32: sensor de estacionamiento', ESP32)
  tresLeds(b)
  buzzer(b, 6)
  const u = b.montar('hcsr04', 'protoboard', 'sensor')
  b.cable([u, 'VCC'], ['placa', '3V3'], ROJO)
  b.cable([u, 'TRIG'], ['placa', 'GPIO22'], '#ea580c')
  b.cable([u, 'ECHO'], ['placa', 'GPIO23'], '#9333ea')
  b.cable([u, 'GND'], ['placa', 'GND'], NEGRO)
  return b.terminar(ESTACIONAMIENTO)
}

// ---------------------------------------------------------------------------
// 13 · Luces por WiFi (página web)
// ---------------------------------------------------------------------------

const WIFI_LUCES = `// ESP32 · Paso 13: luces de la casa por WiFi.
// El ESP32 crea su propia red WiFi y una página web con botones.
// En la placa real: conecta el celular a la red "CasaESP32" (clave 12345678),
// abre http://192.168.4.1 y toca los botones. Cada botón visita una dirección:
//   /1 sala   /2 cocina   /3 cuarto   /0 apagar todo
// En el simulador no hay celular: escribe 1, 2, 3 o 0 en el monitor serie y envía.
#include <WiFi.h>
#include <WebServer.h>

const int SALA = 25;
const int COCINA = 26;
const int CUARTO = 33;

WebServer servidor(80);

bool sala = false;
bool cocina = false;
bool cuarto = false;

// La página que ve el celular.
const char PAGINA[] =
  "<html><body style='font-size:2em;text-align:center'>"
  "<h3>Casa ESP32</h3>"
  "<button onclick=\\"fetch('/1')\\">Sala</button><br>"
  "<button onclick=\\"fetch('/2')\\">Cocina</button><br>"
  "<button onclick=\\"fetch('/3')\\">Cuarto</button><br>"
  "<button onclick=\\"fetch('/0')\\">Apagar todo</button>"
  "</body></html>";

void aplicar() {
  digitalWrite(SALA, sala);
  digitalWrite(COCINA, cocina);
  digitalWrite(CUARTO, cuarto);
  Serial.print("Sala: ");
  Serial.print(sala ? "ON" : "OFF");
  Serial.print("  Cocina: ");
  Serial.print(cocina ? "ON" : "OFF");
  Serial.print("  Cuarto: ");
  Serial.println(cuarto ? "ON" : "OFF");
  servidor.send(200);
}

void pagina()       { servidor.send(200, "text/html", PAGINA); }
void cambiaSala()   { sala = !sala; aplicar(); }
void cambiaCocina() { cocina = !cocina; aplicar(); }
void cambiaCuarto() { cuarto = !cuarto; aplicar(); }
void apagarTodo()   { sala = false; cocina = false; cuarto = false; aplicar(); }

void setup() {
  pinMode(SALA, OUTPUT);
  pinMode(COCINA, OUTPUT);
  pinMode(CUARTO, OUTPUT);
  Serial.begin(115200);

  WiFi.softAP("CasaESP32", "12345678");
  Serial.print("Red CasaESP32 lista. Abre http://");
  Serial.println(WiFi.softAPIP());

  servidor.on("/", pagina);
  servidor.on("/1", cambiaSala);
  servidor.on("/2", cambiaCocina);
  servidor.on("/3", cambiaCuarto);
  servidor.on("/0", apagarTodo);
  servidor.begin();
}

void loop() {
  servidor.handleClient();   // atiende las visitas a la página
}
`

export function construirEsp32Wifi(): RobotDoc {
  const b = new Banco('ESP32: luces por WiFi', ESP32)
  tresLeds(b)
  return b.terminar(WIFI_LUCES)
}

// ---------------------------------------------------------------------------
// Galería
// ---------------------------------------------------------------------------

const base = { categoria: 'electronica', arena: 'mesa-electronica' } as const

export const PROYECTOS_ESP32: Prearmado[] = [
  {
    ...base, id: 'esp32-led-placa', nombre: 'ESP32 · 1 · El LED de la placa', dificultad: 'inicial',
    descripcion: 'El primer programa: el LED azul que ya viene en el ESP32 (GPIO 2) se enciende y se apaga. No hay que conectar nada.',
    logica: ['pinMode prepara el GPIO 2 como salida', 'HIGH lo enciende y LOW lo apaga', 'delay(500) espera medio segundo', 'loop() repite todo para siempre'],
    construir: construirEsp32LedPlaca,
    plantillas: conPlantillas([{ id: 'esp32-led-placa', nombre: 'Parpadeo', descripcion: 'Medio segundo encendido, medio apagado', codigo: LED_PLACA }, { id: 'esp32-latido', nombre: 'Reto: latido', descripcion: 'Dos destellos y una pausa', codigo: LED_PLACA_LATIDO }]),
  },
  {
    ...base, id: 'esp32-primer-led', nombre: 'ESP32 · 2 · Primer LED en la protoboard', dificultad: 'inicial',
    descripcion: 'Un LED rojo con su resistencia de 220 Ω en el GPIO 25. El mismo programa del paso 1, ahora con un circuito armado por ti.',
    logica: ['La corriente sale del GPIO 25', 'Pasa por el LED (pata larga primero) y por la resistencia', 'Vuelve por GND', 'Sin resistencia el LED se quema'],
    construir: construirEsp32PrimerLed,
    plantillas: conPlantillas([{ id: 'esp32-primer-led', nombre: 'Parpadeo', descripcion: 'GPIO 25', codigo: PRIMER_LED }, { id: 'esp32-sos', nombre: 'Reto: SOS', descripcion: 'Tres cortos, tres largos, tres cortos', codigo: SOS }]),
  },
  {
    ...base, id: 'esp32-semaforo', nombre: 'ESP32 · 3 · Semáforo', dificultad: 'inicial',
    descripcion: 'Tres LED (rojo, amarillo y verde) en los GPIO 25, 26 y 33 que cambian como un semáforo de verdad.',
    logica: ['Una función luces() enciende y apaga los tres a la vez', 'Verde 3 s, amarillo 1 s, rojo 3 s', 'Cambiar un delay cambia el tiempo de cada luz'],
    construir: construirEsp32Semaforo,
    plantillas: conPlantillas([{ id: 'esp32-semaforo', nombre: 'Semáforo', descripcion: 'Verde, amarillo, rojo', codigo: SEMAFORO }, { id: 'esp32-secuencia', nombre: 'Reto: luces que corren', descripcion: 'Con un arreglo y un for', codigo: SECUENCIA }]),
  },
  {
    ...base, id: 'esp32-pulsador', nombre: 'ESP32 · 4 · Pulsador y LED', dificultad: 'inicial',
    descripcion: 'Un botón en el GPIO 27 enciende el LED mientras lo presionas. Primera entrada: el ESP32 ya no solo manda, también escucha.',
    logica: ['INPUT_PULLUP: suelto lee HIGH, presionado lee LOW', 'digitalRead pregunta cómo está el botón', 'if / else decide si el LED se enciende'],
    construir: construirEsp32Pulsador,
    plantillas: conPlantillas([{ id: 'esp32-pulsador', nombre: 'Mientras presionas', descripcion: 'El LED sigue al botón', codigo: PULSADOR }, { id: 'esp32-interruptor', nombre: 'Reto: interruptor', descripcion: 'Cada clic cambia el LED', codigo: INTERRUPTOR }]),
  },
  {
    ...base, id: 'esp32-respira', nombre: 'ESP32 · 5 · El LED respira (PWM)', dificultad: 'intermedio',
    descripcion: 'El brillo del LED sube y baja suavemente. El ESP32 da PWM en cualquier GPIO con ledcAttach y ledcWrite.',
    logica: ['PWM: encender y apagar muy rápido para dar brillos intermedios', 'ledcAttach(pin, 5000, 8) prepara el pin: 8 bits = 0 a 255', 'Un for sube el brillo y otro lo baja'],
    construir: construirEsp32Respira,
    plantillas: conPlantillas([{ id: 'esp32-respira', nombre: 'Respiración', descripcion: 'ledcAttach y ledcWrite', codigo: RESPIRA }]),
  },
  {
    ...base, id: 'esp32-perilla', nombre: 'ESP32 · 6 · Perilla y brillo', dificultad: 'intermedio',
    descripcion: 'Un potenciómetro en el GPIO 34 regula el brillo del LED. El ESP32 lee con 12 bits (0 a 4095) y la perilla se alimenta con 3,3 V.',
    logica: ['analogRead(34) da 0 a 4095', 'map lo pasa a 0–255', 'ledcWrite pone ese brillo', 'El monitor serie muestra los dos números'],
    construir: construirEsp32Perilla,
    plantillas: conPlantillas([{ id: 'esp32-perilla', nombre: 'Perilla → brillo', descripcion: 'ADC de 12 bits y PWM', codigo: PERILLA }]),
  },
  {
    ...base, id: 'esp32-luz-nocturna', nombre: 'ESP32 · 7 · Luz nocturna', dificultad: 'intermedio',
    descripcion: 'Una LDR mide la luz del ambiente en el GPIO 35: cuando oscurece, el LED se enciende solo, como las luces de la calle.',
    logica: ['La LDR y una resistencia de 1 kΩ reparten los 3,3 V', 'Más luz = lectura más alta', 'Si la lectura baja del umbral, se enciende el LED'],
    construir: construirEsp32LuzNocturna,
    plantillas: conPlantillas([{ id: 'esp32-luz-nocturna', nombre: 'Luz nocturna', descripcion: 'LDR y umbral', codigo: LUZ_NOCTURNA }]),
  },
  {
    ...base, id: 'esp32-rgb', nombre: 'ESP32 · 8 · LED RGB', dificultad: 'intermedio',
    descripcion: 'Un LED RGB en los GPIO 25, 26 y 33: mezclando rojo, verde y azul con PWM salen siete colores y un arcoíris.',
    logica: ['Cada color tiene su pin y su resistencia', 'color(r, g, b) pone los tres brillos', 'Rojo + verde = amarillo; los tres = blanco'],
    construir: construirEsp32Rgb,
    plantillas: conPlantillas([{ id: 'esp32-rgb', nombre: 'Siete colores', descripcion: 'Mezclas con PWM', codigo: RGB }, { id: 'esp32-arcoiris', nombre: 'Reto: arcoíris', descripcion: 'Un color baja y otro sube', codigo: RGB_ARCOIRIS }]),
  },
  {
    ...base, id: 'esp32-timbre', nombre: 'ESP32 · 9 · Timbre con melodía', dificultad: 'intermedio',
    descripcion: 'Al presionar el botón, el buzzer del GPIO 13 toca cuatro notas. Las notas están guardadas en un arreglo.',
    logica: ['tone(pin, frecuencia) hace sonar una nota', 'El arreglo NOTAS guarda las frecuencias', 'Un for las toca una por una', 'noTone calla el buzzer'],
    construir: construirEsp32Timbre,
    plantillas: conPlantillas([{ id: 'esp32-timbre', nombre: 'Timbre', descripcion: 'Do, mi, sol, do', codigo: TIMBRE }, { id: 'esp32-sirena', nombre: 'Reto: sirena', descripcion: 'El tono sube y baja', codigo: SIRENA }]),
  },
  {
    ...base, id: 'esp32-multitarea', nombre: 'ESP32 · 10 · Multitarea con millis()', dificultad: 'avanzado',
    descripcion: 'Dos LED parpadean a ritmos distintos mientras el botón maneja un tercero al instante, sin usar delay(). Así se programan los proyectos de verdad.',
    logica: ['millis() cuenta los milisegundos desde el encendido', 'Cada tarea guarda cuándo actuó por última vez', 'Si ya pasó su tiempo, actúa y anota la hora', 'Como nadie espera, el botón siempre responde'],
    construir: construirEsp32Multitarea,
    plantillas: conPlantillas([{ id: 'esp32-multitarea', nombre: 'Tres tareas a la vez', descripcion: 'millis() en lugar de delay()', codigo: MULTITAREA }]),
  },
  {
    ...base, id: 'esp32-servo', nombre: 'ESP32 · 11 · Servo con perilla', dificultad: 'avanzado',
    descripcion: 'La perilla del GPIO 34 mueve un servo SG90 en el GPIO 18 de 0° a 180°, con la librería ESP32Servo. El servo se alimenta desde VIN (5 V).',
    logica: ['analogRead da 0 a 4095', 'map lo convierte en un ángulo de 0 a 180', 'servo.write lleva el brazo a ese ángulo'],
    construir: construirEsp32Servo,
    plantillas: conPlantillas([{ id: 'esp32-servo', nombre: 'Perilla → ángulo', descripcion: 'ESP32Servo', codigo: SERVO_PERILLA }, { id: 'esp32-barrido', nombre: 'Reto: barrido', descripcion: 'De 0° a 180° y de regreso', codigo: SERVO_BARRIDO }]),
  },
  {
    ...base, id: 'esp32-estacionamiento', nombre: 'ESP32 · 12 · Sensor de estacionamiento', dificultad: 'avanzado',
    descripcion: 'El ultrasonido mide la distancia y el ESP32 avisa con tres LED y un buzzer, como el sensor de retroceso de un carro.',
    logica: ['TRIG lanza un pulso de ultrasonido', 'ECHO mide cuánto tarda en volver', 'tiempo / 58 = centímetros', 'Tres zonas: lejos, cerca y muy cerca'],
    construir: construirEsp32Estacionamiento,
    plantillas: conPlantillas([{ id: 'esp32-estacionamiento', nombre: 'Estacionamiento', descripcion: 'Ultrasonido, LED y buzzer', codigo: ESTACIONAMIENTO }]),
  },
  {
    ...base, id: 'esp32-wifi-luces', nombre: 'ESP32 · 13 · Luces por WiFi', dificultad: 'avanzado',
    descripcion: 'El ESP32 crea su red WiFi y una página web con botones para encender tres luces desde el celular. En el simulador, las órdenes se escriben en el monitor serie.',
    logica: ['WiFi.softAP crea la red «CasaESP32»', 'El servidor web escucha en el puerto 80', 'Cada botón visita una dirección: /1, /2, /3 o /0', 'servidor.on() une cada dirección con una función'],
    construir: construirEsp32Wifi,
    plantillas: conPlantillas([{ id: 'esp32-wifi-luces', nombre: 'Luces por WiFi', descripcion: 'Red propia y página web', codigo: WIFI_LUCES }]),
  },
]
