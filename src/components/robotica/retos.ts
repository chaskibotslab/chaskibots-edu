/**
 * ChaskiBlocks Robótica: los retos del simulador 3D (pista de 400 × 400 unidades).
 * Viven aparte de la escena para poder comprobarlos con pruebas automáticas.
 */
// Definición de laberintos/desafíos
export interface Collectible {
  id: string
  x: number
  z: number
  type: 'star' | 'gem' | 'coin' | 'key'
  collected?: boolean
}

export interface PushableObject {
  id: string
  x: number
  z: number
  type: 'cup' | 'box' | 'cylinder'
  radius: number
}

export interface Challenge {
  id: string
  name: string
  description: string
  category: 'laberinto' | 'coleccionables' | 'minisumo' | 'seguidor' | 'ia'
  obstacles: Array<{x: number, z: number, w: number, h: number}>
  start: { x: number, z: number, angle: number }
  goal: { x: number, z: number, radius: number }
  difficulty: 'easy' | 'medium' | 'hard'
  collectibles?: Collectible[]
  requireAllCollectibles?: boolean
  pushableObjects?: PushableObject[]
  dohyo?: { x: number, z: number, radius: number }
  winCondition?: 'reach_goal' | 'push_all_out'
  // Para seguidor de línea
  linePath?: Array<{x: number, z: number}>
  // Para retos de IA
  aiType?: 'color_detection' | 'object_avoidance' | 'pattern_recognition'
}

export type ChallengeCategory = 'laberinto' | 'coleccionables' | 'minisumo' | 'seguidor' | 'ia'

export const CATEGORY_INFO: Record<ChallengeCategory, { name: string }> = {
  laberinto: { name: 'Laberintos' },
  coleccionables: { name: 'Coleccionables' },
  minisumo: { name: 'Mini Sumo' },
  seguidor: { name: 'Seguidor de Línea' },
  ia: { name: 'Inteligencia Artificial' }
}

// Área de juego: 400x400 unidades (centrado en 200,200)
// El círculo 3D tiene radio 5, que equivale a 200 unidades desde el centro
// Todos los obstáculos deben estar entre 40 y 360 para quedar dentro del círculo
/**
 * Radio de choque del robot, algo mayor que su cuerpo (media diagonal ≈ 14 unidades).
 * Con el valor anterior (35) nueve retos tenían pasillos por los que el robot no cabía.
 */
export const RADIO_ROBOT = 25
export const ARENA_SIZE = 400
export const ARENA_CENTER = 200
export const ARENA_MARGIN = 50 // Margen desde el borde

export const CHALLENGES: Challenge[] = [
  // === LABERINTOS - NIVEL FÁCIL === (pasillos anchos ~100 unidades)
  {
    id: 'basic',
    name: 'Camino Recto',
    description: 'Llega a la meta en línea recta',
    category: 'laberinto',
    difficulty: 'easy',
    obstacles: [
      { x: 60, z: 100, w: 280, h: 15 },
      { x: 60, z: 285, w: 280, h: 15 },
    ],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 330, z: 200, radius: 35 }
  },
  {
    id: 'turn-right',
    name: 'Giro Derecha',
    description: 'Avanza y gira 90° a la derecha',
    category: 'laberinto',
    difficulty: 'easy',
    obstacles: [
      { x: 60, z: 100, w: 180, h: 15 },
      { x: 225, z: 100, w: 15, h: 100 },
      { x: 60, z: 285, w: 15, h: 15 },
      { x: 225, z: 285, w: 115, h: 15 },
    ],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 290, z: 330, radius: 35 }
  },
  {
    id: 'turn-left',
    name: 'Giro Izquierda',
    description: 'Avanza y gira 90° a la izquierda',
    category: 'laberinto',
    difficulty: 'easy',
    obstacles: [
      { x: 60, z: 115, w: 15, h: 15 },
      { x: 60, z: 285, w: 180, h: 15 },
      { x: 225, z: 115, w: 115, h: 15 },
      { x: 225, z: 200, w: 15, h: 100 },
    ],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 290, z: 70, radius: 35 }
  },
  // === LABERINTOS - NIVEL MEDIO === (pasillos ~90 unidades)
  {
    id: 'zigzag',
    name: 'Zigzag',
    description: 'Navega en zigzag entre obstáculos',
    category: 'laberinto',
    difficulty: 'medium',
    obstacles: [
      { x: 120, z: 60, w: 20, h: 100 },
      { x: 120, z: 240, w: 20, h: 100 },
      { x: 200, z: 100, w: 20, h: 200 },
      { x: 280, z: 60, w: 20, h: 100 },
      { x: 280, z: 240, w: 20, h: 100 },
    ],
    start: { x: 60, z: 200, angle: 0 },
    goal: { x: 340, z: 200, radius: 35 }
  },
  {
    id: 'slalom',
    name: 'Slalom',
    description: 'Zigzaguea entre los postes',
    category: 'laberinto',
    difficulty: 'medium',
    obstacles: [
      { x: 130, z: 60, w: 30, h: 60 },
      { x: 130, z: 280, w: 30, h: 60 },
      { x: 200, z: 140, w: 30, h: 120 },
      { x: 270, z: 60, w: 30, h: 60 },
      { x: 270, z: 280, w: 30, h: 60 },
    ],
    start: { x: 60, z: 200, angle: 0 },
    goal: { x: 340, z: 200, radius: 35 }
  },
  {
    id: 'u-turn',
    name: 'Media Vuelta',
    description: 'Da la vuelta y llega al otro lado',
    category: 'laberinto',
    difficulty: 'medium',
    obstacles: [
      { x: 60, z: 60, w: 220, h: 15 },
      { x: 60, z: 325, w: 220, h: 15 },
      { x: 265, z: 60, w: 15, h: 280 },
      { x: 140, z: 140, w: 80, h: 15 },
      { x: 140, z: 245, w: 80, h: 15 },
    ],
    start: { x: 100, z: 120, angle: 0 },
    goal: { x: 100, z: 280, radius: 35 }
  },
  {
    id: 'corridor',
    name: 'Corredor L',
    description: 'Navega por el pasillo en L',
    category: 'laberinto',
    difficulty: 'medium',
    obstacles: [
      { x: 60, z: 60, w: 15, h: 180 },
      { x: 150, z: 150, w: 15, h: 90 },
      { x: 60, z: 225, w: 180, h: 15 },
      { x: 150, z: 315, w: 190, h: 15 },
      { x: 225, z: 150, w: 15, h: 90 },
      { x: 325, z: 150, w: 15, h: 180 },
    ],
    start: { x: 105, z: 105, angle: 90 },
    goal: { x: 275, z: 270, radius: 35 }
  },
  // === LABERINTOS - NIVEL DIFÍCIL === (pasillos ~80 unidades)
  {
    id: 'spiral',
    name: 'Espiral',
    description: 'Navega por el camino en espiral',
    category: 'laberinto',
    difficulty: 'hard',
    obstacles: [
      { x: 50, z: 50, w: 300, h: 15 },
      { x: 50, z: 50, w: 15, h: 300 },
      { x: 50, z: 335, w: 300, h: 15 },
      { x: 335, z: 130, w: 15, h: 220 },
      { x: 130, z: 130, w: 220, h: 15 },
      { x: 130, z: 130, w: 15, h: 130 },
      { x: 130, z: 245, w: 130, h: 15 },
      { x: 245, z: 200, w: 15, h: 60 },
    ],
    start: { x: 90, z: 290, angle: -90 },
    goal: { x: 200, z: 180, radius: 30 }
  },
  {
    id: 'maze',
    name: 'Laberinto',
    description: 'Encuentra el camino correcto',
    category: 'laberinto',
    difficulty: 'hard',
    obstacles: [
      { x: 120, z: 50, w: 15, h: 130 },
      { x: 120, z: 260, w: 15, h: 90 },
      { x: 200, z: 120, w: 15, h: 150 },
      { x: 200, z: 50, w: 80, h: 15 },
      { x: 280, z: 50, w: 15, h: 130 },
      { x: 280, z: 260, w: 15, h: 90 },
      { x: 200, z: 335, w: 95, h: 15 },
    ],
    start: { x: 60, z: 320, angle: -90 },
    goal: { x: 340, z: 100, radius: 35 }
  },
  {
    id: 'obstacle-course',
    name: 'Carrera Obstáculos',
    description: 'Evita todos los obstáculos',
    category: 'laberinto',
    difficulty: 'hard',
    obstacles: [
      { x: 120, z: 80, w: 35, h: 35 },
      { x: 120, z: 285, w: 35, h: 35 },
      { x: 200, z: 180, w: 35, h: 35 },
      { x: 280, z: 80, w: 35, h: 35 },
      { x: 280, z: 285, w: 35, h: 35 },
    ],
    start: { x: 60, z: 200, angle: 0 },
    goal: { x: 340, z: 200, radius: 35 }
  },
  {
    id: 'snake',
    name: 'Serpiente',
    description: 'Sigue el camino serpenteante',
    category: 'laberinto',
    difficulty: 'hard',
    obstacles: [
      { x: 50, z: 50, w: 15, h: 130 },
      { x: 50, z: 220, w: 15, h: 130 },
      { x: 130, z: 120, w: 15, h: 160 },
      { x: 210, z: 50, w: 15, h: 130 },
      { x: 210, z: 220, w: 15, h: 130 },
      { x: 290, z: 120, w: 15, h: 160 },
    ],
    start: { x: 90, z: 320, angle: -90 },
    goal: { x: 340, z: 80, radius: 35 }
  },
  // === COLECCIONABLES (Tipo Picto Blocks) ===
  {
    id: 'collect-stars',
    name: 'Recolecta Estrellas',
    description: 'Recoge las 3 estrellas y llega a la meta',
    category: 'coleccionables',
    difficulty: 'easy',
    obstacles: [],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 340, z: 200, radius: 35 },
    collectibles: [
      { id: 's1', x: 150, z: 200, type: 'star' },
      { id: 's2', x: 230, z: 200, type: 'star' },
      { id: 's3', x: 310, z: 200, type: 'star' },
    ],
    requireAllCollectibles: true
  },
  {
    id: 'treasure-hunt',
    name: 'Caza del Tesoro',
    description: 'Recoge las gemas evitando obstáculos',
    category: 'coleccionables',
    difficulty: 'medium',
    obstacles: [
      { x: 150, z: 100, w: 20, h: 80 },
      { x: 150, z: 220, w: 20, h: 80 },
      { x: 250, z: 140, w: 20, h: 120 },
    ],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 340, z: 200, radius: 35 },
    collectibles: [
      { id: 'g1', x: 120, z: 120, type: 'gem' },
      { id: 'g2', x: 120, z: 280, type: 'gem' },
      { id: 'g3', x: 200, z: 200, type: 'gem' },
      { id: 'g4', x: 300, z: 120, type: 'gem' },
      { id: 'g5', x: 300, z: 280, type: 'gem' },
    ],
    requireAllCollectibles: true
  },
  {
    id: 'coin-path',
    name: 'Camino de Monedas',
    description: 'Sigue el rastro de monedas',
    category: 'coleccionables',
    difficulty: 'easy',
    obstacles: [
      { x: 60, z: 100, w: 280, h: 15 },
      { x: 60, z: 285, w: 280, h: 15 },
    ],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 330, z: 200, radius: 35 },
    collectibles: [
      { id: 'c1', x: 120, z: 200, type: 'coin' },
      { id: 'c2', x: 170, z: 200, type: 'coin' },
      { id: 'c3', x: 220, z: 200, type: 'coin' },
      { id: 'c4', x: 270, z: 200, type: 'coin' },
    ],
    requireAllCollectibles: false
  },
  {
    id: 'key-door',
    name: 'Llave y Puerta',
    description: 'Recoge la llave para abrir la meta',
    category: 'coleccionables',
    difficulty: 'medium',
    obstacles: [
      { x: 180, z: 60, w: 15, h: 130 },
      { x: 180, z: 230, w: 15, h: 130 },
    ],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 330, z: 200, radius: 35 },
    collectibles: [
      { id: 'k1', x: 120, z: 320, type: 'key' },
    ],
    requireAllCollectibles: true
  },
  {
    id: 'star-maze',
    name: 'Laberinto Estelar',
    description: 'Navega el laberinto recogiendo estrellas',
    category: 'coleccionables',
    difficulty: 'hard',
    obstacles: [
      { x: 100, z: 60, w: 15, h: 120 },
      { x: 100, z: 230, w: 15, h: 110 },
      { x: 180, z: 120, w: 15, h: 160 },
      { x: 260, z: 60, w: 15, h: 120 },
      { x: 260, z: 230, w: 15, h: 110 },
    ],
    start: { x: 60, z: 200, angle: 0 },
    goal: { x: 340, z: 200, radius: 35 },
    collectibles: [
      { id: 'sm1', x: 140, z: 100, type: 'star' },
      { id: 'sm2', x: 140, z: 300, type: 'star' },
      { id: 'sm3', x: 220, z: 200, type: 'star' },
      { id: 'sm4', x: 300, z: 100, type: 'star' },
      { id: 'sm5', x: 300, z: 300, type: 'star' },
    ],
    requireAllCollectibles: true
  },
  {
    id: 'gem-collector',
    name: 'Colector de Gemas',
    description: 'Recoge todas las gemas en orden',
    category: 'coleccionables',
    difficulty: 'hard',
    obstacles: [
      { x: 120, z: 60, w: 25, h: 60 },
      { x: 120, z: 280, w: 25, h: 60 },
      { x: 200, z: 140, w: 25, h: 120 },
      { x: 280, z: 60, w: 25, h: 60 },
      { x: 280, z: 280, w: 25, h: 60 },
    ],
    start: { x: 60, z: 200, angle: 0 },
    goal: { x: 340, z: 200, radius: 35 },
    collectibles: [
      { id: 'gc1', x: 100, z: 100, type: 'gem' },
      { id: 'gc2', x: 100, z: 300, type: 'gem' },
      { id: 'gc3', x: 170, z: 200, type: 'gem' },
      { id: 'gc4', x: 240, z: 100, type: 'gem' },
      { id: 'gc5', x: 240, z: 300, type: 'gem' },
      { id: 'gc6', x: 310, z: 200, type: 'gem' },
    ],
    requireAllCollectibles: true
  },
  // === MINI SUMO (empujar objetos fuera del dohyo) ===
  {
    id: 'sumo-basic',
    name: 'Mini Sumo Básico',
    description: 'Empuja el vaso fuera del dohyo',
    category: 'minisumo',
    difficulty: 'easy',
    obstacles: [],
    start: { x: 200, z: 280, angle: -90 },
    goal: { x: 200, z: 200, radius: 20 },
    dohyo: { x: 200, z: 200, radius: 150 },
    pushableObjects: [
      { id: 'cup1', x: 200, z: 150, type: 'cup', radius: 20 }
    ],
    winCondition: 'push_all_out'
  },
  {
    id: 'sumo-duo',
    name: 'Sumo Doble',
    description: 'Empuja los 2 vasos fuera del ring',
    category: 'minisumo',
    difficulty: 'medium',
    obstacles: [],
    start: { x: 200, z: 300, angle: -90 },
    goal: { x: 200, z: 200, radius: 20 },
    dohyo: { x: 200, z: 200, radius: 150 },
    pushableObjects: [
      { id: 'cup1', x: 150, z: 150, type: 'cup', radius: 20 },
      { id: 'cup2', x: 250, z: 150, type: 'cup', radius: 20 }
    ],
    winCondition: 'push_all_out'
  },
  {
    id: 'sumo-trio',
    name: 'Sumo Triple',
    description: 'Saca los 3 objetos del dohyo',
    category: 'minisumo',
    difficulty: 'medium',
    obstacles: [],
    start: { x: 200, z: 310, angle: -90 },
    goal: { x: 200, z: 200, radius: 20 },
    dohyo: { x: 200, z: 200, radius: 150 },
    pushableObjects: [
      { id: 'obj1', x: 150, z: 130, type: 'cylinder', radius: 18 },
      { id: 'obj2', x: 200, z: 100, type: 'cup', radius: 20 },
      { id: 'obj3', x: 250, z: 130, type: 'cylinder', radius: 18 }
    ],
    winCondition: 'push_all_out'
  },
  {
    id: 'sumo-boxes',
    name: 'Cajas Rebeldes',
    description: 'Empuja todas las cajas fuera del área',
    category: 'minisumo',
    difficulty: 'hard',
    obstacles: [],
    start: { x: 200, z: 320, angle: -90 },
    goal: { x: 200, z: 200, radius: 20 },
    dohyo: { x: 200, z: 200, radius: 160 },
    pushableObjects: [
      { id: 'box1', x: 140, z: 140, type: 'box', radius: 22 },
      { id: 'box2', x: 260, z: 140, type: 'box', radius: 22 },
      { id: 'box3', x: 200, z: 100, type: 'box', radius: 22 },
      { id: 'box4', x: 170, z: 180, type: 'box', radius: 18 }
    ],
    winCondition: 'push_all_out'
  },
  {
    id: 'sumo-challenge',
    name: 'Desafío Sumo',
    description: 'Limpia el dohyo de todos los objetos',
    category: 'minisumo',
    difficulty: 'hard',
    obstacles: [],
    start: { x: 200, z: 330, angle: -90 },
    goal: { x: 200, z: 200, radius: 20 },
    dohyo: { x: 200, z: 200, radius: 160 },
    pushableObjects: [
      { id: 'c1', x: 130, z: 130, type: 'cup', radius: 18 },
      { id: 'c2', x: 200, z: 90, type: 'cylinder', radius: 20 },
      { id: 'c3', x: 270, z: 130, type: 'cup', radius: 18 },
      { id: 'b1', x: 150, z: 200, type: 'box', radius: 16 },
      { id: 'b2', x: 250, z: 200, type: 'box', radius: 16 }
    ],
    winCondition: 'push_all_out'
  },
  // === SEGUIDOR DE LÍNEA ===
  {
    id: 'line-straight',
    name: 'Línea Recta',
    description: 'Sigue la línea recta hasta la meta',
    category: 'seguidor',
    difficulty: 'easy',
    obstacles: [],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 330, z: 200, radius: 35 },
    linePath: [
      { x: 70, z: 200 }, { x: 150, z: 200 }, { x: 230, z: 200 }, { x: 330, z: 200 }
    ]
  },
  {
    id: 'line-curve',
    name: 'Curva Suave',
    description: 'Sigue la línea con una curva',
    category: 'seguidor',
    difficulty: 'easy',
    obstacles: [],
    start: { x: 70, z: 280, angle: 0 },
    goal: { x: 330, z: 120, radius: 35 },
    linePath: [
      { x: 70, z: 280 }, { x: 130, z: 270 }, { x: 180, z: 240 }, 
      { x: 220, z: 200 }, { x: 260, z: 160 }, { x: 300, z: 130 }, { x: 330, z: 120 }
    ]
  },
  {
    id: 'line-zigzag',
    name: 'Zigzag',
    description: 'Sigue el patrón en zigzag',
    category: 'seguidor',
    difficulty: 'medium',
    obstacles: [],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 330, z: 200, radius: 35 },
    linePath: [
      { x: 70, z: 200 }, { x: 120, z: 120 }, { x: 170, z: 280 }, 
      { x: 220, z: 120 }, { x: 270, z: 280 }, { x: 330, z: 200 }
    ]
  },
  {
    id: 'line-loop',
    name: 'Circuito Cerrado',
    description: 'Completa el circuito circular',
    category: 'seguidor',
    difficulty: 'medium',
    obstacles: [],
    start: { x: 200, z: 320, angle: 180 },
    goal: { x: 200, z: 320, radius: 35 },
    linePath: [
      { x: 200, z: 320 }, { x: 120, z: 280 }, { x: 80, z: 200 }, 
      { x: 120, z: 120 }, { x: 200, z: 80 }, { x: 280, z: 120 },
      { x: 320, z: 200 }, { x: 280, z: 280 }, { x: 200, z: 320 }
    ]
  },
  {
    id: 'line-complex',
    name: 'Pista Compleja',
    description: 'Sigue la pista con múltiples curvas',
    category: 'seguidor',
    difficulty: 'hard',
    obstacles: [],
    start: { x: 70, z: 320, angle: 0 },
    goal: { x: 330, z: 80, radius: 35 },
    linePath: [
      { x: 70, z: 320 }, { x: 120, z: 300 }, { x: 150, z: 250 },
      { x: 130, z: 200 }, { x: 150, z: 150 }, { x: 200, z: 130 },
      { x: 250, z: 150 }, { x: 270, z: 200 }, { x: 250, z: 250 },
      { x: 280, z: 280 }, { x: 320, z: 250 }, { x: 340, z: 180 },
      { x: 330, z: 120 }, { x: 330, z: 80 }
    ]
  },
  {
    id: 'line-8',
    name: 'Figura 8',
    description: 'Sigue el patrón en forma de 8',
    category: 'seguidor',
    difficulty: 'hard',
    obstacles: [],
    start: { x: 200, z: 200, angle: -90 },
    goal: { x: 200, z: 200, radius: 30 },
    linePath: [
      { x: 200, z: 200 }, { x: 150, z: 150 }, { x: 100, z: 120 },
      { x: 80, z: 150 }, { x: 100, z: 200 }, { x: 150, z: 250 },
      { x: 200, z: 200 }, { x: 250, z: 150 }, { x: 300, z: 120 },
      { x: 320, z: 150 }, { x: 300, z: 200 }, { x: 250, z: 250 },
      { x: 200, z: 200 }
    ]
  },
  // === INTELIGENCIA ARTIFICIAL ===
  {
    id: 'ia-color-basic',
    name: 'Detecta Colores',
    description: 'Encuentra y llega a la zona del color indicado',
    category: 'ia',
    difficulty: 'easy',
    obstacles: [],
    start: { x: 200, z: 320, angle: -90 },
    goal: { x: 200, z: 100, radius: 50 },
    aiType: 'color_detection',
    collectibles: [
      { id: 'red', x: 100, z: 100, type: 'gem' },
      { id: 'green', x: 200, z: 100, type: 'star' },
      { id: 'blue', x: 300, z: 100, type: 'coin' }
    ]
  },
  {
    id: 'ia-avoid',
    name: 'Evita Obstáculos',
    description: 'Usa sensores para evitar obstáculos móviles',
    category: 'ia',
    difficulty: 'medium',
    obstacles: [
      { x: 150, z: 150, w: 30, h: 30 },
      { x: 250, z: 150, w: 30, h: 30 },
      { x: 200, z: 220, w: 30, h: 30 }
    ],
    start: { x: 200, z: 320, angle: -90 },
    goal: { x: 200, z: 80, radius: 40 },
    aiType: 'object_avoidance'
  },
  {
    id: 'ia-pattern',
    name: 'Reconoce Patrones',
    description: 'Identifica y sigue el patrón correcto',
    category: 'ia',
    difficulty: 'medium',
    obstacles: [],
    start: { x: 70, z: 200, angle: 0 },
    goal: { x: 330, z: 200, radius: 40 },
    aiType: 'pattern_recognition',
    collectibles: [
      { id: 'p1', x: 120, z: 150, type: 'star' },
      { id: 'p2', x: 170, z: 250, type: 'gem' },
      { id: 'p3', x: 220, z: 150, type: 'star' },
      { id: 'p4', x: 270, z: 250, type: 'gem' }
    ],
    requireAllCollectibles: true
  },
  {
    id: 'ia-maze-smart',
    name: 'Laberinto Inteligente',
    description: 'Usa IA para encontrar el camino más corto',
    category: 'ia',
    difficulty: 'hard',
    obstacles: [
      { x: 120, z: 80, w: 15, h: 120 },
      { x: 120, z: 250, w: 15, h: 100 },
      { x: 200, z: 150, w: 15, h: 100 },
      { x: 200, z: 300, w: 15, h: 50 },
      { x: 280, z: 80, w: 15, h: 120 },
      { x: 280, z: 250, w: 15, h: 100 }
    ],
    start: { x: 60, z: 200, angle: 0 },
    goal: { x: 340, z: 200, radius: 35 },
    aiType: 'object_avoidance'
  },
  {
    id: 'ia-hunt',
    name: 'Caza Inteligente',
    description: 'Encuentra todos los objetivos usando visión',
    category: 'ia',
    difficulty: 'hard',
    obstacles: [
      { x: 100, z: 100, w: 25, h: 25 },
      { x: 300, z: 100, w: 25, h: 25 },
      { x: 100, z: 300, w: 25, h: 25 },
      { x: 300, z: 300, w: 25, h: 25 }
    ],
    start: { x: 200, z: 200, angle: 0 },
    goal: { x: 200, z: 200, radius: 30 },
    aiType: 'color_detection',
    collectibles: [
      { id: 'h1', x: 80, z: 200, type: 'star' },
      { id: 'h2', x: 320, z: 200, type: 'star' },
      { id: 'h3', x: 200, z: 80, type: 'gem' },
      { id: 'h4', x: 200, z: 320, type: 'gem' },
      { id: 'h5', x: 150, z: 150, type: 'coin' },
      { id: 'h6', x: 250, z: 250, type: 'coin' }
    ],
    requireAllCollectibles: true
  }
]
