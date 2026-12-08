// ESP32 · Paso 4: el LED se enciende mientras presionas el botón.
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
