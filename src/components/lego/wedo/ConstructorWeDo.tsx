'use client'

/**
 * «Armar» de WeDo 2.0: galería de modelos y guía paso a paso con PIEZAS REALES (biblioteca LDraw).
 */
import { useState } from 'react'
import GaleriaModelos from '../GaleriaModelos'
import GuiaArmado from '../GuiaArmado'
import { GUIAS_WEDO } from './guiasWeDo'
import { MISIONES_W } from './misionesWeDo'

const AZUL = '#0e86d4'

export default function ConstructorWeDo({ inicial, onProgramar, onConstruir }: { inicial?: string; onProgramar?: (modeloId: string) => void; onConstruir?: (modeloId: string) => void }) {
  // '' = galería con todos los modelos
  const [guiaId, setGuiaId] = useState(inicial && GUIAS_WEDO.some(g => g.id === inicial) ? inicial : '')
  const guia = GUIAS_WEDO.find(g => g.id === guiaId)

  return (
    <>
      <GaleriaModelos
        marca="LEGO WeDo 2.0"
        titulo="Modelos para armar"
        ayuda="Elige un modelo. «Paso a paso» te muestra dónde va cada pieza real del kit, una por una. «Armarlo yo» te da las piezas para que tú elijas cada una y la lleves a su lugar. «Programar» lo pone a funcionar con sus clases."
        color={AZUL}
        modelos={GUIAS_WEDO.map(g => ({
          id: g.id, nombre: g.nombre, descripcion: g.descripcion, equipo: `Lleva: ${g.equipo}.`, archivo: g.archivo, pasos: g.pasos.length,
          clases: MISIONES_W.filter(m => m.mundo.modelo === g.id && m.curso !== 'libre').length, programable: true,
        }))}
        onVer={setGuiaId}
        onConstruir={onConstruir}
        onProgramar={onProgramar}
      />
      {guia && (
        <GuiaArmado
          marca="LEGO WeDo 2.0" sigla="WEDOA" guia={guia} color={AZUL} camara={[150, 130, 230]}
          onSalir={() => setGuiaId('')}
          onProgramar={onProgramar ? () => onProgramar(guia.id) : undefined}
          onConstruir={onConstruir ? () => onConstruir(guia.id) : undefined}
        />
      )}
    </>
  )
}
