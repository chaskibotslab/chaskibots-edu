# Saca de cada manual de armado (PDF) la foto de portada y la foto de cada paso.
# Uso: python -I scripts/copol/extraer-manuales.py
# Deja las imágenes en fotos/copol-manuales/<kit>/ (carpeta fuera de git).
import os, sys
import pymupdf

ORIGEN = 'manueale editados'
DESTINO = 'fotos/copol-manuales'
MANUALES = {  # archivo -> (carpeta, número de pasos)
    'Manual Generador eólico.pdf': ('eolico', 12),
    'Manual Auto solar.pdf': ('solar', 13),
    'Manual Robot garabateador.pdf': ('garabateador', 8),
    'Manual Perro robot.pdf': ('perro', 16),
    'Manual Robot carretilla.pdf': ('carretilla', 20),
    'Manual Robot tragamonedas.pdf': ('tragamonedas', 16),
    'Manual Cangrejo biónico.pdf': ('cangrejo', 18),
}

def cajas(pagina):
    vistas = []
    for im in pagina.get_images(full=True):
        for r in pagina.get_image_rects(im[0]):
            if r.width > 80 and r.height > 60:
                vistas.append(r)
    # por filas (bandas de 40 pt) y luego de izquierda a derecha
    return sorted(vistas, key=lambda r: (round(r.y0 / 40), r.x0))

for archivo, (carpeta, pasos) in MANUALES.items():
    doc = pymupdf.open(os.path.join(ORIGEN, archivo))
    salida = os.path.join(DESTINO, carpeta)
    os.makedirs(salida, exist_ok=True)
    primera = sorted(cajas(doc[0]), key=lambda r: r.y0)  # la de arriba es la portada
    doc[0].get_pixmap(clip=primera[0], dpi=220).save(os.path.join(salida, 'portada.png'))
    if len(primera) > 1:  # algunos manuales traen además la lámina de piezas
        doc[0].get_pixmap(clip=primera[1], dpi=220).save(os.path.join(salida, 'piezas.png'))
    n = 0
    for pagina in list(doc)[1:]:
        for r in cajas(pagina):
            if n >= pasos:
                break
            n += 1
            pagina.get_pixmap(clip=r, dpi=220).save(os.path.join(salida, 'paso-%02d.png' % n))
    print(carpeta, 'portada +', n, 'pasos', '(OK)' if n == pasos else '(FALTAN, esperaba %d)' % pasos)
