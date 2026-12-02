'use client'

// Poner o cambiar la contraseña propia (administrador y docentes).
// Los estudiantes no pasan por aquí: siguen entrando con su código.

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Eye, EyeOff, KeyRound, Loader2, Mail, ShieldCheck } from 'lucide-react'

// Solo direcciones dentro del propio sitio ("/algo"), nunca a otra página.
function destinoSeguro(): string {
  const r = new URLSearchParams(window.location.search).get('redirect') || ''
  return r.startsWith('/') && !r.startsWith('//') && !r.startsWith('/\\') ? r : '/dashboard'
}

export default function ClavePage() {
  const [estado, setEstado] = useState<{ tieneClave: boolean; correo: string; esPersonal: boolean } | null>(null)
  const [correo, setCorreo] = useState('')
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [repetir, setRepetir] = useState('')
  const [ver, setVer] = useState(false)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [listo, setListo] = useState('')

  useEffect(() => {
    fetch('/api/auth/password')
      .then(r => r.json())
      .then(d => {
        if (!d.success) { setError(d.error || 'No se pudo leer tu cuenta'); return }
        setEstado({ tieneClave: d.tieneClave, correo: d.correo, esPersonal: d.esPersonal })
      })
      .catch(() => setError('Error de conexión'))
  }, [])

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (nueva !== repetir) { setError('Las dos contraseñas no son iguales.'); return }
    setGuardando(true)
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: nueva, currentPassword: actual, email: correo }),
      })
      const d = await res.json()
      if (!d.success) { setError(d.error || 'No se pudo guardar'); return }
      setListo(d.correo)
    } catch {
      setError('Error de conexión')
    } finally {
      setGuardando(false)
    }
  }

  const campo = 'w-full px-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-chaski-accent focus:border-transparent transition-all'

  return (
    <div className="min-h-screen bg-chaski-light flex items-start justify-center px-4 pt-12 pb-10">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-5">
          <div className="bg-white rounded-2xl shadow-md border border-border-soft p-3">
            <Image src="/logo.jpg" alt="Chaski Bots LAB" width={170} height={170} className="w-[80px] h-auto" priority />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 border border-border-soft">
          {listo ? (
            <div className="text-center">
              <ShieldCheck className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
              <h1 className="text-lg font-bold text-chaski-dark mb-2">Contraseña guardada</h1>
              <p className="text-slate-600 text-sm mb-1">Desde ahora entras por «Instructor · Institución» con:</p>
              <p className="font-semibold text-chaski-dark break-all mb-1">{listo}</p>
              <p className="text-slate-600 text-sm mb-6">y tu contraseña nueva. Tu código de acceso ya no sirve para entrar.</p>
              <a href={destinoSeguro()} className="btn-primary inline-block w-full py-3">Continuar</a>
            </div>
          ) : !estado ? (
            <div className="text-center py-6">
              {error
                ? <p className="text-red-700 text-sm">{error}</p>
                : <Loader2 className="w-8 h-8 text-slate-500 animate-spin mx-auto" />}
            </div>
          ) : !estado.esPersonal ? (
            <div className="text-center">
              <h1 className="text-lg font-bold text-chaski-dark mb-2">Tu cuenta entra con código</h1>
              <p className="text-slate-600 text-sm mb-6">Los estudiantes no necesitan contraseña. Si olvidaste tu código, pídeselo a tu profesor.</p>
              <a href={destinoSeguro()} className="btn-primary inline-block w-full py-3">Volver</a>
            </div>
          ) : (
            <>
              <div className="text-center mb-5">
                <KeyRound className="w-10 h-10 text-chaski-primary mx-auto mb-2" />
                <h1 className="text-lg font-bold text-chaski-dark">
                  {estado.tieneClave ? 'Cambiar mi contraseña' : 'Pon tu contraseña'}
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  {estado.tieneClave
                    ? 'Escribe la actual y luego la nueva.'
                    : 'Tu cuenta de docente o administrador necesita una contraseña propia. Se guarda cifrada: nadie puede verla, ni siquiera el administrador.'}
                </p>
              </div>

              <form onSubmit={guardar} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm text-center" role="alert">
                    {error}
                  </div>
                )}

                {estado.correo ? (
                  <div className="flex items-center gap-2 bg-chaski-light border border-border-soft rounded-xl px-3 py-2.5 text-sm text-slate-700">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="break-all">Entrarás con <strong>{estado.correo}</strong></span>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="correo" className="block text-sm font-medium text-slate-700 mb-1.5">Tu correo (lo usarás para entrar)</label>
                    <input id="correo" type="email" autoComplete="email" required value={correo}
                      onChange={e => setCorreo(e.target.value)} className={campo} placeholder="nombre@correo.com" />
                  </div>
                )}

                {estado.tieneClave && (
                  <div>
                    <label htmlFor="actual" className="block text-sm font-medium text-slate-700 mb-1.5">Contraseña actual</label>
                    <input id="actual" type={ver ? 'text' : 'password'} autoComplete="current-password" required value={actual}
                      onChange={e => setActual(e.target.value)} className={campo} />
                  </div>
                )}

                <div>
                  <label htmlFor="nueva" className="block text-sm font-medium text-slate-700 mb-1.5">Contraseña nueva</label>
                  <div className="relative">
                    <input id="nueva" type={ver ? 'text' : 'password'} autoComplete="new-password" required minLength={10} value={nueva}
                      onChange={e => setNueva(e.target.value)} className={`${campo} pr-12`} />
                    <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700">
                      {ver ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">Mínimo 10 caracteres, con letras y números. Una frase larga es lo mejor.</p>
                </div>

                <div>
                  <label htmlFor="repetir" className="block text-sm font-medium text-slate-700 mb-1.5">Repite la contraseña nueva</label>
                  <input id="repetir" type={ver ? 'text' : 'password'} autoComplete="new-password" required value={repetir}
                    onChange={e => setRepetir(e.target.value)} className={campo} />
                </div>

                <button type="submit" disabled={guardando} className="w-full btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-60">
                  {guardando ? <><Loader2 className="w-5 h-5 animate-spin" /> Guardando…</> : 'Guardar contraseña'}
                </button>
              </form>

              {!estado.tieneClave && (
                <a href={destinoSeguro()} className="block text-center text-sm text-slate-500 hover:text-slate-700 mt-4">
                  Ahora no, recordármelo la próxima vez
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
