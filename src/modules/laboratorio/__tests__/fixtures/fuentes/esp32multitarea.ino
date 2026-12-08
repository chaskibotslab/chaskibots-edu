// ESP32 · Paso 10: varias cosas a la vez, sin delay().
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
