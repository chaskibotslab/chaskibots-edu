// ESP32 · Paso 13: luces de la casa por WiFi.
// El ESP32 crea su propia red WiFi y una página web con botones.
// En la placa real: conecta el celular a la red "CasaESP32" (clave 12345678),
// abre http://192.168.4.1 y toca los botones. Cada botón visita una dirección:
//   /1 sala   /2 cocina   /3 cuarto   /0 apagar todo
// En el simulador no hay celular: escribe 1, 2, 3 o 0 en el monitor serie y envía.
#include <WiFi.h>
#include <WebServer.h>

const int SALA = 25;
const int COCINA = 26;
const int CUARTO = 33;

WebServer servidor(80);

bool sala = false;
bool cocina = false;
bool cuarto = false;

// La página que ve el celular.
const char PAGINA[] =
  "<html><body style='font-size:2em;text-align:center'>"
  "<h3>Casa ESP32</h3>"
  "<button onclick=\"fetch('/1')\">Sala</button><br>"
  "<button onclick=\"fetch('/2')\">Cocina</button><br>"
  "<button onclick=\"fetch('/3')\">Cuarto</button><br>"
  "<button onclick=\"fetch('/0')\">Apagar todo</button>"
  "</body></html>";

void aplicar() {
  digitalWrite(SALA, sala);
  digitalWrite(COCINA, cocina);
  digitalWrite(CUARTO, cuarto);
  Serial.print("Sala: ");
  Serial.print(sala ? "ON" : "OFF");
  Serial.print("  Cocina: ");
  Serial.print(cocina ? "ON" : "OFF");
  Serial.print("  Cuarto: ");
  Serial.println(cuarto ? "ON" : "OFF");
  servidor.send(200);
}

void pagina()       { servidor.send(200, "text/html", PAGINA); }
void cambiaSala()   { sala = !sala; aplicar(); }
void cambiaCocina() { cocina = !cocina; aplicar(); }
void cambiaCuarto() { cuarto = !cuarto; aplicar(); }
void apagarTodo()   { sala = false; cocina = false; cuarto = false; aplicar(); }

void setup() {
  pinMode(SALA, OUTPUT);
  pinMode(COCINA, OUTPUT);
  pinMode(CUARTO, OUTPUT);
  Serial.begin(115200);

  WiFi.softAP("CasaESP32", "12345678");
  Serial.print("Red CasaESP32 lista. Abre http://");
  Serial.println(WiFi.softAPIP());

  servidor.on("/", pagina);
  servidor.on("/1", cambiaSala);
  servidor.on("/2", cambiaCocina);
  servidor.on("/3", cambiaCuarto);
  servidor.on("/0", apagarTodo);
  servidor.begin();
}

void loop() {
  servidor.handleClient();   // atiende las visitas a la página
}
