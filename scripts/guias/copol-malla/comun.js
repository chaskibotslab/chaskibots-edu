/**
 * COPOL — malla 2027: piezas de texto y ayudas que comparten todos los grados.
 */
const P = (pregunta, opciones, explicacion) => ({ pregunta, opciones, correcta: 0, explicacion })
const paso = ([titulo, texto, consejo, conexiones, rieles]) => ({ titulo, texto, ...(consejo ? { consejo } : {}), ...(conexiones ? { conexiones } : {}), ...(rieles ? { rieles } : {}) })
const falla = ([problema, revisa]) => ({ problema, revisa })

// Simuladores de la plataforma: la clase que usa uno lleva un botón que lo abre directo.
const SIMULADORES = {
  ia: { nombre: 'ChaskiBlocks IA', url: '/simuladores?sim=chaskiblocks-ia' },
  bloques: { nombre: 'ChaskiBlocks Robótica', url: '/simuladores?sim=chaskiblocks' },
  microbit: { nombre: 'Simulador micro:bit', url: '/simuladores?sim=microbit' },
  wedo: { nombre: 'Simulador LEGO WeDo 2.0', url: '/simuladores?sim=lego-wedo' },
  cad: { nombre: 'Laboratorio CAD 3D', url: '/simuladores?sim=cad-lab' },
  lab: { nombre: 'Laboratorio de robótica 3D', url: '/laboratorio' },
}
// Si la clase no lo indica con `sim`, se deduce del texto de las piezas y los pasos.
const PISTAS = [['ia', /ChaskiBlocks IA/], ['bloques', /ChaskiBlocks/], ['microbit', /micro:bit/i], ['wedo', /WeDo/], ['cad', /Laboratorio CAD 3D/], ['lab', /Laboratorio de rob[oó]tica 3D/]]
function simuladorDe(d) {
  if (d.sim) return SIMULADORES[d.sim]
  const texto = [...d.piezas.map(p => p.nombre), ...d.pasos.map(p => `${p[0]} ${p[1]}`)].join(' ')
  const pista = PISTAS.find(([, re]) => re.test(texto))
  return pista ? SIMULADORES[pista[0]] : null
}

/** Una clase: los textos van en forma corta y aquí se arma la guía de 6 etapas. */
function clase(slug, titulo, descripcion, objetivos, d) {
  const simulador = simuladorDe(d)
  return {
    slug, titulo, descripcion, objetivos,
    // Circuito sin placa: nombre del dibujo en public/kits/copol (sin extensión), hecho con scripts/copol/dibujos-malla.js.
    dibujo: d.dibujo || null,
    // Proyectos con placa: tabla de conexiones [componente, pin de la pieza, pin de la placa, nota] y programa completo.
    conexiones: d.conex || null, programa: d.programa || null,
    guia: {
      ...(simulador ? { simulador } : {}),
      reto: { texto: d.reto, paraQue: d.paraQue, duracion: d.duracion || '40 minutos' },
      piezas: d.piezas,
      pasos: d.pasos.map(paso),
      codigo: (d.codigo || []).map(([t, x, fragmento]) => ({ titulo: t, texto: x, ...(fragmento ? { fragmento } : {}) })),
      prueba: { queDebePasar: d.debePasar, siNoFunciona: d.fallas.map(falla) },
      demuestra: { reto: d.demuestra, preguntas: d.preguntas.map(q => P(...q)) },
    },
  }
}

// ───────────────────────── piezas y avisos que se repiten ─────────────────────────
const COMPU = { nombre: 'Computadora con internet', paraQue: 'Aquí se trabaja toda la clase.', cuidado: 'Guarda tu trabajo antes de cerrar.' }
const PLATAFORMA = { nombre: 'Tu cuenta de ChaskiBots', paraQue: 'Entras con tu código de estudiante. En el menú «Simuladores» están todos los simuladores.' }
const PILAS6 = { nombre: 'Portabaterías con 4 pilas AAA (6 V)', paraQue: 'Da la energía del circuito. Cable rojo: positivo (+). Cable negro: negativo (–).', cuidado: 'Nunca juntes el rojo con el negro directamente: las pilas se calientan.' }
const PROTO = { nombre: 'Protoboard', paraQue: 'Base para armar circuitos sin soldar. Las líneas largas de los bordes reparten el positivo (roja) y el negativo (azul).', cuidado: 'Los agujeros de una misma fila corta están unidos por dentro.' }
const R220 = { nombre: 'Resistencia de 220 Ω', paraQue: 'Frena la corriente para proteger a las otras piezas.', cuidado: 'Franjas rojo, rojo, café. No tiene lado.' }
const SEMAFORO = { nombre: 'Módulo de semáforo de tres LED', paraQue: 'Trae una luz roja, una amarilla y una verde en una sola plaquita.', cuidado: 'Tiene 4 patas: R, Y, G (una por color) y GND, que va al negativo.' }
const BOTON = { nombre: 'Botonera de 12 mm', paraQue: 'Deja pasar la corriente solo mientras la presionas.', cuidado: 'Se coloca a caballo sobre el canal central de la protoboard.' }
const BUZZER = { nombre: 'Buzzer', paraQue: 'Suena cuando recibe corriente.', cuidado: 'La pata larga (o la marca +) va hacia el positivo.' }
const POT = { nombre: 'Potenciómetro de 500 kΩ', paraQue: 'Resistencia que cambia al girar la perilla.', cuidado: 'Tiene tres patas: la del centro es la que cambia.' }
const TRANSISTOR = { nombre: 'Transistor 2N2222A', paraQue: 'Es un interruptor que se maneja con una corriente muy pequeña.', cuidado: 'Con la cara plana hacia ti, las patas son: emisor, base, colector. Si el tuyo es de lata metálica, pregunta a tu docente el orden.' }
const LDR = { nombre: 'LDR de 12 mm (sensor de luz)', paraQue: 'Con mucha luz deja pasar la corriente; a oscuras casi no.', cuidado: 'No tiene lado.' }
const DIODO = { nombre: 'Diodo', paraQue: 'Protege al transistor del golpe eléctrico que da el motor al apagarse.', cuidado: 'La franja del diodo va hacia el positivo.' }
const MOTOR = { nombre: 'Motor DC con caja reductora amarilla', paraQue: 'Hace girar la llanta.', cuidado: 'No frenes la llanta con la mano mientras gira.' }
const JUMPERS = { nombre: 'Cables jumper', paraQue: 'Unen las piezas en la protoboard.' }
const LINTERNA = { nombre: 'Linterna', paraQue: 'Es la luz que el circuito va a detectar.' }

const AL_FINAL = ['Conecta las pilas al final', 'Rojo a la línea roja (+) y negro a la línea azul (–). Mientras armas, deja las pilas desconectadas.']
const F_PILAS = ['Nada funciona', 'Revisa que las 4 pilas estén en el sentido correcto y que los cables del portabaterías lleguen a las líneas roja y azul.']
const F_CALIENTE = ['Algo se calienta', 'Desconecta las pilas de inmediato y avisa a tu docente. Casi siempre es un cable que une el positivo con el negativo.']
const F_FILA = ['Una pieza parece no estar conectada', 'Dos patas se unen solo si están en la misma fila corta. Revisa fila por fila con el dedo.']
const F_GUARDAR = ['No encuentro mi trabajo', 'Búscalo por su nombre en la carpeta donde lo guardaste. Por eso el nombre debe decir qué es.']
const F_CUENTA = ['No puedo entrar a la plataforma', 'Revisa tu código de estudiante con tu docente.']


module.exports = { P, paso, falla, COMPU, PLATAFORMA, PILAS6, PROTO, R220, SEMAFORO, BOTON, BUZZER, POT, TRANSISTOR, LDR, DIODO, MOTOR, JUMPERS, LINTERNA, AL_FINAL, F_PILAS, F_CALIENTE, F_FILA, F_GUARDAR, F_CUENTA, clase }
