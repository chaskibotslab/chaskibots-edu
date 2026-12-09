// ESP32 · Paso 8: LED RGB. Tres LED en uno: mezclando rojo, verde y azul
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
