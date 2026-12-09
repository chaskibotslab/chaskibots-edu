'use client'

/**
 * Simulador LEGO WeDo 2.0 con tres modos:
 *  - Armar: ver cómo se arma cada modelo, paso a paso, con piezas reales (ConstructorWeDo).
 *  - Construir: armarlo uno mismo (elegir cada pieza y llevarla a su lugar) o construir libre (CatalogoEV3 con el kit WeDo).
 *  - Programar: programarlo por bloques, con clases, y conectarle un hub real (WeDoLab).
 */
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useRanuraSimulador } from '@/hooks/useRanuraSimulador'
import { Hammer, Play, Hand, Home } from 'lucide-react'
import InicioLego from '../InicioLego'
import { KIT_WEDO as ICONOS_WEDO } from './iconosWeDo'
import { GUIAS_WEDO } from './guiasWeDo'
import { MISIONES_W } from './misionesWeDo'
import { CLAVE_PROYECTOS_WEDO } from './WeDoLab'
import ConstructorWeDo from './ConstructorWeDo'
import WeDoLab from './WeDoLab'
import CreditosLego from '../CreditosLego'
import CatalogoEV3 from '../CatalogoEV3'
import { KIT_WEDO } from './kitWeDo'

type Tab = 'inicio' | 'armar' | 'construir' | 'programar'

/** La primera clase que todavía no se logró (para seguir donde se quedó). */
function siguienteClase(): string {
  let hechas: string[] = []
  try { const l = JSON.parse(localStorage.getItem('wedo-logros') || '[]'); if (Array.isArray(l)) hechas = l } catch { /* sin datos */ }
  return (MISIONES_W.find(m => m.curso !== 'libre' && !hechas.includes(m.id)) || MISIONES_W[0]).id
}

export default function LegoWeDo() {
  const [tab, setTab] = useState<Tab>('inicio')
  // clase o proyecto guardado con que se abre «Programar» desde el inicio
  const [destino, setDestino] = useState<{ mision?: string; proyecto?: string }>({})
  // modelo con el que se pasa de una pestaña a otra («Programar este modelo» / «Ver cómo se arma»)
  const [modelo, setModelo] = useState<string | undefined>()
  const programar = (id: string) => { setModelo(id); setTab('programar') }
  const armar = (id: string) => { setModelo(id); setTab('armar') }
  const construir = (id: string) => { setModelo(id); setTab('construir') }
  // al entrar por la pestaña (no por un botón de un modelo) se empieza sin modelo elegido
  const ir = (t: Tab) => { setDestino({}); if (t !== tab) setModelo(undefined); setTab(t) }
  const ranura = useRanuraSimulador()
  const btn = (activo: boolean) =>
    `flex items-center gap-2 rounded-xl px-4 py-1.5 text-sm font-extrabold transition ${activo ? 'bg-[#0e86d4] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`
  const pestanas = (
    <>
      <button onClick={() => ir('inicio')} className={btn(tab === 'inicio')}><Home className="h-4 w-4" /> Inicio</button>
      <button onClick={() => ir('armar')} className={btn(tab === 'armar')}><Hammer className="h-4 w-4" /> Armar</button>
      <button onClick={() => ir('construir')} className={btn(tab === 'construir')}><Hand className="h-4 w-4" /> Construir</button>
      <button onClick={() => ir('programar')} className={btn(tab === 'programar')}><Play className="h-4 w-4" /> Programar</button>
    </>
  )
  return (
    <div className="flex h-full min-h-[560px] flex-col bg-white">
      {ranura ? createPortal(pestanas, ranura) : <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-3 py-2">{pestanas}</div>}
      <div className="min-h-0 flex-1">
        {tab === 'inicio' ? (
          <InicioLego
            marca="LEGO WeDo 2.0" color={['#0e86d4', '#0a5f99']} lema="Nuevo en WeDo 2.0" kit={ICONOS_WEDO} claveProyectos={CLAVE_PROYECTOS_WEDO}
            portada={GUIAS_WEDO[0].archivo} fotoClases={(GUIAS_WEDO[4] || GUIAS_WEDO[0]).archivo} fotoModelos={(GUIAS_WEDO[5] || GUIAS_WEDO[0]).archivo}
            clases={MISIONES_W.filter(m => m.curso !== 'libre').length} modelos={GUIAS_WEDO.length}
            onPrimerProyecto={() => { setModelo(undefined); setDestino({ mision: MISIONES_W[0].id }); setTab('programar') }}
            onClases={() => { setModelo(undefined); setDestino({ mision: siguienteClase() }); setTab('programar') }}
            onArmar={() => ir('armar')} onConstruir={() => ir('construir')}
            onProyecto={id => { setModelo(undefined); setDestino({ proyecto: id }); setTab('programar') }}
          />
        ) : tab === 'armar' ? <ConstructorWeDo inicial={modelo} onProgramar={programar} onConstruir={construir} />
          : tab === 'construir' ? <CatalogoEV3 key={modelo || 'libre'} inicial={modelo} onProgramar={programar} kit={KIT_WEDO} />
          : <WeDoLab key={destino.proyecto || destino.mision || 'lab'} modeloInicial={modelo} misionInicial={destino.mision} proyecto={destino.proyecto} onArmar={armar} />}
      </div>
      <CreditosLego />
    </div>
  )
}
