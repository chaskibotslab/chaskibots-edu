// Robot manejado con un control de PlayStation (PS4, PS5 o PS3) o de Xbox.
// El control se enlaza por Bluetooth DIRECTO al ESP32, sin celular ni computadora.
//
// En el simulador: usa un control conectado a la compu, las flechas o el control en pantalla.
// En tu ESP32 de verdad (ESP32 clásico: WROOM / DevKit):
//   1. Carga este programa con «Cargar a mi placa».
//   2. Pon el control en modo de enlace:
//        PS4: mantén SHARE + PS hasta que la luz parpadee rápido.
//        PS5: mantén CREATE + PS hasta que la luz parpadee rápido.
//        Xbox: mantén el botón de enlace (arriba, junto al USB).
//      El PS3 necesita un paso extra: guardar en el control la dirección Bluetooth del ESP32.
//   3. Cuando la luz queda fija, ya manejas el robot.
//
//   Palanca izquierda: avanzar, retroceder y girar (empujar poco = ir despacio).
//   R2 acelera y L2 retrocede.   Círculo (B): freno.
#include <Bluepad32.h>

const int ENA = 14, IN1 = 27, IN2 = 26;   // motores del lado izquierdo
const int ENB = 32, IN3 = 25, IN4 = 33;   // motores del lado derecho

// Velocidad de cada lado: de -255 (atrás) a 255 (adelante)
void motores(int izq, int der) {
  izq = constrain(izq, -255, 255);
  der = constrain(der, -255, 255);
  digitalWrite(IN1, izq >= 0 ? HIGH : LOW);
  digitalWrite(IN2, izq >= 0 ? LOW : HIGH);
  analogWrite(ENA, abs(izq));
  digitalWrite(IN3, der >= 0 ? HIGH : LOW);
  digitalWrite(IN4, der >= 0 ? LOW : HIGH);
  analogWrite(ENB, abs(der));
}

ControllerPtr mando = nullptr;   // el control enlazado (nullptr = ninguno)

void alConectar(ControllerPtr ctl) {
  if (mando == nullptr) {
    mando = ctl;
    ctl->setColorLED(0, 255, 0);   // luz verde en los controles que tienen
    Serial.println("Control conectado");
  }
}

void alDesconectar(ControllerPtr ctl) {
  if (mando == ctl) {
    mando = nullptr;
    motores(0, 0);                 // sin control, el robot se detiene
    Serial.println("Control desconectado");
  }
}

void setup() {
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  motores(0, 0);
  Serial.begin(115200);
  BP32.setup(&alConectar, &alDesconectar);
  BP32.enableVirtualDevice(false);
  Serial.println("Listo: pon tu control en modo de enlace");
}

void loop() {
  BP32.update();                   // lee lo último que envió el control
  if (mando == nullptr || !mando->isConnected()) {
    motores(0, 0);
    delay(20);
    return;
  }

  // Las palancas van de -511 a 512; hacia arriba es negativo, por eso el signo menos.
  int avance = -mando->axisY();
  int giro = mando->axisX();
  avance += (mando->throttle() - mando->brake()) / 2;   // gatillos R2 y L2 (0 a 1023)

  if (abs(avance) < 60) avance = 0;   // zona muerta: la palanca nunca queda justo en el centro
  if (abs(giro) < 60) giro = 0;

  int izquierda = constrain((avance + giro) / 2, -255, 255);
  int derecha = constrain((avance - giro) / 2, -255, 255);
  if (mando->b()) { izquierda = 0; derecha = 0; }      // círculo: freno

  motores(izquierda, derecha);
  delay(15);
}
