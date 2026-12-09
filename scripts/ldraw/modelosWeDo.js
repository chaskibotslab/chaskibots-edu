// Modelos LEGO WeDo 2.0 con piezas reales: genera los .ldr, los empaqueta en public/ldraw/wedo/*.mpd
// y escribe src/components/lego/wedo/guiasWeDo.generado.ts (pasos de armado y partes que se mueven).
// Uso: node modelosWeDo.js <carpeta ldraw>
//
// Medidas reales de las piezas eléctricas (ver conexiones.js y bbox.js), en LDU (1 tetón = 20, 1 ladrillo = 24 de alto):
//  - Smart Hub 19071: 6×8 tetones y 72 de alto (3 ladrillos). Origen arriba, al centro. Por debajo encaja en 4×8.
//      Su luz y su botón verde están arriba, hacia -z (z ≈ -52).
//  - Motor mediano 21980: origen arriba; el eje sale por la cara z = -20, a 26 por debajo del tope (y = 26).
//      Por debajo (y = 52) encaja en 2×5 tetones, de z = 0 a z = 100.
//  - Sensores 20844 (movimiento) y 20841 (inclinación): ladrillos de 2×4; el de movimiento «mira» hacia +x.
//  - Ladrillo Technic 1×N: agujeros a 10 por debajo del tope, entre tetón y tetón.
// Regla de las uniones: todo va sobre tetones, o en ejes que pasan por agujeros. Dos engranajes de 24 dientes
// engranan a 60 de distancia; el tornillo sin fin y el engranaje de 24, a 40.
// Arriba = -y. El piso está en y = 0.
//
// Cada paso coloca UN tipo de pieza (pueden ser varias iguales): `tipo` es la pieza del catálogo
// (public/ldraw/piezas/<tipo>.mpd, ver packpiezas.js) que el alumno debe elegir en «Construir».
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process')
const lib = process.argv[2]
if (!lib) { console.error('Uso: node modelosWeDo.js <carpeta ldraw>'); process.exit(1) }

// ── Orientaciones (matriz 3×3 por filas: mundo = M · local) ──
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1]
const GIRO_90 = [0, 0, -1, 0, 1, 0, 1, 0, 0]     // x local → +z, z local → -x
const GIRO_270 = [0, 0, 1, 0, 1, 0, -1, 0, 0]    // x local → -z, z local → +x
const EJE_VERTICAL = [0, -1, 0, 1, 0, 0, 0, 0, 1]   // eje (x local) parado
const ENGRANAJE_ACOSTADO = [1, 0, 0, 0, 0, -1, 0, 1, 0] // engranaje (gira en z local) girando en vertical
const TETONES_A_X = [0, -1, 0, 1, 0, 0, 0, 0, 1]    // placa con los tetones hacia +x, su largo hacia abajo/arriba
const TETONES_A_X_CRUZADA = [0, -1, 0, 0, 0, -1, 1, 0, 0] // igual, con su largo de lado (z)
const mul = (A, B) => [0, 1, 2].flatMap(i => [0, 1, 2].map(j => A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]))
const rotX = g => { const a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c] }
const num = v => +v.toFixed(4)
const aplicar = (M, pos, l) => [0, 1, 2].map(i => num(M[i * 3] * l[0] + M[i * 3 + 1] * l[1] + M[i * 3 + 2] * l[2] + pos[i]))

// ── Colores LDraw ──
const BLANCO = 15, GRIS = 71, NEGRO = 0, ROJO = 4, AMARILLO = 14, LIMA = 27, AZUL = 322, NARANJA = 191, VERDE = 2, CAFE = 70

const p = (color, x, y, z, m, pieza) => `1 ${color} ${x} ${y} ${z} ${m.map(num).join(' ')} ${pieza}`
const lados = f => [f(-1), f(1)]
/** `gira`: parte móvil a la que pertenecen las piezas del paso. `cuenta`: cuántas piezas son (si no, una por línea). */
const paso = (tipo, titulo, info, lineas, gira, cuenta) => ({ tipo, titulo, info, lineas, gira, cuenta })
const LUZ_HUB = [0, -2, -52]
const rueda = (x, m) => [p(GRIS, x, -38, -80, m, '55982.dat'), p(NEGRO, x, -38, -80, m, '58090.dat')]

// ───────────────────────────────────────────────────────────── Milo
// Frente = +z. Eje de las ruedas en z = -80, a 38 del piso (radio de la llanta).
const MILO = {
  id: 'milo', nombre: 'Milo, el explorador', emoji: '🚙',
  descripcion: 'El vehículo explorador: el motor mueve las dos ruedas con un par de engranajes y el sensor de movimiento va arriba, como una cabeza.',
  equipo: 'Smart Hub, motor mediano, 2 engranajes de 24 dientes, bujes de seguro y sensor de movimiento',
  luz: aplicar(I, [0, -144, 40], LUZ_HUB),
  partes: {
    ruedas: { pivote: [0, -38, -80], eje: [1, 0, 0], fuente: 'x', factor: -1 / 38 },
    motor: { pivote: [70, -98, -80], eje: [1, 0, 0], fuente: 'x', factor: 1 / 38 },
  },
  medidas: { frente: 100, radio: 38 },
  pasos: [
    paso('technic_1x12', 'Vigas con agujeros de 1×12 (2)', 'Dos ladrillos Technic largos, uno a cada lado: son los rieles del chasis. Por sus agujeros pasará el eje de las ruedas.',
      lados(s => p(LIMA, s * 50, -48, 0, GIRO_90, '3895.dat'))),
    paso('ladrillo_2x6', 'Ladrillos de 2×6 (3)', 'Tres ladrillos atravesados unen los dos rieles por arriba. Ahora el chasis es una sola pieza firme.',
      [-80, -20, 100].map(z => p(BLANCO, 0, -72, z, I, '2456.dat'))),
    paso('placa_2x6', 'Placa de 2×6', 'Por debajo, en la punta de adelante: une los dos rieles también por abajo y sostendrá el patín.',
      [p(AZUL, 0, -24, 100, I, '3795.dat')]),
    paso('placa_2x2', 'Placa de 2×2', 'Debajo de la placa anterior, al centro. Baja el patín hasta la altura del piso.',
      [p(GRIS, 0, -16, 100, I, '3022.dat')]),
    paso('patin', 'Patín redondo', 'Milo no tiene ruedas adelante: resbala sobre este platillo redondo, que casi no roza.',
      [p(GRIS, 0, -8, 100, I, '2654a.dat')]),
    paso('motor_wedo', 'Motor mediano', 'El motor va atrás, atravesado, sobre el primer ladrillo. Su eje naranja queda mirando hacia un lado.',
      [p(BLANCO, 40, -124, -80, GIRO_90, '21980.dat')]),
    paso('eje_3', 'Eje de 3 del motor', 'El eje entra en el agujero en cruz del motor. Cuando el motor gire, el eje girará con él.',
      [p(NEGRO, 72, -98, -80, I, '4519.dat')], 'motor'),
    paso('engranaje_24', 'Engranaje del motor', 'Un engranaje de 24 dientes en el eje, pegado al motor.',
      [p(GRIS, 70, -98, -80, mul(rotX(7.5), GIRO_270), '3648b.dat')], 'motor'),
    paso('buje_medio', 'Medio buje de seguro', 'En la punta del eje: es el seguro que impide que el engranaje se salga.',
      [p(AMARILLO, 85, -98, -80, GIRO_270, '32123a.dat')], 'motor'),
    paso('eje_12', 'Eje largo de las ruedas', 'Un eje de 12 atraviesa los dos rieles por sus agujeros, justo debajo del motor. Gira libre dentro de los agujeros.',
      [p(NEGRO, 0, -38, -80, I, '3708.dat')], 'ruedas'),
    paso('buje', 'Bujes de seguro por dentro (2)', 'Un buje pegado a cada riel, por dentro. Son los seguros: sin ellos el eje se correría de lado y los engranajes se soltarían.',
      lados(s => p(GRIS, s * 30, -38, -80, GIRO_270, '3713.dat')), 'ruedas'),
    paso('engranaje_24', 'Engranaje de las ruedas', 'En el eje largo va otro engranaje de 24 dientes, justo debajo del primero: sus dientes se agarran.',
      [p(GRIS, 70, -38, -80, GIRO_270, '3648b.dat')], 'ruedas'),
    paso('buje', 'Buje de afuera', 'Al otro lado, un buje ocupa el mismo espacio que el engranaje, para que las dos ruedas queden parejas.',
      [p(GRIS, -70, -38, -80, GIRO_270, '3713.dat')], 'ruedas'),
    paso('rueda_wedo', 'Ruedas (2)', 'Una rueda en cada punta del eje largo. El motor mueve un engranaje, ese mueve al otro, y el eje hace girar las dos ruedas a la vez.',
      [...rueda(97, GIRO_270), ...rueda(-97, GIRO_90)], 'ruedas', 2),
    paso('hub_wedo', 'Smart Hub', 'El cerebro de Milo: va sobre los dos ladrillos de adelante. Guarda el programa, lleva las pilas, la luz de colores y el Bluetooth.',
      [p(BLANCO, 0, -144, 40, I, '19071.dat')]),
    paso('sensor_mov', 'Sensor de movimiento', 'Encima del hub, mirando al frente: es la «cabeza» de Milo. Mide si hay algo adelante. Su cable va al puerto 2 del hub y el del motor al puerto 1.',
      [p(BLANCO, 0, -168, 60, GIRO_90, '20844.dat')]),
  ],
}

// ─────────────────────────────────────────────────────── Ventilador
// El aire sale hacia +x. Eje del motor a 130 del piso.
const VENTILADOR = {
  id: 'ventilador', nombre: 'Ventilador', emoji: '🌀',
  descripcion: 'Una torre de ladrillos con el motor arriba. Las aspas son dos placas en cruz sujetas a una placa redonda que gira con el eje.',
  equipo: 'Smart Hub, motor mediano y sensor de movimiento',
  luz: aplicar(GIRO_90, [-80, -80, 0], LUZ_HUB),
  partes: { aspas: { pivote: [170, -130, 0], eje: [1, 0, 0], fuente: 'giro', factor: Math.PI / 180 } },
  medidas: { frente: 160 },
  pasos: [
    paso('base_6x16', 'Placa base de 6×16', 'Todo el ventilador se arma sobre esta placa grande, para que no se caiga cuando giren las aspas.',
      [p(VERDE, 0, -8, 0, I, '3027.dat')]),
    paso('hub_wedo', 'Smart Hub', 'El hub va acostado en un extremo de la base. Su peso también ayuda a que el ventilador no se vuelque.',
      [p(BLANCO, -80, -80, 0, GIRO_90, '19071.dat')]),
    paso('ladrillo_2x6', 'Torre de ladrillos de 2×6 (4)', 'Cuatro ladrillos, uno encima de otro, hacen la torre. Presiona bien cada uno: los tetones los mantienen unidos.',
      [0, 1, 2, 3].map(i => p(i % 2 ? AMARILLO : AZUL, 80, -32 - i * 24, 0, I, '2456.dat'))),
    paso('motor_wedo', 'Motor mediano', 'El motor se sienta en lo alto de la torre, con el eje naranja mirando hacia afuera de la base.',
      [p(BLANCO, 140, -156, 0, GIRO_90, '21980.dat')]),
    paso('eje_2', 'Eje de 2', 'El eje corto entra en el agujero en cruz del motor.',
      [p(NEGRO, 160, -130, 0, I, '3704.dat')], 'aspas'),
    paso('buje_medio', 'Medio buje', 'Separa las aspas del motor para que no rocen al girar.',
      [p(GRIS, 166, -130, 0, GIRO_270, '32123a.dat')], 'aspas'),
    paso('placa_redonda', 'Placa redonda con agujero en cruz', 'Esta placa redonda tiene un agujero en forma de cruz: el eje la atrapa y la obliga a girar con él.',
      [p(NARANJA, 180, -130, 0, TETONES_A_X, '4032a.dat')], 'aspas'),
    paso('placa_2x8', 'Aspas: placas de 2×8 en cruz (2)', 'La primera placa se pega a los tetones de la placa redonda; la segunda, cruzada, encima de la primera. ¡Cuatro aspas!',
      [p(BLANCO, 188, -130, 0, TETONES_A_X, '3034.dat'), p(ROJO, 196, -130, 0, TETONES_A_X_CRUZADA, '3034.dat')], 'aspas'),
    paso('sensor_mov', 'Sensor de movimiento', 'Al pie de la torre, mirando hacia donde sale el aire: verá cuando alguien se acerque. Motor al puerto 1 del hub, sensor al puerto 2.',
      [p(BLANCO, 120, -32, 40, I, '20844.dat')]),
  ],
}

// ──────────────────────────────────────────────────────── Compuerta
// El canal pasa junto al borde +x de la base. El motor gira un tornillo sin fin (eje en z = 20, a 58 del piso)
// que mueve un engranaje de 24 acostado (eje vertical en x = 140, z = -20): 24 vueltas del motor = 1 vuelta de la barrera.
const COMPUERTA = {
  id: 'compuerta', nombre: 'Compuerta', emoji: '🚧',
  descripcion: 'El motor gira un tornillo sin fin y este mueve, muy despacio y con mucha fuerza, el engranaje que abre y cierra la barrera.',
  equipo: 'Smart Hub, motor mediano, tornillo sin fin, engranaje de 24 dientes y sensor de movimiento',
  luz: aplicar(I, [-100, -80, 0], LUZ_HUB),
  partes: {
    tornillo: { pivote: [140, -58, 20], eje: [1, 0, 0], fuente: 'giro', factor: Math.PI / 180 },
    barrera: { pivote: [140, -58, -20], eje: [0, 1, 0], fuente: 'apertura', factor: Math.PI / 200 },
  },
  medidas: { frente: 160 },
  pasos: [
    paso('base_8x16', 'Placa base de 8×16', 'La base de la compuerta. El canal por donde pasan los barcos queda junto a su borde.',
      [p(GRIS, 0, -8, 0, I, '92438.dat')]),
    paso('hub_wedo', 'Smart Hub', 'El hub va atravesado en el extremo de la base que queda lejos del canal.',
      [p(BLANCO, -100, -80, 0, I, '19071.dat')]),
    paso('ladrillo_2x6', 'Ladrillo de 2×6', 'Este ladrillo levanta el motor a la altura justa para que el tornillo sin fin toque el engranaje.',
      [p(AZUL, 40, -32, 20, I, '2456.dat')]),
    paso('motor_wedo', 'Motor mediano', 'El motor va sobre el ladrillo, con el eje naranja apuntando al canal.',
      [p(BLANCO, 80, -84, 20, GIRO_90, '21980.dat')]),
    paso('eje_5', 'Eje de 5 del motor', 'Un eje largo entra en el motor y sale hacia el canal. En él irán el buje, el tornillo y el seguro.',
      [p(NEGRO, 132, -58, 20, I, '32073.dat')], 'tornillo'),
    paso('buje', 'Buje', 'Primero un buje, pegado al motor: deja el tornillo sin fin a la distancia exacta.',
      [p(GRIS, 110, -58, 20, GIRO_270, '3713.dat')], 'tornillo'),
    paso('tornillo', 'Tornillo sin fin', 'Cada vuelta de este tornillo empuja un solo diente del engranaje: por eso la barrera se mueve despacio y con mucha fuerza.',
      [p(GRIS, 140, -58, 20, GIRO_270, '4716.dat')], 'tornillo'),
    paso('buje_medio', 'Medio buje de seguro', 'En la punta del eje, para que el tornillo sin fin no se corra.',
      [p(AMARILLO, 165, -58, 20, GIRO_270, '32123a.dat')], 'tornillo'),
    paso('placa_agujeros', 'Torre de placas con agujeros (5)', 'Cinco placas Technic apiladas junto al tornillo. Sus agujeros redondos quedan en fila: son el soporte donde girará el eje de la barrera.',
      [0, 1, 2, 3, 4].map(i => p(i % 2 ? AMARILLO : GRIS, 140, -16 - i * 8, -40, GIRO_90, '3709b.dat'))),
    paso('eje_3', 'Eje vertical', 'El eje baja por los agujeros de la torre y gira libre dentro de ellos.',
      [p(NEGRO, 140, -46, -20, EJE_VERTICAL, '4519.dat')], 'barrera'),
    paso('engranaje_24', 'Engranaje de 24 acostado', 'Queda acostado sobre la torre, con sus dientes metidos en el tornillo sin fin.',
      [p(GRIS, 140, -58, -20, ENGRANAJE_ACOSTADO, '3648b.dat')], 'barrera'),
    paso('placa_redonda', 'Placa redonda con agujero en cruz', 'Va en la punta del eje, sobre el engranaje. Como su agujero es una cruz, gira junto con el eje.',
      [p(NARANJA, 140, -76, -20, I, '4032a.dat')], 'barrera'),
    paso('placa_2x10', 'Barrera: placa de 2×10', 'La barrera se pega por una punta a la placa redonda y cruza el canal. Hacen falta 24 vueltas del motor para una vuelta de la barrera.',
      [p(ROJO, 220, -84, -20, I, '3832.dat')], 'barrera'),
    paso('sensor_mov', 'Sensor de movimiento', 'En la base, mirando al canal: ve llegar el barco antes de que alcance la barrera. Motor al puerto 1 del hub, sensor al puerto 2.',
      [p(BLANCO, 40, -32, 60, I, '20844.dat')]),
  ],
}

// ─────────────────────────────────────────────────────────── Alarma
const ALARMA = {
  id: 'alarma', nombre: 'Alarma', emoji: '🚨',
  descripcion: 'El modelo más sencillo: el hub y el sensor de movimiento sobre una placa. Sin motor: avisa con luz y sonido.',
  equipo: 'Smart Hub y sensor de movimiento (sin motor)',
  luz: aplicar(GIRO_270, [-40, -80, 0], LUZ_HUB),
  partes: {},
  medidas: { frente: 120 },
  pasos: [
    paso('base_6x12', 'Placa base de 6×12', 'La base de la alarma.', [p(NEGRO, 0, -8, 0, I, '3028.dat')]),
    paso('hub_wedo', 'Smart Hub', 'El hub va acostado sobre la base. Su luz cambiará de color y su zumbador dará la alarma.',
      [p(BLANCO, -40, -80, 0, GIRO_270, '19071.dat')]),
    paso('ladrillo_2x4', 'Ladrillo de 2×4', 'Un ladrillo para levantar el sensor, así «mira» a la altura de quien se acerca.',
      [p(ROJO, 80, -32, 0, I, '3001.dat')]),
    paso('sensor_mov', 'Sensor de movimiento', 'Sobre el ladrillo, mirando hacia afuera. Conecta su cable a cualquiera de los dos puertos del hub.',
      [p(BLANCO, 80, -56, 0, I, '20844.dat')]),
  ],
}

// ─────────────────────────────────────────────────────────── Bólido
// El mismo chasis de Milo con otra pareja de engranajes: uno de 40 dientes en el motor mueve uno de 8
// en el eje de las ruedas (siguen a 60 de distancia: (40 + 8) × 1,25). Por cada vuelta del motor las
// ruedas dan 5: corre cinco veces más rápido, con cinco veces menos fuerza.
const cambiar = (pasos, cambios) => pasos.map((q, i) => (cambios[i] ? { ...q, ...cambios[i] } : q))
const BOLIDO = {
  ...MILO,
  id: 'bolido', nombre: 'Bólido de carreras', emoji: '🏎️',
  descripcion: 'El chasis de Milo con un cambio de engranajes: el grande de 40 dientes en el motor mueve al pequeño de 8 en las ruedas. Corre cinco veces más rápido.',
  equipo: 'Smart Hub, motor mediano, engranaje de 40 dientes, engranaje de 8 dientes y sensor de movimiento',
  partes: {
    ruedas: { pivote: [0, -38, -80], eje: [1, 0, 0], fuente: 'x', factor: -1 / 38 },
    motor: { pivote: [70, -98, -80], eje: [1, 0, 0], fuente: 'x', factor: 1 / (38 * 5) },
  },
  pasos: cambiar(MILO.pasos, {
    0: { titulo: 'Vigas con agujeros de 1×12 (2)', info: 'Dos ladrillos Technic largos, uno a cada lado: son los rieles del chasis del bólido. Por sus agujeros pasará el eje de las ruedas.',
      lineas: lados(s => p(ROJO, s * 50, -48, 0, GIRO_90, '3895.dat')) },
    1: { lineas: [-80, -20, 100].map(z => p(NEGRO, 0, -72, z, I, '2456.dat')) },
    2: { lineas: [p(AMARILLO, 0, -24, 100, I, '3795.dat')] },
    7: { tipo: 'engranaje_40', titulo: 'Engranaje grande del motor (40 dientes)', info: 'El engranaje más grande del kit va en el eje del motor. Tiene 40 dientes: en cada vuelta empuja 40 dientes del engranaje de abajo.',
      lineas: [p(GRIS, 70, -98, -80, GIRO_270, '3649.dat')] },
    11: { tipo: 'engranaje_8', titulo: 'Engranaje pequeño de las ruedas (8 dientes)', info: 'En el eje largo, justo debajo del grande, va el más pequeño: solo 8 dientes. Cada vuelta del grande lo hace girar 5 veces (40 ÷ 8 = 5).',
      lineas: [p(GRIS, 70, -38, -80, mul(rotX(22.5), GIRO_270), '3647.dat')] },
    13: { info: 'Una rueda en cada punta del eje largo. Como el engranaje pequeño gira 5 veces por cada vuelta del motor, las ruedas van mucho más rápido que las de Milo, pero con menos fuerza.' },
    14: { info: 'El cerebro del bólido: va sobre los dos ladrillos de adelante. Guarda el programa, lleva las pilas, la luz de colores y el Bluetooth.' },
    15: { info: 'Encima del hub, mirando al frente. Mide si hay algo adelante: a esta velocidad hay que frenar con tiempo. Su cable va al puerto 2 del hub y el del motor al puerto 1.' },
  }),
}

// ─────────────────────────────────────────────────────────── Cóndor
// El mecanismo de la compuerta (tornillo sin fin + engranaje de 24 acostado) con el brazo más alto,
// para que pueda dar vueltas completas por encima del motor y del hub. En la punta va el cóndor.
// Tope del motor con sus tetones: y = -88. El brazo queda con su cara de abajo en y = -92.
const CONDOR = {
  id: 'condor', nombre: 'Cóndor andino', emoji: '🦅',
  descripcion: 'Un cóndor que planea en círculos: el motor gira un tornillo sin fin y este mueve, despacio y con fuerza, el brazo que lleva al cóndor en la punta.',
  equipo: 'Smart Hub, motor mediano, tornillo sin fin, engranaje de 24 dientes y sensor de movimiento',
  luz: COMPUERTA.luz,
  partes: {
    tornillo: { pivote: [140, -58, 20], eje: [1, 0, 0], fuente: 'giro', factor: Math.PI / 180 },
    brazo: { pivote: [140, -58, -20], eje: [0, 1, 0], fuente: 'giro', factor: Math.PI / 180 / 24 },
  },
  medidas: { frente: 160 },
  pasos: [
    ...cambiar(COMPUERTA.pasos.slice(0, 12), {
      0: { info: 'La base del cóndor: tiene que ser grande y pesada para que el brazo pueda girar sin volcarla.', lineas: [p(VERDE, 0, -8, 0, I, '92438.dat')] },
      1: { info: 'El hub va atravesado en un extremo de la base. Su peso hace de contrapeso del brazo.' },
      3: { info: 'El motor va sobre el ladrillo, con el eje naranja apuntando hacia afuera.' },
      4: { info: 'Un eje largo entra en el motor. En él irán el buje, el tornillo y el seguro.' },
      6: { info: 'Cada vuelta de este tornillo empuja un solo diente del engranaje: por eso el cóndor vuela despacio aunque el motor gire rápido.' },
      8: { info: 'Cinco placas Technic apiladas junto al tornillo. Sus agujeros redondos quedan en fila: son el soporte donde girará el eje del brazo.' },
      9: { info: 'El eje baja por los agujeros de la torre y gira libre dentro de ellos.', gira: 'brazo' },
      10: { gira: 'brazo' },
      11: { gira: 'brazo' },
    }),
    paso('placa_redonda', 'Placas redondas para subir el brazo (2)', 'Dos placas redondas más, una sobre otra. Levantan el brazo lo justo para que pase por encima del motor sin rozarlo.',
      [-84, -92].map(y => p(y === -84 ? AMARILLO : NARANJA, 140, y, -20, I, '4032a.dat')), 'brazo'),
    paso('placa_2x10', 'Brazo: placa de 2×10', 'El brazo se pega por una punta a la placa redonda. Hacen falta 24 vueltas del motor para que dé una vuelta completa.',
      [p(AZUL, 220, -100, -20, I, '3832.dat')], 'brazo'),
    paso('placa_2x8', 'Alas: placa de 2×8', 'Las alas del cóndor van atravesadas en la punta del brazo. Un cóndor de verdad mide más de 3 metros de punta a punta.',
      [p(NEGRO, 300, -108, -20, GIRO_90, '3034.dat')], 'brazo'),
    paso('placa_2x2', 'Collar blanco: placa de 2×2', 'El cóndor andino tiene un collar de plumas blancas. Va en el centro de las alas.',
      [p(BLANCO, 300, -116, -20, I, '3022.dat')], 'brazo'),
    paso('placa_redonda', 'Cabeza: placa redonda', 'La cabeza va sobre el collar. ¡El cóndor está listo para planear!',
      [p(GRIS, 300, -124, -20, I, '4032a.dat')], 'brazo'),
    paso('sensor_mov', 'Sensor de movimiento', 'En la base, mirando hacia afuera: ve cuando alguien se acerca al nido. Motor al puerto 1 del hub, sensor al puerto 2.',
      [p(BLANCO, 40, -32, 60, I, '20844.dat')]),
  ],
}

// ───────────────────────────────────────────────────────────── Grúa
// La torre del ventilador con un torno en lugar de aspas: el eje del motor sale más allá del borde de
// la base (x = 160) y entre dos bujes se enrolla el hilo que sube la carga.
const GRUA = {
  id: 'grua', nombre: 'Grúa con torno', emoji: '🏗️',
  descripcion: 'Una torre con el motor arriba. En su eje se enrolla un hilo: al girar hacia un lado la carga sube y hacia el otro baja.',
  equipo: 'Smart Hub, motor mediano, eje con dos bujes (el torno), hilo y sensor de movimiento',
  luz: VENTILADOR.luz,
  partes: { torno: { pivote: [200, -130, 0], eje: [1, 0, 0], fuente: 'giro', factor: Math.PI / 180 } },
  medidas: { frente: 160, torno: [200, -130, 0] },
  pasos: [
    ...cambiar(VENTILADOR.pasos.slice(0, 4), {
      0: { info: 'Toda la grúa se arma sobre esta placa grande, para que no se vuelque al levantar la carga.', lineas: [p(GRIS, 0, -8, 0, I, '3027.dat')] },
      1: { info: 'El hub va acostado en un extremo de la base. Su peso es el contrapeso de la grúa: sin él, la carga la volcaría.' },
      2: { info: 'Cuatro ladrillos, uno encima de otro, hacen la torre. Presiona bien cada uno: los tetones los mantienen unidos.',
        lineas: [0, 1, 2, 3].map(i => p(i % 2 ? NEGRO : AMARILLO, 80, -32 - i * 24, 0, I, '2456.dat')) },
      3: { info: 'El motor se sienta en lo alto de la torre, con el eje naranja asomando más allá del borde de la base.' },
    }),
    paso('eje_5', 'Eje de 5: el torno', 'Un eje largo entra en el agujero en cruz del motor y sobresale fuera de la base. En él se enrollará el hilo.',
      [p(NEGRO, 192, -130, 0, I, '32073.dat')], 'torno'),
    paso('buje', 'Bujes del torno (2)', 'Un buje pegado al motor y otro en la punta del eje. Entre los dos queda el carrete: impiden que el hilo se salga por los lados.',
      [170, 230].map(x => p(ROJO, x, -130, 0, GIRO_270, '3713.dat')), 'torno'),
    paso('sensor_mov', 'Sensor de movimiento', 'Al pie de la torre, mirando hacia donde llega el camión. Amarra el hilo al eje, entre los dos bujes, y cuelga la carga de la otra punta. Motor al puerto 1 del hub, sensor al puerto 2.',
      [p(BLANCO, 120, -32, 40, I, '20844.dat')]),
  ],
}

// ───────────────────────────────────────────────────────────── Mono
// Mira hacia -z. Base de 8×16 a lo largo de z (x de -80 a 80, z de -160 a 160).
// Torre de 4 ladrillos en z = -20; el motor encima, con el eje saliendo por la cara z = -100, a 130 del piso.
// Los brazos son una placa de 2×8 sujeta a la placa redonda del eje: se balancean como un subibaja y
// cada punta baja hasta golpear su tambor (3 ladrillos de 2×4, tope a 80 del piso). El tambor frena el brazo a ±22°.
const TETONES_AL_FRENTE = rotX(90) // tetones hacia -z; el largo de la placa sigue en x
const MONO = {
  id: 'mono', nombre: 'Mono tamborilero', emoji: '🥁',
  descripcion: 'Un mono que toca dos tambores: el motor balancea sus brazos como un subibaja y cada punta golpea un tambor. El ritmo lo pone tu programa.',
  equipo: 'Smart Hub, motor mediano, eje, placa redonda con agujero en cruz y sensor de movimiento',
  luz: aplicar(GIRO_90, [0, -80, 100], LUZ_HUB),
  partes: { brazos: { pivote: [0, -130, -110], eje: [0, 0, 1], fuente: 'balanceo', factor: Math.PI / 180 } },
  medidas: { frente: 160 },
  pasos: [
    paso('base_8x16', 'Placa base de 8×16', 'El escenario del mono. Tiene que ser grande: sobre ella van la torre, los dos tambores y el hub.',
      [p(VERDE, 0, -8, 0, GIRO_90, '92438.dat')]),
    paso('hub_wedo', 'Smart Hub', 'El hub va atravesado en la parte de atrás de la base. Su peso evita que el mono se mueva al tocar.',
      [p(BLANCO, 0, -80, 100, GIRO_90, '19071.dat')]),
    paso('ladrillo_2x6', 'Torre de ladrillos de 2×6 (4)', 'Cuatro ladrillos, uno encima de otro, a lo largo de la base: son el cuerpo del mono.',
      [0, 1, 2, 3].map(i => p(i % 2 ? AMARILLO : CAFE, 0, -32 - i * 24, -20, GIRO_90, '2456.dat'))),
    paso('motor_wedo', 'Motor mediano', 'El motor se sienta en lo alto de la torre, con el eje naranja mirando hacia adelante. Son los hombros del mono.',
      [p(BLANCO, 0, -156, -80, I, '21980.dat')]),
    paso('ladrillo_2x4', 'Cabeza: ladrillo de 2×4', 'La cabeza va sobre los cuatro tetones que el motor tiene arriba, atravesada.',
      [p(CAFE, 0, -180, -80, I, '3001.dat')]),
    paso('eje_2', 'Eje de 2', 'El eje corto entra en el agujero en cruz del motor.',
      [p(NEGRO, 0, -130, -100, GIRO_90, '3704.dat')], 'brazos'),
    paso('buje_medio', 'Medio buje', 'Separa los brazos del motor para que no rocen al moverse.',
      [p(GRIS, 0, -130, -106, I, '32123a.dat')], 'brazos'),
    paso('placa_redonda', 'Placa redonda con agujero en cruz', 'El eje atrapa esta placa por su agujero en cruz y la obliga a girar con él.',
      [p(NARANJA, 0, -130, -120, TETONES_AL_FRENTE, '4032a.dat')], 'brazos'),
    paso('placa_2x8', 'Brazos: placa de 2×8', 'Una sola placa hace los dos brazos. Se pega por el centro a la placa redonda y queda como un subibaja.',
      [p(CAFE, 0, -130, -128, TETONES_AL_FRENTE, '3034.dat')], 'brazos'),
    paso('ladrillo_2x4', 'Tambores: ladrillos de 2×4 (6)', 'Tres ladrillos apilados a cada lado, justo debajo de las puntas de los brazos. Cuando un brazo baja, golpea su tambor.',
      lados(s => [0, 1, 2].map(i => p(i === 2 ? BLANCO : ROJO, s * 60, -32 - i * 24, -120, GIRO_90, '3001.dat'))).flat()),
    paso('sensor_mov', 'Sensor de movimiento', 'Entre los dos tambores, mirando al público: el mono sabrá cuándo alguien se acerca. Motor al puerto 1 del hub, sensor al puerto 2.',
      [p(BLANCO, 0, -32, -120, GIRO_270, '20844.dat')]),
  ],
}

const ultimo = pasos => pasos.map((q, i) => (i === pasos.length - 1 ? { ...q, info: '¡Último! ' + q.info } : q))
const dirLdr = path.join(__dirname, 'wedo'), dirMpd = path.join(__dirname, '../../public/ldraw/wedo')
fs.mkdirSync(dirLdr, { recursive: true }); fs.mkdirSync(dirMpd, { recursive: true })

const salida = []
for (const m of [MILO, VENTILADOR, COMPUERTA, ALARMA, BOLIDO, CONDOR, GRUA, MONO]) {
  const pasos = ultimo(m.pasos)
  const ldr = [`0 ${m.nombre} WeDo 2.0 ChaskiBots`, `0 Name: ${m.id}.ldr`, '0 Author: ChaskiBots (generado por modelosWeDo.js)']
  for (const q of pasos) ldr.push(...q.lineas, '0 STEP')
  const fLdr = path.join(dirLdr, m.id + '.ldr')
  fs.writeFileSync(fLdr, ldr.join('\n') + '\n', 'latin1')
  const fMpd = path.join(dirMpd, m.id + '.mpd')
  console.log(m.id, pasos.length, 'pasos ·', execFileSync('node', [path.join(__dirname, 'packldraw.js'), fLdr, lib, fMpd]).toString().trim())
  salida.push({
    id: m.id, nombre: m.nombre, emoji: m.emoji, descripcion: m.descripcion, equipo: m.equipo, archivo: `/ldraw/wedo/${m.id}.mpd`,
    pasos: pasos.map(q => ({ tipo: q.tipo, titulo: q.titulo, info: q.info, piezas: q.cuenta || q.lineas.length })),
    partes: Object.entries(m.partes).map(([nombre, d]) => ({ nombre, ...d, pasos: pasos.map((q, i) => (q.gira === nombre ? i : -1)).filter(i => i >= 0) })),
    luz: m.luz, medidas: m.medidas,
  })
}
// .ts y no .json: el repositorio ignora *.json y el archivo no llegaría al despliegue
const fTs = path.join(__dirname, '../../src/components/lego/wedo/guiasWeDo.generado.ts')
fs.writeFileSync(fTs, '// GENERADO por scripts/ldraw/modelosWeDo.js — no editar a mano.\nconst datos = ' + JSON.stringify(salida, null, 2) + '\n\nexport default datos\n', 'utf8')
console.log('→', fTs)
