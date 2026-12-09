# Piezas LEGO reales (LDraw)

Los modelos 3D de `public/ldraw/` salen de la biblioteca libre LDraw (CC BY 4.0).

1. Descargar y descomprimir https://library.ldraw.org/library/updates/complete.zip (queda una carpeta `ldraw`).
2. Robots guiados (Armar, guías del Catálogo y Programar): editar `modelos.js` y ejecutar
   `node modelos.js <carpeta ldraw>`. Genera los `.ldr`, los `.mpd` de `public/ldraw/` y
   `src/components/lego/guias.generado.ts` (los pasos de cada guía). No editar esos archivos a mano.
3. Piezas del «Catálogo»: `node packpiezas.js <carpeta ldraw>`
4. Medidas de una pieza: `node bbox.js <carpeta ldraw> 95658.dat`
5. Agujeros de una pieza (para unir con pines y ejes de verdad): `node agujeros.js <carpeta ldraw> 95658.dat`

Regla de las uniones: dos piezas solo se unen si tienen agujeros en la misma línea y pegados;
ahí va un pin (2780 negro de 2 módulos, 6558 azul de 3) o un eje con medios bujes de separador.

## Clases de «Programar» (src/components/lego/misionesEV3.ts)

Cada actividad trae su solución, escrita con las funciones de `programasEV3.ts`. Para comprobar
que todas funcionan: crear una página temporal que llame a `probarSoluciones(n)` de
`src/components/lego/probarSoluciones.ts` (ejecuta cada solución a toda velocidad, sin dibujar)
y probar con n = 1, 2 y 4 (imita la simulación acelerada). Borrar la página al terminar.

## Modelos WeDo 2.0 (public/ldraw/wedo)

`node modelosWeDo.js <carpeta ldraw>` genera los 8 modelos (Milo, ventilador, compuerta, alarma, bólido, cóndor, grúa y mono tamborilero): los `.ldr` en `scripts/ldraw/wedo/`,
los `.mpd` en `public/ldraw/wedo/` y `src/components/lego/wedo/guiasWeDo.generado.ts` (pasos de armado, partes que giran y dónde está la luz del hub).

- Puntos de unión de una pieza (tetones, tubos, agujeros de eje y de pin): `node conexiones.js <carpeta ldraw> 21980.dat`
- Comprobar que nada se atraviesa ni flota (caja de cada pieza ya colocada): `node cajas.js <carpeta ldraw> wedo/milo.ldr`

Las clases de WeDo se comprueban sin navegador con `src/components/lego/wedo/probarWeDo.ts` (instrucciones en su cabecera).

## Licencias

`public/ldraw/CREDITOS.txt` y los textos `CAreadme.txt`, `CAlicense.txt` y `CAlicense4.txt` (copiados de la biblioteca) deben publicarse junto con los modelos:
la licencia CC BY exige nombrar la fuente. El aviso visible está en `src/components/lego/CreditosLego.tsx`.
