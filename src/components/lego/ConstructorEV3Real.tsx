'use client'

/**
 * «Armar» de LEGO EV3: galería de robots y guía paso a paso con PIEZAS REALES (biblioteca LDraw).
 */
import { useState } from 'react'
import GaleriaModelos from './GaleriaModelos'
import GuiaArmado from './GuiaArmado'
import { GUIAS } from './guiasEV3'
import { MISIONES_EV3 } from './misionesEV3'

const ROJO = '#c0392b'

export default function ConstructorEV3Real({ inicial, onProgramar, onConstruir }: { inicial?: string; onProgramar?: (robotId: string) => void; onConstruir?: (robotId: string) => void }) {
  // '' = galería con todos los robots
  const [guiaId, setGuiaId] = useState(inicial && GUIAS.some(g => g.id === inicial) ? inicial : '')
  const guia = GUIAS.find(g => g.id === guiaId)

  return (
    <>
      <GaleriaModelos
        marca="LEGO EV3"
        titulo="Robots para armar"
        ayuda="Elige un robot. «Paso a paso» te muestra cómo se arma, pieza por pieza. «Armarlo yo» te da las piezas para que lo construyas con tus manos. «Programar» lo pone en la pista con sus clases."
        color={ROJO}
        modelos={GUIAS.map(g => ({
          id: g.id, nombre: g.nombre, descripcion: g.descripcion, equipo: `${g.equipo}.`, archivo: g.archivo, pasos: g.pasos.length,
          clases: MISIONES_EV3.filter(m => m.robot === g.id && m.id !== 'libre').length, programable: g.simulable,
        }))}
        onVer={setGuiaId}
        onConstruir={onConstruir}
        onProgramar={onProgramar}
      />
      {guia && (
        <GuiaArmado
          marca="LEGO EV3" sigla="EV3A" guia={guia} color={ROJO} camara={[-180, 140, -230]}
          onSalir={() => setGuiaId('')}
          onProgramar={guia.simulable && onProgramar ? () => onProgramar(guia.id) : undefined}
          onConstruir={onConstruir ? () => onConstruir(guia.id) : undefined}
        />
      )}
    </>
  )
}
