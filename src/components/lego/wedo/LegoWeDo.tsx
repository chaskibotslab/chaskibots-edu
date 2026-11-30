'use client'

/**
 * Simulador LEGO WeDo 2.0 con tres modos:
 *  - Armar: ver cómo se arma cada modelo, paso a paso, con piezas reales (ConstructorWeDo).
 *  - Construir: armarlo uno mismo (elegir cada pieza y llevarla a su lugar) o construir libre (CatalogoEV3 con el kit WeDo).
 *  - Programar: programarlo por bloques, con clases, y conectarle un hub real (WeDoLab).
 */
import { useState } from 'react'
import { Hammer, Play, Hand } from 'lucide-react'
import ConstructorWeDo from './ConstructorWeDo'
import WeDoLab from './WeDoLab'
import CreditosLego from '../CreditosLego'
import CatalogoEV3 from '../CatalogoEV3'
import { KIT_WEDO } from './kitWeDo'

type Tab = 'armar' | 'construir' | 'programar'

export default function LegoWeDo() {
  const [tab, setTab] = useState<Tab>('programar')
  // modelo con el que se pasa de una pestaña a otra («Programar este modelo» / «Ver cómo se arma»)
  const [modelo, setModelo] = useState<string | undefined>()
  const programar = (id: string) => { setModelo(id); setTab('programar') }
  const armar = (id: string) => { setModelo(id); setTab('armar') }
  const construir = (id: string) => { setModelo(id); setTab('construir') }
  // al entrar por la pestaña (no por un botón de un modelo) se empieza sin modelo elegido
  const ir = (t: Tab) => { if (t !== tab) setModelo(undefined); setTab(t) }
  const btn = (activo: boolean) =>
    `flex items-center gap-1.5 rounded-t-lg px-4 py-2 text-sm font-bold transition-colors ${activo ? 'bg-slate-100 text-slate-900' : 'bg-slate-300/60 text-slate-600 hover:bg-slate-300'}`
  return (
    <div className="flex h-full min-h-[560px] flex-col">
      <div className="flex gap-1 bg-slate-200 px-2 pt-2">
        <button onClick={() => ir('armar')} className={btn(tab === 'armar')}><Hammer className="h-4 w-4" /> Armar</button>
        <button onClick={() => ir('construir')} className={btn(tab === 'construir')}><Hand className="h-4 w-4" /> Construir</button>
        <button onClick={() => ir('programar')} className={btn(tab === 'programar')}><Play className="h-4 w-4" /> Programar</button>
      </div>
      <div className="min-h-0 flex-1">
        {tab === 'armar' ? <ConstructorWeDo inicial={modelo} onProgramar={programar} onConstruir={construir} />
          : tab === 'construir' ? <CatalogoEV3 key={modelo || 'libre'} inicial={modelo} onProgramar={programar} kit={KIT_WEDO} />
          : <WeDoLab modeloInicial={modelo} onArmar={armar} />}
      </div>
      <CreditosLego />
    </div>
  )
}
