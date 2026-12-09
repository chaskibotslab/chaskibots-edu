// Cómo se ordena la galería: a cada proyecto le toca un grupo de su sección.

const POR_GRUPO: Record<string, string[]> = {
  // Robots
  'Motores y chasis': ['primeros-motores'],
  'Minisumo autónomo': ['minisumo', 'minisumo-esp32', 'minisumo-paladin'],
  'Radiocontrol (RC)': ['minisumo-rc', 'rc-esp32', 'rc-ps-esp32', 'robo-wifi'],
  'Robots de combate': ['warbot-tambor', 'warbot-disco', 'warbot-abyss', 'warbot-riptide', 'warbot-fathom', 'warbot-cuna', 'warbot-auto'],
  'Seguidores de línea': ['seguidor', 'seguidor-freno', 'seguidor-esp32', 'seguidor-pro', 'seguidor-velocidad'],
  // La galería muestra cada grupo en las dos secciones con sus proyectos de esa sección.
  'Raspberry Pi y Python': ['rpi-seguidor', 'rpi-semaforo', 'rpi-distancia'],
  'Visión artificial (Jetson Nano)': ['jetson-seguidor-camara', 'jetson-carrera-camara'],
  'Perro robot (cuadrúpedo)': ['perro-primeros-pasos', 'perro-explorador', 'perro-guia-camara'],
  'Seguidores de luz': ['sigue-luz', 'huye-luz'],
  'Obstáculos y exploración': ['evita-ir', 'sigueme', 'evita-obstaculos', 'anticaida', 'aspirador', 'explorador', 'sigue-pared', 'laberinto'],
  // Electrónica
  Luces: ['led-pila', 'dos-pilas', 'primer-led', 'tres-brillos', 'tres-leds', 'fade', 'super-maquina', 'rgb', 'led-tapa', 'pico-parpadeo', 'mega-barra'],
  Semáforos: ['semaforo-carros', 'semaforo-cruce', 'semaforo-peatones', 'semaforo'],
  'Entradas y sonido': ['boton-sin-arduino', 'pulsador-led', 'buzzer', 'pot-brillo', 'pico-perilla', 'luz-nocturna', 'joystick-leds', 'reflejos'],
  'Distancia y servos': ['mide-distancia', 'estacionamiento', 'alarma-proximidad', 'contador-personas', 'mueve-servo', 'puerta-automatica', 'dispensador', 'basurero'],
  // La ruta del ESP32, en orden: del primer LED a la página web.
  'ESP32 paso a paso': ['esp32-led-placa', 'esp32-primer-led', 'esp32-semaforo', 'esp32-pulsador', 'esp32-respira', 'esp32-perilla', 'esp32-luz-nocturna', 'esp32-rgb', 'esp32-timbre', 'esp32-multitarea', 'esp32-servo', 'esp32-estacionamiento', 'esp32-wifi-luces'],
}

export const GRUPOS = Object.keys(POR_GRUPO)

export function grupoDe(id: string): string | null {
  return GRUPOS.find(g => POR_GRUPO[g].includes(id)) ?? null
}

/** Dentro de un grupo, del más fácil al más difícil (el orden de la lista). */
export function ordenEnGrupo(id: string): number {
  const g = grupoDe(id)
  return g ? POR_GRUPO[g].indexOf(id) : 999
}
