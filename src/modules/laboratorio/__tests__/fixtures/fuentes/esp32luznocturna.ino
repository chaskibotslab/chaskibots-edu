// ESP32 · Paso 7: luz nocturna. Cuando oscurece, el LED se enciende solo.
// La LDR y una resistencia de 1 kΩ forman un divisor entre 3V3 y GND:
// con mucha luz la lectura sube; a oscuras, baja.
const int LDR = 35;       // solo entrada, con ADC
const int LED = 25;
const int UMBRAL = 1500;  // cámbialo según la luz de tu salón

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
}

void loop() {
  int luz = analogRead(LDR);    // 0 a 4095
  Serial.print("Luz: ");
  Serial.println(luz);

  if (luz < UMBRAL) {
    digitalWrite(LED, HIGH);    // está oscuro
  } else {
    digitalWrite(LED, LOW);
  }
  delay(200);
}
