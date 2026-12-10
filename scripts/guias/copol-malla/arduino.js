/**
 * COPOL — malla 2027: piezas, avisos y trozos de programa que comparten los grados con Arduino.
 *
 * Pines fijos de 5.º EGB (Arduino UNO), los mismos en todos los proyectos:
 *   display de 7 segmentos a–g: D2…D8 · servo: D9 · buzzer: D10 · ultrasónico: Trig D11, Echo D12
 *   semáforo: rojo A1, amarillo A2, verde A3 · botoneras: A4 y A5 · potenciómetro: A0
 */
const UNO = { nombre: 'Placa Arduino UNO con cable USB', paraQue: 'Es el cerebro: guarda tu programa y lo ejecuta una y otra vez.', cuidado: 'Conecta y desconecta cables con el USB desenchufado.' }
const NANO = { nombre: 'Placa Arduino Nano con cable USB', paraQue: 'Es el cerebro: un Arduino pequeño que se clava directo en la protoboard.', cuidado: 'Colócalo a caballo sobre el canal central, sin doblar sus patas. Conecta cables con el USB desenchufado.' }
const PROTO400 = { nombre: 'Protoboard de 400 puntos', paraQue: 'Base para armar el circuito sin soldar. Las líneas largas reparten 5 V (roja) y GND (azul).', cuidado: 'Los agujeros de una misma fila corta están unidos por dentro.' }
const JUMP = { nombre: 'Cables jumper', paraQue: 'Unen la placa con las piezas.', cuidado: 'Usa rojo para 5 V y negro para GND: así se revisa más rápido.' }
const SEMAF = { nombre: 'Módulo de semáforo de tres LED', paraQue: 'Tres luces (roja, amarilla y verde) en una plaquita.', cuidado: 'Patas R, Y, G y GND. Si el tuyo no trae resistencias, pon una de 220 Ω en cada color.' }
const BOT = { nombre: 'Botonera de 12 mm', paraQue: 'Entrada: avisa al Arduino cuando la presionas.', cuidado: 'Va a caballo sobre el canal central. Se usan dos patas en diagonal.' }
const BUZ = { nombre: 'Buzzer', paraQue: 'Salida de sonido.', cuidado: 'La pata larga (+) va al pin del Arduino.' }
const POTE = { nombre: 'Potenciómetro de 500 kΩ', paraQue: 'Entrada que cambia poco a poco: el Arduino la lee como un número de 0 a 1023.', cuidado: 'Tres patas: orillas a 5 V y GND, centro al pin analógico.' }
const ULTRA = { nombre: 'Sensor ultrasónico', paraQue: 'Mide distancias con sonido que no se oye, como un murciélago.', cuidado: 'Cuatro patas: VCC, Trig, Echo y GND. No las cruces.' }
const SERVO = { nombre: 'Servomotor de 180°', paraQue: 'Motor que gira al ángulo exacto que le pides.', cuidado: 'Cable café: GND. Rojo: 5 V. Naranja: señal. No lo gires a la fuerza con la mano.' }
const DISPLAY = { nombre: 'Display de 7 segmentos', paraQue: 'Muestra un número del 0 al 9 encendiendo sus siete barritas.', cuidado: 'Cada segmento lleva su resistencia de 220 Ω. Las dos patas del centro son el común.' }
const R220S = n => ({ nombre: `${n} resistencias de 220 Ω`, paraQue: 'Protegen cada luz o segmento.', cuidado: 'Franjas rojo, rojo, café.' })
const L293D = { nombre: 'Puente H L293D', paraQue: 'Chip que da fuerza a dos motores y permite invertir su giro.', cuidado: 'La muesca marca el lado de la pata 1. Va a caballo sobre el canal central.' }
const MOTORES = { nombre: '2 motores DC con caja reductora amarilla y 2 llantas', paraQue: 'Mueven al robot.', cuidado: 'No frenes las llantas con la mano.' }
const AAA = { nombre: 'Portabaterías con 4 pilas AAA (6 V)', paraQue: 'Energía solo para los motores.', cuidado: 'Su cable negro se une al GND del Arduino. Su cable rojo NUNCA va al pin 5 V.' }
const BAT9 = { nombre: 'Batería de 9 V', paraQue: 'Energía para el Arduino cuando no está el cable USB.', cuidado: 'Positivo al pin VIN y negativo a GND. No la dejes conectada al guardar.' }
const TRANS = { nombre: 'Transistor 2N2222A', paraQue: 'Interruptor electrónico: deja que un pin del Arduino maneje un motor.', cuidado: 'Cara plana hacia ti: emisor, base, colector.' }
const DIO = { nombre: 'Diodo', paraQue: 'Protege al transistor del golpe eléctrico del motor.', cuidado: 'La franja va hacia el positivo.' }
const HELICE = { nombre: 'Motor DC estándar con hélice', paraQue: 'Mueve aire o agua.', cuidado: 'Aleja los dedos y el cabello de la hélice.' }
const IDE = { nombre: 'Computadora con Arduino IDE', paraQue: 'Aquí se escribe el programa y se envía a la placa.', cuidado: 'En Herramientas elige la placa y el puerto correctos antes de subir.' }

const RIELES = ['Lleva 5 V y GND a la protoboard', 'Con un cable rojo une el pin 5V del Arduino con la línea roja. Con uno negro, un pin GND con la línea azul.', null, undefined, ['5V', 'GND']]
const SUBIR = ['Sube el programa', 'Conecta el USB, copia el programa en el Arduino IDE y presiona la flecha «Subir». Espera el mensaje «Subido».']
const F_SUBIR = ['El programa no sube', 'En Herramientas revisa la placa y el puerto. Desconecta y vuelve a conectar el USB.']
const F_GND = ['Algunas piezas funcionan y otras no', 'Revisa que la línea azul esté unida a GND del Arduino y la roja a 5V.']
const F_CAL = ['Algo se calienta', 'Desconecta el USB y las pilas de inmediato y avisa a tu docente.']
const F_DISPLAY = ['El display muestra los números al revés (apagado donde debe encender)', 'Tu display es de ánodo común: en el programa cambia ANODO_COMUN a true y lleva las patas del común a 5 V en lugar de GND.']

// Conexiones que se repiten (componente, pin de la pieza, pin de la placa, nota)
const C_DISPLAY = [
  ['DISPLAY 7 SEG', 'a via R220', 'D2'], ['DISPLAY 7 SEG', 'b via R220', 'D3'], ['DISPLAY 7 SEG', 'c via R220', 'D4'], ['DISPLAY 7 SEG', 'd via R220', 'D5'],
  ['DISPLAY 7 SEG', 'e via R220', 'D6'], ['DISPLAY 7 SEG', 'f via R220', 'D7'], ['DISPLAY 7 SEG', 'g via R220', 'D8'], ['DISPLAY 7 SEG', 'Común', 'GND', 'cátodo común'],
]
const C_SEMAF = [['SEMAFORO', 'R (rojo)', 'A1'], ['SEMAFORO', 'Y (amarillo)', 'A2'], ['SEMAFORO', 'G (verde)', 'A3'], ['SEMAFORO', 'GND', 'GND']]
const C_BOT_A = [['BOTON A', 'Pata 1', 'A4', 'INPUT_PULLUP'], ['BOTON A', 'Pata 2', 'GND']]
const C_BOT_B = [['BOTON B', 'Pata 1', 'A5', 'INPUT_PULLUP'], ['BOTON B', 'Pata 2', 'GND']]
const C_BUZ = [['BUZZER', '+', 'D10'], ['BUZZER', '-', 'GND']]
const C_POT = [['POTENCIOMETRO', 'Orilla 1', '5V'], ['POTENCIOMETRO', 'Centro', 'A0'], ['POTENCIOMETRO', 'Orilla 2', 'GND']]
const C_ULTRA = [['ULTRASONICO', 'VCC', '5V'], ['ULTRASONICO', 'Trig', 'D11'], ['ULTRASONICO', 'Echo', 'D12'], ['ULTRASONICO', 'GND', 'GND']]
const C_SERVO = [['SERVO', 'Señal (naranja)', 'D9'], ['SERVO', 'Rojo', '5V'], ['SERVO', 'Café', 'GND']]

// Trozos de programa
const K_DISPLAY = `const bool ANODO_COMUN = false;   // cambia a true si tu display es de anodo comun
const int SEG[7] = {2, 3, 4, 5, 6, 7, 8};   // segmentos a b c d e f g
const byte NUM[10] = {0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110,
                      0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111};

void mostrar(int n) {
  for (int i = 0; i < 7; i++) {
    bool encendido = bitRead(NUM[n], i);
    digitalWrite(SEG[i], ANODO_COMUN ? !encendido : encendido);
  }
}
`
const K_DISPLAY_SETUP = '  for (int i = 0; i < 7; i++) pinMode(SEG[i], OUTPUT);\n'
const K_ULTRA = `const int TRIG = 11;
const int ECHO = 12;

long distanciaCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long t = pulseIn(ECHO, HIGH, 25000);
  if (t == 0) return 400;   // nada cerca
  return t / 58;
}
`
const E_DISPLAY = ['El display y sus números', 'Cada número es una lista de siete «sí o no», uno por segmento. La función mostrar(n) enciende los segmentos del número n.', 'mostrar(5);']
const E_ULTRA = ['Medir la distancia', 'El sensor lanza un sonido y mide cuánto tarda en volver el eco. Dividir ese tiempo para 58 da centímetros.', 'long d = distanciaCm();']

module.exports = { UNO, NANO, PROTO400, JUMP, SEMAF, BOT, BUZ, POTE, ULTRA, SERVO, DISPLAY, R220S, L293D, MOTORES, AAA, BAT9, TRANS, DIO, HELICE, IDE,
  RIELES, SUBIR, F_SUBIR, F_GND, F_CAL, F_DISPLAY, C_DISPLAY, C_SEMAF, C_BOT_A, C_BOT_B, C_BUZ, C_POT, C_ULTRA, C_SERVO, K_DISPLAY, K_DISPLAY_SETUP, K_ULTRA, E_DISPLAY, E_ULTRA }
