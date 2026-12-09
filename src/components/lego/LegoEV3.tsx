'use client'

/**
 * Simulador LEGO EV3 con tres modos:
 *  - Armar: construir un robot EV3 real paso a paso (ConstructorEV3Real).
 *  - Catálogo: elegir piezas reales y construir libremente (CatalogoEV3).
 *  - Programar: programar el robot por bloques y verlo en misiones (EV3Lab).
 */
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useRanuraSimulador } from '@/hooks/useRanuraSimulador'
import { Hammer, Play, Hand, Home } from 'lucide-react'
import InicioLego from './InicioLego'
import { KIT_EV3 } from './iconosEV3'
import { GUIAS } from './guiasEV3'
import { MISIONES_EV3 } from './misionesEV3'
import { CLAVE_PROYECTOS_EV3 } from './EV3Lab'
import ConstructorEV3Real from './ConstructorEV3Real'
import CatalogoEV3 from './CatalogoEV3'
import EV3Lab from './EV3Lab'
import CreditosLego from './CreditosLego'

type Tab = 'inicio' | 'armar' | 'catalogo' | 'programar'

/** La primera clase que todavía no se logró (para seguir donde se quedó). */
function siguienteClase(): string {
  let hechas: string[] = []
  try { const l = JSON.parse(localStorage.getItem('ev3-logros') || '[]'); if (Array.isArray(l)) hechas = l } catch { /* sin datos */ }
  return (MISIONES_EV3.find(m => m.id !== 'libre' && !hechas.includes(m.id)) || MISIONES_EV3[0]).id
}

export default function LegoEV3() {
  const [tab, setTab] = useState<Tab>('inicio')
  // clase o proyecto guardado con que se abre «Programar» desde el inicio
  const [destino, setDestino] = useState<{ mision?: string; proyecto?: string }>({})
  // robot con el que se pasa de una pestaña a otra («Programar este robot» / «Armarlo»)
  const [robot, setRobot] = useState<string | undefined>()
  const programar = (id: string) => { setRobot(id); setTab('programar') }
  const armar = (id: string) => { setRobot(id); setTab('armar') }
  const construir = (id: string) => { setRobot(id); setTab('catalogo') }
  // al entrar por la pestaña (no por un botón de un robot) se empieza sin robot elegido
  const ir = (t: Tab) => { setDestino({}); if (t !== tab) setRobot(undefined); setTab(t) }
  const ranura = useRanuraSimulador()
  const btn = (activo: boolean) =>
    `flex items-center gap-2 rounded-xl px-4 py-1.5 text-sm font-extrabold transition ${activo ? 'bg-[#c0392b] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`
  const pestanas = (
    <>
      <button onClick={() => ir('inicio')} className={btn(tab === 'inicio')}><Home className="h-4 w-4" /> Inicio</button>
      <button onClick={() => ir('armar')} className={btn(tab === 'armar')}><Hammer className="h-4 w-4" /> Armar</button>
      <button onClick={() => ir('catalogo')} className={btn(tab === 'catalogo')}><Hand className="h-4 w-4" /> Catálogo</button>
      <button onClick={() => ir('programar')} className={btn(tab === 'programar')}><Play className="h-4 w-4" /> Programar</button>
    </>
  )
  return (
    <div className="flex h-full min-h-[560px] flex-col bg-white">
      {ranura ? createPortal(pestanas, ranura) : <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-3 py-2">{pestanas}</div>}
      <div className="min-h-0 flex-1">
        {tab === 'inicio' ? (
          <InicioLego
            marca="LEGO EV3" color={['#c0392b', '#8e2a1f']} lema="Robótica con LEGO EV3" kit={KIT_EV3} claveProyectos={CLAVE_PROYECTOS_EV3}
            portada={GUIAS[0].archivo} fotoClases={(GUIAS[1] || GUIAS[0]).archivo} fotoModelos={(GUIAS[2] || GUIAS[0]).archivo}
            clases={MISIONES_EV3.filter(m => m.id !== 'libre').length} modelos={GUIAS.length}
            onPrimerProyecto={() => { setRobot(undefined); setDestino({ mision: MISIONES_EV3[0].id }); setTab('programar') }}
            onClases={() => { setRobot(undefined); setDestino({ mision: siguienteClase() }); setTab('programar') }}
            onArmar={() => ir('armar')} onConstruir={() => ir('catalogo')}
            onProyecto={id => { setRobot(undefined); setDestino({ proyecto: id }); setTab('programar') }}
          />
        ) : tab === 'armar' ? <ConstructorEV3Real inicial={robot} onProgramar={programar} onConstruir={construir} />
          : tab === 'catalogo' ? <CatalogoEV3 inicial={robot} onProgramar={programar} />
            : <EV3Lab key={destino.proyecto || destino.mision || 'lab'} robotInicial={robot} misionInicial={destino.mision} proyecto={destino.proyecto} onArmar={armar} />}
      </div>
      <CreditosLego />
    </div>
  )
}
