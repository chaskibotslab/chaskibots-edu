// ESP32 · Paso 2: mi primer LED en la protoboard.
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
