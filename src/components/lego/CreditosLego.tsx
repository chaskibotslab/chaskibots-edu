/**
 * Línea de créditos de los simuladores LEGO: atribución de las piezas 3D (LDraw, CC BY 4.0, que exige
 * nombrar la fuente) y aviso de que las marcas son de LEGO Group y el simulador es independiente.
 */
export default function CreditosLego() {
  return (
    <p className="shrink-0 bg-slate-200 px-3 py-1 text-[10px] leading-snug text-slate-600">
      Simulador educativo independiente de ChaskiBots. LEGO®, MINDSTORMS®, EV3 y WeDo son marcas de LEGO Group, que no patrocina ni avala este simulador.
      {' '}Piezas 3D: biblioteca de <a href="https://www.ldraw.org" target="_blank" rel="noopener noreferrer" className="font-semibold underline">LDraw.org</a>,
      {' '}licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener noreferrer" className="font-semibold underline">CC BY 4.0</a>
      {' '}(<a href="/ldraw/CREDITOS.txt" target="_blank" rel="noopener noreferrer" className="font-semibold underline">créditos y licencias</a>).
    </p>
  )
}
