'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Eye, Loader2, Package, Pencil, Plus, School, X } from 'lucide-react'
import { useAuth } from '@/components/AuthProvider'
import type { ColegioCursos, CursoColegio } from '@/lib/cursosColegio'

// Un solo lugar para los cursos de cada colegio: grado, programas, personas y kit.
// "Agregar curso" crea todo enlazado (ver /api/admin/cursos-colegio).

interface Ref { id: string; name: string }
interface Datos { colegios: ColegioCursos[]; niveles: Ref[]; programas: Ref[]; placas: Ref[] }
interface Formulario { colegio: ColegioCursos; curso?: CursoColegio }

const CAMPO = 'w-full px-3 py-2.5 bg-slate-100 rounded-xl text-sm text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-chaski-primary/30'
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

export default function CursosColegioPage() {
  const router = useRouter()
  const { isAdmin, isAuthenticated, isLoading } = useAuth()
  const [datos, setDatos] = useState<Datos | null>(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState<Formulario | null>(null)
  const [guardando, setGuardando] = useState('')

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) router.push('/login?redirect=/admin/academia')
    else if (!isAdmin) router.push('/')
  }, [isLoading, isAuthenticated, isAdmin, router])

  const cargar = useCallback(async () => {
    try {
      const data = await (await fetch('/api/admin/cursos-colegio')).json()
      if (!data.success) throw new Error(data.error || 'No se pudo cargar')
      setDatos(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error de conexión')
    }
  }, [])

  useEffect(() => { if (isAdmin) cargar() }, [isAdmin, cargar])

  // Llegar desde "Colegios" con #id del colegio
  const cargado = !!datos
  useEffect(() => {
    if (cargado && window.location.hash) document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView()
  }, [cargado])

  async function cambiarPrograma(grupo: CursoColegio['grupos'][number], id: string) {
    const programIds = grupo.programIds.includes(id) ? grupo.programIds.filter(p => p !== id) : [...grupo.programIds, id]
    setGuardando(grupo.id)
    setError('')
    try {
      const res = await fetch('/api/admin/estructura', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setGroupPrograms', groupId: grupo.id, programIds }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'No se pudo guardar')
      await cargar()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error de conexión')
    } finally {
      setGuardando('')
    }
  }

  return (
    <div className="min-h-screen bg-chaski-light animate-fade-in">
      <header className="sticky top-0 z-10 bg-chaski-light/80 backdrop-blur-xl border-b border-border-soft">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/admin" aria-label="Volver" className="p-2 -ml-2 rounded-full text-chaski-primary hover:bg-chaski-primary/10 active:scale-95 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-semibold text-chaski-dark leading-tight">Cursos y kits</h1>
            <p className="text-xs text-slate-500">Cada curso es un grado de un colegio, con sus programas, su gente y su kit</p>
          </div>
          <Link href="/admin/colegios" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-chaski-primary hover:bg-chaski-primary/10">
            <School className="w-4 h-4" /> <span className="hidden sm:inline">Colegios</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        {error && <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl px-4 py-3">{error}</div>}
        {!datos && !error && <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-chaski-primary" /></div>}
        {datos?.colegios.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-16">Primero crea un colegio en <Link href="/admin/colegios" className="text-chaski-primary font-medium">Colegios</Link>.</p>
        )}

        {datos?.colegios.map(colegio => (
          <section key={colegio.id} id={colegio.id} className="space-y-2 scroll-mt-20">
            <div className="flex items-center justify-between gap-3 px-1">
              <h2 className="text-sm font-semibold text-chaski-dark">{colegio.nombre}</h2>
              <button onClick={() => setForm({ colegio })} className="flex-shrink-0 inline-flex items-center gap-1 text-sm font-medium text-chaski-primary hover:opacity-80 active:scale-95 transition-all">
                <Plus className="w-4 h-4" /> Agregar curso
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-border-soft divide-y divide-border-soft overflow-hidden">
              {colegio.cursos.length === 0 && <p className="px-4 py-4 text-sm text-slate-500">Todavía no tiene cursos.</p>}
              {colegio.cursos.map(curso => (
                <FilaCurso key={curso.levelId} curso={curso} colegioId={colegio.id} programas={datos.programas} guardando={guardando}
                  onPrograma={cambiarPrograma} onAgregarKit={() => setForm({ colegio, curso })} />
              ))}
            </div>
          </section>
        ))}
      </main>

      {form && datos && (
        <FormularioCurso {...form} datos={datos} onCerrar={() => setForm(null)}
          onCreado={kitId => {
            setForm(null)
            if (kitId) router.push(`/admin/kits/${kitId}/editar`)
            else cargar()
          }} />
      )}
    </div>
  )
}

function FilaCurso({ curso, colegioId, programas, guardando, onPrograma, onAgregarKit }: {
  curso: CursoColegio; colegioId: string; programas: Ref[]; guardando: string
  onPrograma: (g: CursoColegio['grupos'][number], id: string) => void; onAgregarKit: () => void
}) {
  const docentes = Array.from(new Set(curso.grupos.flatMap(g => g.docentes)))
  const estudiantes = curso.grupos.reduce((n, g) => n + g.estudiantes, 0)
  return (
    <div className="px-4 py-4 space-y-3">
      <div>
        <p className="text-sm font-semibold text-chaski-dark">{curso.nombre}</p>
        <p className="text-xs text-slate-500">
          {curso.nivel} · {docentes.length ? docentes.join(', ') : 'Sin docente'} · {plural(estudiantes, 'estudiante', 'estudiantes')} ·{' '}
          <Link href="/admin/estructura" className="text-chaski-primary font-medium">Asignar personas</Link>
        </p>
      </div>

      {curso.grupos.map(g => (
        <div key={g.id} className="flex flex-wrap items-center gap-1.5">
          {curso.grupos.length > 1 && <span className="text-xs text-slate-500 mr-1">{g.nombre}:</span>}
          {programas.map(p => {
            const activo = g.programIds.includes(p.id)
            return (
              <button key={p.id} type="button" aria-pressed={activo} disabled={guardando === g.id} onClick={() => onPrograma(g, p.id)}
                title={activo ? 'Quitar este programa del curso' : 'Agregar este programa al curso'}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all active:scale-95 disabled:opacity-50 ${activo ? 'bg-chaski-primary text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                {p.name}
              </button>
            )
          })}
        </div>
      ))}
      {curso.grupos.length === 0 && <p className="text-xs text-amber-700">Falta su grupo: créalo en <Link href="/admin/estructura" className="font-medium underline">Docentes y grupos</Link> para poder inscribir estudiantes.</p>}

      {curso.kits.map(k => (
        <div key={k.id} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <Package className="w-4 h-4 text-chaski-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-chaski-dark truncate">{k.nombre}</p>
            <p className="text-xs text-slate-500">
              {plural(k.proyectos, 'proyecto', 'proyectos')} · {k.publicado ? 'Publicado' : <span className="text-amber-700 font-medium">Sin publicar</span>}
            </p>
          </div>
          {k.publicado && (
            <Link href={`/academia/${colegioId}/${k.id}`} target="_blank" title="Ver como estudiante" className="p-2 rounded-full text-slate-400 hover:text-chaski-primary hover:bg-chaski-primary/10">
              <Eye className="w-4 h-4" />
            </Link>
          )}
          <Link href={`/admin/kits/${k.id}/editar`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-chaski-primary text-white text-sm font-semibold active:scale-95 transition-all">
            <Pencil className="w-3.5 h-3.5" /> Editar
          </Link>
        </div>
      ))}
      {curso.kits.length === 0 && (
        <button onClick={onAgregarKit} className="inline-flex items-center gap-1 text-sm font-medium text-chaski-primary hover:opacity-80">
          <Plus className="w-4 h-4" /> Agregar kit
        </button>
      )}
    </div>
  )
}

function FormularioCurso({ colegio, curso, datos, onCerrar, onCreado }: Formulario & {
  datos: Datos; onCerrar: () => void; onCreado: (kitId: string | null) => void
}) {
  const [levelId, setLevelId] = useState(curso?.levelId || '')
  const [nombre, setNombre] = useState(curso?.nombre || '')
  const [programIds, setProgramIds] = useState<string[]>(['robotica'])
  const [conKit, setConKit] = useState(true)
  const [copiarDe, setCopiarDe] = useState('')
  const [nombreKit, setNombreKit] = useState('')
  const [placaId, setPlacaId] = useState('')
  const [precio, setPrecio] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const salir = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar() }
    window.addEventListener('keydown', salir)
    return () => window.removeEventListener('keydown', salir)
  }, [onCerrar])

  const ocupados = new Set(colegio.cursos.map(c => c.levelId))
  const conProyectos = datos.colegios
    .map(c => ({ ...c, kits: c.cursos.flatMap(x => x.kits.filter(k => k.proyectos > 0).map(k => ({ ...k, nivel: x.nivel }))) }))
    .filter(c => c.kits.length > 0)

  async function crear(e: React.FormEvent) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      const res = await fetch('/api/admin/cursos-colegio', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schoolId: colegio.id, levelId, nombre, programIds: curso ? undefined : programIds, conKit, copiarDe, nombreKit, placaId, precio }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'No se pudo crear')
      onCreado(data.kitId)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión')
      setEnviando(false)
    }
  }

  const etiqueta = 'block text-xs font-semibold text-slate-600 mb-1.5'
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onCerrar} />
      <form onSubmit={crear} role="dialog" aria-modal="true" aria-labelledby="titulo-curso" className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="titulo-curso" className="text-lg font-semibold text-chaski-dark">{curso ? `Agregar kit a ${curso.nombre}` : 'Agregar curso'}</h2>
            <p className="text-sm text-slate-500">{colegio.nombre}</p>
          </div>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="p-2 rounded-full text-slate-600 bg-slate-100 hover:bg-slate-200"><X className="w-4 h-4" /></button>
        </div>

        {!curso && (
          <>
            <label className="block">
              <span className={etiqueta}>Grado</span>
              <select required value={levelId} onChange={e => setLevelId(e.target.value)} className={CAMPO}>
                <option value="">Elige el grado</option>
                {datos.niveles.map(n => <option key={n.id} value={n.id} disabled={ocupados.has(n.id)}>{n.name}{ocupados.has(n.id) ? ' (ya existe)' : ''}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={etiqueta}>Nombre del curso (opcional)</span>
              <input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Si lo dejas vacío: grado + colegio" className={CAMPO} />
            </label>
            <div>
              <span className={etiqueta}>Programas que verán sus estudiantes</span>
              <div className="flex flex-wrap gap-1.5">
                {datos.programas.map(p => {
                  const activo = programIds.includes(p.id)
                  return (
                    <button key={p.id} type="button" aria-pressed={activo} onClick={() => setProgramIds(activo ? programIds.filter(x => x !== p.id) : [...programIds, p.id])}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium ${activo ? 'bg-chaski-primary text-white' : 'bg-slate-100 text-slate-600'}`}>{p.name}</button>
                  )
                })}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-chaski-dark">
              <input type="checkbox" checked={conKit} onChange={e => setConKit(e.target.checked)} className="w-4 h-4 accent-chaski-primary" />
              Este curso trabaja con un kit
            </label>
          </>
        )}

        {conKit && (
          <>
            <label className="block">
              <span className={etiqueta}>Proyectos del kit</span>
              <select value={copiarDe} onChange={e => setCopiarDe(e.target.value)} className={CAMPO}>
                <option value="">Empezar vacío</option>
                {conProyectos.map(c => (
                  <optgroup key={c.id} label={`Copiar de ${c.nombre}`}>
                    {c.kits.map(k => <option key={k.id} value={k.id}>{k.nivel}: {k.nombre} ({k.proyectos})</option>)}
                  </optgroup>
                ))}
              </select>
              <span className="block text-xs text-slate-500 mt-1">La copia es independiente: lo que edites aquí no cambia el kit original.</span>
            </label>
            <label className="block">
              <span className={etiqueta}>Nombre del kit (opcional)</span>
              <input value={nombreKit} onChange={e => setNombreKit(e.target.value)} placeholder="Ej. Robótica con Arduino" className={CAMPO} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={etiqueta}>Placa</span>
                <select value={placaId} onChange={e => setPlacaId(e.target.value)} className={CAMPO}>
                  <option value="">{copiarDe ? 'La del kit copiado' : 'Sin placa'}</option>
                  {datos.placas.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className={etiqueta}>Precio (USD)</span>
                <input type="number" min="0" step="0.01" value={precio} onChange={e => setPrecio(e.target.value)} placeholder={copiarDe ? 'El del kit copiado' : 'Opcional'} className={CAMPO} />
              </label>
            </div>
          </>
        )}

        {error && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{error}</p>}
        <button type="submit" disabled={enviando || !levelId || (!curso && programIds.length === 0)} className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-chaski-primary text-white font-semibold disabled:opacity-40 active:scale-[0.98] transition-all">
          {enviando && <Loader2 className="w-4 h-4 animate-spin" />}
          {conKit ? 'Crear y agregar proyectos' : 'Crear curso'}
        </button>
      </form>
    </div>
  )
}
