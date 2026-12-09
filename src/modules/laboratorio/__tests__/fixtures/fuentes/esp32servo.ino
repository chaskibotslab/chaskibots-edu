// ESP32 · Paso 11: la perilla mueve el servo.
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
