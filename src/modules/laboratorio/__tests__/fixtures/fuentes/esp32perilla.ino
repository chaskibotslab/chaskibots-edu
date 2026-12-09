// ESP32 · Paso 6: la perilla regula el brillo.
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
