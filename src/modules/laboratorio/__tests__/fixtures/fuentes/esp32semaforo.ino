// ESP32 · Paso 3: semáforo con tres LED.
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
