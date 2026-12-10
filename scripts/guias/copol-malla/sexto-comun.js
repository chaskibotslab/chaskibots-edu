/**
 * COPOL · 6.º EGB · piezas, conexiones y trozos de programa compartidos.
 *
 * Pines fijos de 6.º (Arduino UNO), los mismos en todos los proyectos:
 *   pantalla LCD I2C: SDA A4, SCL A5 · joystick: X A0, Y A1, botón D2 · perilla: A2 · sensor PIR: A3
 *   botoneras: D3 y D4 · buzzer: D5 · LED verde D6, LED rojo D7 · motor paso a paso: D8–D11
 *   puente H L293D: EN1 D9, IN1 D7, IN2 D8, EN2 D10, IN3 D11, IN4 D12
 */
const LCD = { nombre: 'Pantalla LCD con módulo I2C', paraQue: 'Muestra dos líneas de 16 letras. Con el módulo I2C solo usa 4 cables.', cuidado: 'Si no se ven las letras, gira con un destornillador el tornillo azul de atrás (contraste).' }
const JOY = { nombre: 'Módulo joystick', paraQue: 'Palanca con dos ejes (X, Y) y un botón al presionarla.', cuidado: 'Patas: GND, +5V, VRx, VRy y SW.' }
const PASO = { nombre: 'Motor paso a paso con su controlador', paraQue: 'Motor que gira por pasos exactos: se le puede pedir un ángulo preciso.', cuidado: 'El motor se enchufa en el conector blanco del controlador. Se alimenta con las pilas AAA, no con el Arduino.' }
const PIR = { nombre: 'Sensor PIR', paraQue: 'Detecta el movimiento de personas por su calor.', cuidado: 'Patas: VCC, OUT y GND. Al encender necesita unos 30 segundos para estabilizarse.' }
const LEDS = n => ({ nombre: `${n} LED de 5 mm con resistencia de 220 Ω`, paraQue: 'Luces indicadoras.', cuidado: 'Pata larga hacia el pin; la corta, por la resistencia, a GND.' })
const CAP = { nombre: 'Capacitor electrolítico de 10 µF', paraQue: 'Guarda un poco de energía y suaviza los cambios bruscos.', cuidado: 'Tiene lado: la franja con el signo – va a GND.' }
const AAA6 = { nombre: 'Portabaterías con 4 pilas AAA (6 V)', paraQue: 'Energía para los motores.', cuidado: 'Su negro se une a GND del Arduino. Su rojo nunca va al pin 5V.' }

const C_LCD = [['LCD I2C', 'VCC', '5V'], ['LCD I2C', 'GND', 'GND'], ['LCD I2C', 'SDA', 'A4'], ['LCD I2C', 'SCL', 'A5']]
const C_JOY = [['JOYSTICK', '+5V', '5V'], ['JOYSTICK', 'GND', 'GND'], ['JOYSTICK', 'VRx', 'A0'], ['JOYSTICK', 'VRy', 'A1'], ['JOYSTICK', 'SW', 'D2', 'INPUT_PULLUP']]
const C_POT = [['POTENCIOMETRO', 'Orilla 1', '5V'], ['POTENCIOMETRO', 'Centro', 'A2'], ['POTENCIOMETRO', 'Orilla 2', 'GND']]
const C_PIR = [['SENSOR PIR', 'VCC', '5V'], ['SENSOR PIR', 'OUT', 'A3'], ['SENSOR PIR', 'GND', 'GND']]
const C_BOT_A = [['BOTON A', 'Pata 1', 'D3', 'INPUT_PULLUP'], ['BOTON A', 'Pata 2', 'GND']]
const C_BOT_B = [['BOTON B', 'Pata 1', 'D4', 'INPUT_PULLUP'], ['BOTON B', 'Pata 2', 'GND']]
const C_BUZ = [['BUZZER', '+', 'D5'], ['BUZZER', '-', 'GND']]
const C_VERDE = [['LED VERDE', 'Ánodo (+)', 'D6'], ['LED VERDE', 'Cátodo (-) via R220', 'GND']]
const C_ROJO = [['LED ROJO', 'Ánodo (+)', 'D7'], ['LED ROJO', 'Cátodo (-) via R220', 'GND']]
const C_PASO = [['CONTROLADOR PASO A PASO', 'IN1', 'D8'], ['CONTROLADOR PASO A PASO', 'IN2', 'D9'], ['CONTROLADOR PASO A PASO', 'IN3', 'D10'], ['CONTROLADOR PASO A PASO', 'IN4', 'D11'],
  ['CONTROLADOR PASO A PASO', '–', 'GND', 'también el negro de las pilas AAA']]
const C_L293 = [
  ['L293D', 'Pata 1 (EN1)', 'D9'], ['L293D', 'Pata 2 (IN1)', 'D7'], ['L293D', 'Pata 7 (IN2)', 'D8'],
  ['L293D', 'Pata 9 (EN2)', 'D10'], ['L293D', 'Pata 10 (IN3)', 'D11'], ['L293D', 'Pata 15 (IN4)', 'D12'],
  ['L293D', 'Pata 16 (VCC lógica)', '5V'], ['L293D', 'Patas 4, 5, 12 y 13', 'GND', 'también el negro de las pilas AAA'],
]

const K_LCD = '#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);   // pantalla en SDA = A4 y SCL = A5. Si no muestra nada, prueba 0x3F\n'
const K_LCD_SETUP = '  lcd.init();\n  lcd.backlight();\n'
const K_PASO = '#include <Stepper.h>\nconst int PASOS_VUELTA = 2048;\nStepper motor(PASOS_VUELTA, 8, 10, 9, 11);\n'
const K_L293 = `const int EN1 = 9, IN1 = 7, IN2 = 8;      // motor izquierdo
const int EN2 = 10, IN3 = 11, IN4 = 12;   // motor derecho

void motores(int izq, int der) {          // de -255 (atras) a 255 (adelante)
  digitalWrite(IN1, izq > 0);
  digitalWrite(IN2, izq < 0);
  analogWrite(EN1, abs(izq));
  digitalWrite(IN3, der > 0);
  digitalWrite(IN4, der < 0);
  analogWrite(EN2, abs(der));
}
`
const K_L293_SETUP = '  pinMode(EN1, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);\n  pinMode(EN2, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);\n'

const E_LCD = ['Escribir en la pantalla', 'setCursor(columna, fila) elige dónde escribir; print escribe el texto. La fila de arriba es la 0.', 'lcd.setCursor(0, 0);\nlcd.print("Hola");']
const E_PASO = ['El motor paso a paso', 'Una vuelta completa son 2048 pasos. step(512) gira un cuarto de vuelta; con número negativo gira al revés.', 'motor.step(512);']
const E_L293 = ['La función motores()', 'Recibe la velocidad de cada rueda: positiva avanza, negativa retrocede y 0 se detiene.', 'motores(200, 200);']
const P_LCD = c => ['Conecta la pantalla', 'VCC a la línea roja, GND a la azul, SDA al pin A4 y SCL al pin A5.', null, c.map((x, i) => (x[0] === 'LCD I2C' ? i : -1)).filter(i => i >= 0)]
const P_PASO_PILAS = ['Dale energía al motor paso a paso', 'Rojo de las pilas AAA al «+» del controlador. Negro de las pilas al «–» del controlador y a la línea azul (GND).', 'El Arduino solo da las órdenes; la fuerza la ponen las pilas.']
const F_LCD = ['La pantalla enciende pero no muestra letras', 'Gira el tornillo azul de atrás. Si sigue en blanco, cambia 0x27 por 0x3F en el programa.']
const F_PASO = ['El motor vibra pero no gira', 'Revisa el orden IN1→D8, IN2→D9, IN3→D10, IN4→D11 y que las pilas AAA estén conectadas al controlador.']

module.exports = { LCD, JOY, PASO, PIR, LEDS, CAP, AAA6, C_LCD, C_JOY, C_POT, C_PIR, C_BOT_A, C_BOT_B, C_BUZ, C_VERDE, C_ROJO, C_PASO, C_L293,
  K_LCD, K_LCD_SETUP, K_PASO, K_L293, K_L293_SETUP, E_LCD, E_PASO, E_L293, P_LCD, P_PASO_PILAS, F_LCD, F_PASO }
