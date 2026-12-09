// ESP32 · Paso 1: el LED azul que ya viene en la placa (GPIO 2).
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
