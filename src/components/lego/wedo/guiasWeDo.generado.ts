// GENERADO por scripts/ldraw/modelosWeDo.js — no editar a mano.
const datos = [
  {
    "id": "milo",
    "nombre": "Milo, el explorador",
    "emoji": "🚙",
    "descripcion": "El vehículo explorador: el motor mueve las dos ruedas con un par de engranajes y el sensor de movimiento va arriba, como una cabeza.",
    "equipo": "Smart Hub, motor mediano, 2 engranajes de 24 dientes, bujes de seguro y sensor de movimiento",
    "archivo": "/ldraw/wedo/milo.mpd",
    "pasos": [
      {
        "titulo": "Vigas con agujeros de 1×12 (2)",
        "info": "Dos ladrillos Technic largos, uno a cada lado: son los rieles del chasis. Por sus agujeros pasará el eje de las ruedas.",
        "piezas": 2
      },
      {
        "titulo": "Ladrillos de 2×6 (3)",
        "info": "Tres ladrillos atravesados unen los dos rieles por arriba. Ahora el chasis es una sola pieza firme.",
        "piezas": 3
      },
      {
        "titulo": "Patín delantero (3 piezas)",
        "info": "Milo no tiene ruedas adelante: resbala sobre un patín redondo. Va debajo, en la punta, sobre dos placas.",
        "piezas": 3
      },
      {
        "titulo": "Motor mediano",
        "info": "El motor va atrás, atravesado, sobre el primer ladrillo. Su eje naranja queda mirando hacia un lado.",
        "piezas": 1
      },
      {
        "titulo": "Eje, engranaje y seguro del motor",
        "info": "Un eje de 3 entra en el motor y lleva un engranaje de 24 dientes. En la punta va un medio buje: es el seguro que impide que el engranaje se salga.",
        "piezas": 3
      },
      {
        "titulo": "Eje largo de las ruedas",
        "info": "Un eje de 12 atraviesa los dos rieles por sus agujeros, justo debajo del motor. Gira libre dentro de los agujeros.",
        "piezas": 1
      },
      {
        "titulo": "Bujes de seguro por dentro (2)",
        "info": "Un buje pegado a cada riel, por dentro. Son los seguros: sin ellos el eje se correría de lado y los engranajes se soltarían.",
        "piezas": 2
      },
      {
        "titulo": "Engranaje de las ruedas y buje de afuera",
        "info": "En el eje largo va otro engranaje de 24 dientes, justo debajo del primero: sus dientes se agarran. Al otro lado, un buje ocupa el mismo espacio para que las dos ruedas queden parejas.",
        "piezas": 2
      },
      {
        "titulo": "Ruedas (2)",
        "info": "Una rueda en cada punta del eje largo. El motor mueve un engranaje, ese mueve al otro, y el eje hace girar las dos ruedas a la vez.",
        "piezas": 4
      },
      {
        "titulo": "Smart Hub",
        "info": "El cerebro de Milo: va sobre los dos ladrillos de adelante. Guarda el programa, lleva las pilas, la luz de colores y el Bluetooth.",
        "piezas": 1
      },
      {
        "titulo": "Sensor de movimiento",
        "info": "¡Último! Encima del hub, mirando al frente: es la «cabeza» de Milo. Mide si hay algo adelante. Su cable va al puerto 2 del hub y el del motor al puerto 1.",
        "piezas": 1
      }
    ],
    "partes": [
      {
        "nombre": "ruedas",
        "pivote": [
          0,
          -38,
          -80
        ],
        "eje": [
          1,
          0,
          0
        ],
        "fuente": "x",
        "factor": -0.02631578947368421,
        "pasos": [
          5,
          6,
          7,
          8
        ]
      },
      {
        "nombre": "motor",
        "pivote": [
          70,
          -98,
          -80
        ],
        "eje": [
          1,
          0,
          0
        ],
        "fuente": "x",
        "factor": 0.02631578947368421,
        "pasos": [
          4
        ]
      }
    ],
    "luz": [
      0,
      -146,
      -12
    ],
    "medidas": {
      "frente": 100,
      "radio": 38
    }
  },
  {
    "id": "ventilador",
    "nombre": "Ventilador",
    "emoji": "🌀",
    "descripcion": "Una torre de ladrillos con el motor arriba. Las aspas son dos placas en cruz sujetas a una placa redonda que gira con el eje.",
    "equipo": "Smart Hub, motor mediano y sensor de movimiento",
    "archivo": "/ldraw/wedo/ventilador.mpd",
    "pasos": [
      {
        "titulo": "Placa base de 6×16",
        "info": "Todo el ventilador se arma sobre esta placa grande, para que no se caiga cuando giren las aspas.",
        "piezas": 1
      },
      {
        "titulo": "Smart Hub",
        "info": "El hub va acostado en un extremo de la base. Su peso también ayuda a que el ventilador no se vuelque.",
        "piezas": 1
      },
      {
        "titulo": "Torre de ladrillos de 2×6 (4)",
        "info": "Cuatro ladrillos, uno encima de otro, hacen la torre. Presiona bien cada uno: los tetones los mantienen unidos.",
        "piezas": 4
      },
      {
        "titulo": "Motor mediano",
        "info": "El motor se sienta en lo alto de la torre, con el eje naranja mirando hacia afuera de la base.",
        "piezas": 1
      },
      {
        "titulo": "Eje corto y medio buje",
        "info": "El eje entra en el motor. El medio buje separa las aspas del motor para que no rocen.",
        "piezas": 2
      },
      {
        "titulo": "Placa redonda con agujero en cruz",
        "info": "Esta placa redonda tiene un agujero en forma de cruz: el eje la atrapa y la obliga a girar con él.",
        "piezas": 1
      },
      {
        "titulo": "Aspas: dos placas de 2×8 en cruz",
        "info": "La primera placa se pega a los tetones de la placa redonda; la segunda, cruzada, encima de la primera. ¡Cuatro aspas!",
        "piezas": 2
      },
      {
        "titulo": "Sensor de movimiento",
        "info": "¡Último! Al pie de la torre, mirando hacia donde sale el aire: verá cuando alguien se acerque. Motor al puerto 1 del hub, sensor al puerto 2.",
        "piezas": 1
      }
    ],
    "partes": [
      {
        "nombre": "aspas",
        "pivote": [
          170,
          -130,
          0
        ],
        "eje": [
          1,
          0,
          0
        ],
        "fuente": "giro",
        "factor": 0.017453292519943295,
        "pasos": [
          4,
          5,
          6
        ]
      }
    ],
    "luz": [
      -28,
      -82,
      0
    ],
    "medidas": {
      "frente": 160
    }
  },
  {
    "id": "compuerta",
    "nombre": "Compuerta",
    "emoji": "🚧",
    "descripcion": "El motor gira un tornillo sin fin y este mueve, muy despacio y con mucha fuerza, el engranaje que abre y cierra la barrera.",
    "equipo": "Smart Hub, motor mediano, tornillo sin fin, engranaje de 24 dientes y sensor de movimiento",
    "archivo": "/ldraw/wedo/compuerta.mpd",
    "pasos": [
      {
        "titulo": "Placa base de 8×16",
        "info": "La base de la compuerta. El canal por donde pasan los barcos queda junto a su borde.",
        "piezas": 1
      },
      {
        "titulo": "Smart Hub",
        "info": "El hub va atravesado en el extremo de la base que queda lejos del canal.",
        "piezas": 1
      },
      {
        "titulo": "Ladrillo de 2×6",
        "info": "Este ladrillo levanta el motor a la altura justa para que el tornillo sin fin toque el engranaje.",
        "piezas": 1
      },
      {
        "titulo": "Motor mediano",
        "info": "El motor va sobre el ladrillo, con el eje naranja apuntando al canal.",
        "piezas": 1
      },
      {
        "titulo": "Eje, buje, tornillo sin fin y seguro",
        "info": "El eje entra en el motor; primero va un buje, luego el tornillo sin fin y, en la punta, un medio buje de seguro para que el tornillo no se corra. Cada vuelta del tornillo empuja un solo diente del engranaje.",
        "piezas": 4
      },
      {
        "titulo": "Torre de placas con agujeros (5)",
        "info": "Cinco placas Technic apiladas junto al tornillo. Sus agujeros redondos quedan en fila: son el soporte donde girará el eje de la barrera.",
        "piezas": 5
      },
      {
        "titulo": "Eje vertical y engranaje de 24",
        "info": "El eje baja por los agujeros de la torre. El engranaje queda acostado encima, con sus dientes metidos en el tornillo sin fin.",
        "piezas": 2
      },
      {
        "titulo": "Placa redonda con agujero en cruz",
        "info": "Va en la punta del eje, sobre el engranaje. Como su agujero es una cruz, gira junto con el eje.",
        "piezas": 1
      },
      {
        "titulo": "Barrera: placa de 2×10",
        "info": "La barrera se pega por una punta a la placa redonda y cruza el canal. Hacen falta 24 vueltas del motor para una vuelta de la barrera: por eso se mueve despacio y con fuerza.",
        "piezas": 1
      },
      {
        "titulo": "Sensor de movimiento",
        "info": "¡Último! En la base, mirando al canal: ve llegar el barco antes de que alcance la barrera. Motor al puerto 1 del hub, sensor al puerto 2.",
        "piezas": 1
      }
    ],
    "partes": [
      {
        "nombre": "tornillo",
        "pivote": [
          140,
          -58,
          20
        ],
        "eje": [
          1,
          0,
          0
        ],
        "fuente": "giro",
        "factor": 0.017453292519943295,
        "pasos": [
          4
        ]
      },
      {
        "nombre": "barrera",
        "pivote": [
          140,
          -58,
          -20
        ],
        "eje": [
          0,
          1,
          0
        ],
        "fuente": "apertura",
        "factor": 0.015707963267948967,
        "pasos": [
          6,
          7,
          8
        ]
      }
    ],
    "luz": [
      -100,
      -82,
      -52
    ],
    "medidas": {
      "frente": 160
    }
  },
  {
    "id": "alarma",
    "nombre": "Alarma",
    "emoji": "🚨",
    "descripcion": "El modelo más sencillo: el hub y el sensor de movimiento sobre una placa. Sin motor: avisa con luz y sonido.",
    "equipo": "Smart Hub y sensor de movimiento (sin motor)",
    "archivo": "/ldraw/wedo/alarma.mpd",
    "pasos": [
      {
        "titulo": "Placa base de 6×12",
        "info": "La base de la alarma.",
        "piezas": 1
      },
      {
        "titulo": "Smart Hub",
        "info": "El hub va acostado sobre la base. Su luz cambiará de color y su zumbador dará la alarma.",
        "piezas": 1
      },
      {
        "titulo": "Ladrillo de 2×4",
        "info": "Un ladrillo para levantar el sensor, así «mira» a la altura de quien se acerca.",
        "piezas": 1
      },
      {
        "titulo": "Sensor de movimiento",
        "info": "¡Último! Sobre el ladrillo, mirando hacia afuera. Conecta su cable a cualquiera de los dos puertos del hub.",
        "piezas": 1
      }
    ],
    "partes": [],
    "luz": [
      -92,
      -82,
      0
    ],
    "medidas": {
      "frente": 120
    }
  }
]

export default datos
