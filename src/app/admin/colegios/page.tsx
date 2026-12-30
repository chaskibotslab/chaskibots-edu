'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Plus, Save, Trash2, Search, Loader2, Building2,
  Users, MapPin, BookMarked, CheckCircle2, AlertCircle, ChevronRight,
} from 'lucide-react'

interface School {
  id: string
  name: string
  code: string
  address: string
  city: string
  country: string
  phone: string
  email: string
  maxStudents: number
  maxTeachers: number
  createdAt?: string
}

const BLANK_SCHOOL: Omit<School, 'id'> = {
  name: '', code: '', address: '', city: '', country: 'Ecuador',
  phone: '', email: '', maxStudents: 100, maxTeachers: 10,
}

export default function ColegiosPage() {
  const router = useRouter()
  const { user, isAdmin, isAuthenticated, isLoading } = useAuth()

  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [form, setForm] = useState({ ...BLANK_SCHOOL })
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) router.push('/login?redirect=/admin/colegios')
  }, [isLoading, isAuthenticated, isAdmin, router])

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const schoolsRes = await fetch('/api/schools').then(r => r.json())
      setSchools(schoolsRes.schools || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  // Sync form
  useEffect(() => {
    if (isCreating) {
      setForm({ ...BLANK_SCHOOL })
      setDirty(false)
      return
    }
    const s = schools.find(x => x.id === selectedSchoolId)
    if (s) {
      setForm({
        name: s.name, code: s.code, address: s.address, city: s.city,
        country: s.country, phone: s.phone, email: s.email,
        maxStudents: s.maxStudents, maxTeachers: s.maxTeachers,
      })
      setDirty(false)
    }
  }, [selectedSchoolId, isCreating, schools])

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setDirty(true)
  }

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 3000)
  }

  const handleSave = async () => {
    if (!form.name) return showToast('error', 'El nombre es obligatorio')
    setSaving(true)
    try {
      if (isCreating) {
        const res = await fetch('/api/schools', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Error')
        showToast('success', 'Colegio creado')
        await loadAll()
        setIsCreating(false)
        setSelectedSchoolId(data.school?.id || null)
      } else {
        const res = await fetch('/api/schools', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: selectedSchoolId, ...form }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Error')
        showToast('success', 'Guardado')
        await loadAll()
      }
      setDirty(false)
    } catch (e: any) {
      showToast('error', e.message)
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!selectedSchoolId || !confirm('¿Eliminar este colegio?')) return
    try {
      const res = await fetch(`/api/schools?id=${selectedSchoolId}`, { method: 'DELETE' })
      const data = await res.json()
      if (!data.success) return showToast('error', data.error || 'Error al eliminar')
      showToast('success', 'Colegio eliminado')
      setSelectedSchoolId(null)
      loadAll()
    } catch {
      showToast('error', 'Error al eliminar')
    }
  }

  const filteredSchools = useMemo(() => {
    return schools.filter(s =>
      !search || s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.city?.toLowerCase().includes(search.toLowerCase())
    )
  }, [schools, search])

  const selectedSchool = schools.find(s => s.id === selectedSchoolId)

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-chaski-primary animate-spin" />
      </div>
    )
  }

  const hasSelection = isCreating || selectedSchoolId

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden animate-fade-in">
      {/* Top bar */}
      <header className="shrink-0 bg-white/80 backdrop-blur-xl border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/admin" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0">
            <ArrowLeft className="w-4 h-4 text-slate-700" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900">Colegios</h1>
            <p className="text-xs text-slate-500">{schools.length} colegios</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/academia"
            className="hidden sm:flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-2 rounded-full text-sm transition-all"
          >
            <BookMarked className="w-4 h-4" />
            Cursos y kits
          </Link>
          <button
            onClick={() => { setIsCreating(true); setSelectedSchoolId(null) }}
            className="flex items-center gap-1.5 bg-chaski-primary hover:bg-chaski-primary/90 text-white font-semibold px-4 py-2 rounded-full shadow-md text-sm active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Nuevo colegio</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* LIST */}
        <aside className={`${hasSelection ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-96 lg:w-[400px] border-r border-slate-200 bg-white shrink-0`}>
          <div className="px-4 py-3 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar colegio o ciudad..."
                className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-transparent rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-chaski-primary focus:ring-2 focus:ring-chaski-primary/10 transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-6 h-6 text-chaski-primary animate-spin" />
              </div>
            ) : filteredSchools.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Building2 className="w-7 h-7 text-slate-400" />
                </div>
                <p className="text-slate-700 font-semibold mb-1">Sin colegios</p>
                <p className="text-slate-500 text-sm">Crea tu primer colegio</p>
              </div>
            ) : (
              <div className="py-2">
                {filteredSchools.map((s, i) => {
                  return (
                    <SchoolItem
                      key={s.id}
                      school={s}
                      active={selectedSchoolId === s.id}
                      index={i}
                      onClick={() => { setSelectedSchoolId(s.id); setIsCreating(false) }}
                    />
                  )
                })}
              </div>
            )}
          </div>
        </aside>

        {/* DETAIL */}
        <main className={`${hasSelection ? 'flex' : 'hidden md:flex'} flex-1 flex-col overflow-hidden`}>
          {!hasSelection ? (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-sm">
                <div className="w-20 h-20 bg-chaski-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-10 h-10 text-chaski-primary" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Selecciona un colegio</h2>
                <p className="text-slate-500 text-sm mb-5">
                  Elige un colegio para ver y editar sus datos.
                </p>
              </div>
            </div>
          ) : (
            <SchoolEditor
              form={form}
              setField={update}
              dirty={dirty}
              saving={saving}
              isCreating={isCreating}
              school={selectedSchool}
              onClose={() => { setSelectedSchoolId(null); setIsCreating(false) }}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          )}
        </main>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
          <div className={`flex items-center gap-2 px-5 py-3 rounded-2xl shadow-2xl backdrop-blur-xl ${
            toast.type === 'success' ? 'bg-chaski-dark/90 text-white' : 'bg-red-500/95 text-white'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{toast.text}</span>
          </div>
        </div>
      )}
    </div>
  )
}

function SchoolItem({ school, active, onClick, index = 0 }: { school: School; active: boolean; onClick: () => void; index?: number }) {
  return (
    <button
      onClick={onClick}
      style={{ animationDelay: `${index * 0.05}s` }}
      className={`group w-full px-3 py-3 flex items-center gap-3 transition-colors text-left animate-slide-up ${
        active ? 'bg-chaski-primary/10 border-r-2 border-chaski-primary' : 'hover:bg-slate-50'
      }`}
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform ${
        active ? 'bg-chaski-primary text-white' : 'bg-slate-100 text-slate-600'
      }`}>
        <Building2 className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-sm truncate ${active ? 'text-chaski-primary' : 'text-slate-900'}`}>{school.name}</p>
        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
          {school.city && (
            <span className="flex items-center gap-0.5 truncate">
              <MapPin className="w-3 h-3" />
              {school.city}
            </span>
          )}
        </div>
      </div>
    </button>
  )
}

function SchoolEditor({ form, setField, dirty, saving, isCreating, school, onClose, onSave, onDelete }: any) {
  return (
    <>
      <div className="shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <button onClick={onClose} className="md:hidden w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0">
          <ArrowLeft className="w-4 h-4 text-slate-700" />
        </button>
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Building2 className="w-5 h-5 text-chaski-primary shrink-0" />
          <h2 className="font-bold text-slate-900 truncate">
            {isCreating ? 'Nuevo colegio' : form.name || 'Editando...'}
          </h2>
          {dirty && <span className="text-xs text-amber-600 font-medium shrink-0">• Sin guardar</span>}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!isCreating && (
            <button onClick={onDelete} className="w-9 h-9 rounded-full hover:bg-red-50 flex items-center justify-center text-red-500">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onSave}
            disabled={saving}
            className="flex items-center gap-1.5 bg-chaski-primary hover:bg-chaski-primary/90 text-white font-semibold px-4 py-2 rounded-full text-sm shadow-md disabled:opacity-50 active:scale-[0.98] transition-all"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isCreating ? 'Crear' : 'Guardar'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
          <input
            type="text"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Nombre del colegio"
            className="w-full text-2xl sm:text-3xl font-black bg-transparent text-slate-900 placeholder-slate-300 border-none focus:outline-none"
          />

          {/* Datos básicos */}
          <FieldBlock label="Información general" icon={Building2}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FieldCompact label="Código"><input type="text" value={form.code} onChange={(e) => setField('code', e.target.value)} placeholder="CHASKI-001" className={selectClass} /></FieldCompact>
              <FieldCompact label="Email"><input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} className={selectClass} /></FieldCompact>
              <FieldCompact label="Teléfono"><input type="text" value={form.phone} onChange={(e) => setField('phone', e.target.value)} className={selectClass} /></FieldCompact>
              <FieldCompact label="Ciudad"><input type="text" value={form.city} onChange={(e) => setField('city', e.target.value)} className={selectClass} /></FieldCompact>
              <FieldCompact label="País"><input type="text" value={form.country} onChange={(e) => setField('country', e.target.value)} className={selectClass} /></FieldCompact>
              <FieldCompact label="Dirección"><input type="text" value={form.address} onChange={(e) => setField('address', e.target.value)} className={selectClass} /></FieldCompact>
            </div>
          </FieldBlock>

          <FieldBlock label="Capacidad" icon={Users}>
            <div className="grid grid-cols-2 gap-3">
              <FieldCompact label="Max. estudiantes"><input type="number" value={form.maxStudents} onChange={(e) => setField('maxStudents', parseInt(e.target.value) || 0)} className={selectClass} /></FieldCompact>
              <FieldCompact label="Max. profesores"><input type="number" value={form.maxTeachers} onChange={(e) => setField('maxTeachers', parseInt(e.target.value) || 0)} className={selectClass} /></FieldCompact>
            </div>
          </FieldBlock>

          {!isCreating && school && (
            <Link href={`/admin/academia#${school.id}`} className="flex items-center gap-3 bg-white rounded-3xl border border-slate-200 shadow-sm hover:border-chaski-primary/40 p-4 sm:p-5 transition-all">
              <BookMarked className="w-5 h-5 text-chaski-primary shrink-0" />
              <span className="flex-1 min-w-0">
                <span className="block font-bold text-slate-900 text-sm">Cursos y kits de este colegio</span>
                <span className="block text-xs text-slate-500">Copiar los cursos armados de otro colegio o crear uno desde cero</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
          )}
        </div>
      </div>
    </>
  )
}

function FieldCompact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function FieldBlock({ label, icon: Icon, children }: { label: string; icon?: any; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        {Icon && <Icon className="w-4 h-4 text-chaski-primary" />}
        <h3 className="font-bold text-slate-900 text-sm">{label}</h3>
      </div>
      {children}
    </div>
  )
}

const selectClass = 'w-full px-3 py-2 bg-slate-100 border border-transparent rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-chaski-primary focus:ring-2 focus:ring-chaski-primary/10 transition-all'
