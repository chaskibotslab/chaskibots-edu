/**
 * COPOL · 7.º EGB · piezas, conexiones y trozos de programa compartidos (Arduino Nano, casa inteligente).
 *
 * Pines fijos de 7.º, los mismos en todos los proyectos:
 *   pantalla OLED I2C: SDA A4, SCL A5 · DHT11: D2 · sensor de humedad de suelo: A0 · perilla: A1
 *   botoneras: D3 y D4 · luces: sala D5, cocina D6, dormitorio D10, jardín D11 · LED rojo de alarma D12
 *   relé: D7 · buzzer: D8 · ventilador (transistor): D9
 */
const { NANO, PROTO400, JUMP, BOT, BUZ, POTE, TRANS, DIO, IDE, RIELES, SUBIR, F_GND, F_CAL } = require('./arduino.js')
const { CAP, AAA6 } = require('./sexto-comun.js')

const OLED = { nombre: 'Pantalla OLED con módulo I2C', paraQue: 'Pantalla pequeña de 128 × 64 puntos: muestra texto, números y dibujos con solo 4 cables.', cuidado: 'Revisa el orden de sus patas (GND, VCC, SCL, SDA): cambia según el modelo.' }
const DHT = { nombre: 'Sensor DHT11', paraQue: 'Mide la temperatura y la humedad del aire.', cuidado: 'En el módulo de 3 patas: señal (S o DATA), VCC y GND. Solo se puede leer cada 2 segundos.' }
const SUELO = { nombre: 'Sensor de humedad de suelo', paraQue: 'Mide cuánta agua hay en la tierra de una maceta.', cuidado: 'Solo las puntas van en la tierra: la parte con electrónica no debe mojarse.' }
const RELE = { nombre: 'Módulo relé de 1 canal', paraQue: 'Interruptor que se maneja con una señal: permite encender aparatos que el Arduino no puede alimentar.', cuidado: 'En clase solo se usa con pilas. Nunca lo conectes a un tomacorriente.' }
const VENT = { nombre: 'Motor DC con hélice', paraQue: 'El ventilador de la casa.', cuidado: 'Aleja los dedos y el cabello de la hélice.' }
const LUCES = n => ({ nombre: `${n} LED de 5 mm con resistencia de 220 Ω`, paraQue: 'Las luces de las habitaciones.', cuidado: 'Pata larga hacia el pin; la corta, por la resistencia, a GND.' })
const R_BASE = { nombre: 'Resistencia de 220 Ω', paraQue: 'Protege la base del transistor.' }

const C_OLED = [['OLED I2C', 'VCC', '5V'], ['OLED I2C', 'GND', 'GND'], ['OLED I2C', 'SDA', 'A4'], ['OLED I2C', 'SCL', 'A5']]
const C_DHT = [['DHT11', 'VCC', '5V'], ['DHT11', 'DATA', 'D2'], ['DHT11', 'GND', 'GND']]
const C_SUELO = [['SENSOR DE SUELO', 'VCC', '5V'], ['SENSOR DE SUELO', 'AO', 'A0'], ['SENSOR DE SUELO', 'GND', 'GND']]
const C_POT = [['POTENCIOMETRO', 'Orilla 1', '5V'], ['POTENCIOMETRO', 'Centro', 'A1'], ['POTENCIOMETRO', 'Orilla 2', 'GND']]
const C_BOT_A = [['BOTON A', 'Pata 1', 'D3', 'INPUT_PULLUP'], ['BOTON A', 'Pata 2', 'GND']]
const C_BOT_B = [['BOTON B', 'Pata 1', 'D4', 'INPUT_PULLUP'], ['BOTON B', 'Pata 2', 'GND']]
const C_BUZ = [['BUZZER', '+', 'D8'], ['BUZZER', '-', 'GND']]
const C_RELE = [['RELE', 'VCC', '5V'], ['RELE', 'IN', 'D7'], ['RELE', 'GND', 'GND']]
const C_VENT = [['TRANSISTOR', 'Base via R220', 'D9'], ['TRANSISTOR', 'Emisor', 'GND', 'también el negro de las pilas AAA']]
const luz = (nombre, pin) => [[nombre, 'Ánodo (+)', pin], [nombre, 'Cátodo (-) via R220', 'GND']]
const C_SALA = luz('LUZ SALA', 'D5'), C_COCINA = luz('LUZ COCINA', 'D6'), C_DORM = luz('LUZ DORMITORIO', 'D10'), C_JARDIN = luz('LUZ JARDIN', 'D11'), C_ROJO = luz('LED ROJO', 'D12')

const de = (conex, ...comps) => conex.map((c, i) => (comps.includes(c[0]) ? i : -1)).filter(i => i >= 0)

const K_OLED = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 oled(128, 64, &Wire, -1);   // pantalla en SDA = A4 y SCL = A5

void titulo(const __FlashStringHelper* texto) {   // borra y escribe el titulo de arriba
  oled.clearDisplay();
  oled.setTextSize(1);
  oled.setCursor(0, 0);
  oled.print(texto);
  oled.drawLine(0, 10, 127, 10, SSD1306_WHITE);
  oled.setCursor(0, 18);
}
`
const K_OLED_SETUP = '  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);   // si no enciende, prueba 0x3D\n  oled.setTextColor(SSD1306_WHITE);\n'
const K_DHT = '#include <DHT.h>\nDHT clima(2, DHT11);                 // sensor en el pin D2\n'
const K_DHT_SETUP = '  clima.begin();\n'
const K_RELE = `const int RELE = 7;
const bool RELE_ENCENDIDO = LOW;     // si tu rele funciona al reves, cambia LOW por HIGH
void rele(bool encender) {
  digitalWrite(RELE, encender ? RELE_ENCENDIDO : !RELE_ENCENDIDO);
}
`
const K_SUELO = `const int SUELO = A0;
int humedadSuelo() {                 // 0 = tierra seca, 100 = muy mojada
  return constrain(map(analogRead(SUELO), 1000, 350, 0, 100), 0, 100);
}
`

const E_OLED = ['Escribir en la pantalla OLED', 'titulo() borra y escribe el encabezado. Después se escribe con print y, al final, display() lo muestra todo de una vez.', 'titulo(F("Clima"));\noled.print(21);\noled.display();']
const E_DHT = ['Leer el clima', 'readTemperature() entrega los grados y readHumidity() el porcentaje de humedad del aire.', 'float t = clima.readTemperature();']
const E_RELE = ['La función rele()', 'rele(true) cierra el interruptor y rele(false) lo abre. Algunos módulos funcionan al revés: por eso hay una línea para ajustarlo.', 'rele(true);']
const E_SUELO = ['Humedad de 0 a 100', 'El sensor entrega un número alto cuando la tierra está seca. La función lo convierte en un porcentaje.', 'int h = humedadSuelo();']

const P_NANO = ['Coloca el Arduino Nano', 'A caballo sobre el canal central, en un extremo de la protoboard, con el USB hacia afuera.', 'Presiona parejo, sin doblar las patas.']
const P_OLED = c => ['Conecta la pantalla OLED', 'VCC a la línea roja, GND a la azul, SDA al pin A4 y SCL al pin A5.', 'Lee los nombres impresos en la pantalla: el orden de las patas cambia.', de(c, 'OLED I2C')]
const P_DHT = c => ['Conecta el sensor DHT11', 'VCC a la línea roja, GND a la azul y la señal al pin D2.', null, de(c, 'DHT11')]
const P_SUELO = c => ['Conecta el sensor de suelo', 'VCC a la línea roja, GND a la azul y la salida AO al pin A0.', null, de(c, 'SENSOR DE SUELO')]
const P_RELE = c => ['Conecta el relé', 'VCC a la línea roja, GND a la azul e IN al pin D7.', null, de(c, 'RELE')]
const P_VENT = c => ['Arma el ventilador', 'Transistor con el emisor a la línea azul; del pin D9, la resistencia de 220 Ω hasta la base. Motor entre el rojo de las pilas AAA y el colector. Diodo en paralelo con el motor (franja hacia el rojo). Negro de las pilas a la línea azul.', 'El motor usa las pilas, no el Arduino.', de(c, 'TRANSISTOR')]

const F_SUBIR = ['El programa no sube', 'En Herramientas elige la placa «Arduino Nano» y el puerto. Si falla, en Procesador prueba «ATmega328P (Old Bootloader)».']
const F_OLED = ['La pantalla queda negra', 'Revisa SDA en A4 y SCL en A5, y que VCC y GND no estén cruzados. Si sigue, cambia 0x3C por 0x3D.']
const F_DHT = ['La temperatura no aparece o sale «nan»', 'Revisa la pata de señal en D2 y espera dos segundos entre lecturas.']
const F_RELE = ['El relé funciona al revés', 'Cambia LOW por HIGH en la línea RELE_ENCENDIDO.']
const F_SUELO = ['La humedad siempre marca 0 o 100', 'Mide con el sensor al aire y en un vaso con agua, y ajusta los números 1000 y 350 del programa.']

module.exports = { NANO, PROTO400, JUMP, BOT, BUZ, POTE, TRANS, DIO, IDE, RIELES, SUBIR, F_GND, F_CAL, CAP, AAA6,
  OLED, DHT, SUELO, RELE, VENT, LUCES, R_BASE,
  C_OLED, C_DHT, C_SUELO, C_POT, C_BOT_A, C_BOT_B, C_BUZ, C_RELE, C_VENT, C_SALA, C_COCINA, C_DORM, C_JARDIN, C_ROJO, de,
  K_OLED, K_OLED_SETUP, K_DHT, K_DHT_SETUP, K_RELE, K_SUELO, E_OLED, E_DHT, E_RELE, E_SUELO,
  P_NANO, P_OLED, P_DHT, P_SUELO, P_RELE, P_VENT, F_SUBIR, F_OLED, F_DHT, F_RELE, F_SUELO }
