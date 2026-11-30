# Compilador del Laboratorio de Robótica: arduino-cli + cores AVR y ESP32 + librerías en lista blanca.
# El core AVR compila para el simulador y para cargar a UNO / Nano / Mega. Los dos cores del ESP32
# (el oficial y «ESP32 + Bluepad32», para controles de PlayStation) solo se usan al cargar a un ESP32 de verdad.
# Se despliega como servicio aparte en Railway (Root Directory: services/lab-compiler).
FROM node:22-bookworm-slim

ARG ARDUINO_CLI_VERSION=1.1.1
# python3: lo usan las herramientas del core del ESP32 (esptool, gen_esp32part) al armar los .bin.
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates python3 python3-serial python-is-python3 \
 && curl -fsSL "https://github.com/arduino/arduino-cli/releases/download/v${ARDUINO_CLI_VERSION}/arduino-cli_${ARDUINO_CLI_VERSION}_Linux_64bit.tar.gz" \
    | tar -xz -C /usr/local/bin arduino-cli \
 && apt-get purge -y curl && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*

# Usuario sin privilegios: todo (cores, librerías, compilación) vive en su HOME.
RUN useradd --create-home --uid 10001 lab
USER lab
WORKDIR /home/lab/app
ENV ARDUINO_DIRECTORIES_DATA=/home/lab/.arduino15 \
    ARDUINO_DIRECTORIES_USER=/home/lab/Arduino

RUN arduino-cli core update-index \
 && arduino-cli core install arduino:avr@1.8.6 \
 && arduino-cli lib install Servo@1.3.0 NewPing@1.9.7 "DHT sensor library@1.4.7" \
    "Adafruit Unified Sensor@1.1.15" "Adafruit GFX Library@1.13.0" "Adafruit SSD1306@2.5.17" "Adafruit BusIO@1.17.4" \
 && rm -rf /home/lab/.arduino15/staging

# Cores del ESP32 (capa aparte: son varios GB y cambian poco).
ARG ESP32_URLS=https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json,https://raw.githubusercontent.com/ricardoquesada/esp32-arduino-lib-builder/master/bluepad32_files/package_esp32_bluepad32_index.json
RUN arduino-cli core update-index --additional-urls "$ESP32_URLS" \
 && arduino-cli core install esp32:esp32@4.0.0 --additional-urls "$ESP32_URLS" \
 && arduino-cli core install esp32-bluepad32:esp32@4.1.0 --additional-urls "$ESP32_URLS" \
 && arduino-cli lib install ESP32Servo@3.2.1 \
 && rm -rf /home/lab/.arduino15/staging

# Compilar una vez un programa mínimo con cada core del ESP32: deja el core ya compilado en la
# caché de la imagen, así la primera carga de un alumno no espera esos minutos.
RUN mkdir -p /tmp/calienta/calienta \
 && printf 'void setup() {}\nvoid loop() {}\n' > /tmp/calienta/calienta/calienta.ino \
 && arduino-cli compile --fqbn esp32:esp32:esp32 /tmp/calienta/calienta \
 && printf '#include <Bluepad32.h>\nvoid setup() { BP32.setup(nullptr, nullptr); }\nvoid loop() { BP32.update(); }\n' > /tmp/calienta/calienta/calienta.ino \
 && arduino-cli compile --fqbn esp32-bluepad32:esp32:esp32 /tmp/calienta/calienta \
 && rm -rf /tmp/calienta

COPY --chown=lab server.js .

# Desde aquí arduino-cli no puede salir a internet: todo lo que necesita ya está instalado.
ENV HTTP_PROXY=http://127.0.0.1:9 HTTPS_PROXY=http://127.0.0.1:9 \
    ARDUINO_NETWORK_PROXY=http://127.0.0.1:9 \
    ARDUINO_UPDATER_ENABLE_NOTIFICATION=false \
    NODE_ENV=production

EXPOSE 8080
CMD ["node", "server.js"]
