// ESP32 · Paso 9: timbre. Al presionar el botón suena una melodía.
// tone(pin, frecuencia) hace vibrar el buzzer; noTone(pin) lo calla.
const int BOTON = 27;
const int BUZZER = 13;

const int NOTAS[] = {523, 659, 784, 1047};   // do, mi, sol, do agudo (en hercios)
const int CUANTAS = 4;

void melodia() {
  for (int i = 0; i < CUANTAS; i++) {
    tone(BUZZER, NOTAS[i]);
    delay(180);
    noTone(BUZZER);
    delay(40);
  }
}

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  if (digitalRead(BOTON) == LOW) {
    melodia();
  }
}
