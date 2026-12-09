// ESP32 · Paso 12: sensor de estacionamiento, como el de los carros.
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
