/** COPOL · 5.º EGB · malla 2027: ofimática, robot evasor (Arduino UNO), micro:bit, simulación ChaskiBots y diseño 3D. */
const { COMPU, PLATAFORMA, F_GUARDAR, F_CUENTA, clase } = require('./comun.js')
const A = require('./arduino.js')
const { UNO, PROTO400, JUMP, SEMAF, BOT, BUZ, POTE, ULTRA, SERVO, DISPLAY, R220S, L293D, MOTORES, AAA, BAT9, TRANS, DIO, HELICE, IDE,
  RIELES, SUBIR, F_SUBIR, F_GND, F_CAL, F_DISPLAY, C_DISPLAY, C_SEMAF, C_BOT_A, C_BOT_B, C_BUZ, C_POT, C_ULTRA, C_SERVO, K_DISPLAY, K_DISPLAY_SETUP, K_ULTRA, E_DISPLAY, E_ULTRA } = A

/** Posiciones, dentro de la tabla de conexiones, de las filas de un componente. */
const de = (conex, ...comps) => conex.map((c, i) => (comps.includes(c[0]) ? i : -1)).filter(i => i >= 0)
const SIM_MB = { nombre: 'Simulador micro:bit', paraQue: 'Una micro:bit en la pantalla: se programa con bloques y responde como la real.' }
const LAB = { nombre: 'Laboratorio de robótica 3D', paraQue: 'Robots simulados en 3D: se arman, se programan y se prueban en una pista.' }

// ───────────────────────────── Parcial 1 · Ofimática ─────────────────────────────
const OFIMATICA = [
  clase('copol5-word-informe-tecnico', 'Word: el informe técnico de mi robot',
    'Se escribe un informe de dos páginas con títulos, una tabla de piezas, una imagen con pie y numeración de páginas.',
    ['Usar estilos de título y tablas en Word.', 'Organizar un informe: portada, desarrollo y conclusión.'],
    {
      reto: 'Vas a escribir el informe del robot evasor de obstáculos que construirás este año: qué es, qué piezas lleva y cómo crees que funciona.',
      paraQue: 'Un ingeniero no solo construye: documenta. Este informe lo irás completando hasta el final del año.',
      piezas: [COMPU, { nombre: 'Microsoft Word', paraQue: 'Programa para escribir documentos.' }],
      pasos: [
        ['Crea la portada', 'Título «Robot evasor de obstáculos», tu nombre, curso y fecha, centrados.'],
        ['Usa estilos de título', 'Escribe los subtítulos «¿Qué es?», «Piezas» y «¿Cómo funciona?» y dales el estilo «Título 1».', 'Con estilos, Word puede armar el índice solo.'],
        ['Inserta la tabla de piezas', 'Insertar → Tabla de 3 columnas: pieza, cantidad y para qué sirve. Llena al menos seis filas.'],
        ['Agrega una imagen con pie', 'Inserta una imagen de un robot evasor. Clic derecho → Insertar título: «Figura 1. Robot evasor».'],
        ['Numera las páginas', 'Insertar → Número de página → al final de la página.'],
        ['Guarda', 'En tu carpeta «Parcial 1» con el nombre «informe-robot-evasor».'],
      ],
      debePasar: ['El informe tiene portada, tres secciones, una tabla y una figura con pie.', 'Las páginas están numeradas.'],
      fallas: [F_GUARDAR, ['La tabla se sale de la hoja', 'Clic en la tabla → Disposición → Autoajustar → Autoajustar a la ventana.']],
      demuestra: 'Inserta un índice automático (Referencias → Tabla de contenido) en la segunda página.',
      preguntas: [
        ['¿Para qué sirven los estilos de título?', ['Para ordenar el documento y crear el índice automático', 'Para cambiar el idioma', 'Para imprimir a color'], 'Word reconoce los títulos y arma el índice con ellos.'],
        ['¿Cuándo conviene una tabla?', ['Cuando hay datos que se comparan por filas y columnas', 'Siempre', 'Nunca'], 'Una lista de piezas con cantidad se lee mejor en tabla.'],
        ['¿Qué es el pie de una figura?', ['El texto corto que dice qué muestra', 'El borde de la imagen', 'El tamaño del archivo'], 'Ayuda a citar la imagen dentro del texto.'],
      ],
    }),
  clase('copol5-excel-mediciones-y-grafico', 'Excel: mediciones y gráfico',
    'Se registran mediciones en una tabla, se calculan el promedio, el máximo y el mínimo, y se dibuja un gráfico.',
    ['Usar las fórmulas PROMEDIO, MAX y MIN.', 'Crear un gráfico de columnas a partir de una tabla.'],
    {
      reto: 'Vas a medir cuántos pasos da cada compañero para cruzar el aula, a anotarlo en Excel y a mostrarlo en un gráfico.',
      paraQue: 'Tu robot medirá distancias con un sensor. Para saber si mide bien hay que anotar varias mediciones y compararlas: eso hacen los científicos.',
      piezas: [COMPU, { nombre: 'Microsoft Excel', paraQue: 'Programa de tablas, cálculos y gráficos.' }],
      pasos: [
        ['Arma la tabla', 'En A1 «Nombre» y en B1 «Pasos». Anota al menos ocho compañeros.'],
        ['Calcula el promedio', 'Debajo de los datos escribe =PROMEDIO(B2:B9).'],
        ['Busca el mayor y el menor', 'Con =MAX(B2:B9) y =MIN(B2:B9).', 'Ajusta el rango a tus filas.'],
        ['Crea el gráfico', 'Selecciona nombres y pasos → Insertar → Gráfico de columnas.'],
        ['Ponle título', 'Cambia el título del gráfico por «Pasos para cruzar el aula».'],
        ['Guarda', 'En «Parcial 1» como «mediciones».'],
      ],
      debePasar: ['Aparecen el promedio, el máximo y el mínimo.', 'El gráfico cambia solo si corriges un dato.'],
      fallas: [['Sale #¿NOMBRE?', 'La fórmula está mal escrita: revisa letras y paréntesis.'], ['El gráfico no muestra los nombres', 'Selecciona las dos columnas completas, con encabezados, antes de insertarlo.'], F_GUARDAR],
      demuestra: 'Agrega una columna «Metros» multiplicando los pasos por 0,5 con una fórmula y cópiala hacia abajo.',
      preguntas: [
        ['¿Qué calcula PROMEDIO?', ['La suma dividida para la cantidad de datos', 'El dato más grande', 'El último dato'], 'Es el valor «del medio» del grupo.'],
        ['¿Por qué se hacen varias mediciones?', ['Porque una sola puede tener error', 'Para llenar la hoja', 'Porque Excel lo exige'], 'Con varias se ve qué tan confiable es el resultado.'],
        ['¿Qué ventaja tiene un gráfico?', ['Se compara de un vistazo', 'Ocupa menos espacio', 'Calcula solo'], 'El ojo compara alturas más rápido que números.'],
      ],
    }),
  clase('copol5-presentacion-del-proyecto', 'Canva: la presentación de mi proyecto',
    'Se arma una presentación de cinco diapositivas para exponer el robot ante el curso.',
    ['Organizar una exposición: problema, idea, piezas, funcionamiento y cierre.', 'Aplicar la regla de poco texto e imágenes claras.'],
    {
      reto: 'Vas a preparar cinco diapositivas para presentar tu robot evasor en dos minutos.',
      paraQue: 'En las competencias de robótica los equipos exponen su robot ante los jueces. Saber presentar vale puntos.',
      piezas: [COMPU, { nombre: 'Canva (o PowerPoint)', paraQue: 'Herramienta para crear presentaciones.' }],
      pasos: [
        ['Elige una plantilla sobria', 'En Canva busca «presentación» y elige una con pocos colores.'],
        ['Diapositiva 1: título', 'Nombre del robot, tu nombre y tu curso.'],
        ['Diapositivas 2 y 3: problema e idea', 'Qué problema resuelve un robot que esquiva obstáculos y cómo lo hará el tuyo.'],
        ['Diapositiva 4: piezas', 'Sensor, cerebro y motores, cada uno con su imagen.', 'Máximo seis palabras por línea.'],
        ['Diapositiva 5: cierre', 'Una frase final y «¿Preguntas?».'],
        ['Ensaya y descarga', 'Ensaya con cronómetro. Descarga en PDF en «Parcial 1».'],
      ],
      debePasar: ['Son cinco diapositivas con poco texto.', 'La exposición dura entre un minuto y medio y dos minutos.'],
      fallas: [['Hay demasiado texto', 'Deja solo las palabras clave: lo demás lo dices tú.'], F_GUARDAR],
      demuestra: 'Expón ante un compañero. Él anota una cosa que entendió bien y una que no; corrige esa diapositiva.',
      preguntas: [
        ['¿Cuánto texto debe llevar una diapositiva?', ['Poco: las ideas clave', 'Todo lo que vas a decir', 'Ninguno'], 'La diapositiva acompaña; quien explica eres tú.'],
        ['¿Para qué se ensaya con cronómetro?', ['Para respetar el tiempo', 'Para hablar más rápido', 'Para alargar la exposición'], 'En una competencia el tiempo es limitado.'],
        ['¿Qué va en la primera diapositiva?', ['El título y quién presenta', 'La conclusión', 'Las preguntas'], 'Primero se dice de qué trata y quién eres.'],
      ],
    }),
  clase('copol5-correo-y-trabajo-en-equipo', 'Outlook: correo y trabajo en equipo',
    'Se envía un correo formal con archivo adjunto y copia a un compañero, y se responde otro correo.',
    ['Redactar un correo con asunto, saludo, cuerpo y despedida.', 'Usar adjuntos, CC y responder.'],
    {
      reto: 'Vas a entregar tu informe y tu presentación por correo, con copia a tu compañero de equipo.',
      paraQue: 'Los equipos de robótica se coordinan por correo con jueces, auspiciantes y compañeros.',
      piezas: [COMPU, { nombre: 'Correo electrónico (Outlook)', paraQue: 'Para enviar y recibir mensajes.', cuidado: 'Usa solo la cuenta autorizada por el colegio o tu representante. No abras adjuntos de desconocidos.' }],
      pasos: [
        ['Correo nuevo', 'Para: tu docente. CC: tu compañero de equipo.'],
        ['Asunto claro', '«Entrega Parcial 1 – tu nombre – 5to».'],
        ['Escribe el cuerpo', 'Saludo, una línea que diga qué envías, y despedida con tu nombre.'],
        ['Adjunta dos archivos', 'El informe de Word y la presentación en PDF.', 'Revisa que aparezcan los dos nombres antes de enviar.'],
        ['Envía y responde', 'Cuando te llegue el correo de tu compañero, respóndele con un comentario útil.'],
      ],
      debePasar: ['El docente recibe el correo con los dos adjuntos.', 'El compañero en copia también lo recibe.'],
      fallas: [['El correo rebota', 'La dirección tiene un error: revisa letra por letra.'], ['Olvidé un adjunto', 'Responde tu propio correo con el archivo y una disculpa corta.']],
      demuestra: 'Crea una carpeta «Robótica» en tu correo y mueve ahí los mensajes de la materia.',
      preguntas: [
        ['¿Para qué sirve CC?', ['Para enviar copia a alguien que debe estar enterado', 'Para ocultar el correo', 'Para adjuntar'], 'CC significa «con copia».'],
        ['¿Qué haces con un adjunto de un desconocido?', ['No abrirlo y avisar a un adulto', 'Abrirlo rápido', 'Reenviarlo'], 'Puede traer un virus.'],
        ['¿Qué debe decir el asunto?', ['De qué trata el correo', 'Tu contraseña', 'Nada'], 'Ayuda a ordenar y encontrar los correos.'],
      ],
    }),
]

// ─────────────────── Parcial 2 · Robot evasor de obstáculos (Arduino UNO) ───────────────────
const c1 = [...C_DISPLAY, ...C_BOT_A, ...C_BUZ]
const c2 = [...C_SEMAF, ...C_POT, ...C_BUZ]
const c3 = [...C_ULTRA, ...C_SERVO, ...C_SEMAF, ...C_BUZ]
const c4 = [...C_DISPLAY, ...C_BOT_A, ...C_BOT_B, ...C_SERVO]
const C_L293 = [
  ['L293D', 'Pata 1 (EN1)', 'D5'], ['L293D', 'Pata 2 (IN1)', 'D2'], ['L293D', 'Pata 7 (IN2)', 'D3'],
  ['L293D', 'Pata 9 (EN2)', 'D6'], ['L293D', 'Pata 10 (IN3)', 'D4'], ['L293D', 'Pata 15 (IN4)', 'D7'],
  ['L293D', 'Pata 16 (VCC lógica)', '5V'], ['L293D', 'Patas 4, 5, 12 y 13', 'GND', 'también el negro de las pilas AAA'],
]
const c7 = [['TRANSISTOR', 'Base via R220', 'D6'], ['TRANSISTOR', 'Emisor', 'GND', 'también el negativo de la batería de 9 V']]
const c9 = [...C_DISPLAY, ...C_SEMAF, ...C_BOT_A, ...C_SERVO]
const c10 = [...C_DISPLAY, ...C_SEMAF, ...C_BOT_A, ...C_BOT_B, ...C_BUZ]
const c11 = [...C_DISPLAY, ...C_SEMAF, ...C_BUZ]
const c12 = [...C_L293, ...C_ULTRA, ...C_SERVO]

const K_MOTORES = `const int EN1 = 5, IN1 = 2, IN2 = 3;   // motor izquierdo
const int EN2 = 6, IN3 = 4, IN4 = 7;   // motor derecho

void motores(int izq, int der) {       // de -255 (atras) a 255 (adelante)
  digitalWrite(IN1, izq > 0);
  digitalWrite(IN2, izq < 0);
  analogWrite(EN1, abs(izq));
  digitalWrite(IN3, der > 0);
  digitalWrite(IN4, der < 0);
  analogWrite(EN2, abs(der));
}
`
const K_MOTORES_SETUP = '  pinMode(EN1, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);\n  pinMode(EN2, OUTPUT); pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);\n'
const E_MOTORES = ['La función motores()', 'Recibe la velocidad de cada rueda: positiva avanza, negativa retrocede y 0 se detiene.', 'motores(180, 180);   // avanzar']
const P_L293 = ['Coloca el L293D', 'A caballo sobre el canal central, con la muesca hacia arriba. La pata 1 es la de arriba a la izquierda.', 'Cuenta las patas en U: bajas por la izquierda (1 a 8) y subes por la derecha (9 a 16).']
const P_MOTORES_CABLES = ['Conecta los motores y sus pilas', 'Motor izquierdo a las patas 3 y 6. Motor derecho a las patas 11 y 14. Cable rojo de las pilas AAA a la pata 8; cable negro a la línea azul (GND).', 'La pata 8 es la energía de los motores: recibe los 6 V de las pilas, nunca los 5 V del Arduino.']

const EVASOR = [
  clase('copol5-p01-contador-con-display', 'Proyecto 1 · Contador con display',
    'Cada vez que se presiona el botón, el display suma uno y el buzzer hace un pitido. Al pasar de 9 vuelve a 0.',
    ['Programar un display de 7 segmentos.', 'Leer un botón sin contar dos veces la misma pulsación.'],
    {
      reto: 'Vas a construir un contador: un botón, un número que sube y un pitido de confirmación.',
      paraQue: 'Así cuentan los marcadores deportivos y los turnos de un banco. Es tu primer programa con memoria: recuerda cuántas veces presionaste.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, DISPLAY, R220S(7), BOT, BUZ, PROTO400, JUMP, IDE],
      conex: c1,
      pasos: [
        RIELES,
        ['Coloca el display', 'A caballo sobre el canal central. Une una de las patas del centro (común) con la línea azul.', null, [7]],
        ['Conecta los siete segmentos', 'De cada pata de segmento sale una resistencia de 220 Ω hacia un pin: a→D2, b→D3, c→D4, d→D5, e→D6, f→D7, g→D8.', 'Hazlo de uno en uno y marca en tu cuaderno cuál ya está.', [0, 1, 2, 3, 4, 5, 6]],
        ['Conecta el botón', 'Una pata al pin A4 y la pata en diagonal a la línea azul.', 'No lleva resistencia: el programa activa una que el Arduino trae dentro.', de(c1, 'BOTON A')],
        ['Conecta el buzzer', 'Pata larga al pin D10 y pata corta a la línea azul.', null, de(c1, 'BUZZER')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 1: contador con display
  5to EGB - Arduino UNO
*/
${K_DISPLAY}
const int BOTON = A4;
const int BUZZER = 10;
int cuenta = 0;
bool antes = HIGH;

void setup() {
${K_DISPLAY_SETUP}  pinMode(BOTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  mostrar(cuenta);
}

void loop() {
  bool ahora = digitalRead(BOTON);
  if (antes == HIGH && ahora == LOW) {   // se acaba de presionar
    cuenta = (cuenta + 1) % 10;
    mostrar(cuenta);
    tone(BUZZER, 1500, 80);
  }
  antes = ahora;
  delay(20);
}
`,
      codigo: [E_DISPLAY,
        ['Detectar el momento de presionar', 'Se compara cómo estaba el botón antes y cómo está ahora. Solo cuenta cuando pasa de suelto a presionado.', 'if (antes == HIGH && ahora == LOW)'],
        ['Volver a cero', 'El símbolo % da el resto de dividir: después de 9 viene 0.', 'cuenta = (cuenta + 1) % 10;']],
      debePasar: ['Al encender muestra 0.', 'Cada pulsación suma uno y suena un pitido.', 'Después del 9 vuelve a 0.'],
      fallas: [F_DISPLAY, ['Un número sale con una barrita de más o de menos', 'Ese segmento está en el pin equivocado: revisa el orden a→D2 … g→D8.'], ['Cuenta de dos en dos', 'Sube el retardo final de 20 a 50.'], F_SUBIR, F_CAL],
      demuestra: 'Agrega un segundo botón en A5 que reste uno. Cuidado: de 0 debe pasar a 9.',
      preguntas: [
        ['¿Por qué cada segmento lleva su resistencia?', ['Para que brillen igual sin quemarse', 'Para que suenen', 'Para ahorrar cables'], 'Cada segmento es un LED y necesita su protección.'],
        ['¿Qué guarda la variable «cuenta»?', ['El número que se muestra', 'El pin del botón', 'El sonido'], 'Es la memoria del programa.'],
        ['¿Qué hace «% 10»?', ['Hace que después de 9 vuelva a 0', 'Multiplica por 10', 'Apaga el display'], 'Es el resto de la división para 10.'],
      ],
    }),
  clase('copol5-p02-semaforo-ajustable', 'Proyecto 2 · Semáforo con tiempo ajustable',
    'Un semáforo cuyo tiempo en verde se regula con la perilla; al cambiar a rojo suena un aviso.',
    ['Leer una entrada analógica con analogRead().', 'Convertir un rango de números en otro con map().'],
    {
      reto: 'Vas a programar un semáforo y a decidir con una perilla cuánto dura el verde.',
      paraQue: 'Los semáforos de una ciudad cambian sus tiempos según el tráfico. Tu perilla hace de «centro de control».',
      piezas: [UNO, SEMAF, POTE, BUZ, PROTO400, JUMP, IDE],
      conex: c2,
      pasos: [
        RIELES,
        ['Conecta el semáforo', 'R→A1, Y→A2, G→A3 y GND a la línea azul.', null, de(c2, 'SEMAFORO')],
        ['Conecta la perilla', 'Una orilla a la línea roja, la otra a la línea azul y el centro al pin A0.', null, de(c2, 'POTENCIOMETRO')],
        ['Conecta el buzzer', 'Pata larga a D10 y corta a la línea azul.', null, de(c2, 'BUZZER')],
        SUBIR,
        ['Gira la perilla', 'Mide con un reloj cuánto dura el verde en cada tope.'],
      ],
      programa: `/*
  Proyecto 2: semaforo con tiempo ajustable
  5to EGB - Arduino UNO
*/
const int ROJO = A1, AMARILLO = A2, VERDE = A3;
const int PERILLA = A0;
const int BUZZER = 10;

void luces(bool r, bool a, bool v) {
  digitalWrite(ROJO, r);
  digitalWrite(AMARILLO, a);
  digitalWrite(VERDE, v);
}

void setup() {
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  int tiempoVerde = map(analogRead(PERILLA), 0, 1023, 1000, 8000);   // de 1 a 8 segundos
  luces(false, false, true);
  delay(tiempoVerde);
  luces(false, true, false);
  delay(1500);
  luces(true, false, false);
  tone(BUZZER, 800, 300);
  delay(4000);
}
`,
      codigo: [
        ['Leer la perilla', 'analogRead entrega un número entre 0 y 1023 según la posición.', 'analogRead(PERILLA)'],
        ['Cambiar de escala', 'map convierte ese número en milisegundos: de 1000 a 8000.', 'map(analogRead(PERILLA), 0, 1023, 1000, 8000)'],
        ['Una función para las luces', 'luces(rojo, amarillo, verde) enciende o apaga las tres de una vez.', 'luces(false, false, true);']],
      debePasar: ['El orden es verde, amarillo, rojo.', 'Con la perilla en un tope el verde dura 1 segundo; en el otro, 8.', 'Suena al ponerse en rojo.'],
      fallas: [['El tiempo no cambia', 'El centro de la perilla debe ir a A0 y las orillas a 5 V y GND.'], ['Los colores salen en otro orden', 'Intercambia los cables de R, Y y G hasta que coincidan con A1, A2 y A3.'], F_GND, F_SUBIR],
      demuestra: 'Haz que el amarillo parpadee tres veces antes del rojo.',
      preguntas: [
        ['¿Qué valores entrega analogRead?', ['De 0 a 1023', 'Solo 0 o 1', 'De 0 a 9'], 'Es una entrada analógica: muchos valores.'],
        ['¿Para qué sirve map()?', ['Para pasar un número de una escala a otra', 'Para dibujar un mapa', 'Para encender un LED'], 'Convierte 0–1023 en 1000–8000 milisegundos.'],
        ['¿Cuándo lee el programa la perilla?', ['Al inicio de cada vuelta', 'Solo al encender', 'Nunca'], 'Por eso el cambio se nota en el siguiente ciclo.'],
      ],
    }),
  clase('copol5-p03-barrera-de-parqueo', 'Proyecto 3 · Barrera de parqueo',
    'Cuando un auto se acerca, el sensor lo detecta, la barrera (servo) sube y el semáforo pasa a verde.',
    ['Medir distancia con el sensor ultrasónico.', 'Mover un servomotor a un ángulo.'],
    {
      reto: 'Vas a automatizar la entrada de un parqueadero: sensor, barrera y luces.',
      paraQue: 'Es el primer proyecto con el sensor que será los «ojos» de tu robot evasor.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, ULTRA, SERVO, SEMAF, BUZ, PROTO400, JUMP, IDE],
      conex: c3,
      pasos: [
        RIELES,
        ['Conecta el sensor ultrasónico', 'VCC a la línea roja, GND a la azul, Trig a D11 y Echo a D12.', null, de(c3, 'ULTRASONICO')],
        ['Conecta el servo', 'Café a la línea azul, rojo a la línea roja y naranja a D9.', 'Pega un palito de helado al brazo del servo: es la barrera.', de(c3, 'SERVO')],
        ['Conecta el semáforo y el buzzer', 'R→A1, Y→A2, G→A3, GND a la línea azul. Buzzer: + a D10.', null, de(c3, 'SEMAFORO', 'BUZZER')],
        SUBIR,
        ['Prueba con un carrito', 'Acerca un juguete a menos de 15 cm del sensor y retíralo.'],
      ],
      programa: `/*
  Proyecto 3: barrera de parqueo
  5to EGB - Arduino UNO
*/
#include <Servo.h>
${K_ULTRA}
const int ROJO = A1, AMARILLO = A2, VERDE = A3;
const int BUZZER = 10;
Servo barrera;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);   // queda apagado: lo usaras en el reto
  pinMode(VERDE, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  barrera.attach(9);
  barrera.write(0);
}

void loop() {
  long d = distanciaCm();
  if (d < 15) {              // llego un auto
    digitalWrite(ROJO, LOW);
    digitalWrite(VERDE, HIGH);
    tone(BUZZER, 1200, 150);
    barrera.write(90);       // sube
    delay(3000);
  } else {
    digitalWrite(VERDE, LOW);
    digitalWrite(ROJO, HIGH);
    barrera.write(0);        // baja
  }
  delay(100);
}
`,
      codigo: [E_ULTRA,
        ['La librería Servo', 'attach dice en qué pin está el servo; write lo lleva a un ángulo entre 0 y 180.', 'barrera.write(90);'],
        ['La decisión', 'Si hay algo a menos de 15 cm, abre; si no, cierra.', 'if (d < 15) { ... } else { ... }']],
      debePasar: ['Sin auto: luz roja y barrera abajo.', 'Con un auto a menos de 15 cm: pitido, luz verde y la barrera sube 3 segundos.'],
      fallas: [['La barrera sube y baja sola', 'El sensor ve la mesa o tu mano: apúntalo hacia un espacio libre.'], ['El servo tiembla o el Arduino se reinicia', 'El servo pide mucha corriente: revisa que su cable rojo esté en la línea roja y usa un puerto USB de la computadora, no un adaptador débil.'], ['Siempre mide 400', 'Trig y Echo están cruzados: Trig va a D11 y Echo a D12.'], F_SUBIR],
      demuestra: 'Cambia la distancia a 25 cm y haz que el amarillo se encienda un segundo antes de bajar la barrera.',
      preguntas: [
        ['¿Cómo mide el sensor ultrasónico?', ['Con el eco de un sonido', 'Con una cámara', 'Con luz roja'], 'Mide el tiempo que tarda el eco en volver.'],
        ['¿Qué hace barrera.write(90)?', ['Lleva el servo a 90 grados', 'Espera 90 segundos', 'Enciende 90 luces'], 'El servo va al ángulo indicado.'],
        ['¿Qué pasa si el auto está a 30 cm?', ['La barrera sigue abajo', 'La barrera sube', 'Suena la alarma'], '30 no es menor que 15.'],
      ],
    }),
  clase('copol5-p04-selector-de-angulo', 'Proyecto 4 · Selector de ángulo',
    'Dos botones suben y bajan un número del 0 al 9; el display lo muestra y el servo gira a esa posición.',
    ['Usar dos botones para subir y bajar un valor.', 'Relacionar un número con un ángulo mediante map().'],
    {
      reto: 'Vas a construir un control: eliges una posición del 0 al 9 y el servo va hacia ella.',
      paraQue: 'Así se controla la dirección de un brazo robótico o el timón de un barco.',
      piezas: [UNO, DISPLAY, R220S(7), { ...BOT, nombre: '2 botoneras de 12 mm' }, SERVO, PROTO400, JUMP, IDE],
      conex: c4,
      pasos: [
        RIELES,
        ['Arma el display', 'Igual que en el Proyecto 1: común a la línea azul y segmentos a→D2 … g→D8, cada uno con su resistencia.', null, de(c4, 'DISPLAY 7 SEG')],
        ['Conecta los dos botones', 'Botón A: A4 y línea azul. Botón B: A5 y línea azul.', null, de(c4, 'BOTON A', 'BOTON B')],
        ['Conecta el servo', 'Café a la línea azul, rojo a la roja, naranja a D9.', 'Pega una flecha de cartulina al brazo del servo.', de(c4, 'SERVO')],
        SUBIR,
        ['Dibuja la escala', 'En una cartulina detrás del servo marca dónde apunta la flecha en 0, 5 y 9.'],
      ],
      programa: `/*
  Proyecto 4: selector de angulo
  5to EGB - Arduino UNO
*/
#include <Servo.h>
${K_DISPLAY}
const int SUBE = A4, BAJA = A5;
Servo brazo;
int posicion = 0;
bool antesSube = HIGH, antesBaja = HIGH;

void setup() {
${K_DISPLAY_SETUP}  pinMode(SUBE, INPUT_PULLUP);
  pinMode(BAJA, INPUT_PULLUP);
  brazo.attach(9);
}

void loop() {
  bool s = digitalRead(SUBE), b = digitalRead(BAJA);
  if (antesSube == HIGH && s == LOW && posicion < 9) posicion++;
  if (antesBaja == HIGH && b == LOW && posicion > 0) posicion--;
  antesSube = s;
  antesBaja = b;
  mostrar(posicion);
  brazo.write(map(posicion, 0, 9, 0, 180));
  delay(20);
}
`,
      codigo: [E_DISPLAY,
        ['Límites', 'El número no puede pasar de 9 ni bajar de 0.', 'if (... && posicion < 9) posicion++;'],
        ['Del número al ángulo', 'map reparte las posiciones 0 a 9 entre 0 y 180 grados.', 'brazo.write(map(posicion, 0, 9, 0, 180));']],
      debePasar: ['El display empieza en 0 y el servo en un extremo.', 'El botón A sube y el B baja, sin pasar de 9 ni de 0.', 'En 9 el servo llega al otro extremo.'],
      fallas: [F_DISPLAY, ['Los botones funcionan al revés', 'Intercambia sus cables entre A4 y A5.'], ['El servo no llega al extremo', 'Es normal en algunos servos: cambia 180 por 170.'], F_SUBIR],
      demuestra: 'Haz que al llegar a 9 el siguiente clic vuelva a 0 (como un dial que da la vuelta).',
      preguntas: [
        ['¿Cuántos grados avanza el servo por cada número?', ['20', '9', '180'], '180 grados repartidos en 9 saltos.'],
        ['¿Para qué sirve «posicion < 9»?', ['Para que no suba más allá de 9', 'Para apagar el display', 'Para frenar el servo'], 'Es un límite.'],
        ['¿Qué pieza es la salida que se mueve?', ['El servo', 'El botón', 'La resistencia'], 'Los botones son entradas; el display y el servo, salidas.'],
      ],
    }),
  clase('copol5-p05-barco-reciclado', 'Proyecto 5 · Barco reciclado',
    'Un barco hecho con una botella, con dos hélices manejadas por el puente H: avanza, gira y se detiene según el programa.',
    ['Usar el puente H L293D para manejar dos motores.', 'Programar una secuencia de movimientos con una función.'],
    {
      reto: 'Vas a construir un barco con material reciclado y a programarle una ruta: avanzar, girar y volver.',
      paraQue: 'El puente H es el «músculo» de casi todos los robots móviles. Tu robot evasor usará este mismo chip y esta misma función.',
      duracion: '2 clases de 45 minutos',
      piezas: [UNO, L293D, { ...HELICE, nombre: '2 motores DC estándar con hélice' }, AAA, BAT9, PROTO400, JUMP, { nombre: 'Botella plástica o bandeja de espuma', paraQue: 'El casco del barco.', cuidado: 'Los cortes los hace el docente.' }, IDE],
      conex: C_L293,
      pasos: [
        RIELES,
        P_L293,
        ['Conecta el control', 'Pata 1→D5, pata 2→D2, pata 7→D3, pata 9→D6, pata 10→D4, pata 15→D7.', null, [0, 1, 2, 3, 4, 5]],
        ['Conecta la energía del chip', 'Pata 16 a la línea roja (5 V). Patas 4, 5, 12 y 13 a la línea azul.', null, [6, 7]],
        P_MOTORES_CABLES,
        SUBIR,
        ['Prueba en seco y luego en el agua', 'Primero sobre la mesa. Después monta todo sobre el casco, con la batería de 9 V al Arduino (+ a VIN, – a GND), y pruébalo en una bandeja con poca agua.', 'El Arduino y las pilas van arriba, dentro de un recipiente o funda: el agua no debe tocarlos.'],
      ],
      programa: `/*
  Proyecto 5: barco reciclado
  5to EGB - Arduino UNO + L293D
*/
${K_MOTORES}
void setup() {
${K_MOTORES_SETUP}  delay(3000);            // tiempo para soltarlo en el agua
}

void loop() {
  motores(200, 200);      // avanzar
  delay(3000);
  motores(200, 0);        // girar
  delay(1500);
  motores(0, 0);          // descansar
  delay(2000);
}
`,
      codigo: [E_MOTORES,
        ['Girar', 'Si una hélice empuja y la otra no, el barco gira.', 'motores(200, 0);'],
        ['La espera inicial', 'Tres segundos para ponerlo en el agua antes de que arranque.', 'delay(3000);']],
      debePasar: ['Las dos hélices giran 3 segundos, luego solo una, y después se detienen.', 'En el agua, el barco avanza y gira.'],
      fallas: [['Una hélice empuja hacia atrás', 'Intercambia los dos cables de ese motor en el L293D.'], ['Los motores no giran', 'Revisa la pata 8 (rojo de las pilas AAA) y que el negro de las pilas esté en la línea azul.'], ['El chip se calienta', 'Desconecta todo. Casi siempre está girado: la muesca va hacia arriba.'], F_SUBIR],
      demuestra: 'Programa una ruta en forma de cuadrado y mide cuántas vueltas completas da antes de salirse de la bandeja.',
      preguntas: [
        ['¿Para qué sirve el L293D?', ['Para dar fuerza a los motores y cambiar su sentido', 'Para medir distancia', 'Para guardar el programa'], 'Un pin del Arduino no tiene fuerza para un motor.'],
        ['¿Cómo gira el barco?', ['Una hélice empuja más que la otra', 'Con un timón', 'Apagando el Arduino'], 'Se llama giro diferencial.'],
        ['¿A dónde va el cable rojo de las pilas AAA?', ['A la pata 8 del L293D', 'Al pin 5V del Arduino', 'Al pin D2'], 'Esa pata alimenta solo a los motores.'],
      ],
    }),
  clase('copol5-p06-sensor-de-reversa', 'Proyecto 6 · Sensor de reversa',
    'Como en un auto: mientras más cerca está el obstáculo, cambia el color del semáforo y el pitido es más rápido.',
    ['Usar varias condiciones encadenadas (if / else if).', 'Variar un sonido según una medición.'],
    {
      reto: 'Vas a hacer el sensor de parqueo de un auto: verde si hay espacio, amarillo si está cerca y rojo con alarma si va a chocar.',
      paraQue: 'Tu robot evasor tomará la misma decisión: lejos sigo, cerca freno.',
      piezas: [UNO, ULTRA, SEMAF, BUZ, SERVO, PROTO400, JUMP, IDE],
      conex: c3,
      pasos: [
        RIELES,
        ['Arma el circuito del Proyecto 3', 'Sensor: Trig D11 y Echo D12. Semáforo: A1, A2 y A3. Buzzer: D10. Servo: D9.', null, de(c3, 'ULTRASONICO', 'SEMAFORO', 'BUZZER', 'SERVO')],
        ['Monta el sensor sobre el servo', 'Pega el sensor al brazo del servo con cinta doble faz, mirando al frente.', 'En este proyecto el servo solo lo sostiene mirando al frente; en el reto lo harás girar.'],
        SUBIR,
        ['Prueba con la mano', 'Acércala despacio desde 50 cm hasta casi tocar el sensor.'],
      ],
      programa: `/*
  Proyecto 6: sensor de reversa
  5to EGB - Arduino UNO
*/
#include <Servo.h>
${K_ULTRA}
const int ROJO = A1, AMARILLO = A2, VERDE = A3;
const int BUZZER = 10;
Servo cuello;

void luces(bool r, bool a, bool v) {
  digitalWrite(ROJO, r);
  digitalWrite(AMARILLO, a);
  digitalWrite(VERDE, v);
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  cuello.attach(9);
  cuello.write(90);        // mira al frente
}

void loop() {
  long d = distanciaCm();
  if (d > 40) {
    luces(false, false, true);
    delay(200);
  } else if (d > 15) {
    luces(false, true, false);
    tone(BUZZER, 1000, 60);
    delay(d * 10);          // mas cerca = pitidos mas seguidos
  } else {
    luces(true, false, false);
    tone(BUZZER, 1800, 60);
    delay(80);
  }
}
`,
      codigo: [E_ULTRA,
        ['Tres zonas', 'Lejos (más de 40 cm), cerca (entre 15 y 40) y peligro (menos de 15).', 'if (d > 40) { ... } else if (d > 15) { ... } else { ... }'],
        ['Pitidos según la distancia', 'La pausa entre pitidos depende de la distancia: a 30 cm espera 300 ms; a 20 cm, 200 ms.', 'delay(d * 10);']],
      debePasar: ['Lejos: luz verde, sin sonido.', 'Entre 15 y 40 cm: luz amarilla y pitidos cada vez más seguidos.', 'A menos de 15 cm: luz roja y pitido rápido.'],
      fallas: [['Cambia de color sin que nada se mueva', 'El sensor apunta a la mesa: levántalo o inclínalo un poco hacia arriba.'], ['Siempre mide 400', 'Trig va a D11 y Echo a D12.'], F_GND, F_SUBIR],
      demuestra: 'Radar: haz que el servo gire de 30° a 150° y que el buzzer suene solo cuando encuentre algo a menos de 20 cm. En el Laboratorio de robótica 3D busca el robot «Radar» y compara.',
      preguntas: [
        ['¿Cuántas zonas tiene el programa?', ['Tres', 'Dos', 'Diez'], 'Verde, amarilla y roja.'],
        ['A 25 cm, ¿qué luz se enciende?', ['Amarilla', 'Verde', 'Roja'], '25 no es mayor que 40, pero sí mayor que 15.'],
        ['¿Por qué los pitidos se aceleran?', ['Porque la pausa depende de la distancia', 'Porque el buzzer se calienta', 'Por la pila'], 'Menos distancia, pausa más corta.'],
      ],
    }),
  clase('copol5-p07-ventilador-de-tres-velocidades', 'Proyecto 7 · Ventilador de tres velocidades',
    'Un motor con hélice manejado por un transistor: el Arduino cambia su velocidad con PWM.',
    ['Controlar un motor con un transistor y un diodo de protección.', 'Variar la velocidad con analogWrite (PWM).'],
    {
      reto: 'Vas a construir un ventilador que pasa solo por tres velocidades: suave, media y fuerte.',
      paraQue: 'PWM es encender y apagar muy rápido para dar «más o menos fuerza». Con eso tu robot podrá ir despacio o rápido.',
      piezas: [UNO, TRANS, DIO, R220S(1), HELICE, BAT9, PROTO400, JUMP, IDE],
      conex: c7,
      pasos: [
        ['Une las tierras', 'Pin GND del Arduino a la línea azul. El negativo de la batería de 9 V también a la línea azul.', 'Sin esa unión el transistor no entiende la orden del Arduino.', [1]],
        ['Coloca el transistor', 'Cara plana hacia ti: emisor, base, colector. Emisor a la línea azul.'],
        ['La orden del Arduino', 'Del pin D6, una resistencia de 220 Ω hasta la base.', null, [0]],
        ['Conecta el motor', 'Un cable del motor al positivo de la batería de 9 V y el otro a la fila del colector.'],
        ['Coloca el diodo', 'En paralelo con el motor, con la franja hacia el positivo de la batería.', 'El positivo de 9 V no toca el Arduino en ningún punto.'],
        SUBIR,
      ],
      programa: `/*
  Proyecto 7: ventilador de tres velocidades
  5to EGB - Arduino UNO + transistor
*/
const int MOTOR = 6;                       // pin PWM
const int VELOCIDAD[4] = {0, 110, 180, 255};

void setup() {
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  for (int i = 0; i < 4; i++) {
    if (VELOCIDAD[i] > 0) {
      analogWrite(MOTOR, 255);             // empujon de arranque
      delay(80);
    }
    analogWrite(MOTOR, VELOCIDAD[i]);
    delay(4000);
  }
}
`,
      codigo: [
        ['PWM', 'analogWrite acepta de 0 (apagado) a 255 (toda la fuerza).', 'analogWrite(MOTOR, 180);'],
        ['Una lista de velocidades', 'El ciclo for recorre la lista: apagado, suave, media, fuerte.', 'const int VELOCIDAD[4] = {0, 110, 180, 255};'],
        ['El empujón de arranque', 'Un motor necesita más fuerza para empezar a girar que para seguir girando.', 'analogWrite(MOTOR, 255); delay(80);']],
      debePasar: ['El ventilador pasa por apagado, suave, medio y fuerte, cuatro segundos cada uno.', 'El transistor no se calienta.'],
      fallas: [['El motor no gira nunca', 'Revisa que el negativo de la batería y el GND del Arduino estén unidos en la línea azul.'], ['Gira siempre a tope', 'El motor está entre el positivo y la línea azul: debe ir al colector.'], F_CAL, F_SUBIR],
      demuestra: 'Agrega la perilla en A0 para elegir la velocidad a mano con map().',
      preguntas: [
        ['¿Qué número da la mayor velocidad en analogWrite?', ['255', '100', '1023'], 'PWM va de 0 a 255.'],
        ['¿Por qué no se conecta el motor directo al pin?', ['Porque pide más corriente de la que el pin puede dar', 'Porque giraría al revés', 'Porque no hay cables'], 'El transistor hace de interruptor de potencia.'],
        ['¿Qué deben compartir el Arduino y la batería del motor?', ['El negativo (GND)', 'El positivo', 'Nada'], 'Tierra común: una sola referencia.'],
      ],
    }),
  clase('copol5-p08-basurero-inteligente', 'Proyecto 8 · Basurero inteligente',
    'La tapa se abre sola al acercar la mano, espera y se cierra despacio; el semáforo indica el estado.',
    ['Mover un servo de forma gradual con un ciclo for.', 'Evitar falsas detecciones midiendo dos veces.'],
    {
      reto: 'Vas a construir un basurero que abre su tapa sin tocarlo.',
      paraQue: 'Menos contacto, más higiene: los dispensadores de gel y las puertas automáticas funcionan igual.',
      piezas: [UNO, ULTRA, SERVO, SEMAF, BUZ, PROTO400, JUMP, { nombre: 'Vaso o caja pequeña con tapa de cartón', paraQue: 'El cuerpo del basurero.' }, IDE],
      conex: c3,
      pasos: [
        RIELES,
        ['Arma el circuito', 'Sensor: Trig D11 y Echo D12. Servo: D9. Semáforo: A1, A2, A3. Buzzer: D10.', null, de(c3, 'ULTRASONICO', 'SERVO', 'SEMAFORO', 'BUZZER')],
        ['Arma el basurero', 'Pega el servo al borde del vaso y la tapa de cartón a su brazo. El sensor va al frente, mirando hacia afuera.'],
        SUBIR,
        ['Prueba', 'Acerca la mano a menos de 12 cm y retírala.'],
      ],
      programa: `/*
  Proyecto 8: basurero inteligente
  5to EGB - Arduino UNO
*/
#include <Servo.h>
${K_ULTRA}
const int ROJO = A1, AMARILLO = A2, VERDE = A3;
const int BUZZER = 10;
Servo tapa;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);   // queda apagado: lo usaras en el reto
  pinMode(VERDE, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  tapa.attach(9);
  tapa.write(0);
  digitalWrite(ROJO, HIGH);
}

void loop() {
  if (distanciaCm() < 12) {
    delay(60);
    if (distanciaCm() < 12) {            // segunda medicion: es una mano de verdad
      digitalWrite(ROJO, LOW);
      digitalWrite(VERDE, HIGH);
      tone(BUZZER, 1400, 100);
      tapa.write(100);                   // abre rapido
      delay(3000);
      for (int a = 100; a >= 0; a--) {   // cierra despacio
        tapa.write(a);
        delay(15);
      }
      digitalWrite(VERDE, LOW);
      digitalWrite(ROJO, HIGH);
    }
  }
  delay(100);
}
`,
      codigo: [E_ULTRA,
        ['Medir dos veces', 'Una sola medición puede ser un error. Si las dos dicen «cerca», se abre.', 'if (distanciaCm() < 12) { delay(60); if (distanciaCm() < 12) { ... } }'],
        ['Cerrar despacio', 'El for baja el ángulo de uno en uno con una pausa pequeña.', 'for (int a = 100; a >= 0; a--) { tapa.write(a); delay(15); }']],
      debePasar: ['Con la mano cerca: pitido, luz verde y tapa abierta 3 segundos.', 'La tapa se cierra despacio y vuelve la luz roja.'],
      fallas: [['Se abre sola', 'El sensor ve la propia tapa o la mesa: muévelo o baja la distancia a 8 cm.'], ['La tapa se cae o no sube', 'Es muy pesada: usa cartulina y pégala bien al brazo.'], F_GND, F_SUBIR],
      demuestra: 'Cuenta cuántas veces se abrió y, al llegar a 5, haz que parpadee el amarillo: «basurero lleno».',
      preguntas: [
        ['¿Por qué se mide dos veces?', ['Para no abrir por una lectura falsa', 'Para gastar más pila', 'Para que suene dos veces'], 'Los sensores a veces dan un valor equivocado.'],
        ['¿Qué logra el ciclo for al cerrar?', ['Un movimiento suave', 'Que cierre más rápido', 'Que no cierre'], 'Baja grado por grado.'],
        ['¿Qué luz indica «cerrado»?', ['Roja', 'Verde', 'Ninguna'], 'Verde solo mientras está abierto.'],
      ],
    }),
  clase('copol5-p09-cruce-peatonal', 'Proyecto 9 · Cruce peatonal con cuenta regresiva',
    'El peatón presiona el botón: el semáforo se pone en rojo, la barrera baja y el display cuenta de 9 a 0.',
    ['Combinar botón, luces, display y servo en un sistema.', 'Programar una cuenta regresiva con un ciclo for.'],
    {
      reto: 'Vas a automatizar un cruce peatonal completo, con cuenta regresiva para cruzar.',
      paraQue: 'Aquí usas casi todo lo aprendido. Un sistema real combina varias entradas y salidas trabajando en orden.',
      duracion: '2 clases de 40 minutos',
      piezas: [UNO, DISPLAY, R220S(7), SEMAF, BOT, SERVO, PROTO400, JUMP, IDE],
      conex: c9,
      pasos: [
        RIELES,
        ['Arma el display', 'Común a la línea azul; segmentos a→D2 … g→D8 con sus resistencias.', null, de(c9, 'DISPLAY 7 SEG')],
        ['Conecta el semáforo', 'R→A1, Y→A2, G→A3, GND a la línea azul.', null, de(c9, 'SEMAFORO')],
        ['Conecta el botón del peatón', 'A4 y línea azul.', null, de(c9, 'BOTON A')],
        ['Conecta la barrera', 'Servo: café a azul, rojo a roja, naranja a D9.', null, de(c9, 'SERVO')],
        SUBIR,
      ],
      programa: `/*
  Proyecto 9: cruce peatonal con cuenta regresiva
  5to EGB - Arduino UNO
*/
#include <Servo.h>
${K_DISPLAY}
const int ROJO = A1, AMARILLO = A2, VERDE = A3;
const int BOTON = A4;
Servo barrera;

void luces(bool r, bool a, bool v) {
  digitalWrite(ROJO, r);
  digitalWrite(AMARILLO, a);
  digitalWrite(VERDE, v);
}

void apagarDisplay() {
  for (int i = 0; i < 7; i++) digitalWrite(SEG[i], ANODO_COMUN ? HIGH : LOW);
}

void setup() {
${K_DISPLAY_SETUP}  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(BOTON, INPUT_PULLUP);
  barrera.attach(9);
  barrera.write(90);          // barrera arriba: pasan los autos
  apagarDisplay();
  luces(false, false, true);
}

void loop() {
  if (digitalRead(BOTON) == LOW) {
    luces(false, true, false);
    delay(1500);
    luces(true, false, false);
    barrera.write(0);         // baja: los autos esperan
    for (int n = 9; n >= 0; n--) {
      mostrar(n);
      delay(1000);
    }
    apagarDisplay();
    barrera.write(90);
    luces(false, false, true);
  }
}
`,
      codigo: [E_DISPLAY,
        ['La cuenta regresiva', 'El for empieza en 9 y resta uno cada segundo.', 'for (int n = 9; n >= 0; n--) { mostrar(n); delay(1000); }'],
        ['Esperar al peatón', 'Mientras nadie presiona, el programa no hace nada y el verde sigue encendido.', 'if (digitalRead(BOTON) == LOW)']],
      debePasar: ['En reposo: verde, barrera arriba, display apagado.', 'Al presionar: amarillo, luego rojo, la barrera baja y el display cuenta de 9 a 0.', 'Al terminar vuelve al reposo.'],
      fallas: [F_DISPLAY, ['La cuenta empieza sola', 'El botón debe ir entre A4 y la línea azul, usando patas en diagonal.'], ['El servo hace que el display parpadee', 'El servo consume mucho: revisa que 5 V y GND lleguen firmes a las líneas.'], F_SUBIR],
      demuestra: 'Haz que en los últimos tres segundos el rojo parpadee, para avisar que se acaba el tiempo.',
      preguntas: [
        ['¿Qué hace «n--»?', ['Resta uno a n', 'Suma uno a n', 'Borra n'], 'Así la cuenta va hacia atrás.'],
        ['¿Cuándo baja la barrera?', ['Cuando el semáforo se pone en rojo', 'Al encender', 'Nunca'], 'Rojo para los autos, paso para el peatón.'],
        ['¿Qué pasa si nadie presiona el botón?', ['El semáforo sigue en verde', 'Cuenta sola', 'Se apaga'], 'El programa espera la orden.'],
      ],
    }),
  clase('copol5-p10-juego-de-reflejos', 'Proyecto 10 · Juego de reflejos',
    'Dos jugadores: cuando se enciende la luz verde, gana el punto quien presione primero. El display lleva el marcador.',
    ['Usar tiempos al azar con random().', 'Detectar quién presiona primero y castigar las salidas en falso.'],
    {
      reto: 'Vas a construir un juego de reflejos para dos personas, con marcador y sonido.',
      paraQue: 'Programar un juego obliga a pensar en todos los casos: ¿y si alguien presiona antes de tiempo?',
      piezas: [UNO, DISPLAY, R220S(7), SEMAF, { ...BOT, nombre: '2 botoneras de 12 mm' }, BUZ, PROTO400, JUMP, IDE],
      conex: c10,
      pasos: [
        RIELES,
        ['Arma el display', 'Común a la línea azul; segmentos a→D2 … g→D8.', null, de(c10, 'DISPLAY 7 SEG')],
        ['Conecta el semáforo y el buzzer', 'R→A1, Y→A2, G→A3, GND a azul. Buzzer + a D10.', null, de(c10, 'SEMAFORO', 'BUZZER')],
        ['Conecta los botones', 'Jugador A en A4 y jugador B en A5; la otra pata de cada uno a la línea azul.', 'Pon un botón a cada lado de la protoboard.', de(c10, 'BOTON A', 'BOTON B')],
        SUBIR,
        ['Juega', 'El display muestra los puntos del jugador A. Gana quien llegue primero a 5.'],
      ],
      programa: `/*
  Proyecto 10: juego de reflejos
  5to EGB - Arduino UNO
*/
${K_DISPLAY}
const int ROJO = A1, AMARILLO = A2, VERDE = A3;
const int JUGADOR_A = A4, JUGADOR_B = A5;
const int BUZZER = 10;
int puntosA = 0, puntosB = 0;

void setup() {
${K_DISPLAY_SETUP}  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);   // queda apagado: lo usaras en el reto
  pinMode(VERDE, OUTPUT);
  pinMode(JUGADOR_A, INPUT_PULLUP);
  pinMode(JUGADOR_B, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  randomSeed(analogRead(A0));
  mostrar(0);
}

void loop() {
  digitalWrite(VERDE, LOW);
  digitalWrite(ROJO, HIGH);                       // preparados...
  unsigned long espera = millis() + random(2000, 6000);
  bool falsa = false;
  while (millis() < espera) {                     // quien presione antes pierde un punto
    if (digitalRead(JUGADOR_A) == LOW) { if (puntosA > 0) puntosA--; falsa = true; break; }
    if (digitalRead(JUGADOR_B) == LOW) { if (puntosB > 0) puntosB--; falsa = true; break; }
  }
  digitalWrite(ROJO, LOW);
  if (falsa) {
    tone(BUZZER, 200, 500);
  } else {
    digitalWrite(VERDE, HIGH);                    // ya!
    while (digitalRead(JUGADOR_A) == HIGH && digitalRead(JUGADOR_B) == HIGH) { }
    if (digitalRead(JUGADOR_A) == LOW) puntosA++; else puntosB++;
    tone(BUZZER, 1500, 150);
  }
  mostrar(puntosA);
  delay(1500);
  if (puntosA >= 5 || puntosB >= 5) {             // fin de la partida
    for (int i = 0; i < 3; i++) { tone(BUZZER, 2000, 150); delay(300); }
    mostrar(puntosA >= 5 ? puntosA : 0);
    delay(3000);
    puntosA = 0; puntosB = 0;
    mostrar(0);
  }
}
`,
      codigo: [
        ['Una espera que nadie puede adivinar', 'random elige un tiempo entre 2 y 6 segundos.', 'random(2000, 6000)'],
        ['Salida en falso', 'Si alguien presiona mientras está en rojo, pierde un punto.', 'if (digitalRead(JUGADOR_A) == LOW) { if (puntosA > 0) puntosA--; ... }'],
        ['Esperar al más rápido', 'El while se queda dando vueltas hasta que alguno presiona.', 'while (digitalRead(JUGADOR_A) == HIGH && digitalRead(JUGADOR_B) == HIGH) { }']],
      debePasar: ['Con la luz roja nadie debe presionar; quien lo hace pierde un punto y suena un tono grave.', 'Al encenderse el verde, el más rápido gana el punto.', 'Al llegar a 5 suenan tres pitidos y la partida empieza de nuevo.'],
      fallas: [F_DISPLAY, ['Siempre gana el mismo jugador sin presionar', 'Ese botón está mal conectado: debe ir entre su pin y la línea azul.'], ['El verde tarda siempre lo mismo', 'El pin A0 debe quedar libre: de ahí sale el «azar».'], F_SUBIR],
      demuestra: 'Muestra los puntos del jugador B cuando se mantiene presionado su botón durante el descanso.',
      preguntas: [
        ['¿Para qué sirve random()?', ['Para que la espera sea distinta cada vez', 'Para sumar puntos', 'Para encender el display'], 'Si fuera fija, se podría adivinar.'],
        ['¿Qué pasa en una salida en falso?', ['El jugador pierde un punto', 'Gana un punto', 'Nada'], 'Es la regla que hace justo el juego.'],
        ['¿Qué hace un while vacío?', ['Espera hasta que algo cambie', 'Apaga la placa', 'Borra el programa'], 'Sigue dando vueltas mientras la condición sea verdadera.'],
      ],
    }),
  clase('copol5-p11-temporizador-con-alarma', 'Proyecto 11 · Temporizador con alarma',
    'Un temporizador de 9 segundos: el display baja de 9 a 0, las luces cambian de verde a rojo y al final suena la alarma.',
    ['Usar millis() para medir el tiempo sin detener el programa.', 'Escribir funciones propias para ordenar el código.'],
    {
      reto: 'Vas a construir un temporizador como el de un microondas o el de una partida de ajedrez.',
      paraQue: 'Con delay el Arduino se queda «dormido». Con millis() puede contar el tiempo y seguir atento: tu robot lo necesitará para moverse y medir a la vez.',
      piezas: [UNO, DISPLAY, R220S(7), SEMAF, BUZ, PROTO400, JUMP, IDE],
      conex: c11,
      pasos: [
        RIELES,
        ['Arma el display', 'Común a la línea azul; segmentos a→D2 … g→D8.', null, de(c11, 'DISPLAY 7 SEG')],
        ['Conecta el semáforo', 'R→A1, Y→A2, G→A3, GND a azul.', null, de(c11, 'SEMAFORO')],
        ['Conecta el buzzer', '+ a D10 y – a la línea azul.', null, de(c11, 'BUZZER')],
        SUBIR,
        ['Compara con un reloj', 'Mide con un cronómetro si de 9 a 0 pasan nueve segundos.'],
      ],
      programa: `/*
  Proyecto 11: temporizador con alarma
  5to EGB - Arduino UNO
*/
${K_DISPLAY}
const int ROJO = A1, AMARILLO = A2, VERDE = A3;
const int BUZZER = 10;
int quedan = 9;
unsigned long ultimo = 0;

void luces(bool r, bool a, bool v) {
  digitalWrite(ROJO, r);
  digitalWrite(AMARILLO, a);
  digitalWrite(VERDE, v);
}

void actualizar() {
  mostrar(quedan);
  if (quedan > 5) luces(false, false, true);
  else if (quedan > 2) luces(false, true, false);
  else luces(true, false, false);
}

void setup() {
${K_DISPLAY_SETUP}  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  actualizar();
}

void loop() {
  if (millis() - ultimo >= 1000) {     // paso un segundo
    ultimo = millis();
    if (quedan > 0) {
      quedan--;
      actualizar();
      if (quedan == 0) {
        for (int i = 0; i < 4; i++) { tone(BUZZER, 1800, 200); delay(350); }
      }
    } else {
      quedan = 9;                      // empieza de nuevo
      actualizar();
    }
  }
}
`,
      codigo: [
        ['Medir sin dormir', 'millis() dice cuántos milisegundos lleva encendido el Arduino. Se compara con la última vez.', 'if (millis() - ultimo >= 1000)'],
        ['Una función que actualiza todo', 'actualizar() muestra el número y elige el color según lo que falta.', 'void actualizar() { ... }'],
        E_DISPLAY],
      debePasar: ['El display baja de 9 a 0, un número por segundo.', 'Verde de 9 a 6, amarillo de 5 a 3 y rojo de 2 a 0.', 'En 0 suenan cuatro pitidos y vuelve a empezar.'],
      fallas: [F_DISPLAY, ['Cuenta demasiado rápido o lento', 'Revisa el número 1000: son los milisegundos de cada paso.'], F_GND, F_SUBIR],
      demuestra: 'Agrega un botón en A4 que ponga el temporizador en pausa y lo reanude.',
      preguntas: [
        ['¿Qué devuelve millis()?', ['Los milisegundos desde que se encendió el Arduino', 'La hora del reloj', 'La distancia'], 'Es el cronómetro interno.'],
        ['¿Qué ventaja tiene sobre delay()?', ['El programa puede seguir haciendo otras cosas', 'Es más lento', 'Gasta menos pila'], 'delay detiene todo; millis solo consulta.'],
        ['¿De qué color es la luz cuando quedan 4 segundos?', ['Amarilla', 'Verde', 'Roja'], '4 no es mayor que 5, pero sí mayor que 2.'],
      ],
    }),
]

const PRINCIPAL = clase('copol5-robot-evasor-de-obstaculos', 'Proyecto 12 · Robot evasor de obstáculos',
  'El robot avanza solo; cuando encuentra un obstáculo se detiene, mira a los lados con el sensor sobre el servo y gira hacia donde hay más espacio.',
  ['Integrar sensor, servo, puente H y motores en un robot autónomo.', 'Programar un comportamiento: avanzar, detectar, decidir y girar.'],
  {
    reto: 'Vas a construir y programar un robot que recorre el aula sin chocar.',
    paraQue: 'Las aspiradoras robot, los autos con freno automático y los robots de rescate se basan en esta misma idea: medir, decidir y actuar.',
    duracion: '4 clases de 45 minutos',
    piezas: [UNO, L293D, MOTORES, ULTRA, SERVO, AAA, BAT9, PROTO400, JUMP, { nombre: 'Base de cartón grueso o MDF (16 × 12 cm) y una tapa de botella', paraQue: 'El chasis y el tercer apoyo.', cuidado: 'Los cortes los hace el docente.' }, IDE],
    conex: c12,
    pasos: [
      ['Arma el chasis', 'Pega los dos motores atrás, por debajo, con las llantas hacia afuera. Adelante, la tapa de botella como tercer apoyo. Arriba van el Arduino, la protoboard y las pilas.', 'Las pilas sobre las ruedas dan agarre.'],
      RIELES,
      P_L293,
      ['Conecta el control del L293D', 'Pata 1→D5, 2→D2, 7→D3, 9→D6, 10→D4, 15→D7. Pata 16 a la línea roja; patas 4, 5, 12 y 13 a la línea azul.', null, [0, 1, 2, 3, 4, 5, 6, 7]],
      P_MOTORES_CABLES,
      ['Monta el sensor sobre el servo', 'Fija el servo al frente del chasis y pega el sensor ultrasónico a su brazo. Servo: naranja a D9. Sensor: Trig a D11 y Echo a D12.', 'Antes de pegar el brazo, sube el programa una vez: el servo se pone a 90° y ahí colocas el sensor mirando al frente.', de(c12, 'SERVO', 'ULTRASONICO')],
      SUBIR,
      ['Prueba con las ruedas en el aire', 'Apoya el robot sobre una caja. Las dos ruedas deben girar hacia adelante; si una gira al revés, intercambia los dos cables de ese motor.'],
      ['Suéltalo', 'Desconecta el USB, conecta la batería de 9 V al Arduino (+ a VIN, – a GND) y ponlo en el piso.'],
    ],
    programa: `/*
  Proyecto 12: robot evasor de obstaculos
  5to EGB - Arduino UNO + L293D + ultrasonico + servo
*/
#include <Servo.h>
${K_MOTORES}
${K_ULTRA}
Servo cuello;
const int CERCA = 22;        // centimetros
const int VEL = 190;

long mirar(int angulo) {
  cuello.write(angulo);
  delay(400);
  return distanciaCm();
}

void setup() {
${K_MOTORES_SETUP}  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  cuello.attach(9);
  cuello.write(90);          // mira al frente
  delay(2000);
}

void loop() {
  if (distanciaCm() > CERCA) {
    motores(VEL, VEL);                 // camino libre
  } else {
    motores(0, 0);                     // obstaculo: frena
    delay(200);
    motores(-VEL, -VEL);               // retrocede un poco
    delay(300);
    motores(0, 0);
    long derecha = mirar(20);
    long izquierda = mirar(160);
    cuello.write(90);
    delay(300);
    if (izquierda > derecha) motores(-VEL, VEL);   // gira a la izquierda
    else motores(VEL, -VEL);                       // gira a la derecha
    delay(450);
    motores(0, 0);
  }
  delay(50);
}
`,
    codigo: [E_ULTRA, E_MOTORES,
      ['Mirar a los lados', 'mirar(ángulo) gira el cuello, espera a que llegue y mide.', 'long derecha = mirar(20);'],
      ['Decidir', 'Gira hacia el lado donde midió más distancia.', 'if (izquierda > derecha) motores(-VEL, VEL); else motores(VEL, -VEL);'],
      ['Dos números para ajustar', 'CERCA es la distancia a la que frena y VEL la velocidad. Cámbialos y prueba.', 'const int CERCA = 22;']],
    debePasar: ['Con camino libre, avanza recto.', 'Frente a una pared: frena, retrocede, mira a los dos lados y gira hacia el más despejado.', 'Recorre el aula un minuto sin quedarse atascado.'],
    fallas: [
      ['Gira en círculos en lugar de avanzar', 'Una rueda gira al revés: intercambia los dos cables de ese motor.'],
      ['Gira hacia el lado de la pared', 'El servo está montado al revés: intercambia los ángulos 20 y 160 en el programa.'],
      ['El Arduino se reinicia cuando arrancan los motores', 'Los motores deben alimentarse de las pilas AAA (pata 8), no de los 5 V del Arduino. Revisa también que la batería de 9 V esté nueva.'],
      ['Choca con las patas de las sillas', 'Son muy delgadas para el sensor. Sube CERCA a 30 y baja VEL a 160.'],
      ['Algo se calienta', 'Desconecta todo y avisa a tu docente. Revisa la posición del L293D.'],
    ],
    demuestra: 'Arma una pista con cajas y mide cuánto tarda tu robot en llegar al otro lado sin chocar. Cambia solo CERCA o solo VEL y vuelve a medir. Después, en el Laboratorio de robótica 3D abre el robot «Evita obstáculos», compara su programa con el tuyo y anota una idea para mejorarlo.',
    preguntas: [
      ['¿Qué hace el robot primero al detectar un obstáculo?', ['Frena', 'Acelera', 'Apaga el sensor'], 'Primero se detiene; luego decide.'],
      ['¿Cómo decide hacia dónde girar?', ['Compara la distancia a la izquierda y a la derecha', 'Al azar', 'Siempre a la derecha'], 'Va hacia donde hay más espacio.'],
      ['¿Qué significa motores(-VEL, VEL)?', ['Rueda izquierda atrás y derecha adelante: gira a la izquierda', 'Avanza recto', 'Se detiene'], 'Las ruedas en sentidos contrarios hacen girar al robot sobre su sitio.'],
      ['¿Por qué los motores usan sus propias pilas?', ['Porque piden más corriente de la que el Arduino puede dar', 'Para que pese más', 'Porque son de otro color'], 'Así el cerebro no se queda sin energía cuando arrancan.'],
    ],
  })

// ───────────────────────────── Parcial 3 · micro:bit ─────────────────────────────
const MICROBIT = [
  clase('copol5-microbit-variables-y-juegos', 'micro:bit: variables y juegos',
    'Repaso rápido de la pantalla y los botones, y dos juegos con variables: contador de puntos y piedra, papel o tijera.',
    ['Usar variables para guardar y cambiar datos.', 'Usar números al azar y condiciones.'],
    {
      reto: 'Vas a programar un marcador de puntos y el juego de piedra, papel o tijera en la micro:bit.',
      paraQue: 'En Arduino escribiste «int cuenta». Aquí verás la misma idea con bloques: una variable es la memoria del programa.',
      piezas: [COMPU, PLATAFORMA, SIM_MB],
      pasos: [
        ['Abre el simulador', 'Plataforma → Simuladores → micro:bit.'],
        ['Repaso exprés', 'Del Curso 1 haz «Corazón que late» y «Cuenta regresiva».'],
        ['Curso 2: «Contador de puntos»', 'El botón A suma y el B resta.'],
        ['Curso 2: «Piedra, papel o tijera»', 'Al agitar, un número al azar decide el dibujo.', 'Juega cinco rondas contra un compañero y anota quién gana.'],
        ['Mira el código Python', 'Abre la pestaña de código y busca dónde aparece tu variable.'],
      ],
      debePasar: ['Las clases quedan marcadas como completadas.', 'El contador no pierde la cuenta.', 'El juego muestra los tres dibujos, sin un orden fijo.'],
      fallas: [['Siempre sale el mismo dibujo', 'El número al azar debe elegirse dentro de «al agitar».'], ['El contador vuelve a cero', '«Fijar a 0» va solo al inicio.'], F_CUENTA],
      demuestra: 'Haz «Dado electrónico» y cámbialo para que sea un dado de 12 caras.',
      preguntas: [
        ['¿Qué es una variable?', ['Un dato con nombre que el programa puede cambiar', 'Un botón', 'Un sensor'], 'Igual que «cuenta» en tu contador con display.'],
        ['¿Cuántos resultados necesita piedra, papel o tijera?', ['Tres', 'Dos', 'Seis'], 'Un número al azar entre 1 y 3.'],
        ['¿Dónde se pone la variable en cero?', ['Al iniciar el programa', 'En cada botón', 'En ninguna parte'], 'Si no, se borraría en cada pulsación.'],
      ],
    }),
  clase('copol5-microbit-sensores-y-decisiones', 'micro:bit: sensores y decisiones',
    'Se programan cuatro sensores de la placa y se comparan con los sensores del kit de Arduino.',
    ['Leer sensores y decidir con condiciones.', 'Elegir un umbral adecuado probando.'],
    {
      reto: 'Vas a programar un termómetro, una luz de noche, un aplausómetro y una brújula.',
      paraQue: 'La micro:bit trae los sensores dentro. Tu Arduino los lleva afuera, pero la lógica (medir, comparar, decidir) es la misma.',
      piezas: [COMPU, PLATAFORMA, SIM_MB],
      pasos: [
        ['Abre el «Curso 3 · Sensores»', 'En el simulador micro:bit.'],
        ['«Termómetro» y «Luz de noche automática»', 'Prueba varios umbrales con los controles del simulador.'],
        ['«Aplausómetro»', 'La pantalla muestra qué tan fuerte es el sonido.'],
        ['«Brújula»', 'La flecha indica el norte.'],
        ['Tabla de comparación', 'En tu cuaderno: sensor de la micro:bit, qué mide y qué sensor de tu kit hace algo parecido.', 'Ejemplo: el sensor de luz de la micro:bit y la fotorresistencia.'],
      ],
      debePasar: ['Las cuatro clases quedan completadas.', 'La luz de noche responde al control de luz del simulador.'],
      fallas: [['La luz de noche funciona al revés', 'Cambia el signo de la comparación.'], ['El aplausómetro no se mueve', 'Sube el control de sonido del simulador.'], F_CUENTA],
      demuestra: 'Haz «Nivel de burbuja» y explica cómo podría usarlo un robot para saber si se está volcando.',
      preguntas: [
        ['¿Qué es un umbral?', ['El valor que separa una decisión de otra', 'Un tipo de cable', 'El nombre del sensor'], 'En tu robot es la constante CERCA.'],
        ['¿Qué sensor usarías para una lámpara automática?', ['El de luz', 'La brújula', 'El termómetro'], 'Enciende cuando hay poca luz.'],
        ['¿Qué tienen en común todos los sensores?', ['Convierten algo del mundo en un número', 'Hacen ruido', 'Dan luz'], 'El programa compara ese número.'],
      ],
    }),
  clase('copol5-microbit-musica-y-pines', 'micro:bit: música, pines y ciclos',
    'Se programan melodías, un cuentapasos y una mascota virtual, usando ciclos y los pines de la placa.',
    ['Usar ciclos de repetición con distintas condiciones.', 'Controlar salidas externas por los pines.'],
    {
      reto: 'Vas a hacer que la micro:bit toque música, cuente tus pasos y cuide una mascota virtual.',
      paraQue: 'Los pines de la micro:bit son como los pines D2…D13 de tu Arduino: por ahí salen las órdenes hacia luces y motores.',
      piezas: [COMPU, PLATAFORMA, SIM_MB],
      pasos: [
        ['Abre el «Curso 4 · Música, pines y proyectos»', 'En el simulador micro:bit.'],
        ['«Piano de dos teclas»', 'Cada botón toca una nota.'],
        ['«Semáforo con los pines»', 'Compáralo con tu Proyecto 2 de Arduino: ¿qué bloque equivale a digitalWrite?'],
        ['«Cuentapasos»', 'Cada sacudida suma un paso.'],
        ['«Mascota virtual»', 'Si no la cuidas, se pone triste.', 'Fíjate cómo usa el tiempo: es la misma idea de millis().'],
      ],
      debePasar: ['Las clases quedan completadas.', 'El semáforo cambia en orden y el cuentapasos no cuenta de más.'],
      fallas: [['No se oye la música', 'Revisa el volumen de la computadora y del simulador.'], ['El cuentapasos cuenta varias veces por sacudida', 'Agrega una pausa corta después de sumar.'], F_CUENTA],
      demuestra: 'Haz «Metrónomo» o «Barra de carga» del Curso 5 y explica qué ciclo usa.',
      preguntas: [
        ['¿A qué se parecen los pines de la micro:bit?', ['A los pines del Arduino', 'A los botones', 'A la pantalla'], 'Sirven para conectar piezas externas.'],
        ['¿Qué hace un ciclo?', ['Repite instrucciones', 'Apaga la placa', 'Guarda el archivo'], 'Como el for de tu cuenta regresiva.'],
        ['¿Por qué una pausa después de contar un paso?', ['Para no contar dos veces el mismo movimiento', 'Para ahorrar pila', 'Para que suene'], 'El sensor detecta varias veces una misma sacudida.'],
      ],
    }),
  clase('copol5-microbit-proyecto-interactivo', 'micro:bit: mi proyecto interactivo',
    'Proyecto de cierre: retos avanzados y un invento propio en modo libre, presentado ante el curso.',
    ['Diseñar un proyecto con secuencias, condiciones y ciclos.', 'Probar, corregir y presentar un prototipo.'],
    {
      reto: 'Vas a resolver dos retos avanzados y a crear un proyecto tuyo que responda a distintas condiciones.',
      paraQue: 'Un prototipo funcional no sale a la primera: se prueba, falla, se corrige y se vuelve a probar.',
      duracion: '80 minutos (dos clases)',
      piezas: [COMPU, PLATAFORMA, SIM_MB],
      pasos: [
        ['Abre el «Curso 5 · Retos avanzados»', 'En el simulador micro:bit.'],
        ['«Adivina el número»', 'La placa piensa un número y da pistas.'],
        ['«Estación del clima con alarma»', 'Mide la temperatura y avisa si pasa de un límite.'],
        ['Modo libre: tu proyecto', 'Debe usar al menos un sensor, una variable, una condición y un ciclo.', 'Escribe primero en tu cuaderno qué hará, paso por paso.'],
        ['Prueba con un compañero', 'Que lo use sin que le expliques nada. Anota qué no entendió y corrige.'],
        ['Preséntalo', 'Dos minutos: qué hace, cómo lo programaste y qué mejorarías.'],
      ],
      debePasar: ['Los dos retos quedan completados.', 'Tu proyecto funciona y responde distinto según la condición.', 'Puedes explicar cada parte de tu programa.'],
      fallas: [['El proyecto hace algo distinto a lo planeado', 'Revisa el programa de arriba hacia abajo diciendo en voz alta qué hace cada bloque.'], ['No sé por dónde empezar', 'Parte de una clase que ya hiciste y cámbiale una cosa.'], F_CUENTA],
      demuestra: 'Haz «Semáforo con botón de peatón» y compáralo, línea por línea, con tu Proyecto 9 de Arduino.',
      preguntas: [
        ['¿Qué se hace antes de programar un proyecto?', ['Escribir qué debe hacer, paso por paso', 'Elegir los colores', 'Borrar todo'], 'A eso se le llama algoritmo.'],
        ['¿Para qué lo prueba otra persona?', ['Para encontrar fallas que tú no ves', 'Para copiarlo', 'Para que lo borre'], 'Quien lo hizo ya sabe cómo usarlo.'],
        ['¿Qué es un prototipo?', ['Una primera versión que se prueba y se mejora', 'El producto final', 'Un dibujo'], 'Sirve para aprender antes de la versión final.'],
      ],
    }),
]

// ──────────────── Parcial 4 · Simulación de sistemas ChaskiBots y diseño 3D ────────────────
const SIMULACION = [
  clase('copol5-lab-categorias-de-competencia', 'Laboratorio 3D: las categorías de competencia',
    'Se recorre la galería del Laboratorio de robótica y se comparan las categorías de robots de las competencias ChaskiBots.',
    ['Reconocer categorías de robótica de competencia y su objetivo.', 'Analizar la estructura de un robot: chasis, sensores, motores y cerebro.'],
    {
      reto: 'Vas a explorar robots de competencia en 3D y a llenar una ficha comparando tres categorías.',
      paraQue: 'En una competencia cada categoría tiene sus reglas. Antes de diseñar un robot hay que entender para qué reto es.',
      piezas: [COMPU, PLATAFORMA, LAB],
      pasos: [
        ['Abre el laboratorio', 'Plataforma → Laboratorio de robótica. Entra a la galería de proyectos.'],
        ['Usa los filtros', 'Filtra por categoría: «Seguidores de línea», «Minisumo autónomo», «Robots de combate» y «Obstáculos y exploración».'],
        ['Abre un robot de cada una', 'Gíralo con el ratón y mira sus piezas.', 'Busca siempre cuatro cosas: chasis, sensores, motores y cerebro.'],
        ['Llena la ficha', 'Para tres categorías anota: objetivo, sensores que usa, número de motores y cómo gana.'],
        ['Ejecuta uno', 'Presiona ejecutar en un seguidor de línea y obsérvalo en la pista.'],
      ],
      debePasar: ['Tu ficha compara tres categorías.', 'Puedes señalar en pantalla el sensor, el cerebro y los motores de un robot.'],
      fallas: [['El laboratorio tarda en abrir', 'Carga modelos 3D: espera unos segundos y no abras otras pestañas pesadas.'], F_CUENTA],
      demuestra: 'Elige la categoría en la que te gustaría competir y explica en tres líneas por qué y qué robot llevarías.',
      preguntas: [
        ['¿Qué busca un robot de minisumo?', ['Sacar al rival del ring', 'Seguir una línea', 'Esquivar paredes'], 'Gana quien empuja al otro fuera.'],
        ['¿Qué sensor necesita un seguidor de línea?', ['Uno que distinga la línea del piso', 'Un micrófono', 'Un termómetro'], 'Sensores infrarrojos que miran hacia abajo.'],
        ['¿Qué cuatro partes tiene todo robot móvil?', ['Chasis, sensores, motores y cerebro', 'Pantalla, teclado, ratón y parlante', 'Solo motores'], 'Estructura, sentidos, movimiento y control.'],
      ],
    }),
  clase('copol5-lab-evasor-simulado', 'Laboratorio 3D: mi evasor, pero simulado',
    'Se ejecuta y se modifica el robot «Evita obstáculos» del laboratorio y se compara con el robot real del Parcial 2.',
    ['Probar cambios de programa en un simulador antes de hacerlos en el robot real.', 'Relacionar parámetros (distancia, velocidad) con el comportamiento.'],
    {
      reto: 'Vas a encontrar la mejor combinación de distancia y velocidad para un robot evasor, probándola primero en el simulador.',
      paraQue: 'Los ingenieros simulan antes de construir: es más rápido, más barato y nada se rompe.',
      piezas: [COMPU, PLATAFORMA, LAB],
      pasos: [
        ['Abre el robot «Evita obstáculos»', 'En la galería del laboratorio, categoría «Obstáculos y exploración».'],
        ['Ejecútalo', 'Mira cómo se comporta en la pista durante un minuto.'],
        ['Busca los números clave', 'En el programa, encuentra la distancia a la que frena y la velocidad.'],
        ['Cambia uno solo', 'Sube o baja la distancia. Vuelve a ejecutar y anota qué cambió.', 'Si cambias dos cosas a la vez, no sabrás cuál causó el efecto.'],
        ['Haz una tabla', 'Tres pruebas: distancia, velocidad y cuántos choques hubo en un minuto.'],
        ['Llévalo al robot real', 'Pon en tu Proyecto 12 los valores que mejor funcionaron.'],
      ],
      debePasar: ['Tienes una tabla con tres pruebas.', 'Puedes decir qué combinación chocó menos y por qué.'],
      fallas: [['El robot simulado no se mueve', 'Presiona ejecutar y espera a que termine de compilar.'], ['No encuentro los números', 'Suelen estar al inicio del programa, como constantes.'], F_CUENTA],
      demuestra: 'Prueba también el robot «Radar» y explica en qué se diferencia de tu evasor.',
      preguntas: [
        ['¿Por qué cambiar una sola cosa por prueba?', ['Para saber qué causó el cambio', 'Para tardar más', 'Porque el simulador lo exige'], 'Es la base de un experimento.'],
        ['¿Qué ventaja tiene simular?', ['Se prueba rápido y sin dañar nada', 'El robot pesa menos', 'No hace falta programar'], 'Luego se confirma en el robot real.'],
        ['Si el robot va más rápido, ¿la distancia de frenado debe ser…?', ['Mayor', 'Menor', 'Igual'], 'Necesita más espacio para detenerse.'],
      ],
    }),
  clase('copol5-lab-estrategia-de-minisumo', 'Laboratorio 3D: estrategia de minisumo',
    'Se analiza un robot de minisumo, sus sensores y su estrategia, y se propone una mejora.',
    ['Analizar el mecanismo y la estrategia de un robot de competencia.', 'Proponer y probar una estrategia básica.'],
    {
      reto: 'Vas a estudiar cómo pelea un robot de minisumo y a proponer una estrategia para ganar.',
      paraQue: 'En minisumo no gana el más fuerte sino el que mejor combina diseño y estrategia.',
      piezas: [COMPU, PLATAFORMA, LAB],
      pasos: [
        ['Abre un robot de «Minisumo autónomo»', 'En la galería del laboratorio.'],
        ['Mira su forma', 'Fíjate en la cuña delantera, la altura y dónde está el peso.', 'Bajo y pesado es difícil de empujar.'],
        ['Mira sus sensores', 'Los de abajo detectan el borde blanco del ring; los de adelante buscan al rival.'],
        ['Ejecútalo', 'Observa qué hace cuando llega al borde y cuando ve al rival.'],
        ['Escribe su estrategia', 'Con tus palabras, en forma de reglas: «si veo el borde, entonces…».'],
        ['Propón una mejora', 'Una sola regla nueva y por qué ayudaría.'],
      ],
      debePasar: ['Tienes la estrategia escrita como reglas «si… entonces».', 'Tu mejora está justificada.'],
      fallas: [['No entiendo el programa', 'Léelo por bloques: primero qué hace con el borde, después con el rival.'], F_CUENTA],
      demuestra: 'Compara un robot de combate («Robots de combate») con el de minisumo: ¿qué tiene uno que el otro no?',
      preguntas: [
        ['¿Para qué sirve la cuña delantera?', ['Para meterse debajo del rival y levantarlo', 'Para ver mejor', 'Para adornar'], 'Sin agarre, el rival no puede empujar.'],
        ['¿Qué detectan los sensores de abajo?', ['El borde del ring', 'Al rival', 'La temperatura'], 'Así el robot no se sale solo.'],
        ['¿Qué es una estrategia?', ['Un plan de reglas para decidir qué hacer', 'Un tipo de motor', 'El color del robot'], 'Se escribe como «si pasa esto, hago aquello».'],
      ],
    }),
  clase('copol5-diseno-3d-una-pieza-para-mi-robot', 'Diseño 3D: una pieza para mi robot',
    'Se modela en el Laboratorio CAD 3D un soporte para el sensor ultrasónico, con medidas reales.',
    ['Modelar una pieza combinando formas básicas.', 'Trabajar con medidas reales en milímetros.'],
    {
      reto: 'Vas a diseñar en 3D el soporte que sostiene el sensor ultrasónico de tu robot.',
      paraQue: 'Con una impresora 3D, una pieza dibujada en la computadora se vuelve real. Primero hay que medir bien.',
      duracion: '2 clases de 40 minutos',
      piezas: [COMPU, PLATAFORMA, { nombre: 'Laboratorio CAD 3D', paraQue: 'Herramienta de la plataforma para ver y construir piezas en 3D.' }, { nombre: 'Regla y tu sensor ultrasónico', paraQue: 'Para tomar las medidas reales.' }],
      pasos: [
        ['Mide el sensor', 'Ancho, alto y el diámetro de sus dos «ojos», en milímetros. Anótalo con un dibujo.'],
        ['Abre el Laboratorio CAD 3D', 'Plataforma → Simuladores → Laboratorio CAD 3D. Entra al constructor.'],
        ['Crea la placa', 'Una caja delgada, un poco más ancha y alta que el sensor.'],
        ['Abre los dos agujeros', 'Dos cilindros del diámetro de los ojos, puestos como «hueco».', 'Deja medio milímetro de holgura para que el sensor entre sin forzar.'],
        ['Agrega la base', 'Otra caja abajo, en ángulo recto, para pegarla al chasis.'],
        ['Revisa y guarda', 'Gira la pieza, revisa las medidas y guárdala o expórtala.'],
      ],
      debePasar: ['La pieza tiene una placa con dos agujeros y una base.', 'Las medidas coinciden con las que tomaste.'],
      fallas: [['Los agujeros no atraviesan la placa', 'El cilindro debe ser más largo que el grosor de la placa y estar marcado como hueco.'], ['Las piezas quedan separadas', 'Muévelas hasta que se toquen o se crucen un poco.'], F_CUENTA],
      demuestra: 'Diseña un parachoques para el frente de tu robot y explica qué medida fue la más importante.',
      preguntas: [
        ['¿En qué unidad se mide una pieza para imprimir en 3D?', ['Milímetros', 'Kilómetros', 'Litros'], 'Son piezas pequeñas y precisas.'],
        ['¿Para qué se deja holgura?', ['Para que las piezas encajen sin forzar', 'Para gastar más material', 'Para que se vea mejor'], 'Las medidas reales nunca son exactas.'],
        ['¿Cómo se hace un agujero en un modelo 3D?', ['Restando una forma a otra', 'Borrando la pantalla', 'Pintándolo de negro'], 'Un cilindro «hueco» quita material.'],
      ],
    }),
]

module.exports = {
  nombre: 'Robot evasor de obstáculos, micro:bit y diseño 3D',
  proyectoPrincipal: 'Robot evasor de obstáculos',
  placa: 'placa-uno-r3',
  alimentacion: 'Cable USB · Batería de 9 V al pin VIN (Arduino) · 4 pilas AAA solo para los motores',
  notas: 'Pines fijos en todos los proyectos: display a–g en D2–D8, servo D9, buzzer D10, ultrasónico D11/D12, semáforo A1–A3, botoneras A4/A5, perilla A0. Los motores nunca se alimentan del pin 5V.',
  descripcion: 'Kit 5to EGB — COPOL, malla 2027. Primer quimestre: ofimática y doce proyectos con Arduino UNO que terminan en el robot evasor de obstáculos. Segundo quimestre: micro:bit en el simulador de ChaskiBots, simulación de robots de competencia en el Laboratorio 3D y diseño 3D. Además, los proyectos ChaskiBots: tanque de agua inteligente y cangrejo biónico.',
  parciales: [
    ['Parcial 1 · Ofimática', OFIMATICA],
    ['Parcial 2 · Robot evasor de obstáculos', EVASOR],
    ['Parcial 3 · Proyectos con micro:bit', MICROBIT],
    ['Parcial 4 · Simulación ChaskiBots y diseño 3D', SIMULACION],
  ],
  principal: PRINCIPAL,
  nuestros: ['copol-tanque-enciende-led', 'copol-tanque-led-con-pulsador', 'copol-tanque-un-transistor', 'copol-tanque-sondas-en-agua', 'copol-tanque-de-agua-inteligente',
    'copol-cangrejo-piezas-y-plano', 'copol-cangrejo-motor-y-cuerpo', 'copol-cangrejo-ejes-y-manivelas', 'copol-el-cangrejo-bionico'],
}
