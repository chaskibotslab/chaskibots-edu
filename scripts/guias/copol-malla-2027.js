/**
 * COPOL — malla 2027 del colegio (documentos «copia de los utiles Chaski.xlsx» e
 * «Informatica_Robotica_4to_EGB_PEP.docx»).
 *
 * Cada grado se ordena en los cuatro parciales del colegio. Las clases de la malla van como
 * prácticas (en orden), el proyecto integrador como principal y los proyectos ChaskiBots que
 * ya estaban cargados pasan a «adicionales» (no se borran).
 *
 * La respuesta correcta de cada pregunta se escribe primera; scripts/copol-malla.js la reparte.
 */
const MALLA = {
  'kit-copol-segundo-egb': require('./copol-malla/segundo.js'),
  'kit-copol-tercero-egb': require('./copol-malla/tercero.js'),
  'kit-copol-cuarto-egb': require('./copol-malla/cuarto.js'),
  'kit-copol-quinto-egb': require('./copol-malla/quinto.js'),
  'kit-copol-sexto-egb': require('./copol-malla/sexto.js'),
  'kit-copol-septimo-egb': require('./copol-malla/septimo.js'),
}

module.exports = { MALLA }
