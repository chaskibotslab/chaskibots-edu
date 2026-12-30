'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'
import { ArrowLeft, Loader2, AlertCircle, Save, Upload, Trash2, CheckCircle2, Image as ImageIcon, Code2, ChevronDown, Eye, EyeOff, Plus, Cable } from 'lucide-react'
import { KitFichaDetalle, KitFichaProyecto } from '@/components/KitFichaContent'
import GuiaEditor from '@/components/admin/GuiaEditor'
import ConexionesEditor from '@/components/admin/ConexionesEditor'
import { quitarConexionDePasos } from '@/lib/cursosColegio'
import { guiaVacia } from '@/lib/kitGuia'
import type { KitGuia } from '@/lib/kitGuia'

const TIPO_LABEL: Record<string, string> = { principal: 'Proyecto principal', adicional: 'Proyecto adicional', practica: 'Práctica' }

// ¿Sus pasos usan las conexiones del proyecto principal? (prácticas antiguas sin tabla propia)
const heredaCircuito = (p: KitFichaProyecto) =>
  p.conexiones.length === 0 && !!p.guia?.pasos.some(x => (x.conexiones?.length || 0) > 0)

function ProyectoEditor({ kitId, proyecto, boardName, principal, heredadoPor, abiertoAlInicio, onSaved }: {
  kitId: string; proyecto: KitFichaProyecto; boardName?: string | null
  principal?: KitFichaProyecto; heredadoPor: string[]; abiertoAlInicio: boolean; onSaved: () => void
}) {
  const [titulo, setTitulo] = useState(proyecto.titulo)
  const [descripcion, setDescripcion] = useState(proyecto.descripcion || '')
  const [objetivos, setObjetivos] = useState((proyecto.objetivos || []).join('\n'))
  const [codigo, setCodigo] = useState(proyecto.codigo?.contenido || '')
  const [guia, setGuia] = useState<KitGuia | null>(proyecto.guia || null)
  const [conexiones, setConexiones] = useState(proyecto.conexiones)
  const [conexionesCambiadas, setConexionesCambiadas] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [abierto, setAbierto] = useState(abiertoAlInicio)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const esquemaUrl = proyecto.esquema?.tipo === 'imagen' ? proyecto.esquema.url : null
  const esPdf = esquemaUrl?.toLowerCase().endsWith('.pdf')

  function markDirty() { setDirty(true); setMsg(null) }

  function cambiarConexiones(nuevas: typeof conexiones) {
    // Al darle tabla propia a una práctica que usaba la del principal, se parte
    // de esa copia para que sus pasos sigan señalando los mismos cables.
    const base = conexiones.length === 0 && heredaCircuito({ ...proyecto, conexiones, guia }) ? principal?.conexiones || [] : []
    setConexiones([...base, ...nuevas])
    setConexionesCambiadas(true)
    markDirty()
  }

  function quitarConexion(i: number) {
    if (heredadoPor.length > 0) {
      setMsg({ type: 'err', text: `No se puede quitar: también la usa ${heredadoPor.join(', ')}` })
      return
    }
    setConexiones(conexiones.filter((_, j) => j !== i))
    if (guia) setGuia({ ...guia, pasos: quitarConexionDePasos(guia.pasos, i) })
    setConexionesCambiadas(true)
    markDirty()
  }

  async function borrarProyecto() {
    if (!confirm(`¿Borrar «${proyecto.titulo}» con su circuito, código y guía? No se puede deshacer.`)) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/kits/${kitId}/proyectos/${proyecto.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'No se pudo borrar')
      onSaved()
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message || 'No se pudo borrar' })
      setSaving(false)
    }
  }

  async function guardar() {
    setSaving(true)
    setMsg(null)
    try {
      const res = await fetch(`/api/admin/kits/${kitId}/proyectos/${proyecto.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo, descripcion,
          objetivos: objetivos.split('\n').map(o => o.trim()).filter(Boolean),
          codigo,
          ...(guia ? { guia } : {}),
          ...(conexionesCambiadas ? { conexiones } : {}),
        }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'Error al guardar')
      setMsg({ type: 'ok', text: 'Guardado' })
      setDirty(false)
      setConexionesCambiadas(false)
      onSaved()
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message || 'Error al guardar' })
    } finally {
      setSaving(false)
    }
  }

  async function subirEsquema(file: File) {
    setUploading(true)
    setMsg(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch(`/api/admin/kits/${kitId}/proyectos/${proyecto.id}/esquema`, { method: 'POST', body: formData })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'Error al subir')
      setMsg({ type: 'ok', text: 'Esquema actualizado' })
      onSaved()
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message || 'Error al subir el archivo' })
    } finally {
      setUploading(false)
    }
  }

  async function borrarEsquema() {
    if (!confirm('¿Quitar el esquema subido? (si el diagrama automático existe, puedo volver a generarlo)')) return
    setUploading(true)
    try {
      const res = await fetch(`/api/admin/kits/${kitId}/proyectos/${proyecto.id}/esquema`, { method: 'DELETE' })
      const data = await res.json()
      if (!data.success) throw new Error(data.error)
      onSaved()
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <button type="button" onClick={() => setAbierto(a => !a)} className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors">
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-chaski-dark truncate">{titulo}</span>
          <span className="flex items-center gap-2 mt-1">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">{TIPO_LABEL[proyecto.tipo] || proyecto.tipo}</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${guia ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{guia ? 'Con guía paso a paso' : 'Sin guía'}</span>
            {dirty && <span className="text-[11px] font-medium text-amber-600">• Sin guardar</span>}
          </span>
        </span>
        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${abierto ? 'rotate-180' : ''}`} />
      </button>
      {abierto && (
      <div className="px-5 pb-5 space-y-4 border-t border-slate-100 pt-4">
      <div className="flex items-center justify-end min-h-[1rem]">
        {msg && (
          <span className={`text-xs font-medium flex items-center gap-1 ${msg.type === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}>
            {msg.type === 'ok' && <CheckCircle2 className="w-3.5 h-3.5" />}
            {msg.text}
          </span>
        )}
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-500 mb-1 block">Título</label>
        <input value={titulo} onChange={e => { setTitulo(e.target.value); markDirty() }} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-500 mb-1 block">Descripción</label>
        <textarea value={descripcion} onChange={e => { setDescripcion(e.target.value); markDirty() }} rows={3} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-y" />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-500 mb-1 block">Objetivos (uno por línea)</label>
        <textarea value={objetivos} onChange={e => { setObjetivos(e.target.value); markDirty() }} rows={3} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-y font-mono" />
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5"><Cable className="w-3.5 h-3.5" /> Circuito (el diagrama se dibuja solo)</p>
        {heredaCircuito({ ...proyecto, conexiones, guia }) && <p className="text-xs text-slate-500 mb-2">Usa el circuito del proyecto principal. Si agregas una conexión, se crea una copia propia.</p>}
        <ConexionesEditor id={proyecto.id} conexiones={conexiones} boardName={boardName} onChange={cambiarConexiones} onQuitar={quitarConexion} />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5" /> Código Arduino</label>
        <textarea value={codigo} onChange={e => { setCodigo(e.target.value); markDirty() }} rows={10} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono resize-y" spellCheck={false} />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1.5"><ImageIcon className="w-3.5 h-3.5" /> Foto del armado real (opcional)</label>
        <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/60 space-y-2">
          {esquemaUrl && !esPdf && <img src={esquemaUrl} alt="esquema" className="max-h-48 rounded-lg border border-slate-200" />}
          {esPdf && <a href={esquemaUrl!} target="_blank" rel="noopener noreferrer" className="text-chaski-primary text-sm underline">Ver PDF subido</a>}
          <p className="text-xs text-slate-400 italic">El diagrama de cables se dibuja solo a partir de la tabla de conexiones. Aquí puedes añadir una foto real del armado.</p>
          <div className="flex items-center gap-2">
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) subirEsquema(f) }} />
            <button onClick={() => fileRef.current?.click()} disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium hover:bg-slate-50 disabled:opacity-50">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              Subir imagen o PDF
            </button>
            {esquemaUrl && (
              <button onClick={borrarEsquema} disabled={uploading} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-red-600 text-xs font-medium hover:bg-red-50 rounded-lg disabled:opacity-50">
                <Trash2 className="w-3.5 h-3.5" /> Quitar
              </button>
            )}
          </div>
        </div>
      </div>

      <div>
        <p className="text-sm font-bold text-slate-800 mb-1">Guía paso a paso</p>
        <p className="text-xs text-slate-500 mb-3">Lo que el estudiante ve en las pestañas El reto, Piezas, Arma, Programa, Prueba y Demuestra. Abre cada sección para editarla.</p>
        {guia ? (
          <GuiaEditor guia={guia} onChange={g => { setGuia(g); markDirty() }} conexiones={conexiones} />
        ) : (
          <button type="button" onClick={() => { setGuia(guiaVacia()); markDirty() }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-chaski-primary text-chaski-primary text-sm font-semibold hover:bg-chaski-primary/5">
            <Plus className="w-4 h-4" /> Crear guía paso a paso
          </button>
        )}
      </div>

      <button onClick={guardar} disabled={!dirty || saving}
        className="inline-flex items-center gap-2 px-4 py-2 bg-chaski-primary text-white rounded-lg text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-chaski-primary/90">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Guardar cambios
      </button>
      <button type="button" onClick={borrarProyecto} disabled={saving || heredadoPor.length > 0}
        title={heredadoPor.length > 0 ? `Otras prácticas usan su circuito: ${heredadoPor.join(', ')}` : undefined}
        className="ml-2 inline-flex items-center gap-1.5 px-3 py-2 text-red-600 text-sm font-medium hover:bg-red-50 rounded-lg disabled:opacity-40">
        <Trash2 className="w-4 h-4" /> Borrar proyecto
      </button>
      {msg?.type === 'err' && <p className="text-xs font-medium text-red-600">{msg.text}</p>}
      </div>
      )}
    </div>
  )
}

// Los adicionales solo los muestran a sus estudiantes los colegios de ACADEMIAS_CON_ADICIONALES:
// aquí no se ofrecen para que nadie cree un proyecto que luego no se ve.
function AgregarProyecto({ kitId, hayPrincipal, onCreado }: { kitId: string; hayPrincipal: boolean; onCreado: (id: string) => void }) {
  const [titulo, setTitulo] = useState('')
  const [tipo, setTipo] = useState<'practica' | 'principal'>(hayPrincipal ? 'practica' : 'principal')
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState('')

  async function crear(e: React.FormEvent) {
    e.preventDefault()
    setCreando(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/kits/${kitId}/proyectos`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ titulo, tipo }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'No se pudo agregar')
      setTitulo('')
      setTipo('practica')
      onCreado(data.id)
    } catch (err: any) {
      setError(err.message || 'No se pudo agregar')
    } finally {
      setCreando(false)
    }
  }

  return (
    <form onSubmit={crear} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
      <p className="text-sm font-semibold text-chaski-dark">Agregar proyecto</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input value={titulo} onChange={e => setTitulo(e.target.value)} aria-label="Título del proyecto" placeholder="Ej. Semáforo inteligente" className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" />
        <select value={tipo} onChange={e => setTipo(e.target.value as 'practica' | 'principal')} aria-label="Tipo de proyecto" className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white">
          {!hayPrincipal && <option value="principal">Proyecto principal</option>}
          <option value="practica">Práctica</option>
        </select>
        <button type="submit" disabled={!titulo.trim() || creando} className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-chaski-primary text-white rounded-lg text-sm font-semibold disabled:opacity-40">
          {creando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Agregar
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  )
}

// Nombre y precio del kit. Al copiarlo de otro colegio llegan los de allá.
function DatosKit({ kit, onGuardado }: { kit: KitFichaDetalle; onGuardado: () => void }) {
  const [nombre, setNombre] = useState(kit.name)
  const [precio, setPrecio] = useState(kit.price == null ? '' : String(kit.price))
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const cambiado = nombre !== kit.name || precio !== (kit.price == null ? '' : String(kit.price))

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/kits/${kit.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre, precio }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'No se pudo guardar')
      onGuardado()
    } catch (err: any) {
      setError(err.message || 'No se pudo guardar')
    } finally {
      setGuardando(false)
    }
  }

  const campo = 'w-full px-3 py-2 border border-slate-200 rounded-lg text-sm'
  return (
    <form onSubmit={guardar} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
        <label className="flex-1"><span className="block text-xs font-semibold text-slate-600 mb-1">Nombre del kit</span>
          <input required value={nombre} onChange={e => setNombre(e.target.value)} className={campo} /></label>
        <label className="sm:w-32"><span className="block text-xs font-semibold text-slate-600 mb-1">Precio (USD)</span>
          <input type="number" min="0" step="0.01" value={precio} onChange={e => setPrecio(e.target.value)} className={campo} /></label>
        <button type="submit" disabled={!cambiado || guardando || !nombre.trim()} className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-chaski-primary text-white rounded-lg text-sm font-semibold disabled:opacity-40">
          {guardando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Guardar
        </button>
      </div>
      {error && <p role="alert" className="text-xs font-medium text-red-600">{error}</p>}
    </form>
  )
}

export default function KitEditarPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { isAdmin, isAuthenticated, isLoading } = useAuth()

  const [kit, setKit] = useState<KitFichaDetalle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [nuevoId, setNuevoId] = useState('')
  const [publicando, setPublicando] = useState(false)

  async function publicar(publicado: boolean) {
    if (!publicado && !confirm('¿Ocultar este kit? Los estudiantes dejarán de verlo. No se borra nada.')) return
    setPublicando(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/kits/${params?.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ publicado }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'No se pudo guardar')
      await cargar()
    } catch (e: any) {
      setError(e.message || 'No se pudo guardar')
    } finally {
      setPublicando(false)
    }
  }

  async function cargar() {
    if (!params?.id) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/kits/${params.id}`)
      const data = await res.json()
      if (!data.success) setError(data.error || 'No se pudo cargar el kit')
      else setKit(data.kit)
    } catch {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/login?redirect=/admin/kits')
    if (!isLoading && isAuthenticated && !isAdmin) router.push('/')
  }, [isLoading, isAuthenticated, isAdmin, router])

  useEffect(() => {
    if (!isAdmin) return
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.id, isAdmin])

  if (isLoading || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-chaski-primary" /></div>
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">
          <Link href="/admin/academia" aria-label="Volver" className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-chaski-dark truncate">{kit?.name || 'Editar lecciones'}</h1>
            <p className="text-xs text-slate-500">Toca una lección para abrirla y editar su contenido, fotos y video</p>
          </div>
          {kit?.schoolId && kit.publicado && (
            <Link href={`/academia/${kit.schoolId}/${kit.id}`} target="_blank" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-chaski-primary hover:bg-chaski-primary/10">
              <Eye className="w-4 h-4" /> <span className="hidden sm:inline">Ver como estudiante</span>
            </Link>
          )}
          {kit?.schoolId && (
            <button onClick={() => publicar(!kit.publicado)} disabled={publicando || (!kit.publicado && kit.proyectos.length === 0)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold disabled:opacity-40 ${kit.publicado ? 'text-slate-600 bg-slate-100 hover:bg-slate-200' : 'text-white bg-chaski-primary hover:bg-chaski-primary/90'}`}>
              {publicando ? <Loader2 className="w-4 h-4 animate-spin" /> : kit.publicado ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {kit.publicado ? 'Ocultar' : 'Publicar'}
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {loading && !kit && <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-chaski-primary" /></div>}
        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl p-4">
            <AlertCircle className="w-5 h-5" /> {error}
          </div>
        )}
        {kit && (
          <div className="space-y-5">
            {kit.schoolId && !kit.publicado && (
              <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                Los estudiantes todavía no ven este kit. Agrega sus proyectos y toca «Publicar». Desde ese momento, los estudiantes de este colegio y grado verán este kit en lugar del kit general.
              </p>
            )}
            <DatosKit kit={kit} onGuardado={cargar} />
            {kit.proyectos
              .slice()
              .sort((a, b) => a.orden - b.orden)
              .map(p => (
                <ProyectoEditor key={p.id} kitId={kit.id} proyecto={p} boardName={kit.placa?.nombre}
                  principal={kit.proyectos.find(x => x.tipo === 'principal')}
                  heredadoPor={p.tipo === 'principal' ? kit.proyectos.filter(x => x.id !== p.id && heredaCircuito(x)).map(x => x.titulo) : []}
                  abiertoAlInicio={p.id === nuevoId} onSaved={cargar} />
              ))}
            <AgregarProyecto key={kit.proyectos.some(p => p.tipo === 'principal') ? 'con' : 'sin'} kitId={kit.id}
              hayPrincipal={kit.proyectos.some(p => p.tipo === 'principal')} onCreado={id => { setNuevoId(id); cargar() }} />
          </div>
        )}
      </main>
    </div>
  )
}
