// ESP32 · Paso 5: el LED «respira» (PWM).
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
