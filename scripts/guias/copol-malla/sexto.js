/** COPOL · 6.º EGB · malla 2027: ofimática, electrónica aplicada, Arduino UNO por bloques y carro robótico controlado. */
const { OFIMATICA, ELECTRONICA } = require('./sexto-p1p2.js')
const ARDUINO = require('./sexto-p3.js')
const { PROYECTOS, PRINCIPAL } = require('./sexto-p4.js')

module.exports = {
  nombre: 'Arduino UNO y carro robótico controlado',
  proyectoPrincipal: 'Carro robótico controlado',
  placa: 'placa-uno-r3',
  alimentacion: 'Cable USB · Batería de 9 V al pin VIN (Arduino) · 4 pilas AAA solo para los motores',
  notas: 'Pines fijos en todos los proyectos: LCD I2C en A4/A5, joystick en A0/A1/D2, perilla A2, PIR A3, botoneras D3/D4, buzzer D5, LED D6/D7, motor paso a paso D8–D11, L293D en D7–D12. Los motores nunca se alimentan del pin 5V.',
  descripcion: 'Kit 6to EGB — COPOL, malla 2027. Primer quimestre: ofimática y fundamentos de electrónica aplicada. Segundo quimestre: Arduino UNO con programación por bloques (simulador ChaskiBlocks Robótica) y doce proyectos que terminan en el carro robótico controlado. Además, los proyectos ChaskiBots: semáforo inteligente y cuatro proyectos más.',
  parciales: [
    ['Parcial 1 · Ofimática', OFIMATICA],
    ['Parcial 2 · Electrónica aplicada', ELECTRONICA],
    ['Parcial 3 · Arduino UNO por bloques', ARDUINO],
    ['Parcial 4 · Carro robótico controlado', PROYECTOS],
  ],
  principal: PRINCIPAL,
  nuestros: ['copol-practica-primer-led', 'copol-practica-pulsador', 'copol-practica-buzzer', 'copol-practica-tres-leds', 'copol-semaforo-inteligente',
    'copol-detector-obstaculos', 'copol-alarma', 'copol-control-servomotor', 'copol-piano-pulsadores'],
}
