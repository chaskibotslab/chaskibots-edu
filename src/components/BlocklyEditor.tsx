'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Play, Copy, RotateCcw, Save, Code, Bot, Cpu, Lightbulb, Gauge, Monitor, FileCode, FolderOpen, Loader2, Trash2, Globe, Lock, Maximize2, Minimize2, Box, Layers, Usb, Cable, X, Check, FilePlus2 } from 'lucide-react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import RobotSimulator from './RobotSimulator'
import { useAuth } from '@/components/AuthProvider'
import { CargaUsb } from '@/modules/laboratorio/ui/taller/CargarPlaca'
import '@/modules/laboratorio/ui/tema.css'
import ConexionesArduino from './chaskiblocks/ConexionesArduino'

// Importar simulador 3D dinámicamente para evitar errores de SSR
const RobotSimulator3D = dynamic(() => import('./RobotSimulator3D'), { 
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-white">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400 mx-auto mb-2" />
        <p className="text-xs text-gray-600">Cargando simulador 3D...</p>
      </div>
    </div>
  )
})

interface BlocklyProject {
  id: string
  projectName: string
  projectData: string
  createdAt: string
  updatedAt: string
  isPublic: boolean
}

// Definición de bloques personalizados para robótica
const CUSTOM_BLOCKS = `
Blockly.Blocks['robot_move_forward'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Mover adelante")
        .appendField(new Blockly.FieldNumber(100, 0, 255), "SPEED")
        .appendField("velocidad");
    this.appendDummyInput()
        .appendField("por")
        .appendField(new Blockly.FieldNumber(1000, 0, 10000), "TIME")
        .appendField("ms");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Mueve el robot hacia adelante");
  }
};

Blockly.Blocks['robot_move_backward'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Mover atrás")
        .appendField(new Blockly.FieldNumber(100, 0, 255), "SPEED")
        .appendField("velocidad");
    this.appendDummyInput()
        .appendField("por")
        .appendField(new Blockly.FieldNumber(1000, 0, 10000), "TIME")
        .appendField("ms");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Mueve el robot hacia atrás");
  }
};

Blockly.Blocks['robot_turn_left'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Girar izquierda")
        .appendField(new Blockly.FieldNumber(90, 0, 360), "ANGLE")
        .appendField("grados");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Gira el robot a la izquierda");
  }
};

Blockly.Blocks['robot_turn_right'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Girar derecha")
        .appendField(new Blockly.FieldNumber(90, 0, 360), "ANGLE")
        .appendField("grados");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Gira el robot a la derecha");
  }
};

Blockly.Blocks['robot_stop'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Detener robot");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(0);
    this.setTooltip("Detiene todos los motores");
  }
};

Blockly.Blocks['led_on'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Encender LED pin")
        .appendField(new Blockly.FieldNumber(13, 0, 53), "PIN");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(60);
    this.setTooltip("Enciende un LED en el pin especificado");
  }
};

Blockly.Blocks['led_off'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Apagar LED pin")
        .appendField(new Blockly.FieldNumber(13, 0, 53), "PIN");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(60);
    this.setTooltip("Apaga un LED en el pin especificado");
  }
};

Blockly.Blocks['led_blink'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Parpadear LED pin")
        .appendField(new Blockly.FieldNumber(13, 0, 53), "PIN");
    this.appendDummyInput()
        .appendField("cada")
        .appendField(new Blockly.FieldNumber(500, 100, 5000), "DELAY")
        .appendField("ms");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(60);
    this.setTooltip("Hace parpadear un LED");
  }
};

Blockly.Blocks['sensor_ultrasonic'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Leer sensor ultrasónico");
    this.appendDummyInput()
        .appendField("Trigger pin")
        .appendField(new Blockly.FieldNumber(9, 0, 53), "TRIG")
        .appendField("Echo pin")
        .appendField(new Blockly.FieldNumber(10, 0, 53), "ECHO");
    this.setOutput(true, "Number");
    this.setColour(210);
    this.setTooltip("Lee la distancia del sensor ultrasónico en cm");
  }
};

Blockly.Blocks['sensor_ir'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Leer sensor IR pin")
        .appendField(new Blockly.FieldNumber(2, 0, 53), "PIN");
    this.setOutput(true, "Boolean");
    this.setColour(210);
    this.setTooltip("Lee el sensor infrarrojo (detecta obstáculo)");
  }
};

Blockly.Blocks['servo_move'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Mover servo pin")
        .appendField(new Blockly.FieldNumber(9, 0, 53), "PIN");
    this.appendDummyInput()
        .appendField("a")
        .appendField(new Blockly.FieldNumber(90, 0, 180), "ANGLE")
        .appendField("grados");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Mueve un servomotor al ángulo especificado");
  }
};

Blockly.Blocks['motor_dc'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Motor DC")
        .appendField(new Blockly.FieldDropdown([["A","A"], ["B","B"]]), "MOTOR");
    this.appendDummyInput()
        .appendField("velocidad")
        .appendField(new Blockly.FieldNumber(150, 0, 255), "SPEED")
        .appendField(new Blockly.FieldDropdown([["adelante","FWD"], ["atrás","BWD"]]), "DIR");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Controla un motor DC");
  }
};

Blockly.Blocks['delay_ms'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Esperar")
        .appendField(new Blockly.FieldNumber(1000, 0, 60000), "MS")
        .appendField("milisegundos");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(120);
    this.setTooltip("Pausa la ejecución por el tiempo especificado");
  }
};

Blockly.Blocks['serial_print'] = {
  init: function() {
    this.appendValueInput("TEXT")
        .setCheck(null)
        .appendField("Imprimir en serial");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("Imprime un mensaje en el monitor serial");
  }
};

Blockly.Blocks['buzzer_tone'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Buzzer pin")
        .appendField(new Blockly.FieldNumber(8, 0, 53), "PIN");
    this.appendDummyInput()
        .appendField("frecuencia")
        .appendField(new Blockly.FieldNumber(1000, 100, 5000), "FREQ")
        .appendField("Hz por")
        .appendField(new Blockly.FieldNumber(500, 100, 5000), "DURATION")
        .appendField("ms");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("Reproduce un tono en el buzzer");
  }
};

// Nuevos bloques avanzados
Blockly.Blocks['robot_curve_left'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Curva izquierda")
        .appendField(new Blockly.FieldNumber(50, 0, 100), "RADIUS")
        .appendField("% radio");
    this.appendDummyInput()
        .appendField("por")
        .appendField(new Blockly.FieldNumber(1000, 0, 10000), "TIME")
        .appendField("ms");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Hace una curva hacia la izquierda");
  }
};

Blockly.Blocks['robot_curve_right'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Curva derecha")
        .appendField(new Blockly.FieldNumber(50, 0, 100), "RADIUS")
        .appendField("% radio");
    this.appendDummyInput()
        .appendField("por")
        .appendField(new Blockly.FieldNumber(1000, 0, 10000), "TIME")
        .appendField("ms");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Hace una curva hacia la derecha");
  }
};

Blockly.Blocks['robot_spin'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Girar sobre sí mismo")
        .appendField(new Blockly.FieldDropdown([["izquierda","LEFT"], ["derecha","RIGHT"]]), "DIR");
    this.appendDummyInput()
        .appendField("por")
        .appendField(new Blockly.FieldNumber(1000, 0, 10000), "TIME")
        .appendField("ms");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("Gira el robot sobre su propio eje");
  }
};

Blockly.Blocks['wait_until_distance'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Esperar hasta distancia")
        .appendField(new Blockly.FieldDropdown([["menor que","LT"], ["mayor que","GT"]]), "OP")
        .appendField(new Blockly.FieldNumber(20, 0, 400), "DIST")
        .appendField("cm");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(210);
    this.setTooltip("Espera hasta que el sensor detecte la distancia indicada");
  }
};

Blockly.Blocks['if_obstacle'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Si hay obstáculo a menos de")
        .appendField(new Blockly.FieldNumber(20, 0, 400), "DIST")
        .appendField("cm");
    this.appendStatementInput("DO")
        .setCheck(null)
        .appendField("hacer");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(210);
    this.setTooltip("Ejecuta acciones si detecta un obstáculo cercano");
  }
};

Blockly.Blocks['repeat_forever'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Repetir siempre");
    this.appendStatementInput("DO")
        .setCheck(null);
    this.setPreviousStatement(true, null);
    this.setColour(120);
    this.setTooltip("Repite las acciones indefinidamente");
  }
};

Blockly.Blocks['led_rgb'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("LED RGB color")
        .appendField(new Blockly.FieldDropdown([
          ["rojo","RED"], ["verde","GREEN"], ["azul","BLUE"],
          ["amarillo","YELLOW"], ["cian","CYAN"], ["magenta","MAGENTA"],
          ["blanco","WHITE"], ["apagado","OFF"]
        ]), "COLOR");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(60);
    this.setTooltip("Cambia el color del LED RGB");
  }
};

Blockly.Blocks['play_melody'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Reproducir melodía")
        .appendField(new Blockly.FieldDropdown([
          ["victoria","VICTORY"], ["error","ERROR"], ["inicio","START"],
          ["beep","BEEP"], ["alarma","ALARM"]
        ]), "MELODY");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(330);
    this.setTooltip("Reproduce una melodía predefinida");
  }
};
`

// Generadores de código Arduino
const ARDUINO_GENERATORS = `
Blockly.Arduino = new Blockly.Generator('Arduino');

Blockly.Arduino.ORDER_ATOMIC = 0;
Blockly.Arduino.ORDER_NONE = 99;

Blockly.Arduino.init = function(workspace) {
  Blockly.Arduino.definitions_ = Object.create(null);
  Blockly.Arduino.setups_ = Object.create(null);
};

Blockly.Arduino.finish = function(code) {
  var definitions = [];
  for (var name in Blockly.Arduino.definitions_) {
    definitions.push(Blockly.Arduino.definitions_[name]);
  }
  var setups = [];
  for (var name in Blockly.Arduino.setups_) {
    setups.push(Blockly.Arduino.setups_[name]);
  }
  return definitions.join('\\n') + '\\n\\nvoid setup() {\\n  Serial.begin(9600);\\n' + setups.join('\\n') + '\\n}\\n\\nvoid loop() {\\n' + code + '}\\n';
};

Blockly.Arduino.scrubNakedValue = function(line) {
  return line + ';\\n';
};

Blockly.Arduino.scrub_ = function(block, code) {
  var nextBlock = block.nextConnection && block.nextConnection.targetBlock();
  var nextCode = Blockly.Arduino.blockToCode(nextBlock);
  return code + nextCode;
};

// Generadores para cada bloque
Blockly.Arduino['robot_move_forward'] = function(block) {
  var speed = block.getFieldValue('SPEED');
  var time = block.getFieldValue('TIME');
  Blockly.Arduino.definitions_['motor_pins'] = '// Pines de motores\\nint motorA1 = 5;\\nint motorA2 = 6;\\nint motorB1 = 9;\\nint motorB2 = 10;';
  Blockly.Arduino.setups_['motor_setup'] = '  pinMode(motorA1, OUTPUT);\\n  pinMode(motorA2, OUTPUT);\\n  pinMode(motorB1, OUTPUT);\\n  pinMode(motorB2, OUTPUT);';
  return '  // Mover adelante\\n  analogWrite(motorA1, ' + speed + ');\\n  analogWrite(motorA2, 0);\\n  analogWrite(motorB1, ' + speed + ');\\n  analogWrite(motorB2, 0);\\n  delay(' + time + ');\\n';
};

Blockly.Arduino['robot_move_backward'] = function(block) {
  var speed = block.getFieldValue('SPEED');
  var time = block.getFieldValue('TIME');
  Blockly.Arduino.definitions_['motor_pins'] = '// Pines de motores\\nint motorA1 = 5;\\nint motorA2 = 6;\\nint motorB1 = 9;\\nint motorB2 = 10;';
  Blockly.Arduino.setups_['motor_setup'] = '  pinMode(motorA1, OUTPUT);\\n  pinMode(motorA2, OUTPUT);\\n  pinMode(motorB1, OUTPUT);\\n  pinMode(motorB2, OUTPUT);';
  return '  // Mover atrás\\n  analogWrite(motorA1, 0);\\n  analogWrite(motorA2, ' + speed + ');\\n  analogWrite(motorB1, 0);\\n  analogWrite(motorB2, ' + speed + ');\\n  delay(' + time + ');\\n';
};

Blockly.Arduino['robot_turn_left'] = function(block) {
  var angle = block.getFieldValue('ANGLE');
  var time = Math.round(angle * 5);
  Blockly.Arduino.definitions_['motor_pins'] = '// Pines de motores\\nint motorA1 = 5;\\nint motorA2 = 6;\\nint motorB1 = 9;\\nint motorB2 = 10;';
  return '  // Girar izquierda ' + angle + ' grados\\n  analogWrite(motorA1, 0);\\n  analogWrite(motorA2, 150);\\n  analogWrite(motorB1, 150);\\n  analogWrite(motorB2, 0);\\n  delay(' + time + ');\\n';
};

Blockly.Arduino['robot_turn_right'] = function(block) {
  var angle = block.getFieldValue('ANGLE');
  var time = Math.round(angle * 5);
  Blockly.Arduino.definitions_['motor_pins'] = '// Pines de motores\\nint motorA1 = 5;\\nint motorA2 = 6;\\nint motorB1 = 9;\\nint motorB2 = 10;';
  return '  // Girar derecha ' + angle + ' grados\\n  analogWrite(motorA1, 150);\\n  analogWrite(motorA2, 0);\\n  analogWrite(motorB1, 0);\\n  analogWrite(motorB2, 150);\\n  delay(' + time + ');\\n';
};

Blockly.Arduino['robot_stop'] = function(block) {
  return '  // Detener robot\\n  analogWrite(motorA1, 0);\\n  analogWrite(motorA2, 0);\\n  analogWrite(motorB1, 0);\\n  analogWrite(motorB2, 0);\\n';
};

Blockly.Arduino['led_on'] = function(block) {
  var pin = block.getFieldValue('PIN');
  Blockly.Arduino.setups_['led_' + pin] = '  pinMode(' + pin + ', OUTPUT);';
  return '  digitalWrite(' + pin + ', HIGH);\\n';
};

Blockly.Arduino['led_off'] = function(block) {
  var pin = block.getFieldValue('PIN');
  Blockly.Arduino.setups_['led_' + pin] = '  pinMode(' + pin + ', OUTPUT);';
  return '  digitalWrite(' + pin + ', LOW);\\n';
};

Blockly.Arduino['led_blink'] = function(block) {
  var pin = block.getFieldValue('PIN');
  var delay = block.getFieldValue('DELAY');
  Blockly.Arduino.setups_['led_' + pin] = '  pinMode(' + pin + ', OUTPUT);';
  return '  digitalWrite(' + pin + ', HIGH);\\n  delay(' + delay + ');\\n  digitalWrite(' + pin + ', LOW);\\n  delay(' + delay + ');\\n';
};

Blockly.Arduino['sensor_ultrasonic'] = function(block) {
  var trig = block.getFieldValue('TRIG');
  var echo = block.getFieldValue('ECHO');
  Blockly.Arduino.definitions_['ultrasonic_func'] = 'long readUltrasonic(int trigPin, int echoPin) {\\n  digitalWrite(trigPin, LOW);\\n  delayMicroseconds(2);\\n  digitalWrite(trigPin, HIGH);\\n  delayMicroseconds(10);\\n  digitalWrite(trigPin, LOW);\\n  long duration = pulseIn(echoPin, HIGH);\\n  return duration * 0.034 / 2;\\n}';
  Blockly.Arduino.setups_['ultrasonic_' + trig] = '  pinMode(' + trig + ', OUTPUT);\\n  pinMode(' + echo + ', INPUT);';
  return ['readUltrasonic(' + trig + ', ' + echo + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['sensor_ir'] = function(block) {
  var pin = block.getFieldValue('PIN');
  Blockly.Arduino.setups_['ir_' + pin] = '  pinMode(' + pin + ', INPUT);';
  return ['digitalRead(' + pin + ') == LOW', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['servo_move'] = function(block) {
  var pin = block.getFieldValue('PIN');
  var angle = block.getFieldValue('ANGLE');
  Blockly.Arduino.definitions_['servo_lib'] = '#include <Servo.h>\\nServo servo_' + pin + ';';
  Blockly.Arduino.setups_['servo_' + pin] = '  servo_' + pin + '.attach(' + pin + ');';
  return '  servo_' + pin + '.write(' + angle + ');\\n  delay(500);\\n';
};

Blockly.Arduino['motor_dc'] = function(block) {
  var motor = block.getFieldValue('MOTOR');
  var speed = block.getFieldValue('SPEED');
  var dir = block.getFieldValue('DIR');
  var pin1 = motor === 'A' ? 'motorA1' : 'motorB1';
  var pin2 = motor === 'A' ? 'motorA2' : 'motorB2';
  Blockly.Arduino.definitions_['motor_pins'] = '// Pines de motores\\nint motorA1 = 5;\\nint motorA2 = 6;\\nint motorB1 = 9;\\nint motorB2 = 10;';
  Blockly.Arduino.setups_['motor_setup'] = '  pinMode(motorA1, OUTPUT);\\n  pinMode(motorA2, OUTPUT);\\n  pinMode(motorB1, OUTPUT);\\n  pinMode(motorB2, OUTPUT);';
  if (dir === 'FWD') {
    return '  analogWrite(' + pin1 + ', ' + speed + ');\\n  analogWrite(' + pin2 + ', 0);\\n';
  } else {
    return '  analogWrite(' + pin1 + ', 0);\\n  analogWrite(' + pin2 + ', ' + speed + ');\\n';
  }
};

Blockly.Arduino['delay_ms'] = function(block) {
  var ms = block.getFieldValue('MS');
  return '  delay(' + ms + ');\\n';
};

Blockly.Arduino['serial_print'] = function(block) {
  var text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_NONE) || '""';
  return '  Serial.println(' + text + ');\\n';
};

Blockly.Arduino['buzzer_tone'] = function(block) {
  var pin = block.getFieldValue('PIN');
  var freq = block.getFieldValue('FREQ');
  var duration = block.getFieldValue('DURATION');
  Blockly.Arduino.setups_['buzzer_' + pin] = '  pinMode(' + pin + ', OUTPUT);';
  return '  tone(' + pin + ', ' + freq + ', ' + duration + ');\\n  delay(' + duration + ');\\n';
};

// Bloques básicos de control
Blockly.Arduino['controls_if'] = function(block) {
  var n = 0;
  var code = '';
  do {
    var conditionCode = Blockly.Arduino.valueToCode(block, 'IF' + n, Blockly.Arduino.ORDER_NONE) || 'false';
    var branchCode = Blockly.Arduino.statementToCode(block, 'DO' + n);
    code += (n > 0 ? ' else ' : '') + 'if (' + conditionCode + ') {\\n' + branchCode + '}';
    ++n;
  } while (block.getInput('IF' + n));
  if (block.getInput('ELSE')) {
    var branchCode = Blockly.Arduino.statementToCode(block, 'ELSE');
    code += ' else {\\n' + branchCode + '}';
  }
  return code + '\\n';
};

Blockly.Arduino['controls_repeat_ext'] = function(block) {
  var repeats = Blockly.Arduino.valueToCode(block, 'TIMES', Blockly.Arduino.ORDER_NONE) || '0';
  var branch = Blockly.Arduino.statementToCode(block, 'DO');
  return '  for (int i = 0; i < ' + repeats + '; i++) {\\n' + branch + '  }\\n';
};

Blockly.Arduino['controls_whileUntil'] = function(block) {
  var until = block.getFieldValue('MODE') == 'UNTIL';
  var argument0 = Blockly.Arduino.valueToCode(block, 'BOOL', Blockly.Arduino.ORDER_NONE) || 'false';
  var branch = Blockly.Arduino.statementToCode(block, 'DO');
  if (until) {
    argument0 = '!' + argument0;
  }
  return '  while (' + argument0 + ') {\\n' + branch + '  }\\n';
};

Blockly.Arduino['math_number'] = function(block) {
  var code = parseFloat(block.getFieldValue('NUM'));
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['text'] = function(block) {
  var code = '"' + block.getFieldValue('TEXT') + '"';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['logic_compare'] = function(block) {
  var OPERATORS = {
    'EQ': '==',
    'NEQ': '!=',
    'LT': '<',
    'LTE': '<=',
    'GT': '>',
    'GTE': '>='
  };
  var operator = OPERATORS[block.getFieldValue('OP')];
  var argument0 = Blockly.Arduino.valueToCode(block, 'A', Blockly.Arduino.ORDER_NONE) || '0';
  var argument1 = Blockly.Arduino.valueToCode(block, 'B', Blockly.Arduino.ORDER_NONE) || '0';
  return [argument0 + ' ' + operator + ' ' + argument1, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['logic_boolean'] = function(block) {
  var code = (block.getFieldValue('BOOL') == 'TRUE') ? 'true' : 'false';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['math_arithmetic'] = function(block) {
  var OPERATORS = {
    'ADD': '+',
    'MINUS': '-',
    'MULTIPLY': '*',
    'DIVIDE': '/',
    'POWER': null
  };
  var operator = OPERATORS[block.getFieldValue('OP')];
  var argument0 = Blockly.Arduino.valueToCode(block, 'A', Blockly.Arduino.ORDER_NONE) || '0';
  var argument1 = Blockly.Arduino.valueToCode(block, 'B', Blockly.Arduino.ORDER_NONE) || '0';
  if (operator === null) {
    return ['pow(' + argument0 + ', ' + argument1 + ')', Blockly.Arduino.ORDER_ATOMIC];
  }
  return [argument0 + ' ' + operator + ' ' + argument1, Blockly.Arduino.ORDER_ATOMIC];
};
`

// Toolbox XML con categorías
const TOOLBOX_XML = `
<xml id="toolbox" style="display: none">
  <category name="Robot" colour="160">
    <label text="Movimiento Básico"></label>
    <block type="robot_move_forward"></block>
    <block type="robot_move_backward"></block>
    <block type="robot_turn_left"></block>
    <block type="robot_turn_right"></block>
    <block type="robot_stop"></block>
    <label text="Movimiento Avanzado"></label>
    <block type="robot_curve_left"></block>
    <block type="robot_curve_right"></block>
    <block type="robot_spin"></block>
  </category>
  <category name="LEDs" colour="60">
    <block type="led_on"></block>
    <block type="led_off"></block>
    <block type="led_blink"></block>
    <block type="led_rgb"></block>
  </category>
  <category name="Sensores" colour="210">
    <block type="sensor_ultrasonic"></block>
    <block type="sensor_ir"></block>
    <block type="wait_until_distance"></block>
    <block type="if_obstacle"></block>
  </category>
  <category name="Motores" colour="290">
    <block type="servo_move"></block>
    <block type="motor_dc"></block>
  </category>
  <category name="Sonido" colour="330">
    <block type="buzzer_tone"></block>
    <block type="play_melody"></block>
  </category>
  <category name="Control" colour="120">
    <block type="delay_ms"></block>
    <block type="repeat_forever"></block>
    <block type="controls_repeat_ext">
      <value name="TIMES">
        <shadow type="math_number">
          <field name="NUM">10</field>
        </shadow>
      </value>
    </block>
    <block type="controls_whileUntil"></block>
    <block type="controls_if"></block>
  </category>
  <category name="Texto" colour="180">
    <block type="serial_print"></block>
    <block type="text"></block>
  </category>
  <category name="Matemáticas" colour="230">
    <block type="math_number"></block>
    <block type="math_arithmetic"></block>
    <block type="logic_compare"></block>
    <block type="logic_boolean"></block>
  </category>
</xml>
`

interface BlocklyEditorProps {
  onCodeChange?: (code: string) => void
  userId?: string
  userName?: string
}

// Tipo para comandos del simulador
interface SimulatorCommand {
  type: 'move_forward' | 'move_backward' | 'turn_left' | 'turn_right' | 'stop' | 
        'led_on' | 'led_off' | 'buzzer' | 'servo' | 'delay' | 'motor'
  params: any
  duration?: number
}

export default function BlocklyEditor({ onCodeChange, userId, userName }: BlocklyEditorProps) {
  const { user } = useAuth()
  const blocklyDiv = useRef<HTMLDivElement>(null)
  const workspaceRef = useRef<any>(null)
  const [generatedCode, setGeneratedCode] = useState('')
  const [placaReal, setPlacaReal] = useState<'uno' | 'nano'>('uno')
  const [copied, setCopied] = useState(false)
  const [isBlocklyLoaded, setIsBlocklyLoaded] = useState(false)
  const [rightPanelTab, setRightPanelTab] = useState<'code' | 'simulator' | 'wiring'>('simulator')
  
  // Estados para proyectos
  const [showProjectsModal, setShowProjectsModal] = useState(false)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [projects, setProjects] = useState<BlocklyProject[]>([])
  const [loadingProjects, setLoadingProjects] = useState(false)
  const [savingProject, setSavingProject] = useState(false)
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null)
  const [currentProjectName, setCurrentProjectName] = useState('')
  const [newProjectName, setNewProjectName] = useState('')
  const [isPublicProject, setIsPublicProject] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null)
  const [porBorrar, setPorBorrar] = useState<string | null>(null)
  const [simulatorMode, setSimulatorMode] = useState<'2d' | '3d'>('3d')
  
  // Función para extraer comandos de los bloques de Blockly
  const getBlocklyCommands = useCallback((): SimulatorCommand[] => {
    if (!workspaceRef.current) return []
    
    const Blockly = (window as any).Blockly
    if (!Blockly) return []
    
    const commands: SimulatorCommand[] = []
    const topBlocks = workspaceRef.current.getTopBlocks(true)
    
    const processBlock = (block: any) => {
      if (!block) return
      
      const blockType = block.type
      
      switch (blockType) {
        case 'robot_move_forward':
          commands.push({
            type: 'move_forward',
            params: { speed: block.getFieldValue('SPEED') || 100 },
            duration: block.getFieldValue('TIME') || 1000
          })
          break
        case 'robot_move_backward':
          commands.push({
            type: 'move_backward',
            params: { speed: block.getFieldValue('SPEED') || 100 },
            duration: block.getFieldValue('TIME') || 1000
          })
          break
        case 'robot_turn_left':
          const leftAngle = block.getFieldValue('ANGLE') || 90
          commands.push({
            type: 'turn_left',
            params: { angle: leftAngle },
            duration: Math.max(300, leftAngle * 8) // Duración proporcional al ángulo
          })
          break
        case 'robot_turn_right':
          const rightAngle = block.getFieldValue('ANGLE') || 90
          commands.push({
            type: 'turn_right',
            params: { angle: rightAngle },
            duration: Math.max(300, rightAngle * 8) // Duración proporcional al ángulo
          })
          break
        case 'robot_stop':
          commands.push({
            type: 'stop',
            params: {},
            duration: 100
          })
          break
        case 'led_on':
          commands.push({
            type: 'led_on',
            params: { pin: block.getFieldValue('PIN') || 13 },
            duration: 100
          })
          break
        case 'led_off':
          commands.push({
            type: 'led_off',
            params: { pin: block.getFieldValue('PIN') || 13 },
            duration: 100
          })
          break
        case 'delay_ms':
          commands.push({
            type: 'delay',
            params: {},
            duration: block.getFieldValue('MS') || 1000
          })
          break
        case 'servo_move':
          commands.push({
            type: 'servo',
            params: { angle: block.getFieldValue('ANGLE') || 90 },
            duration: 500
          })
          break
        case 'buzzer_tone':
          commands.push({
            type: 'buzzer',
            params: { 
              frequency: block.getFieldValue('FREQ') || 440,
              pin: block.getFieldValue('PIN') || 8
            },
            duration: block.getFieldValue('DURATION') || 500
          })
          break
        case 'robot_curve_left':
          commands.push({
            type: 'move_forward',
            params: { speed: block.getFieldValue('RADIUS') || 50, curve: 'left' },
            duration: block.getFieldValue('TIME') || 1000
          })
          break
        case 'robot_curve_right':
          commands.push({
            type: 'move_forward',
            params: { speed: block.getFieldValue('RADIUS') || 50, curve: 'right' },
            duration: block.getFieldValue('TIME') || 1000
          })
          break
        case 'robot_spin':
          const spinDir = block.getFieldValue('DIR') || 'LEFT'
          commands.push({
            type: spinDir === 'LEFT' ? 'turn_left' : 'turn_right',
            params: { angle: 360 },
            duration: block.getFieldValue('TIME') || 1000
          })
          break
        case 'play_melody':
          commands.push({
            type: 'buzzer',
            params: { melody: block.getFieldValue('MELODY') || 'BEEP' },
            duration: 1000
          })
          break
        case 'led_rgb':
          commands.push({
            type: 'led_on',
            params: { pin: 13, color: block.getFieldValue('COLOR') || 'WHITE' },
            duration: 100
          })
          break
      }
      
      // Procesar el siguiente bloque conectado
      const nextBlock = block.getNextBlock()
      if (nextBlock) {
        processBlock(nextBlock)
      }
    }
    
    // Procesar todos los bloques superiores
    topBlocks.forEach((block: any) => {
      processBlock(block)
    })
    
    return commands
  }, [])

  useEffect(() => {
    // Cargar Blockly dinámicamente
    const loadBlockly = async () => {
      if (typeof window === 'undefined') return
      
      const BlocklyModule = await import('blockly')
      await import('blockly/blocks')
      
      // Asignar Blockly a window para que eval pueda acceder
      const Blockly = BlocklyModule.default || BlocklyModule
      ;(window as any).Blockly = Blockly
      
      // Crear generador Arduino
      const BlocklyAny = Blockly as any
      
      // Crear objeto generador manualmente (compatible con todas las versiones de Blockly)
      const ArduinoGenerator: any = {
        name_: 'Arduino',
        FUNCTION_NAME_PLACEHOLDER_: '%{BKY_FUNCTION_NAME}%',
        FUNCTION_NAME_PLACEHOLDER_REGEXP_: /%\{BKY_FUNCTION_NAME\}%/g,
      }
      
      // Configurar propiedades del generador
      ArduinoGenerator.ORDER_ATOMIC = 0
      ArduinoGenerator.ORDER_NONE = 99
      ArduinoGenerator.definitions_ = Object.create(null)
      ArduinoGenerator.setups_ = Object.create(null)
      ArduinoGenerator.forBlock = ArduinoGenerator.forBlock || {}
      
      ArduinoGenerator.init = function() {
        this.definitions_ = Object.create(null)
        this.setups_ = Object.create(null)
      }
      
      ArduinoGenerator.finish = function(code: string) {
        const defs = Object.values(this.definitions_ || {}).join('\n')
        const setups = Object.values(this.setups_ || {}).join('\n')
        return defs + '\n\nvoid setup() {\n  Serial.begin(9600);\n' + setups + '\n}\n\nvoid loop() {\n' + code + '}\n'
      }
      
      ArduinoGenerator.scrubNakedValue = function(line: string) { return line + ';\n' }
      ArduinoGenerator.scrub_ = function(block: any, code: string) {
        const nextBlock = block.nextConnection && block.nextConnection.targetBlock()
        const nextCode = nextBlock ? this.blockToCode(nextBlock) : ''
        return code + nextCode
      }
      
      // Función para generar código de un bloque
      ArduinoGenerator.blockToCode = function(block: any, opt_thisOnly?: boolean) {
        if (!block) return ''
        if (block.isEnabled && !block.isEnabled()) return ''
        
        const func = this.forBlock[block.type] || this[block.type]
        if (!func) {
          console.warn('No generator for block type: ' + block.type)
          return ''
        }
        
        let code = func.call(this, block)
        if (Array.isArray(code)) {
          return code // Es una expresión con orden
        }
        
        if (opt_thisOnly) return code || ''
        
        // Procesar siguiente bloque
        const nextBlock = block.nextConnection && block.nextConnection.targetBlock()
        const nextCode = nextBlock ? this.blockToCode(nextBlock) : ''
        return (code || '') + nextCode
      }
      
      // Función para obtener código de un valor
      ArduinoGenerator.valueToCode = function(block: any, name: string, outerOrder: number) {
        const targetBlock = block.getInputTargetBlock(name)
        if (!targetBlock) return ''
        
        const tuple = this.blockToCode(targetBlock)
        if (!tuple) return ''
        
        if (Array.isArray(tuple)) {
          return tuple[0] // Retornar solo el código, ignorar orden por ahora
        }
        return tuple
      }
      
      // Función para obtener código de statements
      ArduinoGenerator.statementToCode = function(block: any, name: string) {
        const targetBlock = block.getInputTargetBlock(name)
        if (!targetBlock) return ''
        return this.blockToCode(targetBlock)
      }
      
      // Función principal para convertir workspace a código
      ArduinoGenerator.workspaceToCode = function(workspace: any) {
        if (!workspace) return ''
        
        this.init()
        
        const blocks = workspace.getTopBlocks(true)
        let code = ''
        
        for (const block of blocks) {
          const blockCode = this.blockToCode(block)
          if (blockCode) {
            code += blockCode
          }
        }
        
        return this.finish(code)
      }
      
      // Asignar a Blockly
      BlocklyAny.Arduino = ArduinoGenerator
      
      // Registrar bloques personalizados
      eval(CUSTOM_BLOCKS)
      
      // Registrar generadores usando forBlock (Blockly v10+) y el método antiguo
      const registerGenerator = (blockType: string, generatorFn: any) => {
        BlocklyAny.Arduino[blockType] = generatorFn
        if (BlocklyAny.Arduino.forBlock) {
          BlocklyAny.Arduino.forBlock[blockType] = generatorFn
        }
      }
      
      // Registrar todos los generadores manualmente
      registerGenerator('robot_move_forward', function(block: any) {
        const speed = block.getFieldValue('SPEED'), time = block.getFieldValue('TIME')
        BlocklyAny.Arduino.definitions_['motor_pins'] = '// Pines de motores\nint motorA1 = 5;\nint motorA2 = 6;\nint motorB1 = 9;\nint motorB2 = 10;'
        BlocklyAny.Arduino.setups_['motor_setup'] = '  pinMode(motorA1, OUTPUT);\n  pinMode(motorA2, OUTPUT);\n  pinMode(motorB1, OUTPUT);\n  pinMode(motorB2, OUTPUT);'
        return '  analogWrite(motorA1, ' + speed + ');\n  analogWrite(motorA2, 0);\n  analogWrite(motorB1, ' + speed + ');\n  analogWrite(motorB2, 0);\n  delay(' + time + ');\n'
      })
      registerGenerator('robot_move_backward', function(block: any) {
        const speed = block.getFieldValue('SPEED'), time = block.getFieldValue('TIME')
        BlocklyAny.Arduino.definitions_['motor_pins'] = '// Pines de motores\nint motorA1 = 5;\nint motorA2 = 6;\nint motorB1 = 9;\nint motorB2 = 10;'
        return '  analogWrite(motorA1, 0);\n  analogWrite(motorA2, ' + speed + ');\n  analogWrite(motorB1, 0);\n  analogWrite(motorB2, ' + speed + ');\n  delay(' + time + ');\n'
      })
      registerGenerator('robot_turn_left', function(block: any) {
        const angle = block.getFieldValue('ANGLE'), time = Math.round(angle * 5)
        return '  analogWrite(motorA1, 0);\n  analogWrite(motorA2, 150);\n  analogWrite(motorB1, 150);\n  analogWrite(motorB2, 0);\n  delay(' + time + ');\n'
      })
      registerGenerator('robot_turn_right', function(block: any) {
        const angle = block.getFieldValue('ANGLE'), time = Math.round(angle * 5)
        return '  analogWrite(motorA1, 150);\n  analogWrite(motorA2, 0);\n  analogWrite(motorB1, 0);\n  analogWrite(motorB2, 150);\n  delay(' + time + ');\n'
      })
      registerGenerator('robot_stop', function() {
        return '  analogWrite(motorA1, 0);\n  analogWrite(motorA2, 0);\n  analogWrite(motorB1, 0);\n  analogWrite(motorB2, 0);\n'
      })
      registerGenerator('led_on', function(block: any) {
        const pin = block.getFieldValue('PIN')
        BlocklyAny.Arduino.setups_['led_' + pin] = '  pinMode(' + pin + ', OUTPUT);'
        return '  digitalWrite(' + pin + ', HIGH);\n'
      })
      registerGenerator('led_off', function(block: any) {
        const pin = block.getFieldValue('PIN')
        BlocklyAny.Arduino.setups_['led_' + pin] = '  pinMode(' + pin + ', OUTPUT);'
        return '  digitalWrite(' + pin + ', LOW);\n'
      })
      registerGenerator('led_blink', function(block: any) {
        const pin = block.getFieldValue('PIN'), delayMs = block.getFieldValue('DELAY')
        BlocklyAny.Arduino.setups_['led_' + pin] = '  pinMode(' + pin + ', OUTPUT);'
        return '  digitalWrite(' + pin + ', HIGH);\n  delay(' + delayMs + ');\n  digitalWrite(' + pin + ', LOW);\n  delay(' + delayMs + ');\n'
      })
      registerGenerator('sensor_ultrasonic', function(block: any) {
        const trig = block.getFieldValue('TRIG'), echo = block.getFieldValue('ECHO')
        BlocklyAny.Arduino.definitions_['ultrasonic_func'] = 'long readUltrasonic(int trigPin, int echoPin) {\n  digitalWrite(trigPin, LOW);\n  delayMicroseconds(2);\n  digitalWrite(trigPin, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(trigPin, LOW);\n  long duration = pulseIn(echoPin, HIGH);\n  return duration * 0.034 / 2;\n}'
        BlocklyAny.Arduino.setups_['ultrasonic_' + trig] = '  pinMode(' + trig + ', OUTPUT);\n  pinMode(' + echo + ', INPUT);'
        return ['readUltrasonic(' + trig + ', ' + echo + ')', BlocklyAny.Arduino.ORDER_ATOMIC]
      })
      registerGenerator('sensor_ir', function(block: any) {
        const pin = block.getFieldValue('PIN')
        BlocklyAny.Arduino.setups_['ir_' + pin] = '  pinMode(' + pin + ', INPUT);'
        return ['digitalRead(' + pin + ') == LOW', BlocklyAny.Arduino.ORDER_ATOMIC]
      })
      registerGenerator('servo_move', function(block: any) {
        const pin = block.getFieldValue('PIN'), angle = block.getFieldValue('ANGLE')
        BlocklyAny.Arduino.definitions_['servo_lib'] = '#include <Servo.h>\nServo servo_' + pin + ';'
        BlocklyAny.Arduino.setups_['servo_' + pin] = '  servo_' + pin + '.attach(' + pin + ');'
        return '  servo_' + pin + '.write(' + angle + ');\n  delay(500);\n'
      })
      registerGenerator('motor_dc', function(block: any) {
        const motor = block.getFieldValue('MOTOR'), speed = block.getFieldValue('SPEED'), dir = block.getFieldValue('DIR')
        const pin1 = motor === 'A' ? 'motorA1' : 'motorB1', pin2 = motor === 'A' ? 'motorA2' : 'motorB2'
        BlocklyAny.Arduino.definitions_['motor_pins'] = '// Pines de motores\nint motorA1 = 5;\nint motorA2 = 6;\nint motorB1 = 9;\nint motorB2 = 10;'
        return dir === 'FWD' ? '  analogWrite(' + pin1 + ', ' + speed + ');\n  analogWrite(' + pin2 + ', 0);\n' : '  analogWrite(' + pin1 + ', 0);\n  analogWrite(' + pin2 + ', ' + speed + ');\n'
      })
      registerGenerator('delay_ms', function(block: any) { return '  delay(' + block.getFieldValue('MS') + ');\n' })
      registerGenerator('buzzer_tone', function(block: any) {
        const pin = block.getFieldValue('PIN'), freq = block.getFieldValue('FREQ'), duration = block.getFieldValue('DURATION')
        BlocklyAny.Arduino.setups_['buzzer_' + pin] = '  pinMode(' + pin + ', OUTPUT);'
        return '  tone(' + pin + ', ' + freq + ', ' + duration + ');\n  delay(' + duration + ');\n'
      })
      registerGenerator('math_number', function(block: any) { return [parseFloat(block.getFieldValue('NUM')), BlocklyAny.Arduino.ORDER_ATOMIC] })
      registerGenerator('text', function(block: any) { return ['"' + block.getFieldValue('TEXT') + '"', BlocklyAny.Arduino.ORDER_ATOMIC] })
      registerGenerator('logic_boolean', function(block: any) { return [block.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false', BlocklyAny.Arduino.ORDER_ATOMIC] })
      registerGenerator('serial_print', function(block: any) {
        const text = BlocklyAny.Arduino.valueToCode ? BlocklyAny.Arduino.valueToCode(block, 'TEXT', BlocklyAny.Arduino.ORDER_NONE) || '""' : '""'
        return '  Serial.println(' + text + ');\n'
      })
      
      if (blocklyDiv.current && !workspaceRef.current) {
        // Crear el toolbox desde XML
        const parser = new DOMParser()
        const toolboxDoc = parser.parseFromString(TOOLBOX_XML, 'text/xml')
        const toolbox = toolboxDoc.getElementById('toolbox')
        
        // Tema personalizado ChaskiBots
        const chaskiTheme = Blockly.Theme.defineTheme('chaski', {
          'name': 'chaski',
          'base': Blockly.Themes.Classic,
          'componentStyles': {
            'workspaceBackgroundColour': '#f8fafc',
            'toolboxBackgroundColour': '#ffffff',
            'toolboxForegroundColour': '#1e293b',
            'flyoutBackgroundColour': '#eef2f7',
            'flyoutForegroundColour': '#475569',
            'flyoutOpacity': 0.97,
            'scrollbarColour': '#94a3b8',
            'insertionMarkerColour': '#0f172a',
            'insertionMarkerOpacity': 0.3,
            'scrollbarOpacity': 0.5,
            'cursorColour': '#7c3aed',
          },
          'fontStyle': {
            'family': 'Inter, sans-serif',
            'weight': 'bold',
            'size': 12
          }
        } as any)
        
        workspaceRef.current = Blockly.inject(blocklyDiv.current, {
          toolbox: toolbox || undefined,
          theme: chaskiTheme,
          renderer: 'zelos',
          media: '/blockly-media/',
          grid: {
            spacing: 24,
            length: 2,
            colour: '#cbd5e1',
            snap: true
          },
          zoom: {
            controls: true,
            wheel: true,
            startScale: 1.0,
            maxScale: 3,
            minScale: 0.3,
            scaleSpeed: 1.2
          },
          trashcan: true,
          move: {
            scrollbars: true,
            drag: true,
            wheel: true
          }
        })
        
        // Listener para cambios
        workspaceRef.current.addChangeListener(() => {
          updateCode()
        })
        
        setIsBlocklyLoaded(true)
      }
    }
    
    loadBlockly()
    
    return () => {
      if (workspaceRef.current) {
        workspaceRef.current.dispose()
        workspaceRef.current = null
      }
    }
  }, [])

  // Redimensionar Blockly cuando cambie fullscreen
  useEffect(() => {
    if (workspaceRef.current) {
      const Blockly = (window as any).Blockly
      if (Blockly) {
        setTimeout(() => {
          Blockly.svgResize(workspaceRef.current)
        }, 100)
      }
    }
  }, [isFullscreen])

  const updateCode = () => {
    if (!workspaceRef.current) return
    
    try {
      const Blockly = (window as any).Blockly
      if (Blockly && Blockly.Arduino) {
        const code = Blockly.Arduino.workspaceToCode(workspaceRef.current)
        setGeneratedCode(code)
        onCodeChange?.(code)
      }
    } catch (e) {
      console.log('Error generating code:', e)
    }
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleReset = () => {
    if (workspaceRef.current) {
      workspaceRef.current.clear()
      setGeneratedCode('')
      setCurrentProjectId(null)
      setCurrentProjectName('')
      setAviso(null)
    }
  }

  // Obtener XML del workspace actual
  const getWorkspaceXml = (): string => {
    if (!workspaceRef.current) return ''
    const Blockly = (window as any).Blockly
    if (!Blockly) return ''
    const xml = Blockly.Xml.workspaceToDom(workspaceRef.current)
    return Blockly.Xml.domToText(xml)
  }

  // Cargar XML al workspace
  const loadWorkspaceXml = (xmlText: string) => {
    if (!workspaceRef.current || !xmlText) return
    const Blockly = (window as any).Blockly
    if (!Blockly) return
    workspaceRef.current.clear()
    const xml = Blockly.utils.xml.textToDom(xmlText)
    Blockly.Xml.domToWorkspace(xml, workspaceRef.current)
  }

  // Cargar proyectos del usuario
  const loadProjects = async () => {
    if (!userId) return
    setLoadingProjects(true)
    try {
      const res = await fetch(`/api/blockly-projects?userId=${userId}`)
      const data = await res.json()
      if (data.projects) {
        setProjects(data.projects.filter((p: BlocklyProject) => typeof p.projectData === 'string'))
      }
    } catch (error) {
      console.error('Error loading projects:', error)
    }
    setLoadingProjects(false)
  }

  // Guardar proyecto
  const handleSaveProject = async () => {
    if (!userId) {
      setAviso({ tipo: 'error', texto: 'Inicia sesión para guardar proyectos.' })
      return
    }
    
    const projectData = getWorkspaceXml()
    if (!projectData || projectData === '<xml xmlns="https://developers.google.com/blockly/xml"></xml>') {
      setAviso({ tipo: 'error', texto: 'No hay bloques para guardar.' })
      return
    }

    setSavingProject(true)
    try {
      if (currentProjectId) {
        // Actualizar proyecto existente
        const res = await fetch('/api/blockly-projects', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: currentProjectId,
            projectName: currentProjectName || newProjectName,
            projectData,
            isPublic: isPublicProject
          })
        })
        if (res.ok) {
          setAviso({ tipo: 'ok', texto: `Cambios guardados · ${new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}` })
          setShowSaveModal(false)
        } else if (res.status === 404) {
          // El proyecto ya no existe en la cuenta: el próximo guardado lo crea de nuevo
          setNewProjectName(currentProjectName)
          setCurrentProjectId(null)
          setAviso({ tipo: 'error', texto: 'Ese proyecto ya no existe en tu cuenta. Pulsa «Guardar» otra vez para crearlo.' })
        } else {
          setAviso({ tipo: 'error', texto: res.status === 401 ? 'Tu sesión venció. Vuelve a entrar.' : 'No se pudo guardar. Intenta de nuevo.' })
        }
      } else {
        // Crear nuevo proyecto
        if (!newProjectName.trim()) {
          setAviso({ tipo: 'error', texto: 'Escribe un nombre para el proyecto.' })
          setSavingProject(false)
          return
        }
        const res = await fetch('/api/blockly-projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            userName: userName || 'Anónimo',
            projectName: newProjectName,
            projectData,
            isPublic: isPublicProject
          })
        })
        const data = await res.json()
        if (res.ok && data.project) {
          setCurrentProjectId(data.project.id)
          setCurrentProjectName(newProjectName)
          setAviso({ tipo: 'ok', texto: 'Proyecto guardado en tu cuenta' })
          setShowSaveModal(false)
          setNewProjectName('')
        } else {
          setAviso({ tipo: 'error', texto: res.status === 401 ? 'Tu sesión venció. Vuelve a entrar.' : 'No se pudo guardar. Intenta de nuevo.' })
        }
      }
    } catch (error) {
      console.error('Error saving project:', error)
      setAviso({ tipo: 'error', texto: 'No se pudo guardar. Revisa tu conexión.' })
    }
    setSavingProject(false)
  }

  // Cargar un proyecto
  const handleLoadProject = (project: BlocklyProject) => {
    loadWorkspaceXml(project.projectData)
    setCurrentProjectId(project.id)
    setCurrentProjectName(project.projectName)
    setShowProjectsModal(false)
    updateCode()
  }

  // Eliminar proyecto
  const handleDeleteProject = async (projectId: string) => {
    setPorBorrar(null)
    try {
      const res = await fetch(`/api/blockly-projects?projectId=${projectId}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        setProjects(prev => prev.filter(p => p.id !== projectId))
        if (currentProjectId === projectId) {
          setCurrentProjectId(null)
          setCurrentProjectName('')
        }
      }
    } catch (error) {
      console.error('Error deleting project:', error)
    }
  }

  const btnBarra = 'flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50'
  const pestanas = [['simulator', 'Simulador', Monitor], ['code', 'Código Arduino', FileCode], ['wiring', 'Conexiones', Cable]] as const

  return (
    <div className={`flex flex-col overflow-hidden border border-slate-300 bg-white text-slate-900 ${
      isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-full rounded-lg'
    }`}>
      {/* Barra superior */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-1.5">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-slate-900 text-white"><Bot className="h-4 w-4" /></span>
        <div className="mr-1 leading-none">
          <div className="text-[13px] font-bold tracking-tight text-slate-900">ChaskiBlocks Robótica</div>
          <div className="mt-0.5 text-[10px] font-medium text-slate-500">Bloques para Arduino con simulador</div>
        </div>
        <span className="hidden h-6 w-px bg-slate-200 sm:block" />
        <div className="min-w-0 leading-none">
          <div className="max-w-[220px] truncate text-[13px] font-semibold text-slate-900">{currentProjectName || 'Proyecto sin guardar'}</div>
          <div className={`mt-0.5 max-w-[260px] truncate text-[10px] font-medium ${aviso?.tipo === 'error' ? 'text-red-600' : aviso ? 'text-green-700' : 'text-slate-500'}`} role={aviso ? 'status' : undefined}>
            {aviso ? aviso.texto : currentProjectId ? 'Guardado en tu cuenta' : userId ? 'Aún no está en tu cuenta' : 'Inicia sesión para guardar'}
          </div>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={handleReset} className={btnBarra}><FilePlus2 className="h-4 w-4 text-slate-500" /><span className="hidden sm:inline">Nuevo</span></button>
          {userId && (
            <>
              <button onClick={() => { loadProjects(); setPorBorrar(null); setShowProjectsModal(true) }} className={btnBarra}>
                <FolderOpen className="h-4 w-4 text-slate-500" /><span className="hidden sm:inline">Mis proyectos</span>
              </button>
              <button onClick={() => { setAviso(null); setShowSaveModal(true) }} className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-slate-700">
                <Save className="h-4 w-4" /><span className="hidden sm:inline">Guardar</span>
              </button>
            </>
          )}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            className="rounded-md border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-50"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex flex-1 overflow-hidden" style={{ minHeight: isFullscreen ? 'calc(100vh - 48px)' : '700px' }}>
        {/* Bloques */}
        <div className="relative min-h-full min-w-0 flex-1">
          <div ref={blocklyDiv} className="absolute inset-0 z-10 h-full w-full" />
          {!isBlocklyLoaded && (
            <div className="absolute inset-0 z-20 grid place-items-center bg-white">
              <div className="text-center">
                <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-500" />
                <p className="mt-2 text-sm text-slate-600">Cargando el editor de bloques…</p>
              </div>
            </div>
          )}
        </div>

        {/* Panel derecho */}
        <div className="flex min-w-0 shrink-0 flex-col overflow-hidden border-l border-slate-200 bg-white" style={{ width: 'clamp(450px, 42vw, 720px)' }}>
          <div className="flex items-center border-b border-slate-200 pr-2" role="tablist">
            {pestanas.map(([k, nombre, Icono]) => (
              <button key={k} role="tab" aria-selected={rightPanelTab === k} onClick={() => setRightPanelTab(k)}
                className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
                  rightPanelTab === k ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}>
                <Icono className="h-3.5 w-3.5" /> {nombre}
              </button>
            ))}
            {rightPanelTab === 'simulator' && (
              <div className="ml-auto flex rounded-md border border-slate-300 bg-slate-100 p-0.5" role="group" aria-label="Vista del simulador">
                {([['2d', 'Plano 2D', Layers], ['3d', 'Vista 3D', Box]] as const).map(([k, nombre, Icono]) => (
                  <button key={k} onClick={() => setSimulatorMode(k)} aria-pressed={simulatorMode === k}
                    className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${simulatorMode === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                    <Icono className="h-3 w-3" /> {nombre}
                  </button>
                ))}
              </div>
            )}
          </div>

          {rightPanelTab === 'simulator' ? (
            // Los dos simuladores quedan montados para no perder su estado al cambiar de vista
            <div className="relative flex-1" style={{ minHeight: '500px' }}>
              <div className={`absolute inset-0 overflow-auto ${simulatorMode === '2d' ? 'block' : 'hidden'}`}>
                <RobotSimulator />
              </div>
              <div className={`absolute inset-0 ${simulatorMode === '3d' ? 'block' : 'hidden'}`}>
                <RobotSimulator3D
                  onRequestCommands={getBlocklyCommands}
                  studentName={user?.name || userName || ''}
                  studentEmail={user?.email || ''}
                  courseId={user?.courseId || ''}
                  schoolId={user?.schoolId || ''}
                />
              </div>
            </div>
          ) : rightPanelTab === 'wiring' ? (
            <ConexionesArduino placa={placaReal} />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col">
              {/* Cargar a una placa de verdad por USB */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  Placa
                  <select value={placaReal} onChange={e => setPlacaReal(e.target.value as 'uno' | 'nano')}
                    className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900">
                    <option value="uno">Arduino UNO</option>
                    <option value="nano">Arduino Nano</option>
                  </select>
                </label>
                <button onClick={handleCopyCode} className={`ml-auto ${btnBarra}`}>
                  {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />} {copied ? 'Copiado' : 'Copiar'}
                </button>
                <CargaUsb
                  placa={placaReal}
                  nombre={placaReal === 'uno' ? 'Arduino UNO' : 'Arduino Nano'}
                  codigo={generatedCode}
                  boton={abrir => (
                    <button onClick={abrir} disabled={!generatedCode.trim()}
                      title={generatedCode.trim() ? 'Enviar este programa a tu Arduino por el cable USB' : 'Arma primero un programa con bloques'}
                      className="flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
                      <Usb className="h-3.5 w-3.5" /> Cargar a mi placa
                    </button>
                  )}
                />
              </div>
              <div className="min-h-0 flex-1 overflow-auto bg-slate-50 p-3">
                {generatedCode.trim() ? (
                  <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 font-mono text-[12px] leading-[1.55] text-slate-800">
                    {generatedCode.split('\n').map((l, i) => <div key={i} className="flex"><span className="mr-3 w-7 shrink-0 select-none text-right text-slate-400">{i + 1}</span><span className="whitespace-pre">{l || ' '}</span></div>)}
                  </pre>
                ) : (
                  <p className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-6 text-center text-sm text-slate-500">Arrastra bloques al área de trabajo: aquí aparecerá el programa de Arduino que generan.</p>
                )}
              </div>
              <p className="border-t border-slate-200 bg-white px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                Conecta tu Arduino por USB y pulsa «Cargar a mi placa» (Chrome o Edge en computadora). Los motores van en los pines 5, 6, 9 y 10. También puedes copiar el código y pegarlo en el Arduino IDE.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Ventana: mis proyectos */}
      {showProjectsModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4">
          <div className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><FolderOpen className="h-4 w-4 text-slate-500" /> Mis proyectos</h3>
              <button onClick={() => setShowProjectsModal(false)} aria-label="Cerrar" className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><X className="h-4 w-4" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {loadingProjects ? (
                <p className="flex items-center gap-2 py-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Leyendo tus proyectos…</p>
              ) : projects.length === 0 ? (
                <p className="rounded-md border border-dashed border-slate-300 px-3 py-6 text-center text-sm text-slate-500">Todavía no tienes proyectos guardados. Arma un programa y pulsa «Guardar».</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-md border border-slate-200">
                  {projects.map(project => (
                    <li key={project.id} className="flex items-center gap-3 px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-slate-900">
                          {project.projectName}
                          {project.isPublic ? <Globe className="h-3 w-3 shrink-0 text-green-700" aria-label="Público" /> : <Lock className="h-3 w-3 shrink-0 text-slate-400" aria-label="Privado" />}
                          {project.id === currentProjectId && <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">abierto</span>}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {new Date(project.updatedAt).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                      <button onClick={() => handleLoadProject(project)} className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700">Abrir</button>
                      {porBorrar === project.id
                        ? <button onClick={() => handleDeleteProject(project.id)} className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-700">Confirmar</button>
                        : <button onClick={() => setPorBorrar(project.id)} aria-label={`Borrar ${project.projectName}`} title="Borrar de mi cuenta" className="rounded-md border border-slate-300 p-1.5 text-slate-500 hover:border-red-300 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Ventana: guardar */}
      {showSaveModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900"><Save className="h-4 w-4 text-slate-500" /> {currentProjectId ? 'Guardar cambios' : 'Guardar en mi cuenta'}</h3>
              <button onClick={() => setShowSaveModal(false)} aria-label="Cerrar" className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 p-4">
              <label className="block text-xs font-semibold text-slate-700">
                Nombre del proyecto
                <input
                  type="text" autoFocus
                  value={currentProjectId ? currentProjectName : newProjectName}
                  onChange={(e) => currentProjectId ? setCurrentProjectName(e.target.value) : setNewProjectName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleSaveProject() }}
                  placeholder="Robot que esquiva obstáculos"
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </label>
              <div className="flex items-center gap-2">
                <button onClick={() => setIsPublicProject(!isPublicProject)} aria-pressed={isPublicProject}
                  className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${isPublicProject ? 'border-green-300 bg-green-50 text-green-700' : 'border-slate-300 bg-white text-slate-700'}`}>
                  {isPublicProject ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  {isPublicProject ? 'Público' : 'Privado'}
                </button>
                <span className="text-[11px] text-slate-500">{isPublicProject ? 'Otras personas pueden ver tu proyecto.' : 'Solo tú puedes verlo.'}</span>
              </div>
              {aviso?.tipo === 'error' && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{aviso.texto}</p>}
            </div>
            <div className="flex gap-2 border-t border-slate-200 p-4">
              <button onClick={() => setShowSaveModal(false)} className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancelar</button>
              <button onClick={handleSaveProject} disabled={savingProject} className="flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-60">
                {savingProject ? <><Loader2 className="h-4 w-4 animate-spin" /> Guardando…</> : <><Save className="h-4 w-4" /> Guardar</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
