/** COPOL · 7.º EGB · malla 2027: ofimática, electrónica aplicada y simulación, y la casa inteligente con Arduino Nano. */
module.exports = {
  nombre: 'Arduino Nano y casa inteligente',
  proyectoPrincipal: 'Casa inteligente',
  placa: 'placa-nano-v3',
  alimentacion: 'Cable USB · Batería de 9 V al pin VIN (Arduino Nano) · 4 pilas AAA solo para el ventilador y la bomba',
  notas: 'Pines fijos en todos los proyectos: OLED I2C en A4/A5, DHT11 en D2, sensor de suelo A0, perilla A1, botoneras D3/D4, luces D5/D6/D10/D11, LED rojo D12, relé D7, buzzer D8, ventilador (transistor) D9. El relé se usa solo con pilas, nunca con el tomacorriente.',
  descripcion: 'Kit 7mo EGB — COPOL, malla 2027. Primer quimestre: ofimática, electrónica aplicada y simulación robótica. Segundo quimestre: diseño, programación e implementación de la Casa Inteligente con Arduino Nano, en doce proyectos. Además, los proyectos ChaskiBots con ESP32: basurero inteligente y cuatro proyectos más.',
  parciales: [
    ['Parcial 1 · Ofimática', require('./septimo-p1.js')],
    ['Parcial 2 · Electrónica aplicada y simulación', require('./septimo-p2.js')],
    ['Parcial 3 · Diseño y programación de la casa inteligente', [...require('./septimo-p3a.js'), ...require('./septimo-p3b.js')]],
    ['Parcial 4 · Implementación de la casa inteligente', require('./septimo-p4a.js')],
  ],
  principal: require('./septimo-p4b.js'),
  nuestros: ['copol-practica-led-tapa', 'copol-practica-sensor-distancia', 'copol-practica-servomotor', 'copol-basurero-inteligente',
    'copol-contador-personas', 'copol-dispensador-automatico', 'copol-puerta-automatica', 'copol-alarma-proximidad'],
}
